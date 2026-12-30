import React, { useEffect, useState } from 'react';
import { slidesAPI } from '../../services/api';
import { DEFAULT_HERO_SLIDES, DEFAULT_MOMENTUM_SLIDES } from '../../data/defaultSlides';
import ImageInput from '../../components/admin/ImageInput';
import './shared.css';

const SECTION_LABELS = {
  hero: 'Hero Slideshow',
  momentum: 'Stats Slideshow',
};

const Slideshows = () => {
  const [slides, setSlides] = useState([]);
  const [activeSection, setActiveSection] = useState('all');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    section: 'hero',
    title: '',
    alt: '',
    imageUrl: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadSlides();
  }, []);

  const loadSlides = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await slidesAPI.getAdminAll();
      setSlides(response.data);
    } catch (error) {
      console.error('Error loading slideshows:', error);
      setApiError('Unable to reach backend API. Showing default slideshow images (connect backend to save edits).');
      setSlides([...DEFAULT_HERO_SLIDES, ...DEFAULT_MOMENTUM_SLIDES]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item && !item._id) {
      alert('Backend API is not connected. Start/configure the backend server to edit slides.');
      return;
    }

    if (item) {
      setEditingItem(item);
      setFormData({
        section: item.section,
        title: item.title || '',
        alt: item.alt || '',
        imageUrl: item.imageUrl || '',
        order: item.order ?? 0,
        isActive: item.isActive !== false,
      });
    } else {
      const defaultSection = activeSection === 'momentum' ? 'momentum' : 'hero';
      const sectionCount = slides.filter((s) => s.section === defaultSection).length;
      setEditingItem(null);
      setFormData({
        section: defaultSection,
        title: '',
        alt: '',
        imageUrl: '',
        order: sectionCount + 1,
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
        alt: formData.alt || formData.title,
        order: Number(formData.order) || 0,
      };

      if (editingItem) {
        await slidesAPI.update(editingItem._id, payload);
      } else {
        await slidesAPI.create(payload);
      }

      handleCloseModal();
      loadSlides();
    } catch (error) {
      console.error('Error saving slide:', error);
      alert('Error saving slide. Please try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!item._id) return;
    if (!window.confirm(`Are you sure you want to deactivate "${item.title || 'this slide'}"?`)) return;

    try {
      await slidesAPI.delete(item._id);
      loadSlides();
    } catch (error) {
      console.error('Error deleting slide:', error);
      alert('Error deleting slide. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const filteredSlides = activeSection === 'all'
    ? slides
    : slides.filter((s) => s.section === activeSection);

  if (loading) {
    return <div className="admin-loading">Loading slideshow images...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Slideshow Boxes Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Slide Image
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: 'All Slideshows' },
          { key: 'hero', label: 'Hero Slideshow (Home)' },
          { key: 'momentum', label: 'Stats Slideshow (Home)' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={activeSection === tab.key ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveSection(tab.key)}
          >
            {tab.label}
          </button>
        ))}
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
              <th>Preview</th>
              <th>Section</th>
              <th>Title / Alt</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSlides.map((slide, index) => (
              <tr key={slide._id || `${slide.section}-${index}`}>
                <td>
                  <img src={slide.imageUrl} alt={slide.alt || slide.title} className="gallery-preview" />
                </td>
                <td>{SECTION_LABELS[slide.section] || slide.section}</td>
                <td>{slide.title || slide.alt || '-'}</td>
                <td>{slide.order ?? index + 1}</td>
                <td>
                  <span className={`status-badge ${slide.isActive !== false ? 'active' : 'inactive'}`}>
                    {slide.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn-edit" onClick={() => handleOpenModal(slide)}>
                    ✏️ Edit
                  </button>
                  {slide._id && (
                    <button className="btn-delete" onClick={() => handleDelete(slide)}>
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
              <h3>{editingItem ? 'Edit Slide Image' : 'Add Slide Image'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="slide-section">Slideshow Section *</label>
                <select id="slide-section" name="section" autoComplete="off" value={formData.section} onChange={handleChange} required>
                  <option value="hero">Hero Slideshow (Home)</option>
                  <option value="momentum">Stats Slideshow (Home)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="slide-title">Title / Caption</label>
                <input
                  id="slide-title"
                  type="text"
                  name="title"
                  autoComplete="off"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Robot Competition 1"
                />
              </div>
              <div className="form-group">
                <label htmlFor="slide-alt">Image Alt Text</label>
                <input
                  id="slide-alt"
                  type="text"
                  name="alt"
                  autoComplete="off"
                  value={formData.alt}
                  onChange={handleChange}
                  placeholder="Accessible description of image"
                />
              </div>
              <ImageInput
                label="Slide Image"
                value={formData.imageUrl}
                onChange={(imageUrl) => setFormData((prev) => ({ ...prev, imageUrl }))}
                required
              />
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="slide-order">Order</label>
                  <input
                    id="slide-order"
                    type="number"
                    name="order"
                    autoComplete="off"
                    value={formData.order}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="slide-active">
                    <input
                      id="slide-active"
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

export default Slideshows;
