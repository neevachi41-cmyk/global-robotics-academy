import React, { useEffect, useRef, useState } from 'react';
import { servicesAPI } from '../../services/api';
import {
  DEFAULT_SERVICES,
  DEFAULT_SERVICE_ICONS,
  SERVICE_HUB_POSITIONS,
} from '../../data/defaultServices';
import './shared.css';

const MAX_UPLOAD_DIMENSION = 1400;

/**
 * Compress an uploaded File into a compact Data URL (max 1400px)
 * while preserving SVG vectors and PNG/WebP transparency.
 */
function compressImageFile(file, maxDimension = MAX_UPLOAD_DIMENSION) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }

    if (file.type === 'image/svg+xml') {
      const textReader = new FileReader();
      textReader.onerror = () => reject(new Error('Failed to read SVG file'));
      textReader.onload = () => {
        const svgText = String(textReader.result || '').trim();
        resolve(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`);
      };
      textReader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const isJpeg = /image\/jpe?g/i.test(file.type);
        if (isJpeg) {
          resolve(canvas.toDataURL('image/jpeg', 0.86));
          return;
        }

        const webpUrl = canvas.toDataURL('image/webp', 0.88);
        if (webpUrl.startsWith('data:image/webp')) {
          resolve(webpUrl);
        } else {
          resolve(canvas.toDataURL('image/png'));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const ASPECT_OPTIONS = [
  { id: '1:1', label: '1:1 Square', width: 320, height: 320, exportWidth: 640, exportHeight: 640 },
  { id: '4:3', label: '4:3 Box', width: 360, height: 270, exportWidth: 800, exportHeight: 600 },
  { id: '16:9', label: '16:9 Wide', width: 368, height: 207, exportWidth: 896, exportHeight: 504 },
];

const BUILTIN_ICON_CHOICES = [
  { key: 'society', label: 'Residential', src: DEFAULT_SERVICE_ICONS.society },
  { key: 'competition-training', label: 'Competition', src: DEFAULT_SERVICE_ICONS['competition-training'] },
  { key: 'online-workshops', label: 'Workshops', src: DEFAULT_SERVICE_ICONS['online-workshops'] },
  { key: 'guidance', label: '1:1 Classes', src: DEFAULT_SERVICE_ICONS.guidance },
  { key: 'campus-management', label: 'Campus Arena', src: DEFAULT_SERVICE_ICONS['campus-management'] },
];

/**
 * Interactive Zoom / Pan / Rotate / Crop Canvas Modal for editing a service box image.
 */
const ImageEditorModal = ({ imageSrc, title, onApply, onClose }) => {
  const canvasRef = useRef(null);
  const replaceInputRef = useRef(null);
  const loadedImgRef = useRef(null);
  const dragStateRef = useRef({ dragging: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const [currentSrc, setCurrentSrc] = useState(imageSrc || '');
  const [imgReady, setImgReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [aspectId, setAspectId] = useState('1:1');
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [bgMode, setBgMode] = useState('transparent'); // 'transparent' | 'white'
  const [saving, setSaving] = useState(false);

  const aspect = ASPECT_OPTIONS.find((item) => item.id === aspectId) || ASPECT_OPTIONS[0];

  useEffect(() => {
    if (!currentSrc) {
      setImgReady(false);
      return;
    }
    setImgReady(false);
    setLoadError('');

    const img = new Image();
    if (!currentSrc.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      loadedImgRef.current = img;
      setImgReady(true);
    };
    img.onerror = () => {
      setLoadError(
        'This external image blocks cross-origin canvas editing. Use "Replace Image File" below to upload a local image and edit it.'
      );
      setImgReady(false);
    };
    img.src = currentSrc;
  }, [currentSrc]);

  const renderToCanvas = (canvas, targetW, targetH, includeCheckerboard) => {
    const ctx = canvas.getContext('2d');
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);

    if (bgMode === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (includeCheckerboard) {
      const tile = 14;
      for (let y = 0; y < targetH; y += tile) {
        for (let x = 0; x < targetW; x += tile) {
          ctx.fillStyle = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0 ? '#f1f5f9' : '#e2e8f0';
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }

    const img = loadedImgRef.current;
    if (!img) return;

    const natW = img.naturalWidth || img.width || 64;
    const natH = img.naturalHeight || img.height || 64;
    const baseScale = Math.min(targetW / natW, targetH / natH);
    const drawW = natW * baseScale * zoom;
    const drawH = natH * baseScale * zoom;

    const offsetX = (panX / 100) * (targetW * 0.6);
    const offsetY = (panY / 100) * (targetH * 0.6);

    ctx.save();
    ctx.translate(targetW / 2 + offsetX, targetH / 2 + offsetY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  };

  useEffect(() => {
    if (!canvasRef.current || !imgReady) return;
    renderToCanvas(canvasRef.current, aspect.width, aspect.height, true);
  }, [imgReady, aspect, zoom, panX, panY, rotation, bgMode]);

  const handlePointerDown = (e) => {
    if (!imgReady) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragStateRef.current = {
      dragging: true,
      startX: clientX,
      startY: clientY,
      origPanX: panX,
      origPanY: panY,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.dragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = clientX - dragStateRef.current.startX;
    const dy = clientY - dragStateRef.current.startY;

    const nextX = Math.max(-150, Math.min(150, Math.round(dragStateRef.current.origPanX + (dx / (aspect.width * 0.6)) * 100)));
    const nextY = Math.max(-150, Math.min(150, Math.round(dragStateRef.current.origPanY + (dy / (aspect.height * 0.6)) * 100)));
    setPanX(nextX);
    setPanY(nextY);
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const handleReset = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setRotation(0);
  };

  const handleReplaceFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setCurrentSrc(compressed);
      handleReset();
    } catch (err) {
      alert('Could not read image file. Please try another file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleApply = async () => {
    if (!imgReady || !loadedImgRef.current) return;
    setSaving(true);
    try {
      const outCanvas = document.createElement('canvas');
      renderToCanvas(outCanvas, aspect.exportWidth, aspect.exportHeight, false);

      let exportedUrl;
      if (bgMode === 'white') {
        exportedUrl = outCanvas.toDataURL('image/jpeg', 0.88);
      } else {
        const webp = outCanvas.toDataURL('image/webp', 0.9);
        exportedUrl = webp.startsWith('data:image/webp') ? webp : outCanvas.toDataURL('image/png');
      }
      await onApply(exportedUrl);
    } catch (err) {
      console.error('Canvas export error:', err);
      alert('Unable to export edited image. Please upload a local image file and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 2200 }}>
      <div className="modal-content modal-large">
        <div className="modal-header">
          <h3>✂️ Edit Box Image{title ? ` — ${title}` : ''}</h3>
          <button type="button" className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {ASPECT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAspectId(opt.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: aspectId === opt.id ? '2px solid #667eea' : '1px solid #cbd5e1',
                    background: aspectId === opt.id ? '#eef2ff' : '#ffffff',
                    color: '#1e293b',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRotation((prev) => (prev + 90) % 360)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#1e293b',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                ↻ Rotate 90°
              </button>
              <button
                type="button"
                onClick={() => setBgMode((prev) => (prev === 'transparent' ? 'white' : 'transparent'))}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#1e293b',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                BG: {bgMode === 'transparent' ? 'Transparent' : 'White'}
              </button>
            </div>

            {loadError ? (
              <div
                style={{
                  padding: '24px',
                  borderRadius: '10px',
                  background: '#fff3cd',
                  color: '#856404',
                  textAlign: 'center',
                  maxWidth: '420px',
                }}
              >
                {loadError}
              </div>
            ) : (
              <div
                style={{
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
                  cursor: imgReady ? 'grab' : 'default',
                  touchAction: 'none',
                  userSelect: 'none',
                }}
                onMouseDown={handlePointerDown}
                onMouseMove={handlePointerMove}
                onMouseUp={handlePointerUp}
                onMouseLeave={handlePointerUp}
                onTouchStart={handlePointerDown}
                onTouchMove={handlePointerMove}
                onTouchEnd={handlePointerUp}
              >
                <canvas
                  ref={canvasRef}
                  width={aspect.width}
                  height={aspect.height}
                  style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
                />
              </div>
            )}

            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Drag directly on the preview to reposition, or use the zoom &amp; pan sliders below.
            </span>
          </div>

          <div className="form-row" style={{ marginBottom: '12px' }}>
            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label>Zoom ({Math.round(zoom * 100)}%)</label>
              <input
                type="range"
                min="0.35"
                max="3.5"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label>Horizontal Pan ({panX}%)</label>
              <input
                type="range"
                min="-150"
                max="150"
                step="1"
                value={panX}
                onChange={(e) => setPanX(parseInt(e.target.value, 10))}
              />
            </div>
          </div>

          <div className="form-row" style={{ alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Vertical Pan ({panY}%)</label>
              <input
                type="range"
                min="-150"
                max="150"
                step="1"
                value={panY}
                onChange={(e) => setPanY(parseInt(e.target.value, 10))}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                ref={replaceInputRef}
                type="file"
                accept="image/*"
                onChange={handleReplaceFile}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => replaceInputRef.current?.click()}
                style={{ padding: '9px 14px' }}
              >
                📁 Replace File
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleReset}
                style={{ padding: '9px 14px' }}
              >
                🔄 Reset
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleApply}
            disabled={!imgReady || saving}
          >
            {saving ? 'Applying...' : '✅ Apply Edited Image'}
          </button>
        </div>
      </div>
    </div>
  );
};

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
      const dataUrl = await compressImageFile(file);
      setFormData((prev) => ({ ...prev, image: dataUrl }));
    } catch (error) {
      console.error('Image upload error:', error);
      alert('Could not process this image. Please try another file or paste an image URL.');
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
    if (!file || !target) return;

    setBusyServiceId(target._id);
    try {
      const dataUrl = await compressImageFile(file);
      await persistImageChange(target, dataUrl);
    } catch (error) {
      console.error('Quick image change error:', error);
      alert('Failed to update box image. Please try again.');
    } finally {
      setBusyServiceId(null);
      setQuickUploadTarget(null);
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
        type="file"
        accept="image/*"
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
                  <label>Box Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Society Residential Program"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Badge / Subtitle (Optional)</label>
                  <input
                    type="text"
                    name="subtitle"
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
                <label style={{ marginBottom: '10px' }}>Service Box Image / Icon</label>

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
                      type="file"
                      accept="image/*"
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
                  type="text"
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
                <label>Short Description / Tagline (Optional)</label>
                <textarea
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Optional short tagline shown inside the service card"
                />
              </div>

              <div className="form-group">
                <label>Bullet Highlights (Optional — one per line)</label>
                <textarea
                  name="bulletsText"
                  rows={2}
                  value={formData.bulletsText}
                  onChange={handleChange}
                  placeholder={'Hands-on STEM kits\nWeekly mentor sessions'}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Target Link / Route *</label>
                  <input
                    type="text"
                    name="link"
                    value={formData.link}
                    onChange={handleChange}
                    placeholder="/society-program or /competitions"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>CTA Label (Optional)</label>
                  <input
                    type="text"
                    name="ctaText"
                    value={formData.ctaText}
                    onChange={handleChange}
                    placeholder="e.g., Explore →"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Hub Position Slot</label>
                  <select
                    name="positionClass"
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
                    <label>Order</label>
                    <input
                      type="number"
                      name="order"
                      value={formData.order}
                      onChange={handleChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group checkbox-group" style={{ marginTop: '18px' }}>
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

      {/* Interactive Zoom / Pan / Crop Image Editor Modal */}
      {imageEditorState && (
        <ImageEditorModal
          imageSrc={imageEditorState.imageSrc}
          title={imageEditorState.title}
          onClose={() => setImageEditorState(null)}
          onApply={async (editedDataUrl) => {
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
      )}
    </div>
  );
};

export default AdminServices;
