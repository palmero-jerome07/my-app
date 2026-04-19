const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create table if not exists
(async () => {
  await pool.query(`
        CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        grade_section TEXT NOT NULL
        );
    `);
})();

// GET all students
app.get("/students", async (_reg, res) => {
  const result = await pool.query("SELECT * FROM students ORDER BY id ASC");
  res.json(result.rows);
});

// CREATE student
app.post("/students", async (req, res) => {
  const { name, grade_section } = req.body;

  const result = await pool.query(
    "INSERT INTO students (name, grade_section) VALUES ($1, $2) RETURNING *",
    [name, grade_section],
  );

  res.status(201).json(result.rows[0]);
});

// UPDATE student
app.put("/students/:id", async (req, res) => {
  const { id } = req.params;
  const { name, grade_section } = req.body;

  const result = await pool.query(
    "UPDATE students SET name=$1, grade_section=$2 WHERE id=$3 RETURNING *",
    [name, grade_section, id],
  );

  if (result.rowCount === 0)
    return res.status(404).json({ message: "Not found" });
  res.json(result.rows[0]);
});

// DELETE student
app.delete("/students/:id", async (req, res) => {
  const { id } = req.params;

  await pool.query("DELETE FROM students WHERE id=$1", [id]);

  res.json({ message: "Deleted" });
});

app.listen(3000, "0.0.0.0", () => {
  console.log("Server running on http://0.0.0.0:3000");
});
