import React, { useEffect, useState } from 'react';
import { pathwayAPI } from '../../services/api';
import { DEFAULT_PATHWAY_STEPS } from '../../data/defaultPathway';
import './shared.css';

const Pathway = () => {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    phase: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadPathway();
  }, []);

  const loadPathway = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await pathwayAPI.getAdminAll();
      setSteps(response.data);
    } catch (error) {
      console.error('Error loading pathway boxes:', error);
      setApiError('Unable to reach backend API. Showing default pathway boxes (connect backend to save edits).');
      setSteps(DEFAULT_PATHWAY_STEPS);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item && !item._id) {
      alert('Backend API is not connected. Start/configure the backend server to edit pathway boxes.');
      return;
    }

    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        description: item.description,
        phase: item.phase || '',
        order: item.order ?? 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        description: '',
        phase: '',
        order: steps.length + 1,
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
        await pathwayAPI.update(editingItem._id, payload);
      } else {
        await pathwayAPI.create(payload);
      }

      handleCloseModal();
      loadPathway();
    } catch (error) {
      console.error('Error saving pathway box:', error);
      alert('Error saving pathway box. Please try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!item._id) return;
    if (!window.confirm(`Are you sure you want to deactivate "${item.title}"?`)) return;

    try {
      await pathwayAPI.delete(item._id);
      loadPathway();
    } catch (error) {
      console.error('Error deleting pathway box:', error);
      alert('Error deleting pathway box. Please try again.');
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
    return <div className="admin-loading">Loading pathway boxes...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Pathway Boxes Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Pathway Box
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
              <th>Title</th>
              <th>Description</th>
              <th>Phase</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step, index) => (
              <tr key={step._id || index}>
                <td>{step.order ?? index + 1}</td>
                <td><strong>{step.title}</strong></td>
                <td>{step.description}</td>
                <td>{step.phase || '-'}</td>
                <td>
                  <span className={`status-badge ${step.isActive !== false ? 'active' : 'inactive'}`}>
                    {step.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => handleOpenModal(step)}
                  >
                    ✏️ Edit
                  </button>
                  {step._id && (
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(step)}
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
              <h3>{editingItem ? 'Edit Pathway Box' : 'Add Pathway Box'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., LEARN"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Short description shown inside the box"
                  required
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label>Phase (Optional)</label>
                <input
                  type="text"
                  name="phase"
                  value={formData.phase}
                  onChange={handleChange}
                  placeholder="e.g., FOUNDATION"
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

export default Pathway;
