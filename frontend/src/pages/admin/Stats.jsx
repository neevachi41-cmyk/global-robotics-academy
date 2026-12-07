import React, { useEffect, useState } from 'react';
import { statsAPI } from '../../services/api';
import { DEFAULT_STATS } from '../../data/defaultStats';
import './shared.css';

const Stats = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    number: '',
    label: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await statsAPI.getAdminAll();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stat boxes:', error);
      setApiError('Unable to reach backend API. Showing default stat boxes (connect backend to save edits).');
      setStats(DEFAULT_STATS);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item && !item._id) {
      alert('Backend API is not connected. Start/configure the backend server to edit stat boxes.');
      return;
    }

    if (item) {
      setEditingItem(item);
      setFormData({
        number: item.number,
        label: item.label,
        order: item.order ?? 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        number: '',
        label: '',
        order: stats.length + 1,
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
    try {
      const payload = {
        ...formData,
        order: Number(formData.order) || 0,
      };

      if (editingItem) {
        await statsAPI.update(editingItem._id, payload);
      } else {
        await statsAPI.create(payload);
      }

      handleCloseModal();
      loadStats();
    } catch (error) {
      console.error('Error saving stat box:', error);
      alert('Error saving stat box. Please try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!item._id) return;
    if (!window.confirm(`Are you sure you want to deactivate "${item.number} ${item.label}"?`)) return;

    try {
      await statsAPI.delete(item._id);
      loadStats();
    } catch (error) {
      console.error('Error deleting stat box:', error);
      alert('Error deleting stat box. Please try again.');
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
            {stats.map((stat, index) => (
              <tr key={stat._id || index}>
                <td>{stat.order ?? index + 1}</td>
                <td><strong>{stat.number}</strong></td>
                <td>{stat.label}</td>
                <td>
                  <span className={`status-badge ${stat.isActive !== false ? 'active' : 'inactive'}`}>
                    {stat.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => handleOpenModal(stat)}
                  >
                    ✏️ Edit
                  </button>
                  {stat._id && (
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(stat)}
                    >
                      🗑️ Delete
                    </button>
                  )}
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
              <h3>{editingItem ? 'Edit Stat Box' : 'Add Stat Box'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Number / Value *</label>
                <input
                  type="text"
                  name="number"
                  value={formData.number}
                  onChange={handleChange}
                  placeholder="e.g., 5,000+"
                  required
                />
              </div>
              <div className="form-group">
                <label>Label *</label>
                <input
                  type="text"
                  name="label"
                  value={formData.label}
                  onChange={handleChange}
                  placeholder="e.g., Students Trained"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Order</label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label>
                    <input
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
