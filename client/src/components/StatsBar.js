import React from "react";

export default function StatsBar({ stats }) {
  const total = (stats.to_read || 0) + (stats.reading || 0) + (stats.finished || 0);
  return (
    <div className="stats-bar">
      <span className="stat-item">
        <span className="stat-num">{total}</span> books tracked
      </span>
      {stats.finished > 0 && (
        <span className="stat-item">
          <span className="stat-num">{stats.finished}</span> finished
        </span>
      )}
      {stats.total_pages > 0 && (
        <span className="stat-item">
          <span className="stat-num">{stats.total_pages.toLocaleString()}</span> pages read
        </span>
      )}
    </div>
  );
}
