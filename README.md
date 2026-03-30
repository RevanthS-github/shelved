# 📚 Shelved — Your Personal Book Tracker

A Letterboxd-style personal reading tracker with book cover art, three shelves,
star ratings, and notes. Supports English and all major Indian languages.

---

## Tech Stack

| Layer     | Tech                              |
|-----------|-----------------------------------|
| Frontend  | React 18                          |
| Backend   | Node.js + Express                 |
| Database  | MySQL                             |
| Books API | Google Books API (free, no key)   |

---

## Project Structure

```
shelved/
├── server/
│   ├── index.js          ← All Express API routes
│   ├── db.js             ← MySQL pool + table init
│   ├── .env              ← Your DB credentials (you create this)
│   ├── .env.example      ← Template for .env
│   └── package.json
├── client/
│   └── src/
│       ├── App.js
│       ├── App.css
│       └── components/
│           ├── ShelfView.js
│           ├── SearchModal.js
│           ├── BookDetailModal.js
│           └── StatsBar.js
└── package.json
```

---

## Setup Instructions

### Step 1 — Install MySQL

Download and install MySQL Community Server:
https://dev.mysql.com/downloads/mysql/

During setup, set a root password — you'll need it in Step 3.

### Step 2 — Create the database

Open MySQL Workbench or the MySQL command line and run:

```sql
CREATE DATABASE shelved;
```

That's it — the table is auto-created when you first start the server.

### Step 3 — Configure your .env file

Inside the `server/` folder, create a file called `.env` (copy from `.env.example`):

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=shelved
```

Replace `your_mysql_password_here` with your actual MySQL root password.

### Step 4 — Install server dependencies

```bash
cd server
npm install
```

`mysql2` is pure JavaScript — no native compilation, no Visual Studio needed ✅

### Step 5 — Install client dependencies

Open a second terminal:

```bash
cd client
npm install
```

### Step 6 — Start the backend

```bash
cd server
node index.js
```

You should see:
```
✅ Database table ready
📚 Shelved server running on http://localhost:4000
```

### Step 7 — Start the frontend

In the second terminal:

```bash
cd client
npm start
```

Browser opens at `http://localhost:3000` ✅

---

## MySQL Table Schema

```sql
CREATE TABLE books (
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
);
```

---

## API Endpoints

| Method | Endpoint               | Description                   |
|--------|------------------------|-------------------------------|
| GET    | /api/search?q=&lang=   | Search Google Books           |
| GET    | /api/books?shelf=      | Get books (filter by shelf)   |
| POST   | /api/books             | Add a book to a shelf         |
| PATCH  | /api/books/:id/shelf   | Move to a different shelf     |
| PATCH  | /api/books/:id         | Update rating & notes         |
| DELETE | /api/books/:id         | Remove a book                 |
| GET    | /api/stats             | Shelf counts + total pages    |

---

## Troubleshooting

**"Failed to connect to MySQL"**
- Make sure MySQL server is running (check Services on Windows or run `mysql` in terminal)
- Double-check your `.env` password is correct
- Make sure the `shelved` database exists: `CREATE DATABASE shelved;`

**Port 4000 already in use?**
Change `const PORT = 4000` in `server/index.js` to `4001`,
and change `"proxy": "http://localhost:4000"` in `client/package.json` to match.
