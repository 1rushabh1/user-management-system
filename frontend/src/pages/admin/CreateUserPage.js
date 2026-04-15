import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService } from '../../services/userService';
import { Button, Input, Select, FormField } from '../../components/common/FormElements';
import toast from 'react-hot-toast';

const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  return Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const CreateUserPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'user', status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handleAutoGenerate = () => {
    const pwd = generatePassword();
    setForm(f => ({ ...f, password: pwd }));
    setShowPass(true);
    toast.success('Password generated — copy it now!', { duration: 4000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await userService.create(form);
      toast.success(`User "${form.name}" created successfully`);
      navigate('/users');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create user';
      if (msg.toLowerCase().includes('email')) setErrors({ email: msg });
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 580 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <button
          onClick={() => navigate('/users')}
          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.87rem', cursor: 'pointer', marginBottom: 12, padding: 0 }}
        >← Back to Users</button>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Create New User</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.87rem', marginTop: 4 }}>Add a new user account to the system</p>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '32px' }}>
        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Full Name" error={errors.name} required>
            <Input
              name="name"
              placeholder="e.g. Jane Smith"
              value={form.name}
              onChange={handleChange}
              error={!!errors.name}
            />
          </FormField>

          <FormField label="Email Address" error={errors.email} required>
            <Input
              type="email"
              name="email"
              placeholder="user@example.com"
              value={form.email}
              onChange={handleChange}
              error={!!errors.email}
            />
          </FormField>

          <FormField label="Password" error={errors.password} required>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <Input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  placeholder="Min. 6 characters"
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
              <Button type="button" variant="secondary" size="sm" onClick={handleAutoGenerate} style={{ whiteSpace: 'nowrap' }}>
                Auto Generate
              </Button>
            </div>
          </FormField>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <FormField label="Role">
              <Select name="role" value={form.role} onChange={handleChange}>
                <option value="user">User</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </Select>
            </FormField>
            <FormField label="Status">
              <Select name="status" value={form.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </FormField>
          </div>

          {/* Role description */}
          <div style={{
            background: 'var(--bg-primary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '12px 16px', marginBottom: 24, fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}>
            {form.role === 'admin' && '🛡️ Admin: Full access — can create, edit, delete users and assign roles.'}
            {form.role === 'manager' && '🧑‍💼 Manager: Can view and edit non-admin users, but cannot create or delete accounts.'}
            {form.role === 'user' && '👤 User: Can only view and edit their own profile.'}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <Link to="/users"><Button type="button" variant="ghost">Cancel</Button></Link>
            <Button type="submit" variant="primary" loading={loading}>
              {loading ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUserPage;
