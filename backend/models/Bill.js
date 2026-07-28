const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
  {
    originalFilename: { type: String, required: true },
    storedPath: { type: String, required: true },

    documentType: { type: String, default: null },
    vendor: { type: String, default: null },

    ocrText: { type: String, default: null },
    extractionMethod: { type: String, default: null }, // "direct" | "ocr"

    extractedFields: { type: mongoose.Schema.Types.Mixed, default: {} },

    validationWarnings: [
      {
        field: String,
        message: String,
        severity: { type: String, enum: ["low", "medium", "high"] },
      },
    ],

    status: {
      type: String,
      enum: [
        "queued",
        "processing", // worker has picked up the job, before OCR starts
        "ocr_done",
        "ocr_insufficient", // deliberate stop: OCR succeeded but produced too little usable text
        "classified",
        "extracted",
        "validated",
        "reviewed",
        "failed", // unexpected error (API failure, exception, DB issue)
        "unsupported_document_type",
      ],
      default: "queued",
    },
    // Populated when status is "failed" — the reason the pipeline could
    // not process this bill.
    error: { type: String, default: null },

    approvalStatus: {
      type: String,
      enum: ["pending", "approved"],
      default: "pending",
    },

    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

billSchema.index({ status: 1 });
billSchema.index({
  "extractedFields.consumerNumber": 1,
  "extractedFields.billingPeriod": 1,
});
billSchema.index({ uploadedBy: 1 });

module.exports = mongoose.model("Bill", billSchema);