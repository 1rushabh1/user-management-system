import React, { useState, useEffect } from 'react';
import { Input, Select, Button } from '../../components/common/FormElements';
import Modal from '../../components/common/Modal';
import { userService } from '../../services/userService';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const UserForm = ({ isOpen, onClose, userId, onSuccess }) => {
  const { isAdmin } = useAuth();
  const isEdit = !!userId;

  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'user', status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (isEdit) {
        fetchUser();
      } else {
        setForm({ name: '', email: '', password: '', role: 'user', status: 'active' });
        setErrors({});
      }
    }
  }, [isOpen, userId]);

  const fetchUser = async () => {
    setFetching(true);
    try {
      const res = await userService.getById(userId);
      const u = res.data.user;
      setForm({ name: u.name, email: u.email, password: '', role: u.role, status: u.status });
    } catch {
      toast.error('Failed to load user');
      onClose();
    } finally {
      setFetching(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.name || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!isEdit && (!form.password || form.password.length < 6)) e.password = 'Password must be at least 6 characters';
    if (form.password && form.password.length > 0 && form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const payload = { name: form.name, email: form.email, role: form.role, status: form.status };
      if (form.password) payload.password = form.password;

      if (isEdit) {
        await userService.update(userId, payload);
        toast.success('User updated successfully');
      } else {
        payload.password = form.password;
        await userService.create(payload);
        toast.success('User created successfully');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(p => ({ ...p, [e.target.name]: '' }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit User' : 'Create New User'}>
      {fetching ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading user data...</div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Input label="Full Name" name="name" placeholder="John Doe" value={form.name} onChange={handleChange} error={errors.name} required />
          <Input label="Email Address" name="email" type="email" placeholder="john@example.com" value={form.email} onChange={handleChange} error={errors.email} required />
          <Input
            label={isEdit ? 'New Password (leave blank to keep)' : 'Password'}
            name="password" type="password" placeholder="••••••••"
            value={form.password} onChange={handleChange} error={errors.password}
            required={!isEdit}
          />

          {isAdmin && (
            <Select label="Role" name="role" value={form.role} onChange={handleChange} required>
              <option value="user">User</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </Select>
          )}

          <Select label="Status" name="status" value={form.status} onChange={handleChange} required>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Save Changes' : 'Create User'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default UserForm;
