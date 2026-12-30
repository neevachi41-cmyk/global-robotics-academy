import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { useToast } from '../../components/ToastProvider.jsx';
import './shared.css';

const Users = () => {
  const toast = useToast();
  const [admins, setAdmins] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'admin',
  });

  // 2FA setup state
  const [twoFaSetup, setTwoFaSetup] = useState(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [disablePassword, setDisablePassword] = useState('');
  const [twoFaBusy, setTwoFaBusy] = useState(false);

  useEffect(() => {
    loadAdmins();
    adminAPI.getMe().then((res) => setMe(res.data)).catch(() => {});
  }, []);

  const handleStart2FA = async () => {
    setTwoFaBusy(true);
    try {
      const res = await adminAPI.setup2FA();
      setTwoFaSetup(res.data);
      setBackupCodes([]);
      toast.info('Scan the QR code in Google Authenticator / Authy, then enter the 6-digit code.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start 2FA setup.');
    } finally {
      setTwoFaBusy(false);
    }
  };

  const handleEnable2FA = async (e) => {
    e.preventDefault();
    setTwoFaBusy(true);
    try {
      const res = await adminAPI.enable2FA(twoFaCode.trim());
      setMe((prev) => ({ ...prev, twoFactorEnabled: true }));
      setBackupCodes(res.data.backupCodes || []);
      setTwoFaSetup(null);
      setTwoFaCode('');
      toast.success('2-Factor Authentication is now active on your account!');
      loadAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid 6-digit code.');
    } finally {
      setTwoFaBusy(false);
    }
  };

  const handleDisable2FA = async (e) => {
    e.preventDefault();
    setTwoFaBusy(true);
    try {
      await adminAPI.disable2FA(disablePassword);
      setMe((prev) => ({ ...prev, twoFactorEnabled: false }));
      setDisablePassword('');
      setBackupCodes([]);
      toast.warning('2-Factor Authentication disabled.');
      loadAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect password.');
    } finally {
      setTwoFaBusy(false);
    }
  };

  const loadAdmins = async () => {
    try {
      const response = await adminAPI.getAll();
      setAdmins(response.data);
    } catch (error) {
      console.error('Error loading admins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        username: item.username,
        email: item.email,
        password: '',
        role: item.role || 'admin',
      });
    } else {
      setEditingItem(null);
      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'admin',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData };
      if (!data.password && editingItem) {
        delete data.password;
      }

      if (editingItem) {
        await adminAPI.update(editingItem._id, data);
      } else {
        await adminAPI.create(data);
      }

      handleCloseModal();
      loadAdmins();
    } catch (error) {
      console.error('Error saving admin:', error);
      alert('Error saving admin. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this admin user?')) return;

    try {
      await adminAPI.delete(id);
      loadAdmins();
    } catch (error) {
      console.error('Error deleting admin:', error);
      alert('Error deleting admin. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  if (loading) {
    return <div className="admin-loading">Loading admin users...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Admin Users Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Admin
        </button>
      </div>

      <div
        style={{
          marginBottom: '22px',
          padding: '20px 24px',
          borderRadius: '14px',
          background: '#f8fafc',
          border: '1px solid #cbd5e1',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ margin: '0 0 4px', color: '#0f172a' }}>🔐 Two-Factor Authentication (2FA)</h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
              Protect your admin account even if your password is compromised. Status:{' '}
              <strong style={{ color: me?.twoFactorEnabled ? '#16a34a' : '#d97706' }}>
                {me?.twoFactorEnabled ? 'Enabled (Protected)' : 'Not Enabled'}
              </strong>
            </p>
          </div>
          {!me?.twoFactorEnabled && !twoFaSetup && (
            <button type="button" className="btn-primary" onClick={handleStart2FA} disabled={twoFaBusy}>
              {twoFaBusy ? 'Generating...' : 'Enable 2FA (Authenticator App)'}
            </button>
          )}
        </div>

        {twoFaSetup && (
          <div style={{ marginTop: '16px', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
            <img
              src={twoFaSetup.qrUrl}
              alt="2FA QR Code"
              style={{ width: '170px', height: '170px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', padding: '8px' }}
            />
            <form onSubmit={handleEnable2FA} style={{ flex: '1 1 260px', display: 'grid', gap: '10px' }}>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155' }}>
                1. Scan this QR code in <strong>Google Authenticator</strong> or <strong>Authy</strong>.<br />
                Manual key: <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px' }}>{twoFaSetup.secret}</code>
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input
                  id="admin-2fa-code"
                  name="twoFaCode"
                  type="text"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit code"
                  value={twoFaCode}
                  onChange={(e) => setTwoFaCode(e.target.value)}
                  required
                  style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '180px' }}
                />
                <button type="submit" className="btn-primary" disabled={twoFaBusy}>
                  Verify &amp; Activate 2FA
                </button>
                <button type="button" className="btn-secondary" onClick={() => setTwoFaSetup(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {backupCodes.length > 0 && (
          <div style={{ marginTop: '14px', padding: '12px 16px', borderRadius: '10px', background: '#fef3c7', border: '1px solid #fcd34d' }}>
            <strong style={{ color: '#92400e', display: 'block', marginBottom: '6px' }}>
              Save these one-time backup recovery codes somewhere safe:
            </strong>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {backupCodes.map((c) => (
                <code key={c} style={{ background: '#ffffff', padding: '4px 10px', borderRadius: '6px', fontWeight: 700, border: '1px solid #fde68a' }}>
                  {c}
                </code>
              ))}
            </div>
          </div>
        )}

        {me?.twoFactorEnabled && (
          <form onSubmit={handleDisable2FA} style={{ marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              id="admin-2fa-disable-password"
              name="disablePassword"
              type="password"
              autoComplete="current-password"
              placeholder="Current password to disable 2FA"
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              required
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', minWidth: '220px' }}
            />
            <button type="submit" className="btn-delete" disabled={twoFaBusy}>
              Disable 2FA
            </button>
          </form>
        )}
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin._id}>
                <td>{admin.username}</td>
                <td>{admin.email}</td>
                <td>
                  <span className={`role-badge ${admin.role}`}>
                    {admin.role === 'super-admin' ? '👑 Super Admin' : '👤 Admin'}
                  </span>
                </td>
                <td>{new Date(admin.createdAt).toLocaleDateString()}</td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => handleOpenModal(admin)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(admin._id)}
                  >
                    🗑️ Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Admin' : 'Add Admin'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="admin-user-username">Username *</label>
                <input
                  id="admin-user-username"
                  type="text"
                  name="username"
                  autoComplete="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-user-email">Email *</label>
                <input
                  id="admin-user-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-user-password">Password {editingItem ? '(leave blank to keep current)' : '*'}</label>
                <input
                  id="admin-user-password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editingItem}
                  minLength={6}
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-user-role">Role *</label>
                <select
                  id="admin-user-role"
                  name="role"
                  autoComplete="off"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="super-admin">Super Admin</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingItem ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
