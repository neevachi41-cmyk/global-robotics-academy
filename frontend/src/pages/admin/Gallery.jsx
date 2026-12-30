import React, { useEffect, useRef, useState } from 'react';
import { galleryAPI } from '../../services/api';
import ImageEditorModal from '../../components/admin/ImageEditorModal';
import './shared.css';

const GALLERY_CATEGORIES = [
  'Team Activities',
  'Robot Testing',
  'Achievements',
  'Event Management',
  'Online Workshop',
  'Training',
  'Competition',
  'Other',
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function humanizeFileName(fileName = '') {
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Gallery Photo';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

const Gallery = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [savingBatch, setSavingBatch] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Team Activities',
    imageUrl: '',
    videoUrl: '',
    type: 'image',
    order: 0,
    isActive: true,
  });

  // Image editor modal state
  // mode: 'modal-upload' | 'modal-edit' | 'row-quick-edit' | 'bulk-queue'
  const [editorState, setEditorState] = useState({
    isOpen: false,
    mode: null,
    imageSrc: '',
    fileName: '',
    targetItem: null,
  });

  // Queue for multi-file uploads
  const [uploadQueue, setUploadQueue] = useState({
    items: [],
    currentIndex: 0,
    results: [],
    category: 'Team Activities',
  });

  const modalFileInputRef = useRef(null);
  const bulkFileInputRef = useRef(null);

  useEffect(() => {
    loadGallery();
  }, []);

  const showTemporaryNotice = (msg) => {
    setStatusNotice(msg);
    window.clearTimeout(showTemporaryNotice._timer);
    showTemporaryNotice._timer = window.setTimeout(() => {
      setStatusNotice('');
    }, 4500);
  };

  const loadGallery = async () => {
    try {
      const response = await galleryAPI.getAdminAll();
      setGalleryItems(response.data);
    } catch (error) {
      console.error('Error loading gallery:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultCategory = () =>
    selectedCategory !== 'All' ? selectedCategory : 'Team Activities';

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        description: item.description,
        category: item.category,
        imageUrl: item.imageUrl || '',
        videoUrl: item.videoUrl || '',
        type: item.type,
        order: item.order || 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        description: '',
        category: getDefaultCategory(),
        imageUrl: '',
        videoUrl: '',
        type: 'image',
        order: galleryItems.length + 1,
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
    if (formData.type === 'image' && !formData.imageUrl.trim()) {
      alert('Please upload an image or enter an Image URL.');
      return;
    }

    try {
      const payload = {
        ...formData,
        order: Number(formData.order) || 0,
      };
      if (editingItem) {
        await galleryAPI.update(editingItem._id, payload);
        showTemporaryNotice('Gallery item updated.');
      } else {
        await galleryAPI.create(payload);
        showTemporaryNotice('Gallery item created.');
      }

      handleCloseModal();
      loadGallery();
    } catch (error) {
      console.error('Error saving gallery item:', error);
      alert('Error saving gallery item. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this gallery item?')) return;

    try {
      await galleryAPI.delete(id);
      loadGallery();
    } catch (error) {
      console.error('Error deleting gallery item:', error);
      alert('Error deleting gallery item. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // File chosen inside the Add/Edit modal -> immediately prompt to edit/crop/zoom
  const handleModalFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (!formData.title.trim()) {
        setFormData((prev) => ({
          ...prev,
          title: prev.title.trim() ? prev.title : humanizeFileName(file.name),
        }));
      }
      setEditorState({
        isOpen: true,
        mode: 'modal-upload',
        imageSrc: dataUrl,
        fileName: file.name,
        targetItem: null,
      });
    } catch (error) {
      console.error('File read error:', error);
      alert('Could not read this image file. Please try another image.');
    }
  };

  // Open editor on the current image inside the Add/Edit modal
  const handleEditCurrentModalImage = () => {
    if (!formData.imageUrl) return;
    setEditorState({
      isOpen: true,
      mode: 'modal-edit',
      imageSrc: formData.imageUrl,
      fileName: formData.title || 'Current gallery image',
      targetItem: null,
    });
  };

  // Quick one-step Crop/Edit on an existing gallery item row
  const handleQuickEditRowImage = (item) => {
    if (!item?.imageUrl) return;
    setEditorState({
      isOpen: true,
      mode: 'row-quick-edit',
      imageSrc: item.imageUrl,
      fileName: item.title,
      targetItem: item,
    });
  };

  // Header Upload Photos button (supports single OR multiple files queued one after another)
  const handleBulkFilesSelect = async (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (!files.length) return;

    try {
      const loaded = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          dataUrl: await readFileAsDataUrl(file),
        }))
      );

      // Single file uploaded from header -> open Add Modal + immediately launch ImageEditorModal
      if (loaded.length === 1) {
        const single = loaded[0];
        const suggestedTitle = humanizeFileName(single.name);
        const category = getDefaultCategory();
        setEditingItem(null);
        setFormData({
          title: suggestedTitle,
          description: '',
          category,
          imageUrl: '',
          videoUrl: '',
          type: 'image',
          order: galleryItems.length + 1,
          isActive: true,
        });
        setShowModal(true);
        setEditorState({
          isOpen: true,
          mode: 'modal-upload',
          imageSrc: single.dataUrl,
          fileName: single.name,
          targetItem: null,
        });
        return;
      }

      // Multiple files uploaded at once -> step through each in ImageEditorModal queue
      setUploadQueue({
        items: loaded,
        currentIndex: 0,
        results: [],
        category: getDefaultCategory(),
      });
      setEditorState({
        isOpen: true,
        mode: 'bulk-queue',
        imageSrc: loaded[0].dataUrl,
        fileName: loaded[0].name,
        targetItem: null,
      });
    } catch (error) {
      console.error('Multi-file read error:', error);
      alert('Could not read one or more selected image files.');
    }
  };

  const persistQueuedUploads = async (completedItems, category) => {
    if (!completedItems.length) return;
    setSavingBatch(true);
    try {
      const baseOrder = galleryItems.length + 1;
      for (let i = 0; i < completedItems.length; i += 1) {
        const entry = completedItems[i];
        const title = humanizeFileName(entry.name);
        await galleryAPI.create({
          title,
          description: `${title} — ${category}`,
          category,
          imageUrl: entry.imageUrl,
          videoUrl: '',
          type: 'image',
          order: baseOrder + i,
          isActive: true,
        });
      }
      await loadGallery();
      showTemporaryNotice(
        `Added ${completedItems.length} photo${completedItems.length > 1 ? 's' : ''} to ${category}.`
      );
    } catch (error) {
      console.error('Error saving queued gallery photos:', error);
      alert('Some uploaded photos could not be saved. Please try again.');
    } finally {
      setSavingBatch(false);
    }
  };

  const advanceBulkQueue = async (finalImageUrl) => {
    const currentItem = uploadQueue.items[uploadQueue.currentIndex];
    const updatedResults = [
      ...uploadQueue.results,
      { name: currentItem.name, imageUrl: finalImageUrl },
    ];
    const nextIndex = uploadQueue.currentIndex + 1;

    if (nextIndex < uploadQueue.items.length) {
      const nextItem = uploadQueue.items[nextIndex];
      setUploadQueue((prev) => ({
        ...prev,
        currentIndex: nextIndex,
        results: updatedResults,
      }));
      setEditorState({
        isOpen: true,
        mode: 'bulk-queue',
        imageSrc: nextItem.dataUrl,
        fileName: nextItem.name,
        targetItem: null,
      });
    } else {
      const targetCategory = uploadQueue.category;
      setEditorState({ isOpen: false, mode: null, imageSrc: '', fileName: '', targetItem: null });
      setUploadQueue({ items: [], currentIndex: 0, results: [], category: 'Team Activities' });
      await persistQueuedUploads(updatedResults, targetCategory);
    }
  };

  const handleEditorApply = async (editedDataUrl) => {
    const { mode, targetItem } = editorState;

    if (mode === 'modal-upload' || mode === 'modal-edit') {
      setFormData((prev) => ({ ...prev, imageUrl: editedDataUrl }));
      setEditorState({ isOpen: false, mode: null, imageSrc: '', fileName: '', targetItem: null });
      return;
    }

    if (mode === 'row-quick-edit' && targetItem) {
      setEditorState({ isOpen: false, mode: null, imageSrc: '', fileName: '', targetItem: null });
      try {
        await galleryAPI.update(targetItem._id, {
          title: targetItem.title,
          description: targetItem.description,
          category: targetItem.category,
          imageUrl: editedDataUrl,
          videoUrl: targetItem.videoUrl || '',
          type: targetItem.type,
          order: Number(targetItem.order) || 0,
          isActive: targetItem.isActive !== false,
        });
        await loadGallery();
        showTemporaryNotice(`Saved cropped image for "${targetItem.title}".`);
      } catch (error) {
        console.error('Error updating cropped gallery image:', error);
        alert('Error saving edited image. Please try again.');
      }
      return;
    }

    if (mode === 'bulk-queue') {
      await advanceBulkQueue(editedDataUrl);
    }
  };

  const handleEditorUseOriginal = async (originalDataUrl) => {
    const { mode } = editorState;

    if (mode === 'modal-upload') {
      setFormData((prev) => ({ ...prev, imageUrl: originalDataUrl }));
      setEditorState({ isOpen: false, mode: null, imageSrc: '', fileName: '', targetItem: null });
      return;
    }

    if (mode === 'bulk-queue') {
      await advanceBulkQueue(originalDataUrl);
    }
  };

  const handleEditorCancel = async () => {
    if (editorState.mode === 'bulk-queue' && uploadQueue.results.length > 0) {
      const shouldSaveCompleted = window.confirm(
        `Save the ${uploadQueue.results.length} photo(s) you already edited before cancelling the rest?`
      );
      const completed = [...uploadQueue.results];
      const targetCategory = uploadQueue.category;
      setEditorState({ isOpen: false, mode: null, imageSrc: '', fileName: '', targetItem: null });
      setUploadQueue({ items: [], currentIndex: 0, results: [], category: 'Team Activities' });
      if (shouldSaveCompleted) {
        await persistQueuedUploads(completed, targetCategory);
      }
      return;
    }

    setEditorState({ isOpen: false, mode: null, imageSrc: '', fileName: '', targetItem: null });
    setUploadQueue({ items: [], currentIndex: 0, results: [], category: 'Team Activities' });
  };

  if (loading) {
    return <div className="admin-loading">Loading gallery...</div>;
  }

  const filteredItems =
    selectedCategory === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.category === selectedCategory);

  const isUploadEditorFlow =
    editorState.mode === 'modal-upload' || editorState.mode === 'bulk-queue';

  const queueLabel =
    editorState.mode === 'bulk-queue' && uploadQueue.items.length > 1
      ? `Photo ${uploadQueue.currentIndex + 1} of ${uploadQueue.items.length}`
      : undefined;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Our Impact & Gallery Boxes ({filteredItems.length})</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            id="gal-filter-category"
            name="filterCategory"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="All">All Categories ({galleryItems.length})</option>
            {GALLERY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat} ({galleryItems.filter((item) => item.category === cat).length})
              </option>
            ))}
          </select>

          <input
            ref={bulkFileInputRef}
            id="gal-bulk-file"
            name="bulkPhotos"
            type="file"
            accept="image/*"
            multiple
            aria-label="Bulk upload gallery photos"
            onChange={handleBulkFilesSelect}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => bulkFileInputRef.current?.click()}
            disabled={savingBatch}
            style={{
              background: '#0284c7',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {savingBatch ? 'Saving Photos...' : '📤 Upload & Edit Photos'}
          </button>

          <button className="btn-primary" onClick={() => handleOpenModal()}>
            ➕ Add Impact Box
          </button>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          style={{
            marginBottom: '16px',
            padding: '10px 16px',
            borderRadius: '8px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '0.9rem',
            fontWeight: 500,
          }}
        >
          ✓ {statusNotice}
        </div>
      )}

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Preview</th>
              <th>Title</th>
              <th>Category</th>
              <th>Type</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item._id}>
                <td>
                  {item.type === 'image' && item.imageUrl ? (
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="gallery-preview"
                        onClick={() => handleQuickEditRowImage(item)}
                        title="Click to crop, zoom, or edit this image"
                        style={{ cursor: 'pointer' }}
                      />
                    </div>
                  ) : (
                    <span className="no-preview">🎬</span>
                  )}
                </td>
                <td>{item.title}</td>
                <td>{item.category}</td>
                <td>
                  <span className={`type-badge ${item.type}`}>
                    {item.type === 'image' ? '🖼️ Image' : '🎬 Video'}
                  </span>
                </td>
                <td>{item.order}</td>
                <td>
                  <span className={`status-badge ${item.isActive ? 'active' : 'inactive'}`}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {item.type === 'image' && item.imageUrl && (
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => handleQuickEditRowImage(item)}
                        title="Crop, zoom, rotate, or adjust this image"
                        style={{
                          background: '#0284c7',
                          marginRight: 0,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        ✂️ Crop/Edit
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-edit"
                      onClick={() => handleOpenModal(item)}
                      style={{ marginRight: 0, whiteSpace: 'nowrap' }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleDelete(item._id)}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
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
              <h3>{editingItem ? 'Edit Gallery Item' : 'Add Gallery Item'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="gal-title">Title *</label>
                <input
                  id="gal-title"
                  type="text"
                  name="title"
                  autoComplete="off"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="gal-desc">Description *</label>
                <textarea
                  id="gal-desc"
                  name="description"
                  autoComplete="off"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label htmlFor="gal-category">Category *</label>
                <select
                  id="gal-category"
                  name="category"
                  autoComplete="off"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="gal-type">Type *</label>
                <select
                  id="gal-type"
                  name="type"
                  autoComplete="off"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </div>

              {formData.type === 'image' && (
                <div className="form-group">
                  <label htmlFor="gal-image-url">Gallery Image *</label>
                  <div
                    style={{
                      display: 'flex',
                      gap: '8px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <input
                      id="gal-image-url"
                      name="imageUrl"
                      type="text"
                      autoComplete="off"
                      value={formData.imageUrl}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))
                      }
                      placeholder="https://example.com/image.jpg or upload a file"
                      style={{ flex: 1, minWidth: '200px' }}
                    />
                    <input
                      ref={modalFileInputRef}
                      id="gal-modal-file"
                      name="galleryImageFile"
                      type="file"
                      accept="image/*"
                      aria-label="Upload gallery image file"
                      onChange={handleModalFileSelect}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => modalFileInputRef.current?.click()}
                      style={{
                        whiteSpace: 'nowrap',
                        background: '#0284c7',
                        padding: '10px 16px',
                      }}
                    >
                      📁 Upload Image
                    </button>
                    {formData.imageUrl && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setFormData((prev) => ({ ...prev, imageUrl: '' }))}
                        style={{ whiteSpace: 'nowrap', padding: '10px 14px' }}
                      >
                        ✕ Clear
                      </button>
                    )}
                  </div>
                  <small
                    style={{
                      display: 'block',
                      marginTop: '6px',
                      color: '#64748b',
                      fontSize: '0.8rem',
                    }}
                  >
                    Uploading a file immediately opens the crop, zoom &amp; adjustment editor.
                  </small>

                  {formData.imageUrl && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={formData.imageUrl}
                          alt="Current gallery preview"
                          onClick={handleEditCurrentModalImage}
                          title="Click to crop & zoom"
                          style={{
                            width: '108px',
                            height: '72px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            background: '#ffffff',
                            cursor: 'pointer',
                          }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                            Current Image Preview
                          </span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Ready to save or adjust framing
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleEditCurrentModalImage}
                        style={{
                          background: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)',
                          color: '#ffffff',
                          border: 'none',
                          padding: '8px 14px',
                          borderRadius: '7px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        ✂️ Edit / Crop &amp; Zoom
                      </button>
                    </div>
                  )}
                </div>
              )}

              {formData.type === 'video' && (
                <div className="form-group">
                  <label htmlFor="gal-video-url">Video URL</label>
                  <input
                    id="gal-video-url"
                    type="url"
                    name="videoUrl"
                    autoComplete="url"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="gal-order">Order</label>
                  <input
                    id="gal-order"
                    type="number"
                    name="order"
                    autoComplete="off"
                    value={formData.order}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="gal-active">
                    <input
                      id="gal-active"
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

      <ImageEditorModal
        isOpen={editorState.isOpen}
        imageSrc={editorState.imageSrc}
        title={
          isUploadEditorFlow
            ? 'Edit Your Uploaded Image'
            : editorState.mode === 'row-quick-edit'
              ? 'Crop & Edit Gallery Photo'
              : 'Edit / Crop & Zoom Image'
        }
        subtitle={editorState.fileName}
        queueLabel={queueLabel}
        isUploadFlow={isUploadEditorFlow}
        applyLabel={
          editorState.mode === 'row-quick-edit'
            ? '✓ Apply & Save Photo'
            : editorState.mode === 'bulk-queue' &&
                uploadQueue.currentIndex + 1 < uploadQueue.items.length
              ? '✓ Apply & Next Photo →'
              : '✓ Apply Edited Image'
        }
        onApply={handleEditorApply}
        onUseOriginal={isUploadEditorFlow ? handleEditorUseOriginal : undefined}
        onCancel={handleEditorCancel}
      />
    </div>
  );
};

export default Gallery;
