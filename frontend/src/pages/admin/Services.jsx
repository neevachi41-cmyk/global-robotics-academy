import React, { useEffect, useRef, useState } from 'react';
import { servicesAPI } from '../../services/api';
import {
  DEFAULT_SERVICES,
  DEFAULT_SERVICE_ICONS,
  SERVICE_HUB_POSITIONS,
} from '../../data/defaultServices';
import ImageEditorModal from '../../components/admin/ImageEditorModal';
import './shared.css';

const BUILTIN_ICON_CHOICES = [
  { key: 'society', label: 'Residential', src: DEFAULT_SERVICE_ICONS.society },
  { key: 'competition-training', label: 'Competition', src: DEFAULT_SERVICE_ICONS['competition-training'] },
  { key: 'online-workshops', label: 'Workshops', src: DEFAULT_SERVICE_ICONS['online-workshops'] },
  { key: 'guidance', label: '1:1 Classes', src: DEFAULT_SERVICE_ICONS.guidance },
  { key: 'campus-management', label: 'Campus Arena', src: DEFAULT_SERVICE_ICONS['campus-management'] },
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

const EMPTY_FORM = {
  slug: '',
  title: '',
  subtitle: '',
  description: '',
  bulletsText: '',
  image: '',
  link: '/programs',
  ctaText: '',
  positionClass: '',
  order: 1,
  isActive: true,
};

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [uploadingModalImg, setUploadingModalImg] = useState(false);

  // Quick row file-upload target
  const rowFileInputRef = useRef(null);
  const modalFileInputRef = useRef(null);
  const [quickUploadTarget, setQuickUploadTarget] = useState(null);
  const [busyServiceId, setBusyServiceId] = useState(null);

  // Image Crop / Zoom Editor state:
  // mode: 'row' (saves directly to service box) | 'modal' (updates formData.image)
  const [imageEditorState, setImageEditorState] = useState(null);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const response = await servicesAPI.getAdminAll();
      if (Array.isArray(response.data)) {
        setServices(response.data);
        setOfflineMode(false);
      } else {
        setServices(DEFAULT_SERVICES);
      }
    } catch (error) {
      console.warn('Services API unreachable, falling back to default services:', error);
      setServices(DEFAULT_SERVICES);
      setOfflineMode(true);
    } finally {
      setLoading(false);
    }
  };

  const getPositionLabel = (positionClass, index) => {
    const exact = SERVICE_HUB_POSITIONS.find((pos) => pos.value === positionClass);
    if (exact) return exact.label;
    if (index < SERVICE_HUB_POSITIONS.length) {
      return `Auto (${SERVICE_HUB_POSITIONS[index].label})`;
    }
    return 'Extra Card Row';
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        slug: item.slug || '',
        title: item.title || '',
        subtitle: item.subtitle || '',
        description: item.description || '',
        bulletsText: Array.isArray(item.bullets) ? item.bullets.join('\n') : '',
        image: item.image || '',
        link: item.link || '/programs',
        ctaText: item.ctaText || '',
        positionClass: item.positionClass || '',
        order: item.order ?? 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      const nextSlot =
        services.length < SERVICE_HUB_POSITIONS.length
          ? SERVICE_HUB_POSITIONS[services.length].value
          : '';
      setFormData({
        ...EMPTY_FORM,
        positionClass: nextSlot,
        order: services.length + 1,
      });
    }
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleModalFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingModalImg(true);
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      setImageEditorState({
        mode: 'modal',
        imageSrc: rawDataUrl,
        title: formData.title || 'Service Box Image',
        isUploadFlow: true,
      });
    } catch (error) {
      console.error('Image upload error:', error);
      alert('Could not read this image. Please try another file or paste an image URL.');
    } finally {
      setUploadingModalImg(false);
      e.target.value = '';
    }
  };

  // Quick Change / Upload Image directly from a table row
  const triggerQuickRowUpload = (service) => {
    setQuickUploadTarget(service);
    rowFileInputRef.current?.click();
  };

  const handleQuickRowFileChange = async (e) => {
    const file = e.target.files?.[0];
    const target = quickUploadTarget;
    e.target.value = '';
    setQuickUploadTarget(null);
    if (!file || !target) return;

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      setImageEditorState({
        mode: 'row',
        service: target,
        imageSrc: rawDataUrl,
        title: target.title || 'Service Box Image',
        isUploadFlow: true,
      });
    } catch (error) {
      console.error('Quick image change error:', error);
      alert('Failed to read image file. Please try again.');
    }
  };

  const persistImageChange = async (service, nextImage) => {
    const isLocalFallback = String(service._id || '').startsWith('default-') || offlineMode;
    if (isLocalFallback) {
      setServices((prev) =>
        prev.map((item) => (item._id === service._id ? { ...item, image: nextImage } : item))
      );
      return;
    }

    const response = await servicesAPI.update(service._id, {
      ...service,
      image: nextImage,
    });
    setServices((prev) =>
      prev.map((item) => (item._id === service._id ? response.data : item))
    );
  };

  const handleQuickRemoveImage = async (service) => {
    if (!service.image) return;
    if (!window.confirm(`Remove the image from "${service.title}"?`)) return;

    setBusyServiceId(service._id);
    try {
      await persistImageChange(service, '');
    } catch (error) {
      console.error('Error removing image:', error);
      alert('Error removing box image. Please try again.');
    } finally {
      setBusyServiceId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      slug: formData.slug.trim(),
      title: formData.title.trim(),
      subtitle: formData.subtitle.trim(),
      description: formData.description.trim(),
      bullets: formData.bulletsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      image: formData.image || '',
      link: formData.link.trim() || '/programs',
      ctaText: formData.ctaText.trim(),
      positionClass: formData.positionClass,
      order: Number(formData.order) || 0,
      isActive: formData.isActive,
    };

    try {
      const isLocalEdit =
        offlineMode || (editingItem && String(editingItem._id || '').startsWith('default-'));

      if (isLocalEdit) {
        if (editingItem) {
          setServices((prev) =>
            prev.map((item) => (item._id === editingItem._id ? { ...item, ...payload } : item))
          );
        } else {
          setServices((prev) => [...prev, { ...payload, _id: `local-${Date.now()}` }]);
        }
      } else if (editingItem) {
        await servicesAPI.update(editingItem._id, payload);
        await loadServices();
      } else {
        await servicesAPI.create(payload);
        await loadServices();
      }

      setShowModal(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving service box:', error);
      alert('Error saving service box. Please try again.');
    }
  };

  const handleDelete = async (service) => {
    if (!window.confirm(`Delete "${service.title}" from Our Services?`)) return;
    try {
      const isLocal = offlineMode || String(service._id || '').startsWith('default-');
      if (isLocal) {
        setServices((prev) => prev.filter((item) => item._id !== service._id));
      } else {
        await servicesAPI.delete(service._id);
        await loadServices();
      }
    } catch (error) {
      console.error('Error deleting service box:', error);
      alert('Error deleting service box. Please try again.');
    }
  };

  const restoreDefaultIconInModal = () => {
    const key = formData.slug && DEFAULT_SERVICE_ICONS[formData.slug] ? formData.slug : 'society';
    setFormData((prev) => ({ ...prev, image: DEFAULT_SERVICE_ICONS[key] }));
  };

  if (loading) {
    return <div className="admin-loading">Loading Our Services boxes...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h2>Our Services Boxes</h2>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '0.92rem' }}>
            Manage the service cards in the &ldquo;Our Services&rdquo; hub section — upload, crop/edit, change, or remove box images.
          </p>
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Service Box
        </button>
      </div>

      {offlineMode && (
        <div
          style={{
            background: '#fff3cd',
            color: '#856404',
            border: '1px solid #ffeeba',
            borderRadius: '8px',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '0.9rem',
          }}
        >
          Backend API is currently unreachable — showing default service boxes in preview mode. Start the backend server to persist changes to MongoDB.
        </div>
      )}

      {/* Hidden file input for quick row "Change Image" action */}
      <input
        ref={rowFileInputRef}
        id="srv-row-file"
        name="serviceRowFile"
        type="file"
        accept="image/*"
        aria-label="Quick upload service image"
        onChange={handleQuickRowFileChange}
        style={{ display: 'none' }}
      />

      {services.length === 0 ? (
        <div className="empty-state">
          <p>No service boxes found. Click &ldquo;Add Service Box&rdquo; to create one.</p>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '240px' }}>Box Image</th>
                <th>Service Box</th>
                <th>Link &amp; Hub Slot</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service, index) => {
                const isBusy = busyServiceId === service._id;
                return (
                  <tr key={service._id || index}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {service.image ? (
                          <img
                            src={service.image}
                            alt={service.title}
                            className="gallery-preview"
                            style={{
                              width: '72px',
                              height: '64px',
                              objectFit: 'contain',
                              background: '#f8fafc',
                              padding: '6px',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            className="no-preview"
                            style={{
                              width: '72px',
                              height: '64px',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              color: '#94a3b8',
                              border: '1px dashed #cbd5e1',
                              background: '#f8fafc',
                              textAlign: 'center',
                              lineHeight: 1.2,
                              padding: '4px',
                              flexShrink: 0,
                            }}
                          >
                            No Image
                          </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          <button
                            type="button"
                            onClick={() => triggerQuickRowUpload(service)}
                            disabled={isBusy}
                            style={{
                              padding: '4px 9px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              borderRadius: '5px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#1e293b',
                              cursor: 'pointer',
                              textAlign: 'left',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {isBusy ? 'Saving...' : service.image ? '📁 Change Image' : '📁 Upload Image'}
                          </button>

                          {service.image && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setImageEditorState({
                                    mode: 'row',
                                    service,
                                    imageSrc: service.image,
                                    title: service.title,
                                  })
                                }
                                disabled={isBusy}
                                style={{
                                  padding: '4px 9px',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  borderRadius: '5px',
                                  border: '1px solid #bae6fd',
                                  background: '#f0f9ff',
                                  color: '#0369a1',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                ✂️ Edit Image
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickRemoveImage(service)}
                                disabled={isBusy}
                                style={{
                                  padding: '4px 9px',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  borderRadius: '5px',
                                  border: '1px solid #fecaca',
                                  background: '#fef2f2',
                                  color: '#b91c1c',
                                  cursor: 'pointer',
                                  textAlign: 'left',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                🚫 Remove Image
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600, color: '#1a1a2e' }}>{service.title}</div>
                      {service.subtitle && (
                        <span
                          style={{
                            display: 'inline-block',
                            marginTop: '4px',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: '#e0f2fe',
                            color: '#0369a1',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                          }}
                        >
                          {service.subtitle}
                        </span>
                      )}
                      {service.description && (
                        <div
                          style={{
                            marginTop: '4px',
                            fontSize: '0.84rem',
                            color: '#64748b',
                            maxWidth: '320px',
                          }}
                        >
                          {service.description}
                        </div>
                      )}
                      {Array.isArray(service.bullets) && service.bullets.length > 0 && (
                        <div style={{ marginTop: '4px', fontSize: '0.78rem', color: '#0096B9' }}>
                          • {service.bullets.length} highlight point{service.bullets.length > 1 ? 's' : ''}
                        </div>
                      )}
                    </td>

                    <td>
                      <code
                        style={{
                          display: 'inline-block',
                          background: '#f1f5f9',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          fontSize: '0.82rem',
                          color: '#0f172a',
                        }}
                      >
                        {service.link || '/programs'}
                      </code>
                      <div style={{ marginTop: '4px', fontSize: '0.78rem', color: '#64748b' }}>
                        {getPositionLabel(service.positionClass, index)}
                      </div>
                    </td>

                    <td>{service.order ?? index + 1}</td>

                    <td>
                      <span className={`status-badge ${service.isActive !== false ? 'active' : 'inactive'}`}>
                        {service.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="btn-edit" onClick={() => handleOpenModal(service)}>
                        ✏️ Edit Box
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(service)}>
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Service Box Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Service Box' : 'Add Service Box'}</h3>
              <button type="button" className="modal-close" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="srv-title">Box Title *</label>
                  <input
                    id="srv-title"
                    type="text"
                    name="title"
                    autoComplete="off"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Society Residential Program"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="srv-subtitle">Badge / Subtitle (Optional)</label>
                  <input
                    id="srv-subtitle"
                    type="text"
                    name="subtitle"
                    autoComplete="off"
                    value={formData.subtitle}
                    onChange={handleChange}
                    placeholder="e.g., Popular / Ages 7-16"
                  />
                </div>
              </div>

              {/* Box Image Management Section */}
              <div
                className="form-group"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '16px',
                }}
              >
                <label htmlFor="srv-image-url" style={{ marginBottom: '10px' }}>Service Box Image / Icon</label>

                <div
                  style={{
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    marginBottom: '12px',
                  }}
                >
                  {formData.image ? (
                    <img
                      src={formData.image}
                      alt="Box preview"
                      style={{
                        width: '96px',
                        height: '84px',
                        objectFit: 'contain',
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        padding: '8px',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '96px',
                        height: '84px',
                        borderRadius: '10px',
                        border: '1.5px dashed #cbd5e1',
                        background: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#94a3b8',
                        padding: '6px',
                      }}
                    >
                      No Image
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
                    <input
                      ref={modalFileInputRef}
                      id="srv-modal-file"
                      name="serviceModalFile"
                      type="file"
                      accept="image/*"
                      aria-label="Upload service image"
                      onChange={handleModalFileUpload}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => modalFileInputRef.current?.click()}
                      disabled={uploadingModalImg}
                      style={{ padding: '9px 14px' }}
                    >
                      {uploadingModalImg
                        ? 'Processing...'
                        : formData.image
                        ? '📁 Change / Upload Image'
                        : '📁 Upload Image'}
                    </button>

                    {formData.image && (
                      <>
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() =>
                            setImageEditorState({
                              mode: 'modal',
                              imageSrc: formData.image,
                              title: formData.title || 'Service Box',
                            })
                          }
                          style={{ margin: 0, padding: '9px 14px' }}
                        >
                          ✂️ Edit / Crop Image
                        </button>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => setFormData((prev) => ({ ...prev, image: '' }))}
                          style={{ padding: '9px 14px' }}
                        >
                          🚫 Remove Image
                        </button>
                      </>
                    )}

                    {formData.slug && DEFAULT_SERVICE_ICONS[formData.slug] && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={restoreDefaultIconInModal}
                        style={{ padding: '9px 14px' }}
                      >
                        🔄 Restore Default Icon
                      </button>
                    )}
                  </div>
                </div>

                <input
                  id="srv-image-url"
                  name="image"
                  type="text"
                  autoComplete="off"
                  value={formData.image.startsWith('data:') ? '' : formData.image}
                  onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                  placeholder={
                    formData.image.startsWith('data:')
                      ? 'Using uploaded/vector image data — paste a URL here to replace with an external/public link'
                      : 'Or paste an image URL or /public path (e.g., /logo.png or https://...)'
                  }
                />

                <div style={{ marginTop: '12px' }}>
                  <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: '6px' }}>
                    Or pick a built-in service icon:
                  </span>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {BUILTIN_ICON_CHOICES.map((iconChoice) => {
                      const isSelected = formData.image === iconChoice.src;
                      return (
                        <button
                          key={iconChoice.key}
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, image: iconChoice.src }))}
                          title={`Use ${iconChoice.label} icon`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 10px',
                            borderRadius: '8px',
                            border: isSelected ? '2px solid #667eea' : '1px solid #cbd5e1',
                            background: isSelected ? '#eef2ff' : '#ffffff',
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: '#1e293b',
                          }}
                        >
                          <img
                            src={iconChoice.src}
                            alt={iconChoice.label}
                            style={{ width: '24px', height: '24px', objectFit: 'contain' }}
                          />
                          {iconChoice.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="srv-description">Short Description / Tagline (Optional)</label>
                <textarea
                  id="srv-description"
                  name="description"
                  autoComplete="off"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Optional short tagline shown inside the service card"
                />
              </div>

              <div className="form-group">
                <label htmlFor="srv-bullets">Bullet Highlights (Optional — one per line)</label>
                <textarea
                  id="srv-bullets"
                  name="bulletsText"
                  autoComplete="off"
                  rows={2}
                  value={formData.bulletsText}
                  onChange={handleChange}
                  placeholder={'Hands-on STEM kits\nWeekly mentor sessions'}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="srv-link">Target Link / Route *</label>
                  <input
                    id="srv-link"
                    type="text"
                    name="link"
                    autoComplete="off"
                    value={formData.link}
                    onChange={handleChange}
                    placeholder="/society-program or /competitions"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="srv-cta">CTA Label (Optional)</label>
                  <input
                    id="srv-cta"
                    type="text"
                    name="ctaText"
                    autoComplete="off"
                    value={formData.ctaText}
                    onChange={handleChange}
                    placeholder="e.g., Explore →"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="srv-slot">Hub Position Slot</label>
                  <select
                    id="srv-slot"
                    name="positionClass"
                    autoComplete="off"
                    value={formData.positionClass}
                    onChange={handleChange}
                  >
                    <option value="">Auto (Assign by Order)</option>
                    {SERVICE_HUB_POSITIONS.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row" style={{ alignItems: 'center' }}>
                  <div className="form-group">
                    <label htmlFor="srv-order">Order</label>
                    <input
                      id="srv-order"
                      type="number"
                      name="order"
                      autoComplete="off"
                      value={formData.order}
                      onChange={handleChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group checkbox-group" style={{ marginTop: '18px' }}>
                    <label htmlFor="srv-active">
                      <input
                        id="srv-active"
                        type="checkbox"
                        name="isActive"
                        checked={formData.isActive}
                        onChange={handleChange}
                      />
                      Active
                    </label>
                  </div>
                </div>
              </div>

              <div className="modal-footer" style={{ padding: '16px 0 0', marginTop: '8px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingItem ? 'Update Service Box' : 'Create Service Box'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shared Gallery-Style Crop / Zoom / Rotate / Flip / Brightness Editor Modal */}
      <ImageEditorModal
        isOpen={Boolean(imageEditorState)}
        imageSrc={imageEditorState?.imageSrc || ''}
        title={
          imageEditorState?.isUploadFlow
            ? `Edit Uploaded Image — ${imageEditorState?.title || 'Service Box'}`
            : `Edit Image — ${imageEditorState?.title || 'Service Box'}`
        }
        isUploadFlow={Boolean(imageEditorState?.isUploadFlow)}
        onCancel={() => setImageEditorState(null)}
        onUseOriginal={async (originalDataUrl) => {
          if (!imageEditorState) return;
          if (imageEditorState.mode === 'modal') {
            setFormData((prev) => ({ ...prev, image: originalDataUrl }));
            setImageEditorState(null);
          } else if (imageEditorState.mode === 'row' && imageEditorState.service) {
            setBusyServiceId(imageEditorState.service._id);
            try {
              await persistImageChange(imageEditorState.service, originalDataUrl);
              setImageEditorState(null);
            } finally {
              setBusyServiceId(null);
            }
          }
        }}
        onApply={async (editedDataUrl) => {
          if (!imageEditorState) return;
          if (imageEditorState.mode === 'modal') {
            setFormData((prev) => ({ ...prev, image: editedDataUrl }));
            setImageEditorState(null);
          } else if (imageEditorState.mode === 'row' && imageEditorState.service) {
            setBusyServiceId(imageEditorState.service._id);
            try {
              await persistImageChange(imageEditorState.service, editedDataUrl);
              setImageEditorState(null);
            } finally {
              setBusyServiceId(null);
            }
          }
        }}
      />
    </div>
  );
};

export default AdminServices;
