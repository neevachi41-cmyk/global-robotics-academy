import React, { useEffect, useState } from 'react';
import { programsAPI } from '../../services/api';
import { ALL_COURSES, normalizeCourseRecord, slugifyCourseTitle } from '../../data/courseDetails';
import './shared.css';

const ICON_OPTIONS = [
  { value: 'fa-solid fa-microchip', label: 'Microchip / Electronics' },
  { value: 'fa-solid fa-wifi', label: 'Wi-Fi / IoT' },
  { value: 'fa-solid fa-gamepad', label: 'Gamepad / Game Dev' },
  { value: 'fa-solid fa-cubes', label: 'Blocks / Scratch' },
  { value: 'fa-solid fa-rocket', label: 'Rocket / Space' },
  { value: 'fa-solid fa-gear', label: 'Gear / Advanced' },
  { value: 'fa-solid fa-robot', label: 'Robot / Autonomous' },
  { value: 'fa-solid fa-car-side', label: 'RoboRace' },
  { value: 'fa-solid fa-futbol', label: 'RoboSoccer / Sumo' },
  { value: 'fa-solid fa-route', label: 'Line Follower / Maze' },
  { value: 'fa-solid fa-shield-halved', label: 'Robo Wars' },
  { value: 'fa-solid fa-plane-up', label: 'Drone' },
  { value: 'fa-solid fa-gears', label: 'Customised / Gears' },
];

const KIND_OPTIONS = [
  { value: 'arduino', label: 'Arduino Circuit' },
  { value: 'iot', label: 'IoT Connected Devices' },
  { value: 'gamedev', label: 'Game Development' },
  { value: 'scratch', label: 'Scratch Blocks' },
  { value: 'aiml', label: 'AI / Neural Network' },
  { value: 'space', label: 'Space & Rocket' },
  { value: 'arduino-adv', label: 'Arduino Advanced' },
  { value: 'iot-adv', label: 'IoT Cloud Advanced' },
  { value: 'autonomous', label: 'Autonomous Path Robot' },
  { value: 'roborace', label: 'RoboRace Track' },
  { value: 'robosoccer', label: 'RoboSoccer Pitch' },
  { value: 'linefollower', label: 'Line Follower Maze' },
  { value: 'robowars', label: 'Robo Wars Arena' },
  { value: 'drone', label: 'Quadcopter Drone' },
  { value: 'customised', label: 'Customised Gears' },
];

const emptyPhases = () =>
  Array.from({ length: 5 }, (_, i) => ({
    number: `Phase ${i + 1}`,
    title: '',
    subtitle: '',
    topics: '',
  }));

const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    section: 'Online Courses',
    badge: 'Online',
    variant: 'online',
    kind: 'arduino',
    icon: 'fa-solid fa-microchip',
    tagline: '',
    description: '',
    ageGroup: '10+',
    duration: '1 Week',
    price: '₹1,999',
    priceNote: 'Live sessions & certificate',
    rating: '4.9',
    ratingCount: '120+',
    highlights: '',
    overview: '',
    totalDuration: '',
    format: '',
    batchSize: '',
    mode: '',
    images: '',
    phases: emptyPhases(),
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
      setPrograms(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error loading programs:', error);
      setApiError('Unable to reach backend API. Showing default 15 courses (connect backend to save edits).');
      setPrograms(ALL_COURSES);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncDefaultCourses = async () => {
    setSyncing(true);
    try {
      const existingSlugs = new Set(programs.map((p) => p.slug || slugifyCourseTitle(p.name || p.title || '')));
      const missing = ALL_COURSES.filter((c) => !existingSlugs.has(c.slug));
      for (let i = 0; i < missing.length; i += 1) {
        const c = missing[i];
        await programsAPI.create({
          name: c.title,
          slug: c.slug,
          section: c.section,
          badge: c.badge,
          variant: c.variant,
          kind: c.kind,
          icon: c.icon,
          tagline: c.tagline,
          description: c.description,
          category: c.section,
          ageGroup: c.age,
          duration: c.duration,
          price: c.price,
          priceNote: c.priceNote,
          rating: c.rating || '4.9',
          ratingCount: c.ratingCount || '120+',
          highlights: c.highlights,
          overview: c.overview,
          studentGains: c.studentGains,
          programEnables: c.programEnables,
          phases: c.phases,
          implementation: c.implementation,
          images: c.images || [],
          order: i + 1,
          isActive: true,
        });
      }
      await loadPrograms();
    } catch (error) {
      console.error('Error syncing default courses:', error);
      alert('Failed to sync default courses. Ensure the backend server is running.');
    } finally {
      setSyncing(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item && !item._id) {
      alert('Backend API is not connected or this default course is not synced yet. Click "Sync 15 Courses to DB" first.');
      return;
    }

    if (item) {
      const norm = normalizeCourseRecord(item);
      setEditingItem(item);
      const paddedPhases = Array.from({ length: 5 }, (_, idx) => {
        const p = norm.phases[idx] || {};
        return {
          number: p.number || `Phase ${idx + 1}`,
          title: p.title || '',
          subtitle: p.subtitle || '',
          topics: Array.isArray(p.topics) ? p.topics.join('\n') : '',
        };
      });

      setFormData({
        name: item.name || norm.title,
        slug: item.slug || norm.slug,
        section: item.section || norm.section,
        badge: item.badge || norm.badge,
        variant: item.variant || norm.variant,
        kind: item.kind || norm.kind,
        icon: item.icon || norm.icon,
        tagline: item.tagline || norm.tagline,
        description: item.description || norm.description,
        ageGroup: item.ageGroup || norm.age,
        duration: item.duration || norm.duration,
        price: item.price || norm.price,
        priceNote: item.priceNote || norm.priceNote,
        rating: item.rating || norm.rating || '4.9',
        ratingCount: item.ratingCount || norm.ratingCount || '120+',
        highlights: (norm.highlights || []).join(', '),
        overview: (norm.overview || []).join('\n\n'),
        totalDuration: norm.implementation?.totalDuration || '',
        format: norm.implementation?.format || '',
        batchSize: norm.implementation?.batchSize || '',
        mode: norm.implementation?.mode || '',
        images: (norm.images || []).join('\n'),
        phases: paddedPhases,
        order: item.order ?? 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        slug: '',
        section: 'Online Courses',
        badge: 'Online',
        variant: 'online',
        kind: 'arduino',
        icon: 'fa-solid fa-microchip',
        tagline: '',
        description: '',
        ageGroup: '10+',
        duration: '1 Week',
        price: '₹1,999',
        priceNote: 'Live sessions & certificate',
        rating: '4.9',
        ratingCount: '120+',
        highlights: 'Hands-On Projects, Live Mentor Support, Certified Program',
        overview: '',
        totalDuration: '1 Week',
        format: 'Live Interactive Sessions',
        batchSize: 'Mentored Small Batches',
        mode: 'Online',
        images: '',
        phases: emptyPhases(),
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

  const handlePhaseChange = (idx, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.phases];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, phases: updated };
    });
  };

  const handleImageFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({
            ...prev,
            images: prev.images ? `${prev.images}\n${reader.result}` : reader.result,
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const splitComma = (val) => val.split(',').map((s) => s.trim()).filter(Boolean);
      const splitLines = (val) => val.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

      const badge = formData.badge || 'Online';
      const variant = badge.toLowerCase().includes('advanced')
        ? 'advanced'
        : badge.toLowerCase().includes('offline')
          ? 'offline'
          : 'online';

      const phasesPayload = formData.phases
        .filter((p) => p.title.trim() || p.topics.trim())
        .map((p, idx) => ({
          number: p.number || `Phase ${idx + 1}`,
          title: p.title.trim() || `Phase ${idx + 1}`,
          subtitle: p.subtitle.trim(),
          topics: splitLines(p.topics),
        }));

      const data = {
        name: formData.name.trim(),
        slug: formData.slug.trim() || slugifyCourseTitle(formData.name),
        section: formData.section,
        badge,
        variant,
        kind: formData.kind,
        icon: formData.icon,
        tagline: formData.tagline.trim(),
        description: formData.description.trim(),
        category: formData.section,
        ageGroup: formData.ageGroup.trim(),
        duration: formData.duration.trim(),
        price: formData.price.trim(),
        priceNote: formData.priceNote.trim(),
        rating: formData.rating.trim() || '4.9',
        ratingCount: formData.ratingCount.trim() || '120+',
        highlights: splitComma(formData.highlights),
        overview: formData.overview
          .split(/\r?\n\s*\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        implementation: {
          totalDuration: formData.totalDuration.trim() || formData.duration.trim(),
          format: formData.format.trim(),
          batchSize: formData.batchSize.trim(),
          mode: formData.mode.trim(),
        },
        images: splitLines(formData.images),
        phases: phasesPayload,
        order: Number(formData.order) || 0,
        isActive: formData.isActive,
      };

      if (editingItem) {
        await programsAPI.update(editingItem._id, data);
      } else {
        await programsAPI.create(data);
      }

      handleCloseModal();
      loadPrograms();
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Error saving course. Please check required fields and try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!item._id) return;
    if (!window.confirm(`Are you sure you want to deactivate "${item.name || item.title}"?`)) return;

    try {
      await programsAPI.delete(item._id);
      loadPrograms();
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Error deleting course. Please try again.');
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
    return <div className="admin-loading">Loading courses...</div>;
  }

  const existingSlugs = new Set(programs.map((p) => p.slug || slugifyCourseTitle(p.name || p.title || '')));
  const hasMissingDefaults = !apiError && ALL_COURSES.some((c) => !existingSlugs.has(c.slug));

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <h2>Courses &amp; Programs Management</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {hasMissingDefaults && (
            <button className="btn-secondary" onClick={handleSyncDefaultCourses} disabled={syncing}>
              {syncing ? 'Syncing...' : '🔄 Sync 15 Courses to DB'}
            </button>
          )}
          <button className="btn-primary" onClick={() => handleOpenModal()}>
            ➕ Add Course
          </button>
        </div>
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
              <th>Course Name</th>
              <th>Section</th>
              <th>Badge</th>
              <th>Price</th>
              <th>Rating</th>
              <th>Duration</th>
              <th>Age</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {programs.map((program, idx) => (
              <tr key={program._id || program.slug || idx}>
                <td>
                  <i className={program.icon || 'fa-solid fa-robot'} style={{ color: '#0096B9', fontSize: '1.2rem' }}></i>
                </td>
                <td><strong>{program.name || program.title}</strong></td>
                <td>{program.section || program.category || '-'}</td>
                <td>{program.badge || '-'}</td>
                <td>{program.price || '-'}</td>
                <td>★ {program.rating || '4.9'}</td>
                <td>{program.duration || '-'}</td>
                <td>{program.ageGroup || program.age || '-'}</td>
                <td>
                  <span className={`status-badge ${program.isActive !== false ? 'active' : 'inactive'}`}>
                    {program.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn-edit" onClick={() => handleOpenModal(program)}>
                    ✏️ Edit
                  </button>
                  {program._id && (
                    <button className="btn-delete" onClick={() => handleDelete(program)}>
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
          <div className="modal-content" style={{ maxWidth: '780px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3>{editingItem ? 'Edit Course' : 'Add Course'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Course Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>URL Slug (auto if blank)</label>
                  <input type="text" name="slug" value={formData.slug} onChange={handleChange} placeholder="e.g. arduino-master-class" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Section *</label>
                  <select name="section" value={formData.section} onChange={handleChange}>
                    <option value="Online Courses">Online Courses</option>
                    <option value="Offline Competitive Robotics Workshops">Offline Competitive Robotics Workshops</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Badge *</label>
                  <select name="badge" value={formData.badge} onChange={handleChange}>
                    <option value="Online">Online</option>
                    <option value="Online · Advanced">Online · Advanced</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Illustration Style</label>
                  <select name="kind" value={formData.kind} onChange={handleChange}>
                    {KIND_OPTIONS.map((k) => (
                      <option key={k.value} value={k.value}>{k.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Icon</label>
                  <select name="icon" value={formData.icon} onChange={handleChange}>
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>{ic.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Age Group *</label>
                  <input type="text" name="ageGroup" value={formData.ageGroup} onChange={handleChange} required placeholder="e.g. 11+" />
                </div>
                <div className="form-group">
                  <label>Duration *</label>
                  <input type="text" name="duration" value={formData.duration} onChange={handleChange} required placeholder="e.g. 1 Week or 12+ hrs" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Course Price *</label>
                  <input type="text" name="price" value={formData.price} onChange={handleChange} required placeholder="e.g. ₹1,999 or Custom Quote" />
                </div>
                <div className="form-group">
                  <label>Price Note</label>
                  <input type="text" name="priceNote" value={formData.priceNote} onChange={handleChange} placeholder="e.g. Live sessions & certificate" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Course Rating (e.g. 4.9)</label>
                  <input type="text" name="rating" value={formData.rating} onChange={handleChange} placeholder="4.9" />
                </div>
                <div className="form-group">
                  <label>Reviews Count (e.g. 120+)</label>
                  <input type="text" name="ratingCount" value={formData.ratingCount} onChange={handleChange} placeholder="120+" />
                </div>
              </div>

              <div className="form-group">
                <label>Tagline</label>
                <input type="text" name="tagline" value={formData.tagline} onChange={handleChange} placeholder="Short hero subtitle" />
              </div>

              <div className="form-group">
                <label>Short Description *</label>
                <textarea name="description" rows="2" value={formData.description} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label>Highlights (comma-separated)</label>
                <input type="text" name="highlights" value={formData.highlights} onChange={handleChange} placeholder="20+ Projects, Practical Kit, Certified Program" />
              </div>

              <div className="form-group">
                <label>Executive Overview (separate paragraphs with a blank line)</label>
                <textarea name="overview" rows="4" value={formData.overview} onChange={handleChange} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Duration (Detail Page)</label>
                  <input type="text" name="totalDuration" value={formData.totalDuration} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Delivery Format</label>
                  <input type="text" name="format" value={formData.format} onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Batch Size</label>
                  <input type="text" name="batchSize" value={formData.batchSize} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Mode</label>
                  <input type="text" name="mode" value={formData.mode} onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label>Course Gallery Images (one URL per line, or upload below)</label>
                <textarea name="images" rows="3" value={formData.images} onChange={handleChange} placeholder="https://... or /my-photo.jpg" />
                <input type="file" accept="image/*" multiple onChange={handleImageFileUpload} style={{ marginTop: '6px' }} />
              </div>

              <div className="form-group">
                <label style={{ marginBottom: '8px', display: 'block' }}>5-Phase Academic Structure</label>
                {formData.phases.map((phase, idx) => (
                  <div key={phase.number} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px', marginBottom: '10px', background: '#f8fafc' }}>
                    <strong style={{ fontSize: '13px', color: '#0096B9' }}>{phase.number}</strong>
                    <div className="form-row" style={{ marginTop: '6px' }}>
                      <input
                        type="text"
                        placeholder="Phase Title"
                        value={phase.title}
                        onChange={(e) => handlePhaseChange(idx, 'title', e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Phase Subtitle"
                        value={phase.subtitle}
                        onChange={(e) => handlePhaseChange(idx, 'subtitle', e.target.value)}
                      />
                    </div>
                    <textarea
                      rows="2"
                      placeholder="Topics (one per line)"
                      value={phase.topics}
                      onChange={(e) => handlePhaseChange(idx, 'topics', e.target.value)}
                      style={{ marginTop: '6px', width: '100%' }}
                    />
                  </div>
                ))}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Display Order</label>
                  <input type="number" name="order" value={formData.order} onChange={handleChange} />
                </div>
                <div className="form-group checkbox-group">
                  <label>
                    <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} />
                    Active (Visible on Website)
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn-primary">{editingItem ? 'Update Course' : 'Create Course'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Programs;
