import React from 'react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const delta = 2;
  for (let i = Math.max(1, page - delta); i <= Math.min(totalPages, page + delta); i++) {
    pages.push(i);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', justifyContent: 'center', padding: '1rem 0 0.25rem' }}>
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="btn btn-secondary btn-sm"
        style={{ minWidth: '32px' }}
      >
        ‹
      </button>

      {pages[0] > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className="btn btn-ghost btn-sm" style={{ minWidth: '32px' }}>1</button>
          {pages[0] > 2 && <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>…</span>}
        </>
      )}

      {pages.map(p => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={p === page ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
          style={{ minWidth: '32px' }}
        >
          {p}
        </button>
      ))}

      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>…</span>}
          <button onClick={() => onPageChange(totalPages)} className="btn btn-ghost btn-sm" style={{ minWidth: '32px' }}>{totalPages}</button>
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="btn btn-secondary btn-sm"
        style={{ minWidth: '32px' }}
      >
        ›
      </button>

      <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginLeft: '0.5rem' }}>
        Page {page} of {totalPages}
      </span>
    </div>
  );
}
