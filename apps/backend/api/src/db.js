
require("dotenv").config();

const mysql = require("mysql2");
const fs = require("fs");

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  ssl: {
    minVersion: "TLSv1.2",
    ca: fs.readFileSync("/etc/ssl/cert.pem"),
    rejectUnauthorized: true,
  },
});

db.connect((err) => {
  if (err) {
    console.error("MySQL connection failed:", err.message);
    return;
  }

  console.log("Connected to MySQL database successfully!");
});

module.exports = db;
