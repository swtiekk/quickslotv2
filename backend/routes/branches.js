const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all branches
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        branch_id, 
        branch_name, 
        location
      FROM branches 
      ORDER BY branch_id
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching branches:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single branch by ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT 
        branch_id, 
        branch_name, 
        location
       FROM branches 
       WHERE branch_id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Branch not found" });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching branch:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Add new branch
router.post("/", async (req, res) => {
  const { branch_name, location } = req.body;
  
  try {
    // Validate required fields
    if (!branch_name || !location) {
      return res.status(400).json({ error: "Branch name and location are required" });
    }
    
    const result = await pool.query(
      `INSERT INTO branches (branch_name, location)
       VALUES ($1, $2) 
       RETURNING branch_id`,
      [branch_name, location]
    );
    
    res.json({ 
      message: "Branch added successfully", 
      branch_id: result.rows[0].branch_id 
    });
  } catch (error) {
    console.error("Error adding branch:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update branch (PUT - full update)
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { branch_name, location } = req.body;
  
  try {
    // Validate required fields
    if (!branch_name || !location) {
      return res.status(400).json({ error: "Branch name and location are required" });
    }
    
    const result = await pool.query(
      `UPDATE branches 
       SET branch_name = $1, 
           location = $2
       WHERE branch_id = $3 
       RETURNING branch_id`,
      [branch_name, location, id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Branch not found" });
    }
    
    res.json({ 
      message: "Branch updated successfully", 
      branch_id: result.rows[0].branch_id 
    });
  } catch (error) {
    console.error("Error updating branch:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update branch (PATCH - partial update)
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  try {
    // Build dynamic update query
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    // List of allowed fields
    const allowedFields = ['branch_name', 'location'];
    
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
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
    
    const query = `UPDATE branches SET ${fields.join(', ')} WHERE branch_id = $${paramCount} RETURNING branch_id`;
    const result = await pool.query(query, values);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Branch not found" });
    }
    
    res.json({ 
      message: "Branch updated successfully", 
      branch_id: result.rows[0].branch_id 
    });
  } catch (error) {
    console.error("Error updating branch:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete branch
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      "DELETE FROM branches WHERE branch_id = $1 RETURNING branch_id", 
      [id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Branch not found" });
    }
    
    res.json({ 
      message: "Branch deleted successfully", 
      branch_id: result.rows[0].branch_id 
    });
  } catch (error) {
    console.error("Error deleting branch:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;