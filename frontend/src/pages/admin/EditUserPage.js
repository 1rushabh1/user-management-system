import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import { Button, Input, Select, FormField } from '../../components/common/FormElements';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const EditUserPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [originalUser, setOriginalUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'user', status: 'active', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await userService.getById(id);
        const u = res.data.user;
        setOriginalUser(u);
        setForm({ name: u.name, email: u.email, role: u.role, status: u.status, password: '' });
      } catch (err) {
        toast.error(err.response?.data?.message || 'User not found');
        navigate('/users');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id, navigate]);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password && form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const payload = { name: form.name, email: form.email, status: form.status };
      if (isAdmin) payload.role = form.role;
      if (form.password) payload.password = form.password;

      await userService.update(id, payload);
      toast.success('User updated successfully');
      navigate(`/users/${id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update user';
      if (msg.toLowerCase().includes('email')) setErrors({ email: msg });
      else toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}><Spinner size={40} /></div>;
  }

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 580 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <button
          onClick={() => navigate(`/users/${id}`)}
          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.87rem', cursor: 'pointer', marginBottom: 12, padding: 0 }}
        >← Back to User</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'var(--accent-light)', color: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '1.2rem', flexShrink: 0,
          }}>
            {originalUser?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Edit User</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.83rem', marginTop: 2 }}>
              {originalUser?.email} &nbsp;<Badge type={originalUser?.role}>{originalUser?.role}</Badge>
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px' }}>
        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Full Name" error={errors.name} required>
            <Input
              name="name"
              value={form.name}
              onChange={handleChange}
              error={!!errors.name}
            />
          </FormField>

          <FormField label="Email Address" error={errors.email} required>
            <Input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              error={!!errors.email}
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

          <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '1fr 1fr' : '1fr', gap: 16 }}>
            {isAdmin && (
              <FormField label="Role">
                <Select name="role" value={form.role} onChange={handleChange}>
                  <option value="user">User</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </Select>
              </FormField>
            )}
            <FormField label="Status">
              <Select name="status" value={form.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </FormField>
          </div>

          {!isAdmin && (
            <div style={{
              background: 'var(--warning-bg)', border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 20,
              fontSize: '0.82rem', color: 'var(--warning)',
            }}>
              ⚠️ As a Manager, you cannot change a user's role.
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <Link to={`/users/${id}`}><Button type="button" variant="ghost">Cancel</Button></Link>
            <Button type="submit" variant="primary" loading={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserPage;
