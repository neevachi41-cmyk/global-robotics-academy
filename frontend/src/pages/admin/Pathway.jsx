import React, { useEffect, useMemo, useState } from 'react';
import { pathwayAPI } from '../../services/api';
import { DEFAULT_PATHWAY_STEPS } from '../../data/defaultPathway';
import PathwayFlowchart, { normalizePathwaySteps } from '../../components/Pathway';
import './shared.css';

const sortAdminSteps = (list) => {
  if (!Array.isArray(list)) return [];
  return [...list]
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const activeA = a.item.isActive !== false ? 0 : 1;
      const activeB = b.item.isActive !== false ? 0 : 1;
      if (activeA !== activeB) return activeA - activeB;
      const orderA = Number.isFinite(Number(a.item.order)) ? Number(a.item.order) : a.idx + 1;
      const orderB = Number.isFinite(Number(b.item.order)) ? Number(b.item.order) : b.idx + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.idx - b.idx;
    })
    .map(({ item }) => item);
};

const Pathway = () => {
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    phase: '',
    order: 1,
    isActive: true,
  });

  useEffect(() => {
    loadPathway();
  }, []);

  const activeSteps = useMemo(() => normalizePathwaySteps(steps), [steps]);

  const loadPathway = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await pathwayAPI.getAdminAll();
      setSteps(sortAdminSteps(response.data));
    } catch (error) {
      console.error('Error loading pathway boxes:', error);
      setApiError(
        'Unable to reach backend API. Showing default pathway boxes in local preview mode (connect backend to persist changes).'
      );
      setSteps(
        DEFAULT_PATHWAY_STEPS.map((step, idx) => ({
          ...step,
          order: step.order ?? idx + 1,
          isActive: step.isActive !== false,
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  const reindexActiveBackendSteps = async (currentList) => {
    const active = sortAdminSteps(currentList).filter((s) => s && s.isActive !== false && s._id);
    const updates = active
      .map((step, idx) => ({ step, desiredOrder: idx + 1 }))
      .filter(({ step, desiredOrder }) => Number(step.order) !== desiredOrder);

    if (updates.length > 0) {
      await Promise.all(
        updates.map(({ step, desiredOrder }) =>
          pathwayAPI.update(step._id, {
            title: step.title,
            description: step.description,
            phase: step.phase || '',
            order: desiredOrder,
            isActive: true,
          })
        )
      );
    }
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        description: item.description,
        phase: item.phase || '',
        order: item.order ?? activeSteps.length + 1,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        description: '',
        phase: '',
        order: activeSteps.length + 1,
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
    const payload = {
      ...formData,
      order: Number(formData.order) || activeSteps.length + 1,
    };

    // Offline preview fallback when backend is unreachable
    if (apiError && (!editingItem || !editingItem._id)) {
      setSteps((prev) => {
        let next;
        if (editingItem) {
          next = prev.map((s) => (s === editingItem ? { ...s, ...payload } : s));
        } else {
          next = [...prev, { ...payload, _localId: `local-${Date.now()}` }];
        }
        let activeCounter = 0;
        return sortAdminSteps(next).map((s) => {
          if (s.isActive !== false) {
            activeCounter += 1;
            return { ...s, order: activeCounter };
          }
          return s;
        });
      });
      handleCloseModal();
      return;
    }

    try {
      if (editingItem && editingItem._id) {
        await pathwayAPI.update(editingItem._id, payload);
      } else {
        await pathwayAPI.create(payload);
      }

      const refreshed = await pathwayAPI.getAdminAll();
      await reindexActiveBackendSteps(refreshed.data);
      handleCloseModal();
      await loadPathway();
    } catch (error) {
      console.error('Error saving pathway box:', error);
      alert('Error saving pathway box. Please try again.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to remove "${item.title}" from the pathway?`)) {
      return;
    }

    if (apiError && !item._id) {
      setSteps((prev) => {
        const next = prev.filter((s) => s !== item);
        let activeCounter = 0;
        return sortAdminSteps(next).map((s) => {
          if (s.isActive !== false) {
            activeCounter += 1;
            return { ...s, order: activeCounter };
          }
          return s;
        });
      });
      return;
    }

    if (!item._id) return;

    try {
      await pathwayAPI.delete(item._id);
      const refreshed = await pathwayAPI.getAdminAll();
      await reindexActiveBackendSteps(refreshed.data);
      await loadPathway();
    } catch (error) {
      console.error('Error deleting pathway box:', error);
      alert('Error deleting pathway box. Please try again.');
    }
  };

  const handleRestore = async (item) => {
    const nextOrder = activeSteps.length + 1;

    if (apiError && !item._id) {
      setSteps((prev) =>
        sortAdminSteps(
          prev.map((s) => (s === item ? { ...s, isActive: true, order: nextOrder } : s))
        )
      );
      return;
    }

    if (!item._id) return;

    try {
      await pathwayAPI.update(item._id, {
        title: item.title,
        description: item.description,
        phase: item.phase || '',
        order: nextOrder,
        isActive: true,
      });
      const refreshed = await pathwayAPI.getAdminAll();
      await reindexActiveBackendSteps(refreshed.data);
      await loadPathway();
    } catch (error) {
      console.error('Error restoring pathway box:', error);
      alert('Error restoring pathway box. Please try again.');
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
    return <div className="admin-loading">Loading pathway boxes...</div>;
  }

  let activeStepCounter = 0;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Pathway Boxes Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Pathway Box
        </button>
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

      <div style={{ marginBottom: '24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px',
          }}
        >
          <strong style={{ fontSize: '14px', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Live Centered Flowchart Preview ({activeSteps.length} Active {activeSteps.length === 1 ? 'Box' : 'Boxes'})
          </strong>
        </div>
        <PathwayFlowchart items={steps} isPreview />
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Step #</th>
              <th>Title</th>
              <th>Description</th>
              <th>Phase</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step, index) => {
              const isActive = step.isActive !== false;
              if (isActive) activeStepCounter += 1;
              const displayOrder = isActive
                ? String(activeStepCounter).padStart(2, '0')
                : '—';

              return (
                <tr key={step._id || step._localId || index}>
                  <td><strong>{displayOrder}</strong></td>
                  <td><strong>{step.title}</strong></td>
                  <td>{step.description}</td>
                  <td>{step.phase || '-'}</td>
                  <td>
                    <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-edit"
                      onClick={() => handleOpenModal(step)}
                    >
                      ✏️ Edit
                    </button>
                    {isActive ? (
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(step)}
                      >
                        🗑️ Remove
                      </button>
                    ) : (
                      <button
                        className="btn-edit"
                        onClick={() => handleRestore(step)}
                      >
                        ♻️ Restore
                      </button>
                    )}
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
              <h3>{editingItem ? 'Edit Pathway Box' : 'Add Pathway Box'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="pw-title">Title *</label>
                <input
                  id="pw-title"
                  type="text"
                  name="title"
                  autoComplete="off"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., LEARN"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="pw-description">Description *</label>
                <textarea
                  id="pw-description"
                  name="description"
                  autoComplete="off"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Short description shown inside the box"
                  required
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label htmlFor="pw-phase">Phase (Optional)</label>
                <input
                  id="pw-phase"
                  type="text"
                  name="phase"
                  autoComplete="off"
                  value={formData.phase}
                  onChange={handleChange}
                  placeholder="e.g., FOUNDATION"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="pw-order">Order</label>
                  <input
                    id="pw-order"
                    type="number"
                    name="order"
                    autoComplete="off"
                    value={formData.order}
                    onChange={handleChange}
                    min="1"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="pw-active">
                    <input
                      id="pw-active"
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

export default Pathway;
