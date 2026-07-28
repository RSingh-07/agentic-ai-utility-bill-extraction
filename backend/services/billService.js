const Bill = require("../models/Bill");
const { billQueue } = require("../config/queue");

async function listBills() {
  return await Bill.find().sort({ createdAt: -1 });
}

async function createBillsFromFiles(files) {
  const bills = await Promise.all(
    files.map(async (file) => {
      const bill = await Bill.create({
        originalFilename: file.originalname,
        storedPath: file.path,
      });

      await billQueue.add(
        "process-bill",
        { billId: bill._id.toString() },
        { jobId: bill._id.toString() }
      );

      return bill;
    })
  );
  return bills;
}

async function getBillById(id) {
  return await Bill.findById(id);
}

async function getBillStatus(id) {
  return await Bill.findById(id).select("status");
}

async function updateExtractedFields(id, corrections) {
  const bill = await Bill.findById(id);
  if (!bill) return null;

  bill.extractedFields = { ...bill.extractedFields, ...corrections };
  return await bill.save();
}

async function approveBill(id) {
  const bill = await Bill.findById(id);
  if (!bill) return null;

  if (bill.approvalStatus === "approved") {
    const err = new Error("Bill is already approved");
    err.code = "ALREADY_APPROVED";
    throw err;
  }

  bill.approvalStatus = "approved";
  return await bill.save();
}

module.exports = {
  listBills,
  createBillsFromFiles,
  getBillById,
  getBillStatus,
  updateExtractedFields,
  approveBill,
};