const mongoose = require("mongoose");
const billService = require("../services/billService");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function getBills(req, res) {
  try {
    const bills = await billService.listBills();
    res.status(200).json(bills);
  } catch (err) {
    console.error("Failed to list bills:", err.stack);
    res.status(500).json({ error: "Failed to retrieve bills" });
  }
}

async function uploadBills(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const bills = await billService.createBillsFromFiles(req.files);
    const response = bills.map((bill) => ({ billId: bill._id }));

    res.status(201).json({ uploaded: response });
  } catch (err) {
    console.error("Failed to process upload:", err.stack);
    res.status(500).json({ error: "Failed to process upload" });
  }
}

async function getBillById(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid bill ID" });
    }

    const bill = await billService.getBillById(req.params.id);
    if (!bill) {
      return res.status(404).json({ error: "Bill not found" });
    }
    res.status(200).json(bill);
  } catch (err) {
    console.error("Failed to fetch bill:", err.stack);
    res.status(500).json({ error: "Failed to fetch bill" });
  }
}

async function getBillStatus(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid bill ID" });
    }

    const bill = await billService.getBillStatus(req.params.id);
    if (!bill) {
      return res.status(404).json({ error: "Bill not found" });
    }
    res.status(200).json({ status: bill.status });
  } catch (err) {
    console.error("Failed to fetch bill status:", err.stack);
    res.status(500).json({ error: "Failed to fetch bill status" });
  }
}

async function patchBill(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid bill ID" });
    }

    const { extractedFields } = req.body;
    if (!extractedFields || typeof extractedFields !== "object" || Array.isArray(extractedFields)) {
      return res.status(400).json({ error: "extractedFields object required" });
    }

    const bill = await billService.updateExtractedFields(req.params.id, extractedFields);
    if (!bill) {
      return res.status(404).json({ error: "Bill not found" });
    }
    res.status(200).json({ success: true, bill });
  } catch (err) {
    console.error("Failed to update bill:", err.stack);
    res.status(500).json({ error: "Failed to update bill" });
  }
}

async function approveBill(req, res) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid bill ID" });
    }

    const bill = await billService.approveBill(req.params.id);
    if (!bill) {
      return res.status(404).json({ error: "Bill not found" });
    }
    res.status(200).json({ success: true, bill });
  } catch (err) {
    if (err.code === "ALREADY_APPROVED") {
      return res.status(409).json({ error: err.message });
    }
    console.error("Failed to approve bill:", err.stack);
    res.status(500).json({ error: "Failed to approve bill" });
  }
}

module.exports = {
  getBills,
  uploadBills,
  getBillById,
  getBillStatus,
  patchBill,
  approveBill,
};