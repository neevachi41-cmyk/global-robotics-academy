import React, { useEffect, useRef, useState } from 'react';
import { testimonialsAPI } from '../../services/api';
import ImageInput from '../../components/admin/ImageInput';
import './shared.css';

const MAX_VIDEO_FILE_BYTES = 8 * 1024 * 1024; // 8 MB raw file limit (API JSON body limit is 10 MB)

function parseVideoMedia(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;

  let url = trimmed;
  const iframeSrcMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeSrcMatch && iframeSrcMatch[1]) {
    url = iframeSrcMatch[1].trim();
  }

  if (url.startsWith('data:video/')) {
    return { kind: 'video', src: url };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  const vimeoPlayerMatch = url.match(/player\.vimeo\.com\/video\/(\d+)(?:\?.*)?/i);
  if (vimeoPlayerMatch && vimeoPlayerMatch[1]) {
    return {
      kind: 'iframe',
      src: url.startsWith('http') ? url : `https://${url}`,
    };
  }

  const vimeoMatch = url.match(
    /vimeo\.com\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/)?(\d+)(?:\/([A-Za-z0-9]+))?/i
  );
  if (vimeoMatch && vimeoMatch[1]) {
    const hashParam = vimeoMatch[2] ? `?h=${vimeoMatch[2]}` : '';
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}${hashParam}`,
    };
  }

  return { kind: 'video', src: url };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read video file'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

const Testimonials = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const videoFileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    quote: '',
    imageUrl: '',
    videoUrl: '',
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
        name: item.name || '',
        role: item.role || '',
        quote: item.quote || '',
        imageUrl: item.imageUrl || '',
        videoUrl: item.videoUrl || '',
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
        videoUrl: '',
        order: items.length + 1,
        isActive: true,
      });
    }
    setShowModal(true);
  };

  const handleVideoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_VIDEO_FILE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      alert(
        `Selected video is ${sizeMb} MB, which exceeds the 8 MB direct upload limit (API JSON payload limit is 10 MB).\n\nPlease upload a shorter/compressed video clip (<= 8 MB) or paste a YouTube, YouTube Shorts, Vimeo, or hosted .mp4 URL instead.`
      );
      e.target.value = '';
      return;
    }

    setUploadingVideo(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setFormData((prev) => ({ ...prev, videoUrl: dataUrl }));
    } catch (error) {
      console.error('Error reading video file:', error);
      alert('Could not read the selected video file. Please try another clip or paste a video URL.');
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedQuote = (formData.quote || '').trim();
    const trimmedVideo = (formData.videoUrl || '').trim();

    if (!trimmedQuote && !trimmedVideo) {
      alert('Please enter a written quote or add a review video.');
      return;
    }

    try {
      const payload = {
        ...formData,
        quote: trimmedQuote,
        videoUrl: trimmedVideo,
        order: Number(formData.order) || 0,
      };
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
      if (error?.response?.status === 413) {
        alert(
          'This uploaded video exceeds the 10 MB server payload limit after encoding. Please use a slightly smaller video clip or paste a YouTube / Vimeo / .mp4 URL.'
        );
      } else {
        const msg = error?.response?.data?.message || 'Error saving testimonial. Please try again.';
        alert(msg);
      }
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

  const previewMedia = parseVideoMedia(formData.videoUrl);
  const isDataVideo = (formData.videoUrl || '').startsWith('data:video/');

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
              <th>Quote / Media</th>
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
                    <span className="no-preview">{item.videoUrl ? '🎥' : '💬'}</span>
                  )}
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  {item.videoUrl && (
                    <span
                      className="type-badge video"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        marginTop: '6px',
                      }}
                    >
                      🎥 Video
                    </span>
                  )}
                </td>
                <td>{item.role}</td>
                <td style={{ maxWidth: '340px' }}>
                  {item.quote ? (
                    <div>{item.quote}</div>
                  ) : (
                    <span style={{ color: '#6c757d', fontStyle: 'italic' }}>Video review</span>
                  )}
                </td>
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
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="test-name">Person Name *</label>
                <input id="test-name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="test-role">Role / Institution</label>
                <input
                  id="test-role"
                  type="text"
                  name="role"
                  autoComplete="organization-title"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g., Principal, Parent, Student"
                />
              </div>
              <div className="form-group">
                <label htmlFor="test-quote">
                  {formData.videoUrl.trim() ? 'Quote / Caption (Optional with video)' : 'Quote *'}
                </label>
                <textarea
                  id="test-quote"
                  name="quote"
                  autoComplete="off"
                  rows={3}
                  value={formData.quote}
                  onChange={handleChange}
                  required={!formData.videoUrl.trim()}
                  placeholder="Written testimonial quote or short caption for the video review..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="test-video-url">Review Video (Optional)</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    id="test-video-url"
                    type="text"
                    name="videoUrl"
                    autoComplete="off"
                    value={isDataVideo ? '' : formData.videoUrl}
                    onChange={handleChange}
                    placeholder={
                      isDataVideo
                        ? 'Uploaded video clip attached (paste a URL here to replace)'
                        : 'Paste YouTube, YouTube Shorts, Vimeo, or .mp4 URL'
                    }
                    style={{ flex: 1, minWidth: '220px' }}
                  />
                  <input
                    ref={videoFileInputRef}
                    id="test-video-file"
                    name="videoFile"
                    type="file"
                    accept="video/*"
                    aria-label="Upload Review Video"
                    onChange={handleVideoFileChange}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => videoFileInputRef.current?.click()}
                    disabled={uploadingVideo}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {uploadingVideo ? 'Uploading...' : '🎥 Upload Video'}
                  </button>
                  {formData.videoUrl && (
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => setFormData((prev) => ({ ...prev, videoUrl: '' }))}
                      style={{ whiteSpace: 'nowrap', padding: '10px 16px' }}
                    >
                      ✕ Remove Video
                    </button>
                  )}
                </div>
                <small style={{ display: 'block', marginTop: '6px', color: '#6c757d' }}>
                  Supports YouTube links, YouTube Shorts, Vimeo links, hosted .mp4/.webm URLs, or direct video uploads up to 8 MB.
                </small>

                {previewMedia && (
                  <div
                    style={{
                      marginTop: '12px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      border: '1px solid #dee2e6',
                      background: '#0f172a',
                      maxWidth: '460px',
                    }}
                  >
                    <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%' }}>
                      {previewMedia.kind === 'iframe' ? (
                        <iframe
                          src={previewMedia.src}
                          title="Review video preview"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            border: 0,
                          }}
                        />
                      ) : (
                        <video
                          src={previewMedia.src}
                          controls
                          playsInline
                          preload="metadata"
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            background: '#0f172a',
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>

              <ImageInput
                label="Person Photo"
                value={formData.imageUrl}
                onChange={(imageUrl) => setFormData((prev) => ({ ...prev, imageUrl }))}
                placeholder="Upload photo or paste image URL"
              />
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="test-order">Order</label>
                  <input id="test-order" type="number" name="order" autoComplete="off" value={formData.order} onChange={handleChange} min="0" />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="test-active">
                    <input id="test-active" type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} />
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
