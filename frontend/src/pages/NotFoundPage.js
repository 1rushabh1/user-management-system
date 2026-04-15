import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/FormElements';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', flexDirection: 'column', gap: 16, padding: 24,
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '5rem', lineHeight: 1 }}>404</div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 340 }}>
        The page you're looking for doesn't exist or you don't have permission to view it.
      </p>
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <Button variant="ghost" onClick={() => navigate(-1)}>← Go Back</Button>
        <Link to="/dashboard"><Button variant="primary">Go to Dashboard</Button></Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
