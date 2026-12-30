
const express = require("express");
const db = require("./db");
const cors = require("cors");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
require("dotenv").config();

const app = express();

// -------------------- CORS --------------------

const allowedOrigins = [
  "http://localhost:8081",
  "https://fullstackapp-frontend-8rft.onrender.com",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean),
];

// app.use(
//   cors({
//     origin: (origin, callback) => {
//       if (!origin) return callback(null, true);

//       const normalizedOrigin = origin.trim().replace(/\/+$/, "");

//       if (allowedOrigins.includes(normalizedOrigin)) {
//         return callback(null, true);
//       }

//       console.error("CORS blocked origin:", origin);
//       console.error("Allowed origins:", allowedOrigins);

//       return callback(new Error("Origin not allowed by CORS"));
//     },
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//     optionsSuccessStatus: 204,
//   })
// );
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
}));
app.use(express.json());

// -------------------- EMAIL CONFIGURATION --------------------

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

// -------------------- PASSWORD VALIDATION --------------------

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

// -------------------- HEALTH CHECK --------------------

app.get("/", (req, res) => {
  res.json({ message: "Full Stack App API is running" });
});

// -------------------- GET USERS --------------------

app.get("/users", (req, res) => {
  db.query(
    "SELECT id, phone, email, age, country, state, city FROM users",
    (err, results) => {
      if (err) {
        console.error("Get users error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      res.json(results);
    }
  );
});

// -------------------- REGISTER --------------------

app.post("/users", async (req, res) => {
  const { phone, email, age, country, state, city, password } = req.body;

  if (!phone || !email || !age || !country || !state || !city || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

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
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length > 0) {
        return res.status(409).json({ message: "Email already registered" });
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
            return res.status(500).json({ message: "Failed to register user" });
          }

          return res.status(201).json({
            message: "User registered successfully",
            userId: result.insertId,
          });
        });
      } catch (error) {
        console.error("Password hashing error:", error);
        return res.status(500).json({ message: "Failed to process password" });
      }
    }
  );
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
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = results[0];

    try {
      const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid email or password" });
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
      return res.status(500).json({ message: "Login failed" });
    }
  });
});

// -------------------- CHECK USER --------------------

app.post("/api/auth/check-user", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  db.query(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email.trim().toLowerCase()],
    (err, results) => {
      if (err) {
        console.error("Check user error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      return res.json({ exists: results.length > 0 });
    }
  );
});

// -------------------- FORGOT PASSWORD: SEND OTP --------------------

app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;

  if (!email || typeof email !== "string") {
    return res.status(400).json({ message: "Email is required" });
  }

  const normalizedEmail = email.trim().toLowerCase();

  db.query(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [normalizedEmail],
    async (err, results) => {
      if (err) {
        console.error("Forgot password database error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      // Do not reveal whether an account exists.
      if (results.length === 0) {
        return res.json({
          message: "If the email is registered, an OTP will be sent.",
        });
      }

      try {
        // Generate a secure 6-digit OTP.
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Store only the hashed OTP.
        const otpHash = await bcrypt.hash(otp, 10);

        // OTP expires in 5 minutes using database UTC time.
        const sql = `
          INSERT INTO password_reset_otps
          (email, otp_hash, expires_at, attempts)
          VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 MINUTE), 0)
          ON DUPLICATE KEY UPDATE
          otp_hash = VALUES(otp_hash),
          expires_at = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 MINUTE),
          attempts = 0,
          created_at = CURRENT_TIMESTAMP
        `;

        db.query(sql, [normalizedEmail, otpHash], async (dbErr) => {
          if (dbErr) {
            console.error("OTP save error:", dbErr);
            return res.status(500).json({ message: "Failed to generate OTP" });
          }

          try {
            await transporter.sendMail({
              from: process.env.SMTP_EMAIL,
              to: normalizedEmail,
              subject: "FullStackApp Password Reset OTP",
              text: `Your password reset OTP is ${otp}. It expires in 5 minutes. If you did not request this, please ignore this email.`,
              html: `
                <h2>Password Reset</h2>
                <p>Your FullStackApp password reset OTP is:</p>
                <h1>${otp}</h1>
                <p>This OTP expires in 5 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
              `,
            });

            console.log("Password reset OTP email sent.");

            return res.json({
              message: "If the email is registered, an OTP will be sent.",
            });
          } catch (mailError) {
            console.error("OTP email error:", mailError);

            db.query(
              "DELETE FROM password_reset_otps WHERE email = ?",
              [normalizedEmail],
              () => {}
            );

            return res.status(500).json({
              message: "Unable to send OTP email. Please try again later.",
            });
          }
        });
      } catch (error) {
        console.error("OTP generation error:", error);
        return res.status(500).json({ message: "Failed to generate OTP" });
      }
    }
  );
});

// -------------------- RESET PASSWORD: VERIFY OTP --------------------

app.post("/api/auth/reset-password", (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({
      message: "Email, OTP and new password are required",
    });
  }

  if (!/^\d{6}$/.test(String(otp))) {
    return res.status(400).json({ message: "OTP must be 6 digits" });
  }

  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({
      message:
        "Password must contain at least 8 characters, uppercase, lowercase, number and special character",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  db.query(
    `
      SELECT otp_hash, attempts
      FROM password_reset_otps
      WHERE email = ?
        AND expires_at > UTC_TIMESTAMP()
      LIMIT 1
    `,
    [normalizedEmail],
    async (err, results) => {
      if (err) {
        console.error("OTP verification database error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      if (results.length === 0) {
        return res.status(400).json({
          message: "OTP is invalid or expired. Please request a new OTP.",
        });
      }

      const otpRecord = results[0];

      if (otpRecord.attempts >= 5) {
        return res.status(429).json({
          message: "Too many OTP attempts. Please request a new OTP.",
        });
      }

      try {
        const isOtpValid = await bcrypt.compare(
          String(otp),
          otpRecord.otp_hash
        );

        if (!isOtpValid) {
          db.query(
            "UPDATE password_reset_otps SET attempts = attempts + 1 WHERE email = ?",
            [normalizedEmail],
            () => {}
          );

          return res.status(400).json({
            message: "Invalid OTP. Please try again.",
          });
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 12);

        db.query(
          "UPDATE users SET password_hash = ? WHERE email = ?",
          [newPasswordHash, normalizedEmail],
          (updateErr, result) => {
            if (updateErr) {
              console.error("Password update error:", updateErr);
              return res.status(500).json({
                message: "Failed to update password",
              });
            }

            if (result.affectedRows === 0) {
              return res.status(400).json({
                message: "Unable to reset password for this account",
              });
            }

            // Delete OTP after successful password reset.
            db.query(
              "DELETE FROM password_reset_otps WHERE email = ?",
              [normalizedEmail],
              (deleteErr) => {
                if (deleteErr) {
                  console.error("OTP cleanup error:", deleteErr);
                }

                return res.json({
                  message:
                    "Password reset successful. Please login with your new password.",
                });
              }
            );
          }
        );
      } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({ message: "Failed to reset password" });
      }
    }
  );
});

// -------------------- START SERVER --------------------

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});
