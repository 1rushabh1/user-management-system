import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Badge from '../common/Badge';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/users': 'User Management',
  '/profile': 'My Profile',
};

const Topbar = ({ sidebarWidth }) => {
  const { user } = useAuth();
  const location = useLocation();

  const getTitle = () => {
    const base = '/' + location.pathname.split('/')[1];
    if (location.pathname.includes('/users/') && location.pathname !== '/users/new') return 'User Details';
    return pageTitles[base] || 'UMS';
  };

  return (
    <header style={{
      height: 'var(--topbar-height)',
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div>
        <h1 style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
          {getTitle()}
        </h1>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 1 }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Badge type={user?.status || 'active'} size="sm">
          {user?.status || 'active'}
        </Badge>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '6px 12px',
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'var(--accent-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: 'var(--accent)',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p style={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.2 }}>{user?.name}</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.2 }}>{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
