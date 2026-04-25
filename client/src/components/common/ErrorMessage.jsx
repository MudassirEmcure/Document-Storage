import React from 'react';

export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '0.75rem 1rem', borderRadius: '6px', marginBottom: '1rem' }}>
      {message}
    </div>
  );
}
