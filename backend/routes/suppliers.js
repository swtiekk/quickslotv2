const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all suppliers
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM suppliers ORDER BY supplier_id");
  res.json(result.rows);
});

// Add supplier
router.post("/", async (req, res) => {
  const { supplier_name, contact_number, address } = req.body;
  await pool.query(
    "INSERT INTO suppliers (supplier_name, contact_number, address) VALUES ($1,$2,$3)",
    [supplier_name, contact_number, address]
  );
  res.json({ message: "Supplier added" });
});

// Update supplier
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { supplier_name, contact_number, address } = req.body;
  await pool.query(
    "UPDATE suppliers SET supplier_name=$1, contact_number=$2, address=$3 WHERE supplier_id=$4",
    [supplier_name, contact_number, address, id]
  );
  res.json({ message: "Supplier updated" });
});

// Delete supplier
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM suppliers WHERE supplier_id=$1", [id]);
  res.json({ message: "Supplier deleted" });
});

module.exports = router;
