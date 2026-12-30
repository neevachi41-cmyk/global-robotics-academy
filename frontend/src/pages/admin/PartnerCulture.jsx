import React, { useEffect, useRef, useState } from 'react';
import { settingsAPI } from '../../services/api';
import ImageEditorModal from '../../components/admin/ImageEditorModal';
import './shared.css';

const DEFAULT_PARTNER_IMAGES = [
  { title: 'School Robotics Championships', image: '/P 1.jpeg' },
  { title: 'IRC League', image: '/P 2.jpeg' },
  { title: 'Smart India Hackathon – Hardware Edition', image: '/P 3.jpeg' },
  { title: 'ABU Robocon India', image: '/P 4.jpeg' },
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

const PartnerCulture = () => {
  const [items, setItems] = useState(DEFAULT_PARTNER_IMAGES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');

  // Image editor modal state: { mode: 'add' | 'edit', index?: number, imageSrc: string, title: string, isUploadFlow: boolean }
  const [editorState, setEditorState] = useState(null);

  const addFileInputRef = useRef(null);
  const replaceFileInputRef = useRef(null);
  const replaceIndexRef = useRef(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const flashNotice = (msg) => {
    setStatusMessage(msg);
    window.clearTimeout(flashNotice._t);
    flashNotice._t = window.setTimeout(() => setStatusMessage(''), 4000);
  };

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await settingsAPI.get();
      const list = res.data?.partnerBandImages;
      if (Array.isArray(list) && list.length > 0) {
        setItems(list);
      } else {
        setItems(DEFAULT_PARTNER_IMAGES);
      }
    } catch (error) {
      console.error('Error loading partner culture images:', error);
      setItems(DEFAULT_PARTNER_IMAGES);
    } finally {
      setLoading(false);
    }
  };

  const persistList = async (nextItems, noticeText = 'Changes saved!') => {
    setItems(nextItems);
    setSaving(true);
    try {
      await settingsAPI.update({ partnerBandImages: nextItems });
      flashNotice(noticeText);
    } catch (error) {
      console.error('Error saving partner culture images:', error);
      alert('Failed to save changes. Please make sure the backend server is running.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      setEditorState({
        mode: 'add',
        imageSrc: dataUrl,
        title: baseTitle || 'Robotics Culture Photo',
        isUploadFlow: true,
      });
    } catch (error) {
      console.error(error);
      alert('Could not read the selected image.');
    }
  };

  const handleReplaceFileSelected = async (e) => {
    const file = e.target.files?.[0];
    const idx = replaceIndexRef.current;
    e.target.value = '';
    replaceIndexRef.current = null;
    if (!file || idx === null || idx === undefined) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setEditorState({
        mode: 'edit',
        index: idx,
        imageSrc: dataUrl,
        title: items[idx]?.title || `Photo ${idx + 1}`,
        isUploadFlow: true,
      });
    } catch (error) {
      console.error(error);
      alert('Could not read the selected image.');
    }
  };

  const handleAddByUrl = async (e) => {
    e.preventDefault();
    const trimmedUrl = urlInput.trim();
    if (!trimmedUrl) return;
    const next = [...items, { title: titleInput.trim() || 'Robotics Culture', image: trimmedUrl }];
    setUrlInput('');
    setTitleInput('');
    await persistList(next, 'Photo added to Partner Culture slider.');
  };

  const handleEditorFinish = async (finalDataUrl) => {
    if (!editorState) return;
    const { mode, index, title } = editorState;
    setEditorState(null);

    if (mode === 'add') {
      const next = [...items, { title: title || 'Robotics Culture', image: finalDataUrl }];
      await persistList(next, 'Uploaded image added to Partner Culture slider.');
    } else if (mode === 'edit' && typeof index === 'number') {
      const next = items.map((item, i) => (i === index ? { ...item, image: finalDataUrl } : item));
      await persistList(next, 'Image updated.');
    }
  };

  const handleTitleChange = (idx, value) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, title: value } : item)));
  };

  const handleSaveTitle = async () => {
    await persistList(items, 'Titles saved.');
  };

  const handleMove = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const next = [...items];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    await persistList(next, 'Order updated.');
  };

  const handleDelete = async (idx) => {
    if (!window.confirm('Remove this image from "Build a Competition-Ready Robotics Culture"?')) return;
    const next = items.filter((_, i) => i !== idx);
    await persistList(next, 'Image removed.');
  };

  if (loading) {
    return <div className="admin-loading">Loading Partner Culture images...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2>Partner Culture &mdash; Scrolling Images</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
            Manage the images shown in the &ldquo;Build a Competition-Ready Robotics Culture&rdquo; section. Upload, crop/zoom, replace, reorder, or delete anytime.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            ref={addFileInputRef}
            id="pc-add-file"
            name="addFile"
            type="file"
            accept="image/*"
            aria-label="Upload new partner culture image"
            style={{ display: 'none' }}
            onChange={handleAddFileSelected}
          />
          <input
            ref={replaceFileInputRef}
            id="pc-replace-file"
            name="replaceFile"
            type="file"
            accept="image/*"
            aria-label="Replace partner culture image"
            style={{ display: 'none' }}
            onChange={handleReplaceFileSelected}
          />
          <button
            type="button"
            className="btn-primary"
            disabled={saving}
            onClick={() => addFileInputRef.current?.click()}
          >
            📤 Upload &amp; Edit New Image
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          style={{
            marginBottom: '16px',
            padding: '10px 16px',
            borderRadius: '10px',
            background: '#dcfce7',
            color: '#166534',
            border: '1px solid #86efac',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          ✓ {statusMessage}
        </div>
      )}

      {/* Optional Add by URL bar */}
      <form
        onSubmit={handleAddByUrl}
        style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '20px',
          padding: '14px 16px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          alignItems: 'center',
        }}
      >
        <input
          id="pc-url-input"
          name="imageUrl"
          type="text"
          autoComplete="off"
          placeholder="Or paste image URL (e.g. /P 1.jpeg or https://...)"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          style={{ flex: '2 1 240px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
        />
        <input
          id="pc-title-input"
          name="imageTitle"
          type="text"
          autoComplete="off"
          placeholder="Caption / Alt title (optional)"
          value={titleInput}
          onChange={(e) => setTitleInput(e.target.value)}
          style={{ flex: '1 1 180px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
        />
        <button type="submit" className="btn-secondary" disabled={saving || !urlInput.trim()}>
          ➕ Add by URL
        </button>
      </form>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Preview</th>
              <th>Caption / Alt Title</th>
              <th>Image Actions</th>
              <th>Order &amp; Remove</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={`${item.image?.slice(0, 32)}-${idx}`}>
                <td>{idx + 1}</td>
                <td>
                  <img
                    src={item.image}
                    alt={item.title || `Slide ${idx + 1}`}
                    onClick={() =>
                      setEditorState({
                        mode: 'edit',
                        index: idx,
                        imageSrc: item.image,
                        title: item.title || `Photo ${idx + 1}`,
                        isUploadFlow: false,
                      })
                    }
                    title="Click to crop / edit image"
                    style={{
                      width: '120px',
                      height: '76px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      display: 'block',
                    }}
                  />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      id={`pc-row-title-${idx}`}
                      name={`rowTitle-${idx}`}
                      type="text"
                      autoComplete="off"
                      aria-label={`Caption for slide ${idx + 1}`}
                      value={item.title || ''}
                      onChange={(e) => handleTitleChange(idx, e.target.value)}
                      onBlur={handleSaveTitle}
                      placeholder="Caption / Alt text"
                      style={{
                        width: '100%',
                        minWidth: '180px',
                        padding: '7px 10px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                      }}
                    />
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={saving}
                      onClick={() => {
                        replaceIndexRef.current = idx;
                        replaceFileInputRef.current?.click();
                      }}
                      style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    >
                      📁 Change Image
                    </button>
                    <button
                      type="button"
                      className="btn-edit"
                      disabled={saving}
                      onClick={() =>
                        setEditorState({
                          mode: 'edit',
                          index: idx,
                          imageSrc: item.image,
                          title: item.title || `Photo ${idx + 1}`,
                          isUploadFlow: false,
                        })
                      }
                      style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    >
                      ✂️ Crop / Edit
                    </button>
                  </div>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={saving || idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    style={{ padding: '5px 9px', marginRight: '6px' }}
                    title="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={saving || idx === items.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    style={{ padding: '5px 9px', marginRight: '6px' }}
                    title="Move down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn-delete"
                    disabled={saving}
                    onClick={() => handleDelete(idx)}
                  >
                    🗑️ Delete
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                  No images yet. Click <strong>Upload &amp; Edit New Image</strong> above to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ImageEditorModal
        isOpen={Boolean(editorState)}
        imageSrc={editorState?.imageSrc || ''}
        title={
          editorState?.isUploadFlow
            ? `Edit Uploaded Image — ${editorState?.title || 'Partner Culture'}`
            : `Crop / Edit Image — ${editorState?.title || 'Partner Culture'}`
        }
        isUploadFlow={Boolean(editorState?.isUploadFlow)}
        onCancel={() => setEditorState(null)}
        onUseOriginal={handleEditorFinish}
        onApply={handleEditorFinish}
      />
    </div>
  );
};

export default PartnerCulture;
