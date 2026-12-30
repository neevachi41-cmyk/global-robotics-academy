import React, { useEffect, useRef, useState } from 'react';
import { staffAPI } from '../../services/api';
import ImageEditorModal from '../../components/admin/ImageEditorModal';
import './shared.css';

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

const Staff = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [busyMemberId, setBusyMemberId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    bio: '',
    imageUrl: '',
    order: 0,
    isActive: true,
  });

  // Shared Gallery-style image editor state:
  // { mode: 'row' | 'modal', member?: object, imageSrc: string, title: string, isUploadFlow: boolean }
  const [imageEditorState, setImageEditorState] = useState(null);

  const rowFileInputRef = useRef(null);
  const modalFileInputRef = useRef(null);
  const quickUploadTargetRef = useRef(null);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const response = await staffAPI.getAdminAll();
      setMembers(Array.isArray(response.data) ? response.data : []);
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

  const persistMemberImage = async (member, nextImageUrl) => {
    setBusyMemberId(member._id);
    try {
      const response = await staffAPI.update(member._id, {
        ...member,
        imageUrl: nextImageUrl,
      });
      setMembers((prev) =>
        prev.map((m) => (m._id === member._id ? response.data : m))
      );
    } catch (error) {
      console.error('Error updating member image:', error);
      alert('Failed to update photo. Please try again.');
    } finally {
      setBusyMemberId(null);
    }
  };

  const triggerQuickRowUpload = (member) => {
    quickUploadTargetRef.current = member;
    rowFileInputRef.current?.click();
  };

  const handleQuickRowFileChange = async (e) => {
    const file = e.target.files?.[0];
    const target = quickUploadTargetRef.current;
    e.target.value = '';
    quickUploadTargetRef.current = null;
    if (!file || !target) return;

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      setImageEditorState({
        mode: 'row',
        member: target,
        imageSrc: rawDataUrl,
        title: target.name || 'GRA Team Member',
        isUploadFlow: true,
      });
    } catch (error) {
      console.error('Row photo upload error:', error);
      alert('Could not read the selected image.');
    }
  };

  const handleModalFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      setImageEditorState({
        mode: 'modal',
        imageSrc: rawDataUrl,
        title: formData.name || 'GRA Team Member',
        isUploadFlow: true,
      });
    } catch (error) {
      console.error('Modal photo upload error:', error);
      alert('Could not read the selected image.');
    }
  };

  const handleQuickRemoveImage = async (member) => {
    if (!member.imageUrl) return;
    if (!window.confirm(`Remove the photo for "${member.name}"?`)) return;
    await persistMemberImage(member, '');
  };

  const handleEditorFinish = async (finalDataUrl) => {
    if (!imageEditorState) return;
    const current = imageEditorState;
    setImageEditorState(null);

    if (current.mode === 'modal') {
      setFormData((prev) => ({ ...prev, imageUrl: finalDataUrl }));
    } else if (current.mode === 'row' && current.member) {
      await persistMemberImage(current.member, finalDataUrl);
    }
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
      <div className="admin-page-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2>GRA People (The People Behind GRA)</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
            Upload, crop/zoom, change, or remove photos for the &ldquo;The people behind GRA.&rdquo; section on the About page.
          </p>
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Person
        </button>
      </div>

      {/* Hidden quick-upload file input for table rows */}
      <input
        ref={rowFileInputRef}
        id="staff-row-file"
        name="staffRowFile"
        type="file"
        accept="image/*"
        aria-label="Quick upload photo"
        style={{ display: 'none' }}
        onChange={handleQuickRowFileChange}
      />

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Photo &amp; Image Controls</th>
              <th>Name</th>
              <th>Role</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const isBusy = busyMemberId === member._id;
              return (
                <tr key={member._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      {member.imageUrl ? (
                        <img
                          src={member.imageUrl}
                          alt={member.name}
                          className="gallery-preview"
                          title="Click to crop / edit photo"
                          onClick={() =>
                            setImageEditorState({
                              mode: 'row',
                              member,
                              imageSrc: member.imageUrl,
                              title: member.name,
                              isUploadFlow: false,
                            })
                          }
                          style={{
                            width: '64px',
                            height: '64px',
                            objectFit: 'cover',
                            borderRadius: '10px',
                            border: '1px solid #cbd5e1',
                            cursor: 'pointer',
                          }}
                        />
                      ) : (
                        <span
                          className="no-preview"
                          style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '10px',
                            background: '#f1f5f9',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem',
                          }}
                        >
                          👤
                        </span>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <button
                          type="button"
                          onClick={() => triggerQuickRowUpload(member)}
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
                          {isBusy ? 'Saving...' : member.imageUrl ? '📁 Change Image' : '📁 Upload Image'}
                        </button>

                        {member.imageUrl && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setImageEditorState({
                                  mode: 'row',
                                  member,
                                  imageSrc: member.imageUrl,
                                  title: member.name,
                                  isUploadFlow: false,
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
                              onClick={() => handleQuickRemoveImage(member)}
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
                  <td>{member.name}</td>
                  <td>{member.role}</td>
                  <td>{member.order}</td>
                  <td>
                    <span className={`status-badge ${member.isActive ? 'active' : 'inactive'}`}>
                      {member.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn-edit" onClick={() => handleOpenModal(member)}>
                      ✏️ Edit
                    </button>
                    <button className="btn-delete" onClick={() => handleDelete(member._id)}>
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              );
            })}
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
                <label htmlFor="staff-name">Full Name *</label>
                <input id="staff-name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="staff-role">Role / Designation</label>
                <input
                  id="staff-role"
                  type="text"
                  name="role"
                  autoComplete="organization-title"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g., Founder & Robotics Mentor"
                />
              </div>
              <div className="form-group">
                <label htmlFor="staff-bio">Short Bio</label>
                <textarea id="staff-bio" name="bio" autoComplete="off" rows={3} value={formData.bio} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="staff-image-url">Photo</label>
                <input
                  ref={modalFileInputRef}
                  id="staff-modal-file"
                  name="staffModalFile"
                  type="file"
                  accept="image/*"
                  aria-label="Upload person photo"
                  style={{ display: 'none' }}
                  onChange={handleModalFileChange}
                />

                {formData.imageUrl && (
                  <div style={{ marginBottom: '10px' }}>
                    <img
                      src={formData.imageUrl}
                      alt={formData.name || 'Preview'}
                      onClick={() =>
                        setImageEditorState({
                          mode: 'modal',
                          imageSrc: formData.imageUrl,
                          title: formData.name || 'GRA Team Member',
                          isUploadFlow: false,
                        })
                      }
                      title="Click to crop / edit photo"
                      style={{
                        width: '120px',
                        height: '120px',
                        objectFit: 'cover',
                        borderRadius: '12px',
                        border: '1px solid #cbd5e1',
                        cursor: 'pointer',
                        display: 'block',
                      }}
                    />
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => modalFileInputRef.current?.click()}
                  >
                    {formData.imageUrl ? '📁 Change / Upload Image' : '📁 Upload Image'}
                  </button>
                  {formData.imageUrl && (
                    <>
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() =>
                          setImageEditorState({
                            mode: 'modal',
                            imageSrc: formData.imageUrl,
                            title: formData.name || 'GRA Team Member',
                            isUploadFlow: false,
                          })
                        }
                        style={{ margin: 0, padding: '8px 14px' }}
                      >
                        ✂️ Edit / Crop Image
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => setFormData((prev) => ({ ...prev, imageUrl: '' }))}
                        style={{ padding: '8px 14px' }}
                      >
                        🚫 Remove Image
                      </button>
                    </>
                  )}
                </div>

                <input
                  id="staff-image-url"
                  type="text"
                  name="imageUrl"
                  autoComplete="off"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="/staff-photo.jpg or paste image URL"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="staff-order">Order</label>
                  <input id="staff-order" type="number" name="order" autoComplete="off" value={formData.order} onChange={handleChange} min="0" />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="staff-active">
                    <input
                      id="staff-active"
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

      {/* Shared Gallery-Style Crop / Zoom / Rotate / Flip / Brightness Editor Modal */}
      <ImageEditorModal
        isOpen={Boolean(imageEditorState)}
        imageSrc={imageEditorState?.imageSrc || ''}
        title={
          imageEditorState?.isUploadFlow
            ? `Edit Uploaded Photo — ${imageEditorState?.title || 'GRA Person'}`
            : `Edit Photo — ${imageEditorState?.title || 'GRA Person'}`
        }
        isUploadFlow={Boolean(imageEditorState?.isUploadFlow)}
        onCancel={() => setImageEditorState(null)}
        onUseOriginal={handleEditorFinish}
        onApply={handleEditorFinish}
      />
    </div>
  );
};

export default Staff;
