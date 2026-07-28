const Bill = require("../models/Bill");
const { extractBillText } = require("./ocrAgent");
const { classifyDocument } = require("./classifier");
const { getExtractorForType } = require("./extractors");
const { getValidatorForType } = require("./validators");

const MIN_USABLE_OCR_LENGTH = 20; // empirical threshold, not mathematically derived —
// chosen to avoid wasting an LLM call on near-empty OCR output.

async function markFailed(bill, originalErr) {
  try {
    bill.status = "failed";
    bill.error = originalErr.message;
    await bill.save();
  } catch (saveErr) {
    console.error(
      `Bill ${bill._id}: failed to persist "failed" status:`,
      saveErr.stack
    );
  }
  throw originalErr;
}

async function runFullPipeline(billId) {
  const bill = await Bill.findById(billId);
  if (!bill) {
    console.error(`No Bill found for id ${billId} — skipping`);
    return;
  }

  // Reflect that work has actually started, before the (potentially slow)
  // OCR call — otherwise the record sits at "queued" indefinitely even
  // while the worker is actively processing it. (Carried over from the
  // earlier worker.js fix — the M12 refactor moves this logic here, it
  // doesn't drop it.)
  bill.status = "processing";
  await bill.save();

  try {
    // Stage 1: OCR
    const { text, method } = await extractBillText(bill.storedPath);
    bill.ocrText = text;
    bill.extractionMethod = method;
    bill.status = "ocr_done";
    await bill.save();
    console.log(
      `[OCR] Bill ${billId}: complete via "${method}" extraction (${text.length} chars)`
    );

    // Bounded decision point: this is an expected, deliberate stop —
    // distinct from an unexpected failure — so it gets its own status.
    if (!text || text.trim().length < MIN_USABLE_OCR_LENGTH) {
      bill.status = "ocr_insufficient";
      await bill.save();
      console.log(
        `[OCR] Bill ${billId}: insufficient usable text ` +
          `(${text ? text.trim().length : 0} chars) — stopping pipeline`
      );
      return;
    }

    // Stage 2: Classification
    const { documentType, vendor, confidence } = await classifyDocument(
      bill.ocrText
    );
    bill.documentType = documentType;
    bill.vendor = vendor;
    bill.status = "classified";
    await bill.save();
    console.log(
      `[CLASSIFIER] Bill ${billId}: classified as "${documentType}" ` +
        `(vendor: ${vendor}, confidence: ${confidence})`
    );

    // Stage 3: Extraction (dynamic routing via the registry)
    const extractor = getExtractorForType(documentType);
    if (!extractor) {
      bill.status = "unsupported_document_type";
      await bill.save();
      console.log(
        `[EXTRACTOR] Bill ${billId}: no extractor registered for ` +
          `documentType "${documentType}" — stopping`
      );
      return;
    }

    const extractedFields = await extractor.extract(bill.ocrText);
    bill.extractedFields = extractedFields;
    bill.status = "extracted";
    await bill.save();
    console.log(`[EXTRACTOR] Bill ${billId}: extraction complete`);

    // Stage 4: Validation
    const validator = getValidatorForType(documentType);
    const validationWarnings = validator
      ? await validator.validate(bill.extractedFields, bill.ocrText, bill._id)
      : [];

    bill.validationWarnings = validationWarnings;
    bill.status = "validated";
    await bill.save();
    console.log(
      `[VALIDATOR] Bill ${billId}: complete (${validationWarnings.length} warning(s))`
    );
  } catch (err) {
    console.error(`Bill ${billId}: pipeline stage failed:`, err.stack);
    await markFailed(bill, err);
  }
}

module.exports = { runFullPipeline };