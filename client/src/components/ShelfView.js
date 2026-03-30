import React from "react";

const SHELF_EMPTY = {
  to_read: { icon: "◎", msg: "Your reading wishlist is empty.", sub: "Search for books and add them here." },
  reading: { icon: "◑", msg: "You're not reading anything right now.", sub: "Move a book from 'Want to Read' to start." },
  finished: { icon: "●", msg: "No finished books yet.", sub: "Keep reading — this shelf will fill up!" },
};

export default function ShelfView({ books, loading, shelfKey, onBookClick }) {
  if (loading) {
    return (
      <div className="loading-grid">
        {Array.from({ length: 12 }).map((_, i) => (
          <div className="skeleton-card" key={i}>
            <div className="skeleton-cover" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        ))}
      </div>
    );
  }

  if (!books.length) {
    const e = SHELF_EMPTY[shelfKey];
    return (
      <div className="shelf-empty">
        <span className="shelf-empty-icon">{e.icon}</span>
        <h3>{e.msg}</h3>
        <p>{e.sub}</p>
      </div>
    );
  }

  return (
    <div className="books-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} onClick={() => onBookClick(book)} />
      ))}
    </div>
  );
}

function BookCard({ book, onClick }) {
  return (
    <div className="book-card" onClick={onClick}>
      <div className="book-cover-wrap">
        {book.cover_url ? (
          <img
            className="book-cover"
            src={book.cover_url}
            alt={book.title}
            loading="lazy"
            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
          />
        ) : null}
        <div
          className="book-cover-placeholder"
          style={{ display: book.cover_url ? "none" : "flex" }}
        >
          <span className="cover-ph-icon">📖</span>
          <span className="cover-ph-title">{book.title}</span>
        </div>
        {book.rating && (
          <div className="book-rating-badge">{"★".repeat(book.rating)}</div>
        )}
      </div>
      <div className="book-info">
        <div className="book-title">{book.title}</div>
        <div className="book-author">{book.author}</div>
      </div>
    </div>
  );
}
