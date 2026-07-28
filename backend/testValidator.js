// Standalone test — no upload, no LLM, no worker needed. Run directly:
//   cd backend
//   node testValidator.js
//
// Tests the two cases the M11 testing checklist calls for that haven't
// been verified yet: a negative value, and a missing required field.
// checkDuplicate needs a real MongoDB connection (it queries Bill), so
// this connects to your DB briefly, then disconnects.

require("dotenv").config();
const mongoose = require("mongoose");
const { validate } = require("./agents/validators/electricityValidator");

async function run() {
  await mongoose.connect(process.env.MONGO_URI); // adjust env var name if yours differs
  console.log("Connected to MongoDB for the duplicate-check portion.\n");

  const fakeBillId = new mongoose.Types.ObjectId(); // stands in for "the current bill"

  console.log("=== Test 1: Negative consumption value ===");
  const negativeFields = {
    consumerNumber: "TEST-001",
    billingPeriod: "01/01/2026 to 31/01/2026",
    unitsConsumedKwh: -500, // deliberately invalid
    totalBillAmount: 1000,
  };
  const warnings1 = await validate(negativeFields, "irrelevant ocr text", fakeBillId);
  console.log(JSON.stringify(warnings1, null, 2));
  console.log(
    warnings1.some((w) => w.field === "unitsConsumedKwh" && w.severity === "high")
      ? "PASS: high-severity warning fired for negative value.\n"
      : "FAIL: expected a high-severity warning, got none.\n"
  );

  console.log("=== Test 2: Missing required field (dueDate is NOT required, so use billingPeriod) ===");
  const missingFields = {
    consumerNumber: "TEST-002",
    billingPeriod: null, // deliberately missing — this IS in REQUIRED_FIELDS
    unitsConsumedKwh: 300,
    totalBillAmount: 1000,
  };
  const warnings2 = await validate(missingFields, "irrelevant ocr text", fakeBillId);
  console.log(JSON.stringify(warnings2, null, 2));
  console.log(
    warnings2.some((w) => w.field === "billingPeriod" && w.severity === "high")
      ? "PASS: high-severity warning fired for the missing field.\n"
      : "FAIL: expected a high-severity warning for billingPeriod, got none.\n"
  );

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Test script failed:", err.stack);
  process.exit(1);
});