const { Pool } = require("pg");

const pool = new Pool({
  host: "10.114.18.233",
  port: 5432,
  user: "postgres",
  password: "pass",
  database: "clothing_db"
});

module.exports = pool;
