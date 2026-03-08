const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get inventory with product and branch info
router.get("/", async (req, res) => {
  const result = await pool.query(`
    SELECT i.product_id, p.product_name, i.branch_id, b.branch_name, i.quantity
    FROM inventory i
    LEFT JOIN products p ON i.product_id = p.product_id
    LEFT JOIN branches b ON i.branch_id = b.branch_id
    ORDER BY i.product_id
  `);
  res.json(result.rows);
});

// Add inventory record
router.post("/", async (req, res) => {
  const { product_id, branch_id, quantity } = req.body;
  await pool.query(
    "INSERT INTO inventory (product_id, branch_id, quantity) VALUES ($1,$2,$3)",
    [product_id, branch_id, quantity]
  );
  res.json({ message: "Inventory record added" });
});

// Update inventory (you need to add this to your inventory.js)
router.put("/:product_id/:branch_id", async (req, res) => {
  const { product_id, branch_id } = req.params;
  const { quantity } = req.body;
  await pool.query(
    "UPDATE inventory SET quantity=$1 WHERE product_id=$2 AND branch_id=$3",
    [quantity, product_id, branch_id]
  );
  res.json({ message: "Inventory updated" });
});

// Delete inventory record
router.delete("/:product_id/:branch_id", async (req, res) => {
  const { product_id, branch_id } = req.params;
  await pool.query(
    "DELETE FROM inventory WHERE product_id=$1 AND branch_id=$2",
    [product_id, branch_id]
  );
  res.json({ message: "Inventory record deleted" });
});

module.exports = router;
