import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import { Button, Input, FormField } from '../../components/common/FormElements';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user: authUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ name: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userService.getMyProfile();
        const u = res.data.user;
        setProfile(u);
        setForm({ name: u.name, password: '', confirmPassword: '' });
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (form.password) {
      if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
      if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    }
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const payload = { name: form.name };
      if (form.password) payload.password = form.password;

      const res = await userService.updateMyProfile(payload);
      const updated = res.data.user;
      setProfile(updated);
      updateUser(updated);
      setForm({ name: updated.name, password: '', confirmPassword: '' });
      setEditMode(false);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({ name: profile.name, password: '', confirmPassword: '' });
    setErrors({});
    setEditMode(false);
  };

  const formatDate = (d) => d
    ? new Date(d).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}><Spinner size={40} /></div>;
  }

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 640 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My Profile</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.87rem', marginTop: 4 }}>
          View and manage your personal account information
        </p>
      </div>

      {/* Profile card */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '28px 32px', marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
          <div style={{
            width: 68, height: 68, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '1.6rem', flexShrink: 0, boxShadow: '0 4px 14px var(--accent-glow)',
          }}>
            {profile?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{profile?.name}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.87rem', marginTop: 2 }}>{profile?.email}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Badge type={profile?.role}>{profile?.role}</Badge>
              <Badge type={profile?.status}>{profile?.status}</Badge>
            </div>
          </div>
          {!editMode && (
            <Button
              variant="secondary" size="sm"
              style={{ marginLeft: 'auto', flexShrink: 0 }}
              onClick={() => setEditMode(true)}
            >Edit Profile</Button>
          )}
        </div>

        {/* Non-editable info */}
        {!editMode && (
          <div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0,
              border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden',
            }}>
              {[
                { label: 'Full Name', value: profile?.name },
                { label: 'Email', value: profile?.email },
                { label: 'Role', value: <Badge type={profile?.role}>{profile?.role}</Badge> },
                { label: 'Status', value: <Badge type={profile?.status}>{profile?.status}</Badge> },
              ].map(({ label, value }, i) => (
                <div key={label} style={{
                  padding: '14px 18px',
                  background: i % 2 === 0 ? 'var(--bg-primary)' : 'transparent',
                  borderBottom: i < 2 ? '1px solid var(--border)' : 'none',
                  borderRight: i % 2 === 0 ? '1px solid var(--border)' : 'none',
                }}>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{value}</div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 12 }}>
              🔒 Your role cannot be changed from this page. Contact an admin if needed.
            </p>
          </div>
        )}

        {/* Edit form */}
        {editMode && (
          <form onSubmit={handleSave} noValidate>
            <div style={{
              background: 'var(--accent-light)', border: '1px solid var(--accent-glow)',
              borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 20,
              fontSize: '0.82rem', color: 'var(--accent)',
            }}>
              ✏️ You can update your display name and password. Your email and role are managed by admins.
            </div>

            <FormField label="Full Name" error={errors.name} required>
              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
                error={!!errors.name}
              />
            </FormField>

            <FormField label="Email Address" hint="Email cannot be changed here">
              <Input
                type="email"
                value={profile?.email}
                disabled
                style={{ opacity: 0.5 }}
              />
            </FormField>

            <FormField label="New Password" error={errors.password} hint="Leave blank to keep current password">
              <div style={{ position: 'relative' }}>
                <Input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter new password (optional)"
                  value={form.password}
                  onChange={handleChange}
                  error={!!errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem',
                  }}
                >{showPass ? 'Hide' : 'Show'}</button>
              </div>
            </FormField>

            {form.password && (
              <FormField label="Confirm Password" error={errors.confirmPassword}>
                <Input
                  type={showPass ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Repeat new password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  error={!!errors.confirmPassword}
                />
              </FormField>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <Button type="button" variant="ghost" onClick={handleCancel} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="primary" loading={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Audit section */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '24px 32px',
      }}>
        <h3 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 }}>
          Account History
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[
            { label: 'Account Created', value: formatDate(profile?.createdAt) },
            { label: 'Last Updated', value: formatDate(profile?.updatedAt) },
            {
              label: 'Created By',
              value: profile?.createdBy
                ? `${profile.createdBy.name} (${profile.createdBy.email})`
                : 'Self-registered',
            },
          ].map(({ label, value }, i, arr) => (
            <div key={label} style={{
              display: 'flex', gap: 16, padding: '12px 0',
              borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <span style={{ minWidth: 160, fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
