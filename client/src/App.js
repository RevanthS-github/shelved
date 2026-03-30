import React, { useState, useEffect, useCallback } from "react";
import "@fontsource/dm-serif-display";
import "@fontsource/dm-sans";
import "./App.css";
import API_BASE from "./config";
import ShelfView from "./components/ShelfView";
import SearchModal from "./components/SearchModal";
import BookDetailModal from "./components/BookDetailModal";
import StatsBar from "./components/StatsBar";

const SHELVES = [
  { key: "to_read", label: "Want to Read", icon: "◎" },
  { key: "reading", label: "Reading", icon: "◑" },
  { key: "finished", label: "Finished", icon: "●" },
];

export default function App() {
  const [activeShelf, setActiveShelf] = useState("to_read");
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchBooks = useCallback(async (shelf) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/books?shelf=${shelf}`);
      const data = await res.json();
      setBooks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stats`);
      const data = await res.json();
      setStats(data);
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchBooks(activeShelf);
    fetchStats();
  }, [activeShelf, fetchBooks, fetchStats]);

  const handleAddBook = async (book, shelf) => {
    try {
      const res = await fetch(`${API_BASE}/api/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...book, shelf }),
      });
      if (res.status === 409) {
        alert("This book is already on one of your shelves!");
        return;
      }
      await fetchBooks(activeShelf);
      await fetchStats();
      setSearchOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMoveShelf = async (bookId, newShelf) => {
    await fetch(`${API_BASE}/api/books/${bookId}/shelf`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shelf: newShelf }),
    });
    await fetchBooks(activeShelf);
    await fetchStats();
    setSelectedBook(null);
  };

  const handleUpdateBook = async (bookId, updates) => {
    const res = await fetch(`${API_BASE}/api/books/${bookId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const updated = await res.json();
    setSelectedBook(updated);
    await fetchBooks(activeShelf);
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm("Remove this book from your shelves?")) return;
    await fetch(`${API_BASE}/api/books/${bookId}`, { method: "DELETE" });
    await fetchBooks(activeShelf);
    await fetchStats();
    setSelectedBook(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⌂</span>
            <span className="logo-text">Shelved</span>
            <span className="logo-sub">your personal library</span>
          </div>
          <button className="add-btn" onClick={() => setSearchOpen(true)}>
            <span>+</span> Add Book
          </button>
        </div>
        <StatsBar stats={stats} />
        <nav className="shelf-nav">
          {SHELVES.map((shelf) => (
            <button
              key={shelf.key}
              className={`shelf-tab ${activeShelf === shelf.key ? "active" : ""}`}
              onClick={() => setActiveShelf(shelf.key)}
            >
              <span className="tab-icon">{shelf.icon}</span>
              <span className="tab-label">{shelf.label}</span>
              <span className="tab-count">{stats[shelf.key] || 0}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        <ShelfView
          books={books}
          loading={loading}
          shelfKey={activeShelf}
          onBookClick={setSelectedBook}
        />
      </main>

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          onAdd={handleAddBook}
          currentShelf={activeShelf}
        />
      )}

      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onMoveShelf={handleMoveShelf}
          onUpdate={handleUpdateBook}
          onDelete={handleDeleteBook}
        />
      )}
    </div>
  );
}
