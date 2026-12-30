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
    outcome: '',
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
    studentGains: '',
    programEnables: '',
    toolkitText: '',
    totalDuration: '',
    format: '',
    batchSize: '',
    mode: '',
    images: [],
    trainerName: '',
    trainerRole: '',
    trainerBio: '',
    trainerPhoto: '',
    addonKits: [],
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
          addonKits: c.addonKits || [],
          toolkit: c.toolkit || [],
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
          outcome: p.outcome || '',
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
        studentGains: (norm.studentGains || []).join('\n'),
        programEnables: (norm.programEnables || []).join('\n'),
        toolkitText: Array.isArray(norm.toolkit)
          ? norm.toolkit
              .map((t) => (t.qty !== undefined && t.qty !== '' ? `${t.name} | ${t.qty}` : t.name))
              .join('\n')
          : '',
        totalDuration: norm.implementation?.totalDuration || '',
        format: norm.implementation?.format || '',
        batchSize: norm.implementation?.batchSize || '',
        mode: norm.implementation?.mode || '',
        images: Array.isArray(norm.images) ? norm.images : [],
        trainerName: item.trainer?.name || norm.trainer?.name || '',
        trainerRole: item.trainer?.role || norm.trainer?.role || '',
        trainerBio: item.trainer?.bio || norm.trainer?.bio || '',
        trainerPhoto: item.trainer?.photo || norm.trainer?.photo || '',
        addonKits: Array.isArray(norm.addonKits) ? norm.addonKits : [],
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
        studentGains: '',
        programEnables: '',
        toolkitText: '',
        totalDuration: '1 Week',
        format: 'Live Interactive Sessions',
        batchSize: 'Mentored Small Batches',
        mode: 'Online',
        images: [],
        trainerName: 'GRA Lead Robotics Mentor',
        trainerRole: 'Competition & STEM Mentor',
        trainerBio: '',
        trainerPhoto: '',
        addonKits: [],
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
            images: [...prev.images, { url: reader.result, description: '' }],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleAddImageRow = () => {
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, { url: '', description: '' }],
    }));
  };

  const handleImageItemChange = (idx, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.images];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, images: updated };
    });
  };

  const handleRemoveImageItem = (idx) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleTrainerPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, trainerPhoto: reader.result }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddKitRow = () => {
    setFormData((prev) => ({
      ...prev,
      addonKits: [...prev.addonKits, { name: '', price: '₹999', description: '', image: '' }],
    }));
  };

  const handleKitChange = (idx, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.addonKits];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, addonKits: updated };
    });
  };

  const handleKitImageUpload = (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleKitChange(idx, 'image', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveKit = (idx) => {
    setFormData((prev) => ({
      ...prev,
      addonKits: prev.addonKits.filter((_, i) => i !== idx),
    }));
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
        .filter((p) => p.title.trim() || p.topics.trim() || p.outcome.trim())
        .map((p, idx) => ({
          number: p.number || `Phase ${idx + 1}`,
          title: p.title.trim() || `Phase ${idx + 1}`,
          subtitle: p.subtitle.trim(),
          topics: splitLines(p.topics),
          outcome: (p.outcome || '').trim(),
        }));

      const toolkitPayload = splitLines(formData.toolkitText).map((line, idx) => {
        const [rawName, rawQty] = line.split('|');
        const name = (rawName || '').trim();
        const qtyStr = (rawQty || '').trim();
        const qtyNum = qtyStr !== '' && !Number.isNaN(Number(qtyStr)) ? Number(qtyStr) : qtyStr;
        return { sr: idx + 1, name, qty: qtyNum };
      }).filter((t) => t.name);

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
        studentGains: splitLines(formData.studentGains),
        programEnables: splitLines(formData.programEnables),
        toolkit: toolkitPayload,
        implementation: {
          totalDuration: formData.totalDuration.trim() || formData.duration.trim(),
          format: formData.format.trim(),
          batchSize: formData.batchSize.trim(),
          mode: formData.mode.trim(),
        },
        images: formData.images
          .map((img) => ({ url: (img.url || '').trim(), description: (img.description || '').trim() }))
          .filter((img) => img.url),
        trainer: {
          name: formData.trainerName.trim(),
          role: formData.trainerRole.trim(),
          bio: formData.trainerBio.trim(),
          photo: formData.trainerPhoto.trim(),
        },
        addonKits: formData.addonKits
          .map((k) => ({
            name: (k.name || '').trim(),
            price: (k.price || '').trim(),
            description: (k.description || '').trim(),
            image: (k.image || '').trim(),
          }))
          .filter((k) => k.name),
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
                  <label htmlFor="prog-name">Course Name *</label>
                  <input id="prog-name" type="text" name="name" autoComplete="off" value={formData.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="prog-slug">URL Slug (auto if blank)</label>
                  <input id="prog-slug" type="text" name="slug" autoComplete="off" value={formData.slug} onChange={handleChange} placeholder="e.g. arduino-master-class" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-section">Section *</label>
                  <select id="prog-section" name="section" autoComplete="off" value={formData.section} onChange={handleChange}>
                    <option value="Online Courses">Online Courses</option>
                    <option value="Society Residential Program">Society Residential Program</option>
                    <option value="1:1 Robotics Guidance Classes">1:1 Robotics Guidance Classes</option>
                    <option value="Offline Competitive Robotics Workshops">Offline Competitive Robotics Workshops</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="prog-badge">Badge *</label>
                  <select id="prog-badge" name="badge" autoComplete="off" value={formData.badge} onChange={handleChange}>
                    <option value="Online">Online</option>
                    <option value="Online · Advanced">Online · Advanced</option>
                    <option value="Offline">Offline</option>
                    <option value="In-Society">In-Society</option>
                    <option value="1:1 Live">1:1 Live</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-kind">Illustration Style</label>
                  <select id="prog-kind" name="kind" autoComplete="off" value={formData.kind} onChange={handleChange}>
                    {KIND_OPTIONS.map((k) => (
                      <option key={k.value} value={k.value}>{k.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="prog-icon">Icon</label>
                  <select id="prog-icon" name="icon" autoComplete="off" value={formData.icon} onChange={handleChange}>
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>{ic.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-ageGroup">Age Group *</label>
                  <input id="prog-ageGroup" type="text" name="ageGroup" autoComplete="off" value={formData.ageGroup} onChange={handleChange} required placeholder="e.g. 11+" />
                </div>
                <div className="form-group">
                  <label htmlFor="prog-duration">Duration *</label>
                  <input id="prog-duration" type="text" name="duration" autoComplete="off" value={formData.duration} onChange={handleChange} required placeholder="e.g. 1 Week or 12+ hrs" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-price">Course Price *</label>
                  <input id="prog-price" type="text" name="price" autoComplete="off" value={formData.price} onChange={handleChange} required placeholder="e.g. ₹1,999 or Custom Quote" />
                </div>
                <div className="form-group">
                  <label htmlFor="prog-priceNote">Price Note</label>
                  <input id="prog-priceNote" type="text" name="priceNote" autoComplete="off" value={formData.priceNote} onChange={handleChange} placeholder="e.g. Live sessions & certificate" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-rating">Course Rating (e.g. 4.9)</label>
                  <input id="prog-rating" type="text" name="rating" autoComplete="off" value={formData.rating} onChange={handleChange} placeholder="4.9" />
                </div>
                <div className="form-group">
                  <label htmlFor="prog-ratingCount">Reviews Count (e.g. 120+)</label>
                  <input id="prog-ratingCount" type="text" name="ratingCount" autoComplete="off" value={formData.ratingCount} onChange={handleChange} placeholder="120+" />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prog-tagline">Tagline</label>
                <input id="prog-tagline" type="text" name="tagline" autoComplete="off" value={formData.tagline} onChange={handleChange} placeholder="Short hero subtitle" />
              </div>

              <div className="form-group">
                <label htmlFor="prog-description">Short Description *</label>
                <textarea id="prog-description" name="description" autoComplete="off" rows="2" value={formData.description} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label htmlFor="prog-highlights">Highlights (comma-separated)</label>
                <input id="prog-highlights" type="text" name="highlights" autoComplete="off" value={formData.highlights} onChange={handleChange} placeholder="20+ Projects, Practical Kit, Certified Program" />
              </div>

              <div className="form-group">
                <label htmlFor="prog-overview">Executive Overview (separate paragraphs with a blank line)</label>
                <textarea id="prog-overview" name="overview" autoComplete="off" rows="4" value={formData.overview} onChange={handleChange} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-totalDuration">Total Duration (Detail Page)</label>
                  <input id="prog-totalDuration" type="text" name="totalDuration" autoComplete="off" value={formData.totalDuration} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="prog-format">Delivery Format</label>
                  <input id="prog-format" type="text" name="format" autoComplete="off" value={formData.format} onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-batchSize">Batch Size</label>
                  <input id="prog-batchSize" type="text" name="batchSize" autoComplete="off" value={formData.batchSize} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="prog-mode">Mode</label>
                  <input id="prog-mode" type="text" name="mode" autoComplete="off" value={formData.mode} onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prog-gallery-upload" style={{ marginBottom: '8px', display: 'block' }}>
                  Course Gallery Photos &amp; Descriptions
                </label>
                <div style={{ display: 'grid', gap: '10px', marginBottom: '10px' }}>
                  {formData.images.map((imgItem, idx) => (
                    <div
                      key={idx}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '10px',
                        background: '#f8fafc',
                        display: 'grid',
                        gridTemplateColumns: '64px 1fr auto',
                        gap: '10px',
                        alignItems: 'center',
                      }}
                    >
                      {imgItem.url ? (
                        <img
                          src={imgItem.url}
                          alt={imgItem.description || `Photo ${idx + 1}`}
                          style={{ width: '64px', height: '48px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                      ) : (
                        <div style={{ width: '64px', height: '48px', borderRadius: '6px', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#64748b' }}>
                          No img
                        </div>
                      )}
                      <div style={{ display: 'grid', gap: '6px' }}>
                        <input
                          id={`prog-img-url-${idx}`}
                          name={`imageUrl-${idx}`}
                          type="text"
                          autoComplete="off"
                          aria-label={`Photo ${idx + 1} URL`}
                          placeholder="Image URL (or upload below)"
                          value={imgItem.url}
                          onChange={(e) => handleImageItemChange(idx, 'url', e.target.value)}
                        />
                        <input
                          id={`prog-img-desc-${idx}`}
                          name={`imageDesc-${idx}`}
                          type="text"
                          autoComplete="off"
                          aria-label={`Photo ${idx + 1} description`}
                          placeholder="Photo description / caption"
                          value={imgItem.description}
                          onChange={(e) => handleImageItemChange(idx, 'description', e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => handleRemoveImageItem(idx)}
                        style={{ padding: '6px 10px' }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" className="btn-secondary" onClick={handleAddImageRow}>
                    + Add Photo URL
                  </button>
                  <input id="prog-gallery-upload" name="galleryUpload" type="file" accept="image/*" multiple onChange={handleImageFileUpload} />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prog-trainer-name" style={{ marginBottom: '8px', display: 'block' }}>Course Trainer</label>
                <div className="form-row">
                  <div className="form-group">
                    <input
                      id="prog-trainer-name"
                      type="text"
                      name="trainerName"
                      autoComplete="name"
                      aria-label="Trainer Name"
                      placeholder="Trainer Name"
                      value={formData.trainerName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      id="prog-trainer-role"
                      type="text"
                      name="trainerRole"
                      autoComplete="organization-title"
                      aria-label="Trainer Role or Title"
                      placeholder="Trainer Role / Title"
                      value={formData.trainerRole}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <textarea
                  id="prog-trainer-bio"
                  name="trainerBio"
                  autoComplete="off"
                  aria-label="Trainer Bio or Experience"
                  rows="2"
                  placeholder="Trainer Bio / Experience"
                  value={formData.trainerBio}
                  onChange={handleChange}
                  style={{ width: '100%', marginTop: '6px' }}
                />
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' }}>
                  <input
                    id="prog-trainer-photo"
                    type="text"
                    name="trainerPhoto"
                    autoComplete="off"
                    aria-label="Trainer Photo URL"
                    placeholder="Trainer Photo URL (or upload)"
                    value={formData.trainerPhoto}
                    onChange={handleChange}
                    style={{ flex: 1, minWidth: '220px' }}
                  />
                  <input id="prog-trainer-photo-file" name="trainerPhotoFile" type="file" accept="image/*" aria-label="Upload trainer photo" onChange={handleTrainerPhotoUpload} />
                </div>
              </div>

              <div className="form-group">
                <span className="form-label-heading" style={{ marginBottom: '8px', display: 'block', fontWeight: 600 }}>Course Hardware Kit (Included with Course)</span>
                <div style={{ display: 'grid', gap: '10px', marginBottom: '10px' }}>
                  {formData.addonKits.map((kit, idx) => (
                    <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px', background: '#f8fafc' }}>
                      <div className="form-row">
                        <input
                          id={`prog-kit-name-${idx}`}
                          name={`kitName-${idx}`}
                          type="text"
                          autoComplete="off"
                          aria-label={`Kit ${idx + 1} Name`}
                          placeholder="Kit Name"
                          value={kit.name}
                          onChange={(e) => handleKitChange(idx, 'name', e.target.value)}
                        />
                        <input
                          id={`prog-kit-price-${idx}`}
                          name={`kitPrice-${idx}`}
                          type="text"
                          autoComplete="off"
                          aria-label={`Kit ${idx + 1} Reference Value`}
                          placeholder="Reference Value (optional)"
                          value={kit.price}
                          onChange={(e) => handleKitChange(idx, 'price', e.target.value)}
                        />
                      </div>
                      <input
                        id={`prog-kit-desc-${idx}`}
                        name={`kitDesc-${idx}`}
                        type="text"
                        autoComplete="off"
                        aria-label={`Kit ${idx + 1} Description`}
                        placeholder="Kit Description"
                        value={kit.description}
                        onChange={(e) => handleKitChange(idx, 'description', e.target.value)}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          id={`prog-kit-img-${idx}`}
                          name={`kitImg-${idx}`}
                          type="text"
                          autoComplete="off"
                          aria-label={`Kit ${idx + 1} Image URL`}
                          placeholder="Kit Image URL (or upload)"
                          value={kit.image}
                          onChange={(e) => handleKitChange(idx, 'image', e.target.value)}
                          style={{ flex: 1, minWidth: '180px' }}
                        />
                        <input id={`prog-kit-img-file-${idx}`} name={`kitImgFile-${idx}`} type="file" accept="image/*" aria-label={`Upload kit ${idx + 1} image`} onChange={(e) => handleKitImageUpload(idx, e)} />
                        <button type="button" className="btn-delete" onClick={() => handleRemoveKit(idx)} style={{ padding: '6px 10px' }}>
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn-secondary" onClick={handleAddKitRow}>
                  + Add Kit
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="prog-toolkitText">Kit Box Contents (&ldquo;What&rsquo;s in the box&rdquo; — one per line, optional &ldquo;| Qty&rdquo;)</label>
                <textarea
                  id="prog-toolkitText"
                  rows="4"
                  name="toolkitText"
                  autoComplete="off"
                  placeholder={"Arduino UNO R3 Board | 1\nUltrasonic Sensor (HC-SR04) | 1\nBreadboard & Jumper Wires | 1 Set"}
                  value={formData.toolkitText}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <span className="form-label-heading" style={{ marginBottom: '8px', display: 'block', fontWeight: 600 }}>Why This Program Matters</span>
                <div className="form-row">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="prog-studentGains">Modern Education Demands (one per line)</label>
                    <textarea
                      id="prog-studentGains"
                      rows="4"
                      name="studentGains"
                      autoComplete="off"
                      placeholder="Practical exposure alongside theoretical concepts"
                      value={formData.studentGains}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label htmlFor="prog-programEnables">This Program Enables (one per line)</label>
                    <textarea
                      id="prog-programEnables"
                      rows="4"
                      name="programEnables"
                      autoComplete="off"
                      placeholder="Strengthen foundational STEM & applied engineering skills"
                      value={formData.programEnables}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <span className="form-label-heading" style={{ marginBottom: '8px', display: 'block', fontWeight: 600 }}>Structured Learning Progression (5 Phases)</span>
                {formData.phases.map((phase, idx) => (
                  <div key={phase.number} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px', marginBottom: '10px', background: '#f8fafc' }}>
                    <strong style={{ fontSize: '13px', color: '#0096B9' }}>{phase.number}</strong>
                    <div className="form-row" style={{ marginTop: '6px' }}>
                      <input
                        id={`prog-phase-title-${idx}`}
                        name={`phaseTitle-${idx}`}
                        type="text"
                        autoComplete="off"
                        aria-label={`${phase.number} Title`}
                        placeholder="Phase Title"
                        value={phase.title}
                        onChange={(e) => handlePhaseChange(idx, 'title', e.target.value)}
                      />
                      <input
                        id={`prog-phase-sub-${idx}`}
                        name={`phaseSubtitle-${idx}`}
                        type="text"
                        autoComplete="off"
                        aria-label={`${phase.number} Subtitle`}
                        placeholder="Phase Subtitle"
                        value={phase.subtitle}
                        onChange={(e) => handlePhaseChange(idx, 'subtitle', e.target.value)}
                      />
                    </div>
                    <textarea
                      id={`prog-phase-topics-${idx}`}
                      name={`phaseTopics-${idx}`}
                      rows="2"
                      autoComplete="off"
                      aria-label={`${phase.number} Topics`}
                      placeholder="Topics (one per line)"
                      value={phase.topics}
                      onChange={(e) => handlePhaseChange(idx, 'topics', e.target.value)}
                      style={{ marginTop: '6px', width: '100%' }}
                    />
                    <input
                      id={`prog-phase-outcome-${idx}`}
                      name={`phaseOutcome-${idx}`}
                      type="text"
                      autoComplete="off"
                      aria-label={`${phase.number} Outcome`}
                      placeholder="Phase Outcome (optional)"
                      value={phase.outcome || ''}
                      onChange={(e) => handlePhaseChange(idx, 'outcome', e.target.value)}
                      style={{ marginTop: '6px', width: '100%' }}
                    />
                  </div>
                ))}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="prog-order">Display Order</label>
                  <input id="prog-order" type="number" name="order" autoComplete="off" value={formData.order} onChange={handleChange} />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="prog-active">
                    <input id="prog-active" type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} />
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
