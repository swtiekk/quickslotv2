const express = require("express");
const router = express.Router();
const pool = require("../db");
const bcrypt = require("bcrypt");

// Get all users
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT user_id, username, role FROM users ORDER BY user_id"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT user_id, username, role FROM users WHERE user_id = $1",
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create new user (Signup)
router.post("/", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    
    // Validate role
    if (!["admin", "staff"].includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be 'admin' or 'staff'" });
    }
    
    // Check if username exists
    const userExists = await pool.query(
      "SELECT username FROM users WHERE username = $1",
      [username]
    );
    
    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: "Username already exists" });
    }
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Insert user
    const result = await pool.query(
      "INSERT INTO users (username, password, role) VALUES ($1, $2, $3) RETURNING user_id, username, role",
      [username, hashedPassword, role]
    );
    
    res.status(201).json({
      message: "User created successfully",
      user: result.rows[0]
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update user
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password, role } = req.body;
    
    // Validate role if provided
    if (role && !["admin", "staff"].includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be 'admin' or 'staff'" });
    }
    
    let query = "UPDATE users SET ";
    const values = [];
    let paramCount = 1;
    
    if (username) {
      // Check if new username exists (excluding current user)
      const userExists = await pool.query(
        "SELECT user_id FROM users WHERE username = $1 AND user_id != $2",
        [username, id]
      );
      
      if (userExists.rows.length > 0) {
        return res.status(400).json({ error: "Username already exists" });
      }
      
      query += `username = $${paramCount}, `;
      values.push(username);
      paramCount++;
    }
    
    if (password) {
      // Hash new password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      query += `password = $${paramCount}, `;
      values.push(hashedPassword);
      paramCount++;
    }
    
    if (role) {
      query += `role = $${paramCount}, `;
      values.push(role);
      paramCount++;
    }
    
    // Remove trailing comma and space
    query = query.slice(0, -2);
    
    query += ` WHERE user_id = $${paramCount} RETURNING user_id, username, role`;
    values.push(id);
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({
      message: "User updated successfully",
      user: result.rows[0]
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete user
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent deletion of last admin
    if (id === "1") {
      return res.status(400).json({ error: "Cannot delete default admin user" });
    }
    
    const result = await pool.query(
      "DELETE FROM users WHERE user_id = $1 RETURNING user_id, username, role",
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Check username availability
router.get("/check-username/:username", async (req, res) => {
  try {
    const { username } = req.params;
    
    const result = await pool.query(
      "SELECT username FROM users WHERE username = $1",
      [username]
    );
    
    res.json({ available: result.rows.length === 0 });
  } catch (error) {
    console.error("Error checking username:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;