import React, { useState } from "react";

const SHELVES = [
  { key: "to_read", label: "Want to Read", icon: "◎" },
  { key: "reading", label: "Reading", icon: "◑" },
  { key: "finished", label: "Finished", icon: "●" },
];

const LANG_NAMES = {
  en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu",
  kn: "Kannada", ml: "Malayalam", mr: "Marathi", bn: "Bengali",
  gu: "Gujarati", pa: "Punjabi", ur: "Urdu",
};

export default function BookDetailModal({ book, onClose, onMoveShelf, onUpdate, onDelete }) {
  const [shelf, setShelf] = useState(book.shelf);
  const [rating, setRating] = useState(book.rating || 0);
  const [notes, setNotes] = useState(book.notes || "");
  const [hoverStar, setHoverStar] = useState(0);

  const handleSave = async () => {
    if (shelf !== book.shelf) {
      await onMoveShelf(book.id, shelf);
    }
    await onUpdate(book.id, { rating, notes });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal detail-modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="detail-content">
          {/* Cover Column */}
          <div className="detail-cover-col">
            {book.cover_url ? (
              <img className="detail-cover" src={book.cover_url} alt={book.title} />
            ) : (
              <div className="detail-cover-placeholder">📖</div>
            )}
            {book.language && (
              <div className="lang-badge">
                {LANG_NAMES[book.language] || book.language.toUpperCase()}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="detail-info-col">
            <div className="detail-title">{book.title}</div>
            <div className="detail-author">{book.author}</div>

            <div className="detail-meta">
              {book.published_year && <span className="meta-tag">{book.published_year}</span>}
              {book.page_count && <span className="meta-tag">{book.page_count} pages</span>}
              {book.date_finished && (
                <span className="meta-tag">
                  Finished {new Date(book.date_finished).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                </span>
              )}
            </div>

            {book.description && (
              <div className="detail-desc">{book.description}</div>
            )}

            {/* Shelf Selector */}
            <div className="detail-section-label">Shelf</div>
            <div className="shelf-selector">
              {SHELVES.map((s) => (
                <button
                  key={s.key}
                  className={`shelf-opt-btn ${shelf === s.key ? "active" : ""}`}
                  onClick={() => setShelf(s.key)}
                >
                  {s.icon} {s.label}
                </button>
              ))}
            </div>

            {/* Rating */}
            <div className="detail-section-label">Your Rating</div>
            <div className="star-rating" style={{ marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className={`star-btn ${star <= (hoverStar || rating) ? "filled" : ""}`}
                  onMouseEnter={() => setHoverStar(star)}
                  onMouseLeave={() => setHoverStar(0)}
                  onClick={() => setRating(star === rating ? 0 : star)}
                >
                  ★
                </button>
              ))}
              {rating > 0 && (
                <span style={{ fontSize: "0.78rem", color: "var(--text-faint)", alignSelf: "center", marginLeft: 8 }}>
                  {["", "Didn't like", "It was OK", "Liked it", "Really liked", "Amazing!"][rating]}
                </span>
              )}
            </div>

            {/* Notes */}
            <div className="detail-section-label">Notes</div>
            <textarea
              className="notes-textarea"
              placeholder="Your thoughts, quotes, reflections..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <div className="detail-actions">
              <button className="save-btn" onClick={handleSave}>Save Changes</button>
              <button className="delete-btn" onClick={() => onDelete(book.id)}>Remove</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
