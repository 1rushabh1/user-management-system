import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import Badge from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Spinner';

const StatCard = ({ label, value, icon, color, bg }) => (
  <div style={{
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px 24px',
    display: 'flex', alignItems: 'center', gap: 16,
    transition: 'var(--transition)',
  }}
    onMouseEnter={e => e.currentTarget.style.borderColor = color}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
  >
    <div style={{
      width: 48, height: 48, borderRadius: 12,
      background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 22, flexShrink: 0,
    }}>{icon}</div>
    <div>
      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      <p style={{ fontSize: '1.8rem', fontWeight: 800, color, lineHeight: 1.1, marginTop: 2 }}>{value}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user, isAdmin, isAdminOrManager } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAdminOrManager) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [isAdminOrManager]);

  const fetchStats = async () => {
    try {
      const [allRes, activeRes, inactiveRes] = await Promise.all([
        userService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
        userService.getAll({ status: 'active', limit: 1 }),
        userService.getAll({ status: 'inactive', limit: 1 }),
      ]);

      setStats({
        total: allRes.data.pagination.total,
        active: activeRes.data.pagination.total,
        inactive: inactiveRes.data.pagination.total,
      });
      setRecentUsers(allRes.data.users);
    } catch {
      setStats({ total: 0, active: 0, inactive: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Welcome banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--accent-light) 0%, transparent 60%)',
        border: '1px solid var(--accent-light)',
        borderRadius: 'var(--radius-xl)',
        padding: '28px 32px',
        marginBottom: 28,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', right: -20, top: -20,
          width: 120, height: 120, borderRadius: '50%',
          background: 'var(--accent-light)', opacity: 0.5,
        }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: '0.9rem' }}>
          {isAdmin ? 'You have full administrative access to the system.'
            : isAdminOrManager ? 'You can view and manage non-admin users.'
              : 'Manage your profile and account settings below.'}
        </p>
        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
          <Badge type={user?.role}>{user?.role}</Badge>
          <Badge type={user?.status}>{user?.status}</Badge>
        </div>
      </div>

      {/* Stats (admin/manager only) */}
      {isAdminOrManager && stats && (
        <>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28,
          }}>
            <StatCard label="Total Users" value={stats.total} icon="👥" color="var(--accent)" bg="var(--accent-light)" />
            <StatCard label="Active Users" value={stats.active} icon="✅" color="var(--success)" bg="var(--success-bg)" />
            <StatCard label="Inactive Users" value={stats.inactive} icon="⛔" color="var(--danger)" bg="var(--danger-bg)" />
          </div>

          {/* Recent Users */}
          <div style={{
            background: 'var(--bg-secondary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', overflow: 'hidden',
          }}>
            <div style={{
              padding: '18px 24px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Recent Users</h3>
              <button
                onClick={() => navigate('/users')}
                style={{
                  background: 'var(--accent-light)', color: 'var(--accent)',
                  border: 'none', borderRadius: 'var(--radius-sm)',
                  padding: '5px 14px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                View all →
              </button>
            </div>
            <div>
              {recentUsers.map((u, i) => (
                <div
                  key={u._id}
                  onClick={() => navigate(`/users/${u._id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 24px',
                    borderBottom: i < recentUsers.length - 1 ? '1px solid var(--border)' : 'none',
                    cursor: 'pointer', transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'var(--accent-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, color: 'var(--accent)', fontSize: 14, flexShrink: 0,
                  }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <Badge type={u.role}>{u.role}</Badge>
                    <Badge type={u.status}>{u.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Regular user view */}
      {!isAdminOrManager && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16,
        }}>
          {[
            { title: 'My Profile', desc: 'View and update your account information', icon: '🪪', path: '/profile', color: 'var(--accent)' },
            { title: 'Change Password', desc: 'Update your password securely', icon: '🔒', path: '/profile', color: 'var(--warning)' },
          ].map(card => (
            <div
              key={card.title}
              onClick={() => navigate(card.path)}
              style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: 24, cursor: 'pointer',
                transition: 'var(--transition)',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = card.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ fontSize: 28, marginBottom: 12 }}>{card.icon}</div>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>{card.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{card.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
