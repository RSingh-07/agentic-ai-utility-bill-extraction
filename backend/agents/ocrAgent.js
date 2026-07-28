const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse"); // v2 API: class-based, not the old pdf(buffer) function
const { createWorker } = require("tesseract.js");
const { fromPath } = require("pdf2pic");

const MAX_PAGES_WHEN_UNKNOWN = 50; // safety cap if page count can't be determined

// Languages Tesseract loads for every OCR pass. English covers the base
// bill layout/labels; Hindi and Kannada cover vendor headers/text that
// appear only in a regional script on bills from Hindi-belt states
// (UP, Bihar, MP, Delhi, etc.) and Karnataka respectively. This is a
// deliberately scoped choice, not general Indian-language coverage —
// bills whose vendor text is only in other scripts (Bengali, Tamil,
// Telugu, Marathi, Punjabi, ...) will still OCR the English portions
// correctly but may still return vendor: null. See README "Known
// Limitations" for the full reasoning and the GSTIN-lookup alternative
// considered instead of chasing every regional script.
const OCR_LANGUAGES = "eng+hin+kan";

function ensureDirSync(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function extractDirectText(filePath) {
  const buffer = fs.readFileSync(filePath);
  // v1: const data = await pdfParse(buffer); data.text / data.numpages
  // v2: construct a parser instance around the buffer, call getText(), then
  // always destroy() it — the parser holds worker/memory resources that
  // aren't released until destroy() runs, so it belongs in a finally.
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    // v2 result exposes total page count as `total` (mirrors getInfo()'s
    // `result.total`), replacing v1's `numpages`.
    return { text: result.text, numPages: result.total };
  } finally {
    await parser.destroy();
  }
}

function isGoodQuality(text, numPages) {
  const trimmed = (text || "").trim();
  if (trimmed.length < 20 * numPages) return false;

  const alnumMatches = trimmed.match(/[a-zA-Z0-9]/g) || [];
  const alnumRatio = alnumMatches.length / trimmed.length;
  return alnumRatio > 0.5;
}

async function ocrImage(imagePath) {
  const worker = await createWorker(OCR_LANGUAGES);
  try {
    const {
      data: { text },
    } = await worker.recognize(imagePath);
    return text;
  } finally {
    await worker.terminate();
  }
}

async function convertPdfToImages(filePath, numPages) {
  const tempDir = path.join(path.dirname(filePath), "ocr_tmp");
  ensureDirSync(tempDir);

  const converter = fromPath(filePath, {
    density: 300, // DPI — accuracy-critical, do not lower
    saveFilename: `page-${Date.now()}`,
    savePath: tempDir,
    format: "png",
    width: 2000,
    height: 2600,
  });

  const imagePaths = [];

  if (numPages) {
    // Known page count (the normal case) — convert exactly that many pages.
    for (let page = 1; page <= numPages; page++) {
      const result = await converter(page, { responseType: "image" });
      imagePaths.push(result.path);
    }
  } else {
    // Page count unknown (pdf-parse itself failed before this was ever
    // determined) — convert incrementally until the converter can no
    // longer produce a page, rather than guessing at 1 page and silently
    // discarding the rest of a longer document. Capped as a safety net
    // against a pathological/corrupt file causing a runaway loop.
    for (let page = 1; page <= MAX_PAGES_WHEN_UNKNOWN; page++) {
      try {
        const result = await converter(page, { responseType: "image" });
        imagePaths.push(result.path);
      } catch (err) {
        break; // no more pages left to convert
      }
    }
  }

  return imagePaths;
}

async function ocrPdfPages(filePath, numPages) {
  const imagePaths = await convertPdfToImages(filePath, numPages);

  if (imagePaths.length === 0) {
    throw new Error("Unable to convert any pages from this PDF for OCR");
  }

  // One Tesseract worker, created once, reused across every page of this
  // PDF — recreating it per page would re-pay Tesseract's initialization
  // cost, which is often slower than the OCR recognition itself.
  const worker = await createWorker(OCR_LANGUAGES);
  let combinedText = "";

  try {
    for (const imagePath of imagePaths) {
      try {
        const {
          data: { text },
        } = await worker.recognize(imagePath);
        combinedText += text + "\n";
      } finally {
        // Always clean up this page's temp image, even if recognize()
        // above threw — otherwise a mid-PDF Tesseract failure leaves every
        // remaining page's image file stranded on disk permanently.
        fs.unlinkSync(imagePath);
      }
    }
  } finally {
    await worker.terminate();
  }

  return combinedText;
}

async function extractBillText(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".pdf") {
    try {
      const { text, numPages } = await extractDirectText(filePath);
      if (isGoodQuality(text, numPages)) {
        return { text, method: "direct" };
      }
      const ocrText = await ocrPdfPages(filePath, numPages);
      return { text: ocrText, method: "ocr" };
    } catch (err) {
      console.error(
        "Direct PDF extraction failed, falling back to OCR:",
        err.stack
      );
      // numPages is unknown here — ocrPdfPages(filePath, undefined) now
      // converts incrementally until it runs out of pages, instead of
      // assuming 1 and silently dropping the rest of a longer document.
      const ocrText = await ocrPdfPages(filePath, undefined);
      return { text: ocrText, method: "ocr" };
    }
  }

  // Not a PDF at all — a single uploaded image has no "multiple pages"
  // concept, so a single-use worker per call is appropriate here (no
  // re-initialization cost to amortize across only one recognition call).
  const ocrText = await ocrImage(filePath);
  return { text: ocrText, method: "ocr" };
}

module.exports = { extractBillText, isGoodQuality, extractDirectText, ocrPdfPages };