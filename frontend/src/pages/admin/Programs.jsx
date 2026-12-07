import React, { useEffect, useState } from 'react';
import { programsAPI } from '../../services/api';
import { DEFAULT_PROGRAMS } from '../../data/defaultPrograms';
import './shared.css';

const ICON_OPTIONS = [
  { value: 'fa-solid fa-robot', label: 'Robot' },
  { value: 'fa-solid fa-helicopter', label: 'Drone' },
  { value: 'fa-solid fa-laptop-code', label: 'AI & Coding' },
  { value: 'fa-solid fa-lightbulb', label: 'Innovation' },
  { value: 'fa-solid fa-gears', label: 'Automation / Gears' },
  { value: 'fa-solid fa-users', label: 'Team Training' },
  { value: 'fa-solid fa-microchip', label: 'Electronics / Chip' },
  { value: 'fa-solid fa-trophy', label: 'Competition / Trophy' },
];

const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Robotics',
    duration: '',
    ageGroup: '',
    skillLevel: '',
    icon: 'fa-solid fa-robot',
    features: '',
    prerequisites: '',
    learningOutcomes: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await programsAPI.getAdminAll();
      setPrograms(response.data);
    } catch (error) {
      console.error('Error loading programs:', error);
      setApiError('Unable to reach backend API. Showing default program boxes (connect backend to save edits).');
      setPrograms(DEFAULT_PROGRAMS);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item && !item._id) {
      alert('Backend API is not connected. Start/configure the backend server to edit programs.');
      return;
    }

    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name || item.title || '',
        description: item.description || '',
        category: item.category || 'Robotics',
        duration: item.duration || '',
        ageGroup: item.ageGroup || '',
        skillLevel: item.skillLevel || '',
        icon: item.icon || 'fa-solid fa-robot',
        features: Array.isArray(item.features) ? item.features.join(', ') : '',
        prerequisites: Array.isArray(item.prerequisites) ? item.prerequisites.join(', ') : '',
        learningOutcomes: Array.isArray(item.learningOutcomes) ? item.learningOutcomes.join(', ') : '',
        order: item.order ?? 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        description: '',
        category: 'Robotics',
        duration: '',
        ageGroup: '',
        skillLevel: '',
        icon: 'fa-solid fa-robot',
        features: '',
        prerequisites: '',
        learningOutcomes: '',
        order: programs.length + 1,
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
      const splitList = (val) => val.split(',').map((s) => s.trim()).filter(Boolean);
      const data = {
        ...formData,
        order: Number(formData.order) || 0,
        features: splitList(formData.features),
        prerequisites: splitList(formData.prerequisites),
        learningOutcomes: splitList(formData.learningOutcomes),
      };

      if (editingItem) {
        await programsAPI.update(editingItem._id, data);
      } else {
        await programsAPI.create(data);
      }

      handleCloseModal();
      loadPrograms();
    } catch (error) {
      console.error('Error saving program:', error);
      alert('Error saving program. Please try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!item._id) return;
    if (!window.confirm(`Are you sure you want to deactivate "${item.name || item.title}"?`)) return;

    try {
      await programsAPI.delete(item._id);
      loadPrograms();
    } catch (error) {
      console.error('Error deleting program:', error);
      alert('Error deleting program. Please try again.');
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
    return <div className="admin-loading">Loading programs...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Programs Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Program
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
              <th>Icon</th>
              <th>Name</th>
              <th>Category</th>
              <th>Duration</th>
              <th>Age Group</th>
              <th>Skill Level</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {programs.map((program, idx) => (
              <tr key={program._id || program.id || idx}>
                <td>
                  <i className={program.icon || 'fa-solid fa-robot'} style={{ color: '#0096B9', fontSize: '1.2rem' }}></i>
                </td>
                <td><strong>{program.name || program.title}</strong></td>
                <td>{program.category}</td>
                <td>{program.duration || '-'}</td>
                <td>{program.ageGroup || '-'}</td>
                <td>{program.skillLevel || '-'}</td>
                <td>{program.order ?? idx + 1}</td>
                <td>
                  <span className={`status-badge ${program.isActive !== false ? 'active' : 'inactive'}`}>
                    {program.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => handleOpenModal(program)}
                  >
                    ✏️ Edit
                  </button>
                  {program._id && (
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(program)}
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
              <h3>{editingItem ? 'Edit Program' : 'Add Program'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Program Title *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Robotics Competition Preparation"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category Badge *</label>
                  <input
                    type="text"
                    name="category"
                    list="program-categories"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g., Robotics"
                    required
                  />
                  <datalist id="program-categories">
                    <option value="Robotics" />
                    <option value="Drone" />
                    <option value="AI & Coding" />
                    <option value="Innovation" />
                    <option value="Advanced Robotics" />
                    <option value="Team Training" />
                  </datalist>
                </div>
                <div className="form-group">
                  <label>Icon (Font Awesome)</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <select name="icon" value={formData.icon} onChange={handleChange} style={{ flex: 1 }}>
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <span
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '8px',
                        background: '#E1F5FE',
                        color: '#0096B9',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        flexShrink: 0,
                      }}
                    >
                      <i className={formData.icon}></i>
                    </span>
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g., 6-12 months"
                  />
                </div>
                <div className="form-group">
                  <label>Age Group</label>
                  <input
                    type="text"
                    name="ageGroup"
                    value={formData.ageGroup}
                    onChange={handleChange}
                    placeholder="e.g., 10-18 years"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Skill Level</label>
                <input
                  type="text"
                  name="skillLevel"
                  value={formData.skillLevel}
                  onChange={handleChange}
                  placeholder="e.g., Beginner to Advanced"
                />
              </div>
              <div className="form-group">
                <label>Feature Tags (comma-separated)</label>
                <textarea
                  name="features"
                  value={formData.features}
                  onChange={handleChange}
                  rows={3}
                  placeholder="e.g., Mechanical Design, Electronics & Circuits, Programming & Logic"
                />
              </div>
              <div className="form-group">
                <label>Prerequisites (comma-separated, optional)</label>
                <textarea
                  name="prerequisites"
                  value={formData.prerequisites}
                  onChange={handleChange}
                  rows={2}
                  placeholder="e.g., Basic programming, Math skills"
                />
              </div>
              <div className="form-group">
                <label>Learning Outcomes (comma-separated, optional)</label>
                <textarea
                  name="learningOutcomes"
                  value={formData.learningOutcomes}
                  onChange={handleChange}
                  rows={2}
                  placeholder="e.g., Python programming, Robot building"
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

export default Programs;
