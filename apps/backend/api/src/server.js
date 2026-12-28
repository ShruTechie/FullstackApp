
const express = require("express");
const db = require("./db");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL
      ? process.env.FRONTEND_URL.split(",")
      : "http://localhost:8081",
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Full Stack App API is running",
  });
});

// Get users without exposing password hashes
app.get("/users", (req, res) => {
  db.query(
    "SELECT id, phone, email, age, country, state, city FROM users",
    (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      res.json(results);
    }
  );
});

// Register user
app.post("/users", async (req, res) => {
  try {
    const {
      phone,
      email,
      age,
      country,
      state,
      city,
      password,
    } = req.body;

    // Required field validation
    if (
      !phone ||
      !email ||
      !age ||
      !country ||
      !state ||
      !city ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Password validation on backend
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters, uppercase, lowercase, number and special character",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether email already exists
    db.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail],
      async (err, results) => {
        if (err) {
          console.error("Email check error:", err);

          return res.status(500).json({
            message: "Database error",
          });
        }

        if (results.length > 0) {
          return res.status(409).json({
            message: "Email already registered",
          });
        }

        try {
          // Hash password before storing it
          const passwordHash = await bcrypt.hash(password, 12);

          const sql = `
            INSERT INTO users
            (phone, email, age, country, state, city, password_hash)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `;

          const values = [
            phone,
            normalizedEmail,
            age,
            country,
            state,
            city,
            passwordHash,
          ];

          db.query(sql, values, (err, result) => {
            if (err) {
              console.error("Registration error:", err);

              return res.status(500).json({
                message: "Failed to register user",
              });
            }

            return res.status(201).json({
              message: "User registered successfully",
              userId: result.insertId,
            });
          });
        } catch (error) {
          console.error("Password hashing error:", error);

          return res.status(500).json({
            message: "Failed to process password",
          });
        }
      }
    );
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
});

// Check whether user exists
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

      return res.status(500).json({
        message: "Database error",
      });
    }

    return res.json({
      exists: result.length > 0,
    });
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Backend API running at http://localhost:${PORT}`);
});
