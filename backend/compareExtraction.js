// Diagnostic only — not part of the pipeline. Run this once to compare
// the PDF's embedded text layer (what isGoodQuality() currently accepts)
// against what your own Tesseract OCR (eng+hin+kan) would produce if
// forced to run on the same file. Delete this file after checking.
//
// Usage: node compareExtraction.js "uploads/1785083990344-Electricity.pdf"

const path = require("path");
const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node compareExtraction.js <path-to-pdf>");
  process.exit(1);
}

// Adjust this require path if you place this file somewhere other than
// backend/ root — it needs to reach agents/ocrAgent.js's internals.
const ocrAgentPath = path.resolve(__dirname, "agents/ocrAgent.js");
const { isGoodQuality } = require(ocrAgentPath);

// These two are not exported by ocrAgent.js today — temporarily add
// `module.exports = { extractBillText, isGoodQuality, extractDirectText, ocrPdfPages };`
// at the bottom of ocrAgent.js before running this, then revert after.
const { extractDirectText, ocrPdfPages } = require(ocrAgentPath);

(async () => {
  console.log("=== Direct (embedded text layer) extraction ===");
  const direct = await extractDirectText(filePath);
  console.log(direct.text);
  console.log(`\n[isGoodQuality says: ${isGoodQuality(direct.text, direct.numPages)}]`);

  console.log("\n\n=== Forced Tesseract OCR (eng+hin+kan) ===");
  const ocrText = await ocrPdfPages(filePath, direct.numPages);
  console.log(ocrText);
})().catch((err) => {
  console.error("Diagnostic failed:", err.stack);
});