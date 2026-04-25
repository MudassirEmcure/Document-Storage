import React from 'react';
import './loadingSpinner.css';

export default function LoadingSpinner({ size = 'md', text }) {
  return (
    <div className={`spinner-wrapper spinner-${size}`}>
      <div className="spinner" />
      {text && <span className="spinner-text">{text}</span>}
    </div>
  );
}
