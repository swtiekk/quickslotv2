const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all customers
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM customers ORDER BY customer_id");
  res.json(result.rows);
});

// Add customer
router.post("/", async (req, res) => {
  const { customer_name, contact_number, email } = req.body;
  await pool.query(
    "INSERT INTO customers (customer_name, contact_number, email) VALUES ($1,$2,$3)",
    [customer_name, contact_number, email]
  );
  res.json({ message: "Customer added" });
});

// Update customer
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { customer_name, contact_number, email } = req.body;
  await pool.query(
    "UPDATE customers SET customer_name=$1, contact_number=$2, email=$3 WHERE customer_id=$4",
    [customer_name, contact_number, email, id]
  );
  res.json({ message: "Customer updated" });
});

// Delete customer
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM customers WHERE customer_id=$1", [id]);
  res.json({ message: "Customer deleted" });
});

module.exports = router;
