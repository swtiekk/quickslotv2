const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all sales
router.get("/", async (req, res) => {
  try {
    // Based on your schema, sales table has these columns:
    // sales_id, branch_id, employee_id, customer_id, sale_date, total_amount
    const result = await pool.query(`
      SELECT 
        sales_id, 
        branch_id, 
        employee_id, 
        customer_id, 
        sale_date, 
        total_amount
      FROM sales 
      ORDER BY sales_id
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new sale
router.post("/", async (req, res) => {
  const { branch_id, employee_id, customer_id, sale_date, total_amount } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO sales (branch_id, employee_id, customer_id, sale_date, total_amount)
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING sales_id`,
      [branch_id, employee_id, customer_id, sale_date, total_amount]
    );
    res.json({ 
      message: "Sale added successfully", 
      sales_id: result.rows[0].sales_id 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update sale (PUT - full update)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { branch_id, employee_id, customer_id, sale_date, total_amount } = req.body;
  try {
    // Validate that all required fields are present for PUT
    if (!branch_id || !employee_id || !customer_id || !sale_date || total_amount === undefined) {
      return res.status(400).json({ error: "All fields are required for update" });
    }
    
    const result = await pool.query(
      `UPDATE sales 
       SET branch_id = $1, 
           employee_id = $2, 
           customer_id = $3, 
           sale_date = $4, 
           total_amount = $5
       WHERE sales_id = $6 
       RETURNING sales_id`,
      [branch_id, employee_id, customer_id, sale_date, total_amount, id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Sale not found" });
    }
    
    res.json({ 
      message: "Sale updated successfully", 
      sales_id: result.rows[0].sales_id 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update sale (PATCH - partial update)
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  try {
    // Build dynamic update query based on provided fields
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    // List of allowed fields in sales table
    const allowedFields = ['branch_id', 'employee_id', 'customer_id', 'sale_date', 'total_amount'];
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }
    
    if (fields.length === 0) {
      return res.status(400).json({ error: "No valid fields to update" });
    }
    
    // Add the WHERE condition parameter
    values.push(id);
    
    const query = `UPDATE sales SET ${fields.join(', ')} WHERE sales_id = $${paramCount} RETURNING sales_id`;
    const result = await pool.query(query, values);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Sale not found" });
    }
    
    res.json({ 
      message: "Sale updated successfully", 
      sales_id: result.rows[0].sales_id 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single sale by ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT 
        sales_id, 
        branch_id, 
        employee_id, 
        customer_id, 
        sale_date, 
        total_amount
       FROM sales 
       WHERE sales_id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Sale not found" });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete sale
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM sales WHERE sales_id = $1 RETURNING sales_id", 
      [id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Sale not found" });
    }
    
    res.json({ 
      message: "Sale deleted successfully", 
      sales_id: result.rows[0].sales_id 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;