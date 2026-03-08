const express = require("express");
const router = express.Router();
const pool = require("../db");

// Simple login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE username=$1 AND password=$2",
      [username, password]
    );
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      // Get role from database - it exists in your table
      const role = user.role; // This will be 'admin' or 'staff'
      
      // Redirect to dashboard with actual role from database
      res.redirect(`/dashboard.html?role=${role}`);
    } else {
      // Invalid credentials
      res.send("Invalid username or password");
    }
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Add this signup endpoint
router.post("/signup", async (req, res) => {
  const { username, password, role } = req.body;
  
  try {
    // Validate role - only allow 'admin' or 'staff'
    if (!['admin', 'staff'].includes(role)) {
      return res.status(400).json({ error: "Role must be either 'admin' or 'staff'" });
    }
    
    // Check if username already exists
    const userExists = await pool.query(
      "SELECT username FROM users WHERE username = $1",
      [username]
    );
    
    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: "Username already exists" });
    }
    
    // Insert new user with plain password (as per your current login method)
    const result = await pool.query(
      "INSERT INTO users (username, password, role) VALUES ($1, $2, $3) RETURNING user_id, username, role",
      [username, password, role]
    );
    
    res.json({ 
      message: "User created successfully", 
      user: result.rows[0] 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;