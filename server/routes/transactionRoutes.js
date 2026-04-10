const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");

// 🔥 ADD THIS
const auth = require("../middleware/auth");


/* ================= GET ALL ================= */
router.get("/", auth, async (req, res) => {
  const data = await Transaction.find();
  res.json(data);
});


/* ================= ADD ================= */
router.post("/", auth, async (req, res) => {
  const newTransaction = new Transaction(req.body);
  await newTransaction.save();
  res.json(newTransaction);
});


/* ================= DELETE ================= */
router.delete("/:id", auth, async (req, res) => {
  await Transaction.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});


/* ================= UPDATE ================= */
router.put("/:id", auth, async (req, res) => {
  const updated = await Transaction.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(updated);
});


module.exports = router;