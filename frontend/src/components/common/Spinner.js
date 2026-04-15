import React from 'react';

const Spinner = ({ size = 24, color = 'var(--accent)' }) => (
  <div style={{
    width: size,
    height: size,
    border: `2px solid var(--border)`,
    borderTopColor: color,
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    flexShrink: 0,
  }} />
);

export const PageLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '60vh', gap: 12, color: 'var(--text-secondary)',
    flexDirection: 'column',
  }}>
    <Spinner size={36} />
    <span style={{ fontSize: '0.9rem' }}>Loading...</span>
  </div>
);

export default Spinner;
