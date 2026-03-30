const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const { pool, initDb } = require("./db");

const app = express();
const PORT = 4000;

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
}));
app.use(express.json());

// ── Google Books Search ───────────────────────────────────────────────────
app.get("/api/search", async (req, res) => {
  const { q, lang } = req.query;
  if (!q) return res.status(400).json({ error: "Query required" });

  try {
    const langParam = lang && lang !== "all" ? `&langRestrict=${lang}` : "";
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=20&printType=books${langParam}`;
    const response = await fetch(url);
    const data = await response.json();

    const books = (data.items || []).map((item) => {
      const info = item.volumeInfo;
      return {
        google_books_id: item.id,
        title: info.title || "Untitled",
        author: (info.authors || []).join(", ") || "Unknown Author",
        cover_url:
          info.imageLinks?.thumbnail?.replace("http://", "https://") ||
          info.imageLinks?.smallThumbnail?.replace("http://", "https://") ||
          null,
        description: info.description || "",
        published_year: info.publishedDate?.slice(0, 4) || "",
        page_count: info.pageCount || null,
        language: info.language || "en",
      };
    });

    res.json(books);
  } catch (err) {
    console.error("Google Books error:", err);
    res.status(500).json({ error: "Failed to fetch from Google Books" });
  }
});

// ── Get All Books (filter by shelf) ──────────────────────────────────────
app.get("/api/books", async (req, res) => {
  try {
    const { shelf } = req.query;
    let rows;
    if (shelf) {
      [rows] = await pool.execute(
        "SELECT * FROM books WHERE shelf = ? ORDER BY date_added DESC",
        [shelf]
      );
    } else {
      [rows] = await pool.execute("SELECT * FROM books ORDER BY date_added DESC");
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Add Book ──────────────────────────────────────────────────────────────
app.post("/api/books", async (req, res) => {
  const { google_books_id, title, author, cover_url, description, published_year, page_count, language, shelf } = req.body;

  if (!title || !shelf) return res.status(400).json({ error: "Title and shelf are required" });

  try {
    // Check if already exists
    const [existing] = await pool.execute(
      "SELECT id FROM books WHERE google_books_id = ?",
      [google_books_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Book already on a shelf" });
    }

    const [result] = await pool.execute(
      `INSERT INTO books (google_books_id, title, author, cover_url, description, published_year, page_count, language, shelf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [google_books_id, title, author, cover_url, description, published_year, page_count, language, shelf]
    );

    const [rows] = await pool.execute("SELECT * FROM books WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Move Book to Different Shelf ──────────────────────────────────────────
app.patch("/api/books/:id/shelf", async (req, res) => {
  const { shelf } = req.body;
  const { id } = req.params;

  if (!["to_read", "reading", "finished"].includes(shelf)) {
    return res.status(400).json({ error: "Invalid shelf" });
  }

  try {
    const dateFinished = shelf === "finished" ? new Date() : null;
    await pool.execute(
      "UPDATE books SET shelf = ?, date_finished = ? WHERE id = ?",
      [shelf, dateFinished, id]
    );
    const [rows] = await pool.execute("SELECT * FROM books WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Update Rating & Notes ─────────────────────────────────────────────────
app.patch("/api/books/:id", async (req, res) => {
  const { rating, notes } = req.body;
  const { id } = req.params;

  try {
    await pool.execute(
      "UPDATE books SET rating = ?, notes = ? WHERE id = ?",
      [rating || null, notes || null, id]
    );
    const [rows] = await pool.execute("SELECT * FROM books WHERE id = ?", [id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Delete Book ───────────────────────────────────────────────────────────
app.delete("/api/books/:id", async (req, res) => {
  try {
    await pool.execute("DELETE FROM books WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Stats ─────────────────────────────────────────────────────────────────
app.get("/api/stats", async (req, res) => {
  try {
    const [[toRead]] = await pool.execute("SELECT COUNT(*) AS count FROM books WHERE shelf = 'to_read'");
    const [[reading]] = await pool.execute("SELECT COUNT(*) AS count FROM books WHERE shelf = 'reading'");
    const [[finished]] = await pool.execute("SELECT COUNT(*) AS count FROM books WHERE shelf = 'finished'");
    const [[pages]] = await pool.execute("SELECT SUM(page_count) AS total FROM books WHERE shelf = 'finished'");

    res.json({
      to_read: toRead.count,
      reading: reading.count,
      finished: finished.count,
      total_pages: pages.total || 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Start Server ──────────────────────────────────────────────────────────
initDb()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`📚 Shelved server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ Failed to connect to MySQL:", err.message);
    console.error("   → Make sure MySQL is running and your .env is correct.");
    process.exit(1);
  });
