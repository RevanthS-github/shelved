const mysql = require("mysql2/promise");
require("dotenv").config();

// Aiven (and most cloud MySQL providers) give a full connection URL.
// We support both a URL and individual env vars.
const pool = process.env.DATABASE_URL
  ? mysql.createPool(process.env.DATABASE_URL + "?ssl={\"rejectUnauthorized\":true}")
  : mysql.createPool({
      host:     process.env.DB_HOST     || "localhost",
      port:     process.env.DB_PORT     || 3306,
      user:     process.env.DB_USER     || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME     || "shelved",
      ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : false,
      waitForConnections: true,
      connectionLimit: 10,
    });

async function initDb() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS books (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      google_books_id VARCHAR(50) UNIQUE,
      title           VARCHAR(500) NOT NULL,
      author          VARCHAR(300),
      cover_url       TEXT,
      description     TEXT,
      published_year  VARCHAR(10),
      page_count      INT,
      language        VARCHAR(10),
      shelf           ENUM('to_read', 'reading', 'finished') NOT NULL,
      rating          TINYINT CHECK (rating BETWEEN 1 AND 5),
      notes           TEXT,
      date_added      DATETIME DEFAULT CURRENT_TIMESTAMP,
      date_finished   DATETIME
    )
  `);
  console.log("✅ Database table ready");
}

module.exports = { pool, initDb };
