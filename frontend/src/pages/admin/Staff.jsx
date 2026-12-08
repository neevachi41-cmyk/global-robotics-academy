import React, { useEffect, useState } from 'react';
import { staffAPI } from '../../services/api';
import ImageInput from '../../components/admin/ImageInput';
import './shared.css';

const Staff = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    bio: '',
    imageUrl: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const response = await staffAPI.getAdminAll();
      setMembers(response.data);
    } catch (error) {
      console.error('Error loading GRA people:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        role: item.role || '',
        bio: item.bio || '',
        imageUrl: item.imageUrl || '',
        order: item.order || 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        role: '',
        bio: '',
        imageUrl: '',
        order: members.length + 1,
        isActive: true,
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, order: Number(formData.order) || 0 };
      if (editingItem) {
        await staffAPI.update(editingItem._id, payload);
      } else {
        await staffAPI.create(payload);
      }
      setShowModal(false);
      setEditingItem(null);
      loadMembers();
    } catch (error) {
      console.error('Error saving team member:', error);
      alert('Error saving team member. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this team member?')) return;
    try {
      await staffAPI.delete(id);
      loadMembers();
    } catch (error) {
      console.error('Error removing team member:', error);
      alert('Error removing team member. Please try again.');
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
    return <div className="admin-loading">Loading GRA people...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>GRA People (About Page Team)</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Person
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>Role</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member._id}>
                <td>
                  {member.imageUrl ? (
                    <img src={member.imageUrl} alt={member.name} className="gallery-preview" />
                  ) : (
                    <span className="no-preview">👤</span>
                  )}
                </td>
                <td>{member.name}</td>
                <td>{member.role}</td>
                <td>{member.order}</td>
                <td>
                  <span className={`status-badge ${member.isActive ? 'active' : 'inactive'}`}>
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn-edit" onClick={() => handleOpenModal(member)}>
                    ✏️ Edit
                  </button>
                  <button className="btn-delete" onClick={() => handleDelete(member._id)}>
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
              <h3>{editingItem ? 'Edit Person' : 'Add Person'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Role / Designation</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g., Founder & Robotics Mentor"
                />
              </div>
              <div className="form-group">
                <label>Short Bio</label>
                <textarea name="bio" rows={3} value={formData.bio} onChange={handleChange} />
              </div>
              <ImageInput
                label="Person Photo"
                value={formData.imageUrl}
                onChange={(imageUrl) => setFormData((prev) => ({ ...prev, imageUrl }))}
                placeholder="Upload headshot or paste URL"
              />
              <div className="form-row">
                <div className="form-group">
                  <label>Order</label>
                  <input type="number" name="order" value={formData.order} onChange={handleChange} min="0" />
                </div>
                <div className="form-group checkbox-group">
                  <label>
                    <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} />
                    Active
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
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

export default Staff;
