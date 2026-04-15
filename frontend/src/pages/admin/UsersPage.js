import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import { useAuth } from '../../contexts/AuthContext';
import Badge from '../../components/common/Badge';
import { Button } from '../../components/common/FormElements';
import { PageLoader } from '../../components/common/Spinner';
import UserForm from '../../components/common/UserForm';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const UsersPage = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({ search: '', role: '', status: '', page: 1, limit: 10 });
  const [searchInput, setSearchInput] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null });
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.role) params.role = filters.role;
      if (filters.status) params.status = filters.status;
      params.page = filters.page;
      params.limit = filters.limit;

      const res = await userService.getAll(params);
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters(p => ({ ...p, search: searchInput, page: 1 }));
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleFilterChange = (key, value) => {
    setFilters(p => ({ ...p, [key]: value, page: 1 }));
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userService.delete(deleteModal.user._id);
      toast.success('User deactivated successfully');
      setDeleteModal({ open: false, user: null });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to deactivate user');
    } finally {
      setDeleting(false);
    }
  };

  const openEdit = (e, userId) => {
    e.stopPropagation();
    setEditUserId(userId);
    setShowForm(true);
  };

  const openDelete = (e, user) => {
    e.stopPropagation();
    setDeleteModal({ open: true, user });
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>All Users</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 2 }}>
            {pagination.total} total users
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => { setEditUserId(null); setShowForm(true); }}>
            + Add User
          </Button>
        )}
      </div>

      {/* Filters */}
      <div style={{
        background: 'var(--bg-secondary)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '16px 20px',
        marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center',
      }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
          <input
            placeholder="Search by name or email..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            style={{
              width: '100%', background: 'var(--bg-primary)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px 8px 36px',
              color: 'var(--text-primary)', fontSize: '0.875rem',
            }}
          />
        </div>

        <select
          value={filters.role}
          onChange={e => handleFilterChange('role', e.target.value)}
          style={{
            background: 'var(--bg-primary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '8px 12px',
            color: filters.role ? 'var(--text-primary)' : 'var(--text-muted)',
            fontSize: '0.875rem', cursor: 'pointer',
          }}
        >
          <option value="">All Roles</option>
          {isAdmin && <option value="admin">Admin</option>}
          <option value="manager">Manager</option>
          <option value="user">User</option>
        </select>

        <select
          value={filters.status}
          onChange={e => handleFilterChange('status', e.target.value)}
          style={{
            background: 'var(--bg-primary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '8px 12px',
            color: filters.status ? 'var(--text-primary)' : 'var(--text-muted)',
            fontSize: '0.875rem', cursor: 'pointer',
          }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {(filters.role || filters.status || filters.search) && (
          <Button variant="ghost" size="sm" onClick={() => { setFilters({ search: '', role: '', status: '', page: 1, limit: 10 }); setSearchInput(''); }}>
            Clear filters ✕
          </Button>
        )}
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--bg-secondary)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', overflow: 'hidden',
      }}>
        {loading ? (
          <PageLoader />
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>👤</div>
            <p style={{ fontSize: '1rem', fontWeight: 600 }}>No users found</p>
            <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Try adjusting your filters</p>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr auto',
              padding: '12px 20px', gap: 12,
              borderBottom: '1px solid var(--border)',
              fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)',
              textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>
              <span>Name</span>
              <span>Email</span>
              <span>Role</span>
              <span>Status</span>
              <span>Joined</span>
              <span>Actions</span>
            </div>

            {users.map((u, i) => (
              <div
                key={u._id}
                onClick={() => navigate(`/users/${u._id}`)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr auto',
                  padding: '14px 20px', gap: 12,
                  borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none',
                  cursor: 'pointer', transition: 'var(--transition)',
                  alignItems: 'center',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%',
                    background: 'var(--accent-light)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontWeight: 700, color: 'var(--accent)',
                    fontSize: 13, flexShrink: 0,
                  }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {u.name}
                  </span>
                </div>

                <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {u.email}
                </span>

                <Badge type={u.role}>{u.role}</Badge>
                <Badge type={u.status}>{u.status}</Badge>

                <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                  {new Date(u.createdAt).toLocaleDateString()}
                </span>

                <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                  <button
                    onClick={e => openEdit(e, u._id)}
                    style={{
                      background: 'var(--accent-light)', color: 'var(--accent)',
                      border: 'none', borderRadius: 6, padding: '5px 10px',
                      fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                      transition: 'var(--transition)',
                    }}
                    title="Edit user"
                  >✏️</button>

                  {isAdmin && u.status !== 'inactive' && (
                    <button
                      onClick={e => openDelete(e, u)}
                      style={{
                        background: 'var(--danger-bg)', color: 'var(--danger)',
                        border: 'none', borderRadius: 6, padding: '5px 10px',
                        fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                        transition: 'var(--transition)',
                      }}
                      title="Deactivate user"
                    >🚫</button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 16, flexWrap: 'wrap', gap: 10,
        }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            Showing {Math.min((filters.page - 1) * filters.limit + 1, pagination.total)}–{Math.min(filters.page * filters.limit, pagination.total)} of {pagination.total}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button variant="secondary" size="sm" onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))} disabled={filters.page <= 1}>
              ← Prev
            </Button>
            {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
              const pg = i + 1;
              return (
                <button
                  key={pg}
                  onClick={() => setFilters(p => ({ ...p, page: pg }))}
                  style={{
                    background: filters.page === pg ? 'var(--accent)' : 'var(--bg-secondary)',
                    color: filters.page === pg ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '5px 11px', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >{pg}</button>
              );
            })}
            <Button variant="secondary" size="sm" onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))} disabled={filters.page >= pagination.totalPages}>
              Next →
            </Button>
          </div>
        </div>
      )}

      {/* User Form Modal */}
      <UserForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        userId={editUserId}
        onSuccess={fetchUsers}
      />

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, user: null })} title="Deactivate User" size="sm">
        <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>⚠️</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Are you sure you want to deactivate <strong style={{ color: 'var(--text-primary)' }}>{deleteModal.user?.name}</strong>?
            They will no longer be able to log in.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Button variant="secondary" onClick={() => setDeleteModal({ open: false, user: null })} disabled={deleting}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>Deactivate</Button>
        </div>
      </Modal>
    </div>
  );
};

export default UsersPage;
