import API_BASE from "../config";
import React, { useState, useRef } from "react";

const LANGUAGES = [
  { code: "all", label: "All Languages" },
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi (हिंदी)" },
  { code: "ta", label: "Tamil (தமிழ்)" },
  { code: "te", label: "Telugu (తెలుగు)" },
  { code: "kn", label: "Kannada (ಕನ್ನಡ)" },
  { code: "ml", label: "Malayalam (മലയാളം)" },
  { code: "mr", label: "Marathi (मराठी)" },
  { code: "bn", label: "Bengali (বাংলা)" },
  { code: "gu", label: "Gujarati (ગુજરાતી)" },
  { code: "pa", label: "Punjabi (ਪੰਜਾਬੀ)" },
  { code: "ur", label: "Urdu (اردو)" },
];

const SHELF_LABELS = {
  to_read: "◎ Want to Read",
  reading: "◑ Reading",
  finished: "● Finished",
};

export default function SearchModal({ onClose, onAdd, currentShelf }) {
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState("all");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}&lang=${lang}`);
      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal search-modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="search-header">
          <h2>Find a Book</h2>
          <div className="search-controls">
            <input
              ref={inputRef}
              className="search-input"
              placeholder="Title, author, ISBN..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            <select
              className="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <button className="search-btn" onClick={handleSearch} disabled={loading}>
              {loading ? "..." : "Search"}
            </button>
          </div>
        </div>

        <div className="search-results">
          {!searched && (
            <div className="search-hint">
              Search for books in any language — English, Hindi, Tamil, Kannada, and more.
            </div>
          )}
          {searched && !loading && results.length === 0 && (
            <div className="search-hint">No books found. Try a different search.</div>
          )}
          {results.map((book) => (
            <SearchResultItem
              key={book.google_books_id}
              book={book}
              onAdd={onAdd}
              currentShelf={currentShelf}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function SearchResultItem({ book, onAdd, currentShelf }) {
  return (
    <div className="search-result-item">
      {book.cover_url ? (
        <img className="result-cover" src={book.cover_url} alt={book.title} />
      ) : (
        <div className="result-no-cover">📖</div>
      )}
      <div className="result-info">
        <div className="result-title">{book.title}</div>
        <div className="result-author">{book.author}</div>
        <div className="result-meta">
          {book.published_year && <span>{book.published_year}</span>}
          {book.page_count && <span>{book.page_count} pages</span>}
          {book.language && <span>{book.language.toUpperCase()}</span>}
        </div>
      </div>
      <div className="result-actions">
        {Object.entries(SHELF_LABELS).map(([shelf, label]) => (
          <button
            key={shelf}
            className="shelf-add-btn"
            onClick={() => onAdd(book, shelf)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
