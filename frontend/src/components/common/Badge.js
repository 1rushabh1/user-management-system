import React from 'react';

const Badge = ({ type, children, size = 'sm' }) => {
  const styles = {
    admin:   { color: 'var(--role-admin)',   background: 'var(--role-admin-bg)' },
    manager: { color: 'var(--role-manager)', background: 'var(--role-manager-bg)' },
    user:    { color: 'var(--role-user)',     background: 'var(--role-user-bg)' },
    active:  { color: 'var(--success)',       background: 'var(--success-bg)' },
    inactive:{ color: 'var(--danger)',        background: 'var(--danger-bg)' },
    warning: { color: 'var(--warning)',       background: 'var(--warning-bg)' },
    info:    { color: 'var(--info)',          background: 'var(--info-bg)' },
  };

  const style = styles[type] || styles.info;
  const padding = size === 'sm' ? '2px 10px' : '4px 14px';
  const fontSize = size === 'sm' ? '0.72rem' : '0.8rem';

  return (
    <span style={{
      ...style,
      padding,
      fontSize,
      fontWeight: 600,
      borderRadius: 20,
      letterSpacing: '0.04em',
      textTransform: 'capitalize',
      whiteSpace: 'nowrap',
      display: 'inline-block',
    }}>
      {children}
    </span>
  );
};

export default Badge;
