import React, { useEffect, useMemo, useState } from 'react';
import { statsAPI } from '../../services/api';
import { DEFAULT_STATS } from '../../data/defaultStats';
import AutoFitText from '../../components/AutoFitText';
import './shared.css';

const sortAdminStats = (list) => {
  if (!Array.isArray(list)) return [];
  return [...list]
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const activeA = a.item.isActive !== false ? 0 : 1;
      const activeB = b.item.isActive !== false ? 0 : 1;
      if (activeA !== activeB) return activeA - activeB;
      const orderA = Number.isFinite(Number(a.item.order)) ? Number(a.item.order) : a.idx + 1;
      const orderB = Number.isFinite(Number(b.item.order)) ? Number(b.item.order) : b.idx + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.idx - b.idx;
    })
    .map(({ item }) => item);
};

const Stats = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    number: '',
    label: '',
    order: 1,
    isActive: true,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const activeStats = useMemo(
    () => stats.filter((item) => item && item.isActive !== false),
    [stats]
  );

  const loadStats = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await statsAPI.getAdminAll();
      setStats(sortAdminStats(response.data));
    } catch (error) {
      console.error('Error loading stat boxes:', error);
      setApiError(
        'Unable to reach backend API. Showing default stat boxes in local preview mode (connect backend to save edits).'
      );
      setStats(
        DEFAULT_STATS.map((item, idx) => ({
          ...item,
          order: item.order ?? idx + 1,
          isActive: item.isActive !== false,
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        number: item.number,
        label: item.label,
        order: item.order ?? activeStats.length + 1,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        number: '',
        label: '',
        order: activeStats.length + 1,
        isActive: true,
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
    const payload = {
      ...formData,
      order: Number(formData.order) || activeStats.length + 1,
    };

    if (apiError && (!editingItem || !editingItem._id)) {
      setStats((prev) => {
        if (editingItem) {
          return sortAdminStats(
            prev.map((s) => (s === editingItem ? { ...s, ...payload } : s))
          );
        }
        return sortAdminStats([
          ...prev,
          { ...payload, _localId: `local-stat-${Date.now()}` },
        ]);
      });
      handleCloseModal();
      return;
    }

    try {
      if (editingItem && editingItem._id) {
        await statsAPI.update(editingItem._id, payload);
      } else {
        await statsAPI.create(payload);
      }

      handleCloseModal();
      await loadStats();
    } catch (error) {
      console.error('Error saving stat box:', error);
      alert('Error saving stat box. Please try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to deactivate "${item.number} ${item.label}"?`)) {
      return;
    }

    if (apiError && !item._id) {
      setStats((prev) => prev.filter((s) => s !== item));
      return;
    }

    if (!item._id) return;

    try {
      await statsAPI.delete(item._id);
      await loadStats();
    } catch (error) {
      console.error('Error deleting stat box:', error);
      alert('Error deleting stat box. Please try again.');
    }
  };

  const handleRestore = async (item) => {
    const nextOrder = activeStats.length + 1;

    if (apiError && !item._id) {
      setStats((prev) =>
        sortAdminStats(
          prev.map((s) => (s === item ? { ...s, isActive: true, order: nextOrder } : s))
        )
      );
      return;
    }

    if (!item._id) return;

    try {
      await statsAPI.update(item._id, {
        number: item.number,
        label: item.label,
        order: nextOrder,
        isActive: true,
      });
      await loadStats();
    } catch (error) {
      console.error('Error restoring stat box:', error);
      alert('Error restoring stat box. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  if (loading) {
    return <div className="admin-loading">Loading stat boxes...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Impact Stats Boxes Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Stat Box
        </button>
      </div>

      {apiError && (
        <div
          style={{
            marginBottom: '20px',
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: '#fff3cd',
            color: '#856404',
            border: '1px solid #ffeeba',
          }}
        >
          {apiError}
        </div>
      )}

      {activeStats.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <strong
            style={{
              display: 'block',
              marginBottom: '10px',
              fontSize: '14px',
              color: '#334155',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Live Impact Stats Boxes Preview (Auto-Fit Font Size)
          </strong>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '14px',
            }}
          >
            {activeStats.map((stat, idx) => (
              <div
                key={stat._id || stat._localId || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '16px 18px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: '0 0 96px',
                    width: '96px',
                    minWidth: 0,
                    overflow: 'hidden',
                  }}
                >
                  <AutoFitText
                    maxPx={26}
                    minPx={11}
                    style={{
                      fontWeight: '800',
                      color: '#0096B9',
                      lineHeight: '1.1',
                    }}
                  >
                    {stat.number}
                  </AutoFitText>
                </div>
                <div
                  style={{
                    width: '1px',
                    height: '28px',
                    background: '#e2e8f0',
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    lineHeight: '1.3',
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Number / Value</th>
              <th>Label</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((stat, index) => {
              const isActive = stat.isActive !== false;
              return (
                <tr key={stat._id || stat._localId || index}>
                  <td>{stat.order ?? index + 1}</td>
                  <td style={{ maxWidth: '160px' }}>
                    <div style={{ width: '130px', maxWidth: '100%', overflow: 'hidden' }}>
                      <AutoFitText
                        maxPx={18}
                        minPx={11}
                        style={{ fontWeight: '800', color: '#0096B9' }}
                      >
                        {stat.number}
                      </AutoFitText>
                    </div>
                  </td>
                  <td>{stat.label}</td>
                  <td>
                    <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-edit"
                      onClick={() => handleOpenModal(stat)}
                    >
                      ✏️ Edit
                    </button>
                    {isActive ? (
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(stat)}
                      >
                        🗑️ Delete
                      </button>
                    ) : (
                      <button
                        className="btn-edit"
                        onClick={() => handleRestore(stat)}
                      >
                        ♻️ Restore
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Stat Box' : 'Add Stat Box'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="stat-number">Number / Value *</label>
                <input
                  id="stat-number"
                  type="text"
                  name="number"
                  autoComplete="off"
                  value={formData.number}
                  onChange={handleChange}
                  placeholder="e.g., 5,000+"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="stat-label">Label *</label>
                <input
                  id="stat-label"
                  type="text"
                  name="label"
                  autoComplete="off"
                  value={formData.label}
                  onChange={handleChange}
                  placeholder="e.g., Students Trained"
                  required
                />
              </div>

              <div className="form-group">
                <span className="form-label-heading" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>Live Stat Box Preview</span>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px 20px',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    minWidth: 0,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      flex: '0 0 110px',
                      width: '110px',
                      minWidth: 0,
                      overflow: 'hidden',
                    }}
                  >
                    <AutoFitText
                      maxPx={28}
                      minPx={11}
                      style={{
                        fontWeight: '800',
                        color: '#0096B9',
                        lineHeight: '1.1',
                      }}
                    >
                      {formData.number || '5,000+'}
                    </AutoFitText>
                  </div>
                  <div
                    style={{
                      width: '1px',
                      height: '30px',
                      background: '#cbd5e1',
                      flexShrink: 0,
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#334155',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      lineHeight: '1.3',
                    }}
                  >
                    {formData.label || 'Students Trained'}
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="stat-order">Order</label>
                  <input
                    id="stat-order"
                    type="number"
                    name="order"
                    autoComplete="off"
                    value={formData.order}
                    onChange={handleChange}
                    min="1"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="stat-active">
                    <input
                      id="stat-active"
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                    />
                    Active
                  </label>
                </div>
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

export default Stats;
