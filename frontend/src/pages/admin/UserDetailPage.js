import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import { Button } from '../../components/common/FormElements';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const InfoRow = ({ label, value }) => (
  <div style={{
    display: 'flex', alignItems: 'flex-start', gap: 16,
    padding: '14px 0', borderBottom: '1px solid var(--border)',
  }}>
    <span style={{
      minWidth: 160, fontSize: '0.8rem', fontWeight: 600,
      color: 'var(--text-muted)', textTransform: 'uppercase',
      letterSpacing: '0.04em', paddingTop: 2,
    }}>{label}</span>
    <span style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>{value}</span>
  </div>
);

const UserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await userService.getById(id);
        setUser(res.data.user);
      } catch (err) {
        toast.error(err.response?.data?.message || 'User not found');
        navigate('/users');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id, navigate]);

  const handleDeactivate = async () => {
    setDeleting(true);
    try {
      await userService.delete(id);
      toast.success(`${user.name} has been deactivated`);
      setDeleteModal(false);
      const res = await userService.getById(id);
      setUser(res.data.user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to deactivate user');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }) : '—';

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 780 }}>
      {/* Back + actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <button
          onClick={() => navigate('/users')}
          style={{
            background: 'none', color: 'var(--text-secondary)', fontSize: '0.87rem',
            display: 'flex', alignItems: 'center', gap: 6, padding: 0,
            cursor: 'pointer', border: 'none',
          }}
        >← Back to Users</button>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to={`/users/${id}/edit`}>
            <Button variant="secondary" size="sm">Edit User</Button>
          </Link>
          {isAdmin && user.status === 'active' && (
            <Button variant="danger" size="sm" onClick={() => setDeleteModal(true)}>
              Deactivate
            </Button>
          )}
        </div>
      </div>

      {/* Profile card */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '28px 32px', marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--accent-light)', color: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '1.5rem', flexShrink: 0,
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{user.name}</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.87rem' }}>{user.email}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Badge type={user.role}>{user.role}</Badge>
              <Badge type={user.status}>{user.status}</Badge>
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
          Account Details
        </h3>
        <InfoRow label="Full Name" value={user.name} />
        <InfoRow label="Email Address" value={user.email} />
        <InfoRow label="Role" value={<Badge type={user.role}>{user.role}</Badge>} />
        <InfoRow label="Status" value={<Badge type={user.status}>{user.status}</Badge>} />
        <InfoRow label="User ID" value={<code style={{ fontSize: '0.78rem', color: 'var(--text-muted)', background: 'var(--bg-primary)', padding: '2px 6px', borderRadius: 4 }}>{user._id}</code>} />
      </div>

      {/* Audit info */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '28px 32px',
      }}>
        <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
          Audit Information
        </h3>
        <InfoRow label="Created At" value={formatDate(user.createdAt)} />
        <InfoRow label="Last Updated" value={formatDate(user.updatedAt)} />
        <InfoRow
          label="Created By"
          value={user.createdBy
            ? <span>{user.createdBy.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>({user.createdBy.email})</span></span>
            : <span style={{ color: 'var(--text-muted)' }}>Self-registered</span>
          }
        />
        <InfoRow
          label="Last Updated By"
          value={user.updatedBy
            ? <span>{user.updatedBy.name} <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>({user.updatedBy.email})</span></span>
            : <span style={{ color: 'var(--text-muted)' }}>—</span>
          }
        />
      </div>

      {/* Deactivate modal */}
      <Modal
        isOpen={deleteModal}
        onClose={() => !deleting && setDeleteModal(false)}
        title="Deactivate User"
        size="sm"
      >
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.6 }}>
          Are you sure you want to deactivate <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong>?
          They will not be able to log in until reactivated.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setDeleteModal(false)} disabled={deleting}>Cancel</Button>
          <Button variant="danger" onClick={handleDeactivate} loading={deleting}>
            {deleting ? 'Deactivating...' : 'Deactivate'}
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default UserDetailPage;
