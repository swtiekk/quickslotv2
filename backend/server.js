const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const pool = require("./db"); // add this if not already imported

const app = express();
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "../public")));

// ---- DEBUG ROUTE ----
app.get("/debug/db", async (req, res) => {
  try {
    const r = await pool.query("SELECT current_database(), version();");
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Routes
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");
const productsRouter = require("./routes/products");
const employeesRouter = require("./routes/employees");
const inventoryRouter = require("./routes/inventory");
const salesRouter = require("./routes/sales");
const suppliersRouter = require("./routes/suppliers");
const customersRouter = require("./routes/customers");
const branchesRouter = require("./routes/branches");


app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/products", productsRouter);
app.use("/api/employees", employeesRouter);
app.use("/api/inventory", inventoryRouter);
app.use("/api/sales", salesRouter);
app.use("/api/suppliers", suppliersRouter);
app.use("/api/customers", customersRouter);
app.use("/api/branches", branchesRouter);


// Serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));
