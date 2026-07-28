const express = require("express");
const router = express.Router();
const billController = require("../controllers/billController");
const upload = require("../middlewares/upload");

router.get("/", billController.getBills);
router.post("/upload", upload.array("files"), billController.uploadBills);
router.get("/:id/status", billController.getBillStatus);
router.get("/:id", billController.getBillById);
router.patch("/:id", billController.patchBill);
router.post("/:id/approve", billController.approveBill);

module.exports = router;