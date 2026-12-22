const express = require("express");
const db = require("./db");
const cors = require("cors");

const app = express();
app.use(
  cors()
);
app.use(express.json());



app.get("/", (req, res) => {
  res.json({
    message: "Full Stack App API is running",
  });
});

app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(results);
  });
});

app.post("/users", (req, res) => {
  const { phone, email, age, country, state, city } = req.body;

  const sql = `
    INSERT INTO users (phone, email, age, country, state, city)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const values = [phone, email, age, country, state, city];

  db.query(sql, values, (err, result) => {
    if (err) {
      return res.status(500).json({
        error: err.message,
      });
    }

    res.status(201).json({
      message: "User created successfully",
      userId: result.insertId,
    });
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Backend API running at http://localhost:${PORT}`);
});