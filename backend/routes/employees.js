const express = require("express");
const router = express.Router();
const pool = require("../db");

// Get all employees with branch and user info
router.get("/", async (req, res) => {
  const result = await pool.query(`
    SELECT e.employee_id, e.employee_name, e.position, b.branch_id, u.user_id
    FROM employees e
    LEFT JOIN branches b ON e.branch_id = b.branch_id
    LEFT JOIN users u ON e.user_id = u.user_id
    ORDER BY e.employee_id
  `);
  res.json(result.rows);
});

// Add employee
router.post("/", async (req, res) => {
  const { employee_name, position, branch_id, user_id } = req.body;
  await pool.query(
    "INSERT INTO employees (employee_name, position, branch_id, user_id) VALUES ($1,$2,$3,$4)",
    [employee_name, position, branch_id, user_id]
  );
  res.json({ message: "Employee added" });
});

// Update employee
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { employee_name, position, branch_id, user_id } = req.body;
  await pool.query(
    "UPDATE employees SET employee_name=$1, position=$2, branch_id=$3, user_id=$4 WHERE employee_id=$5",
    [employee_name, position, branch_id, user_id, id]
  );
  res.json({ message: "Employee updated" });
});

// Delete employee
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM employees WHERE employee_id=$1", [id]);
  res.json({ message: "Employee deleted" });
});

module.exports = router;
