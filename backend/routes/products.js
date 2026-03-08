const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all products
router.get("/", async (req, res) => {
  const result = await pool.query(`
    SELECT p.product_id, p.product_name, p.category, p.price, s.supplier_id
    FROM products p
    LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
    ORDER BY p.product_id
  `);
  res.json(result.rows);
});

// Add product
router.post("/", async (req, res) => {
  const { product_name, category, price, supplier_id } = req.body;
  await pool.query(
    "INSERT INTO products (product_name, category, price, supplier_id) VALUES ($1,$2,$3,$4)",
    [product_name, category, price, supplier_id]
  );
  res.json({ message: "Product added" });
});

// Update product
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { product_name, category, price, supplier_id } = req.body;
  await pool.query(
    "UPDATE products SET product_name=$1, category=$2, price=$3, supplier_id=$4 WHERE product_id=$5",
    [product_name, category, price, supplier_id, id]
  );
  res.json({ message: "Product updated" });
});

// Delete product
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM products WHERE product_id=$1", [id]);
  res.json({ message: "Product deleted" });
});

module.exports = router;
