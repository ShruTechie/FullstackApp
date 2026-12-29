
const express = require("express");
const db = require("./db");
const cors = require("cors");
const bcrypt = require("bcrypt");

require("dotenv").config();

const app = express();

// -------------------- CORS CONFIGURATION --------------------

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

console.log("Allowed frontend origins:", allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin (Postman, server-to-server)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, "");

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      console.log("CORS blocked origin:", origin);

      // Reject unlisted origins without throwing a server error
      return callback(null, false);
    },

    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// -------------------- HEALTH CHECK --------------------

app.get("/", (req, res) => {
  res.json({
    message: "Full Stack App API is running",
  });
});

// -------------------- GET USERS --------------------

app.get("/users", (req, res) => {
  db.query(
    "SELECT id, phone, email, age, country, state, city FROM users",
    (err, results) => {
      if (err) {
        console.error("Get users error:", err);

        return res.status(500).json({
          message: "Database error",
        });
      }

      res.json(results);
    }
  );
});

// -------------------- REGISTER USER --------------------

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

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters, uppercase, lowercase, number and special character",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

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

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

// -------------------- LOGIN --------------------

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const sql = `
    SELECT id, email, password_hash, phone, age, country, state, city
    FROM users
    WHERE email = ?
    LIMIT 1
  `;

  db.query(sql, [normalizedEmail], async (err, results) => {
    if (err) {
      console.error("Login database error:", err);

      return res.status(500).json({
        message: "Database error",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = results[0];

    try {
      const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!isPasswordValid) {
        return res.status(401).json({
          message: "Invalid email or password",
        });
      }

      return res.status(200).json({
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          age: user.age,
          country: user.country,
          state: user.state,
          city: user.city,
        },
      });
    } catch (error) {
      console.error("Password comparison error:", error);

      return res.status(500).json({
        message: "Login failed",
      });
    }
  });
});

// -------------------- CHECK USER --------------------

app.post("/api/auth/check-user", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      message: "Email is required",
    });
  }

  db.query(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email.trim().toLowerCase()],
    (err, results) => {
      if (err) {
        console.error("Check user error:", err);

        return res.status(500).json({
          message: "Database error",
        });
      }

      return res.json({
        exists: results.length > 0,
      });
    }
  );
});

// -------------------- START SERVER --------------------

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});
