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


app.post("/api/auth/check-user", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      message: "Email is required",
    });
  }

  const sql = "SELECT id FROM users WHERE email = ? LIMIT 1";

  db.query(sql, [email.trim().toLowerCase()], (err, result) => {
    if (err) {
      console.error("Check user error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (result.length > 0) {
      return res.json({ exists: true });
    }

    return res.json({ exists: false });
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Backend API running at http://localhost:${PORT}`);
});