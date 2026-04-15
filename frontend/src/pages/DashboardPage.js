import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/userService';
import Spinner from '../components/common/Spinner';
import Badge from '../components/common/Badge';

const StatCard = ({ label, value, icon, color, sublabel }) => (
  <div style={{
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '24px 28px',
    display: 'flex', alignItems: 'center', gap: 20,
    animation: 'fadeIn 0.4s ease forwards',
  }}>
    <div style={{
      width: 52, height: 52, borderRadius: 'var(--radius)',
      background: color + '22', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: 22, flexShrink: 0,
    }}>{icon}</div>
    <div>
      <div style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
      {sublabel && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{sublabel}</div>}
    </div>
  </div>
);

const DashboardPage = () => {
  const { user, isAdmin, isAdminOrManager } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!isAdminOrManager) { setLoading(false); return; }
    try {
      const [allRes, activeRes, adminRes, managerRes] = await Promise.all([
        userService.getAll({ limit: 1000 }),
        userService.getAll({ status: 'active', limit: 1000 }),
        isAdmin ? userService.getAll({ role: 'admin', limit: 1000 }) : Promise.resolve({ data: { pagination: { total: 0 } } }),
        userService.getAll({ role: 'manager', limit: 1000 }),
      ]);
      const recentRes = await userService.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });

      setStats({
        total: allRes.data.pagination.total,
        active: activeRes.data.pagination.total,
        admins: adminRes.data.pagination?.total ?? 0,
        managers: managerRes.data.pagination.total,
      });
      setRecentUsers(recentRes.data.users);
    } catch {
      // fail silently
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isAdminOrManager]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 4, fontSize: '0.92rem' }}>
          Welcome to the User Management System &mdash; <Badge type={user?.role}>{user?.role}</Badge>
        </p>
      </div>

      {/* Admin/Manager stats */}
      {isAdminOrManager && (
        <>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Spinner size={36} /></div>
          ) : (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: 16, marginBottom: 32,
              }}>
                <StatCard label="Total Users" value={stats?.total ?? 0} icon="👥" color="var(--accent)" />
                <StatCard label="Active Users" value={stats?.active ?? 0} icon="✅" color="var(--success)" sublabel={`${stats?.total ? Math.round((stats.active / stats.total) * 100) : 0}% of total`} />
                <StatCard label="Managers" value={stats?.managers ?? 0} icon="🧑‍💼" color="var(--warning)" />
                {isAdmin && <StatCard label="Admins" value={stats?.admins ?? 0} icon="🛡️" color="var(--role-admin)" />}
              </div>

              {/* Recent Users */}
              <div style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', overflow: 'hidden',
              }}>
                <div style={{
                  padding: '18px 24px', borderBottom: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Users</h2>
                  <Link to="/users" style={{
                    fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 500,
                    padding: '5px 12px', background: 'var(--accent-light)',
                    borderRadius: 'var(--radius-sm)',
                  }}>View all →</Link>
                </div>
                <div>
                  {recentUsers.length === 0 ? (
                    <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>No users found</div>
                  ) : recentUsers.map((u, i) => (
                    <div key={u._id} style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '14px 24px',
                      borderBottom: i < recentUsers.length - 1 ? '1px solid var(--border)' : 'none',
                      transition: 'background var(--transition)',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: 'var(--accent-light)', color: 'var(--accent)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: '0.9rem', flexShrink: 0,
                      }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <Badge type={u.role}>{u.role}</Badge>
                        <Badge type={u.status}>{u.status}</Badge>
                      </div>
                      <Link to={`/users/${u._id}`} style={{
                        fontSize: '0.78rem', color: 'var(--accent)', padding: '4px 10px',
                        background: 'var(--accent-light)', borderRadius: 'var(--radius-sm)',
                        flexShrink: 0,
                      }}>View</Link>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Regular user view */}
      {!isAdminOrManager && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          <Link to="/profile" style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: 24,
            display: 'block', transition: 'border-color var(--transition), box-shadow var(--transition)',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 0 0 1px var(--accent-glow)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <div style={{ fontSize: 28, marginBottom: 12 }}>🪪</div>
            <h3 style={{ fontWeight: 600, marginBottom: 6 }}>My Profile</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              View and update your personal information and password.
            </p>
          </Link>

          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: 24,
          }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>🔑</div>
            <h3 style={{ fontWeight: 600, marginBottom: 6 }}>Your Role</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              You are signed in as a regular user.
            </p>
            <Badge type="user" size="md">User</Badge>
          </div>

          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: 24,
          }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>📧</div>
            <h3 style={{ fontWeight: 600, marginBottom: 6 }}>Account Email</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{user?.email}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
