import React, { useEffect, useState } from 'react';
import { testimonialsAPI } from '../../services/api';
import ImageInput from '../../components/admin/ImageInput';
import './shared.css';

const Testimonials = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    quote: '',
    imageUrl: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const response = await testimonialsAPI.getAdminAll();
      setItems(response.data);
    } catch (error) {
      console.error('Error loading testimonials:', error);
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
        quote: item.quote,
        imageUrl: item.imageUrl || '',
        order: item.order || 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        role: '',
        quote: '',
        imageUrl: '',
        order: items.length + 1,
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
        await testimonialsAPI.update(editingItem._id, payload);
      } else {
        await testimonialsAPI.create(payload);
      }
      setShowModal(false);
      setEditingItem(null);
      loadItems();
    } catch (error) {
      console.error('Error saving testimonial:', error);
      alert('Error saving testimonial. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      await testimonialsAPI.delete(id);
      loadItems();
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      alert('Error deleting testimonial. Please try again.');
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
    return <div className="admin-loading">Loading testimonials...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Testimonials (What People Say)</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Testimonial
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>Role</th>
              <th>Quote</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id}>
                <td>
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="gallery-preview" />
                  ) : (
                    <span className="no-preview">💬</span>
                  )}
                </td>
                <td>{item.name}</td>
                <td>{item.role}</td>
                <td style={{ maxWidth: '320px' }}>{item.quote}</td>
                <td>{item.order}</td>
                <td>
                  <span className={`status-badge ${item.isActive ? 'active' : 'inactive'}`}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn-edit" onClick={() => handleOpenModal(item)}>
                    ✏️ Edit
                  </button>
                  <button className="btn-delete" onClick={() => handleDelete(item._id)}>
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
              <h3>{editingItem ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Person Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Role / Institution</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g., Principal, Parent, Student"
                />
              </div>
              <div className="form-group">
                <label>Quote *</label>
                <textarea name="quote" rows={4} value={formData.quote} onChange={handleChange} required />
              </div>
              <ImageInput
                label="Person Photo"
                value={formData.imageUrl}
                onChange={(imageUrl) => setFormData((prev) => ({ ...prev, imageUrl }))}
                placeholder="Upload photo or paste image URL"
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

export default Testimonials;
