const Bill = require("../../models/Bill");

const REQUIRED_FIELDS = [
  "consumerNumber",
  "billingPeriod",
  "unitsConsumedKwh",
  "totalBillAmount",
];

function checkMissingFields(fields) {
  const warnings = [];
  for (const field of REQUIRED_FIELDS) {
    if (fields[field] === null || fields[field] === undefined) {
      warnings.push({
        field,
        message: "Missing required field",
        severity: "high",
      });
    }
  }
  return warnings;
}

function checkSuspiciousValues(fields) {
  const warnings = [];
  if (typeof fields.unitsConsumedKwh === "number" && fields.unitsConsumedKwh < 0) {
    warnings.push({
      field: "unitsConsumedKwh",
      message: "Negative consumption value",
      severity: "high",
    });
  }
  if (typeof fields.totalBillAmount === "number" && fields.totalBillAmount < 0) {
    warnings.push({
      field: "totalBillAmount",
      message: "Negative bill amount",
      severity: "high",
    });
  }
  return warnings;
}

function normalizeForComparison(value) {
  return String(value).replace(/[,\s]/g, "");
}

function checkGrounding(fields, ocrText) {
  const warnings = [];
  if (fields.unitsConsumedKwh !== null && fields.unitsConsumedKwh !== undefined) {
    const normalizedOcr = normalizeForComparison(ocrText);
    const normalizedValue = normalizeForComparison(fields.unitsConsumedKwh);

    if (!normalizedOcr.includes(normalizedValue)) {
      warnings.push({
        field: "unitsConsumedKwh",
        message: "Value not found verbatim in source text — verify manually",
        severity: "medium",
      });
    }
  }
  return warnings;
}

async function checkDuplicate(fields, currentBillId) {
  const warnings = [];
  if (!fields.consumerNumber || !fields.billingPeriod) {
    return warnings; // can't check for a duplicate without these two fields
  }

  const existing = await Bill.findOne({
    "extractedFields.consumerNumber": fields.consumerNumber,
    "extractedFields.billingPeriod": fields.billingPeriod,
    _id: { $ne: currentBillId },
  });

  if (existing) {
    warnings.push({
      field: "consumerNumber",
      message: "Possible duplicate of an existing bill",
      severity: "high",
    });
  }
  return warnings;
}

async function validate(fields, ocrText, currentBillId) {
  const warnings = [
    ...checkMissingFields(fields),
    ...checkSuspiciousValues(fields),
    ...checkGrounding(fields, ocrText),
    ...(await checkDuplicate(fields, currentBillId)),
  ];
  return warnings;
}

module.exports = { validate };