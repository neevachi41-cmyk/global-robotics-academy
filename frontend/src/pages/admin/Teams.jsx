import React, { useEffect, useState } from 'react';
import { teamsAPI } from '../../services/api';
import { DEFAULT_TEAMS } from '../../data/defaultTeams';
import ImageInput from '../../components/admin/ImageInput';
import './shared.css';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Junior',
    image: '',
    color: '#00a9d6',
    hasBackground: false,
    achievements: '',
    members: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    setLoading(true);
    setApiError('');
    try {
      const response = await teamsAPI.getAdminAll();
      setTeams(response.data);
    } catch (error) {
      console.error('Error loading teams:', error);
      setApiError('Unable to reach backend API. Showing default teams (connect backend to add or remove teams).');
      setTeams(DEFAULT_TEAMS);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    if (item && !item._id) {
      alert('Backend API is not connected. Start/configure the backend server to edit teams.');
      return;
    }

    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        description: item.description,
        category: item.category,
        image: item.image || '',
        color: item.color || '#00a9d6',
        hasBackground: Boolean(item.hasBackground),
        achievements: item.achievements ? item.achievements.join('\n') : '',
        members: item.members ? item.members.map(m => `${m.name},${m.role}`).join('\n') : '',
        order: item.order || 0,
        isActive: item.isActive !== false,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        description: '',
        category: 'Junior',
        image: '',
        color: '#00a9d6',
        hasBackground: false,
        achievements: '',
        members: '',
        order: teams.length + 1,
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
      const data = {
        ...formData,
        achievements: formData.achievements.split('\n').map(s => s.trim()).filter(s => s),
        members: formData.members.split('\n')
          .filter(s => s.trim())
          .map(s => {
            const [name, role] = s.split(',').map(part => part.trim());
            return { name: name || '', role: role || 'Member' };
          }),
      };

      if (editingItem) {
        await teamsAPI.update(editingItem._id, data);
      } else {
        await teamsAPI.create(data);
      }

      handleCloseModal();
      loadTeams();
    } catch (error) {
      console.error('Error saving team:', error);
      alert('Error saving team. Please try again.');
    }
  };

  const handleDelete = async (team) => {
    if (!team._id) return;
    if (!window.confirm(`Are you sure you want to remove "${team.name}" from Our Teams?`)) return;

    try {
      await teamsAPI.delete(team._id);
      loadTeams();
    } catch (error) {
      console.error('Error removing team:', error);
      alert('Error removing team. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  if (loading) {
    return <div className="admin-loading">Loading teams...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Teams Management</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          ➕ Add Team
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

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Logo</th>
              <th>Name</th>
              <th>Category</th>
              <th>Members</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team, idx) => (
              <tr key={team._id || team.id || idx}>
                <td>
                  {team.image ? (
                    <img src={team.image} alt={team.name} className="gallery-preview" />
                  ) : (
                    <span className="no-preview">🤖</span>
                  )}
                </td>
                <td>{team.name}</td>
                <td>{team.category}</td>
                <td>{team.members?.length || 0}</td>
                <td>{team.order ?? idx + 1}</td>
                <td>
                  <span className={`status-badge ${team.isActive !== false ? 'active' : 'inactive'}`}>
                    {team.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => handleOpenModal(team)}
                  >
                    ✏️ Edit
                  </button>
                  {team._id && (
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(team)}
                    >
                      🗑️ Remove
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
              <h3>{editingItem ? 'Edit Team' : 'Add Team'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="team-name">Name *</label>
                <input
                  id="team-name"
                  type="text"
                  name="name"
                  autoComplete="off"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="team-desc">Description *</label>
                <textarea
                  id="team-desc"
                  name="description"
                  autoComplete="off"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label htmlFor="team-category">Category *</label>
                <select
                  id="team-category"
                  name="category"
                  autoComplete="off"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="Junior">Junior</option>
                  <option value="Senior">Senior</option>
                  <option value="College">College</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>
              <ImageInput
                label="Team Logo / Image"
                value={formData.image}
                onChange={(image) => setFormData((prev) => ({ ...prev, image }))}
                placeholder="https://example.com/logo.png or /team.png"
              />
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="team-color">Accent Color</label>
                  <input
                    id="team-color"
                    type="color"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    style={{ height: '42px', padding: '4px' }}
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="team-has-bg">
                    <input
                      id="team-has-bg"
                      type="checkbox"
                      name="hasBackground"
                      checked={formData.hasBackground}
                      onChange={handleChange}
                    />
                    Tinted Image Background
                  </label>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="team-achievements">Achievements (one per line)</label>
                <textarea
                  id="team-achievements"
                  name="achievements"
                  autoComplete="off"
                  value={formData.achievements}
                  onChange={handleChange}
                  rows={4}
                  placeholder="e.g.,&#10;First Place - Regional 2024&#10;Best Design Award"
                />
              </div>
              <div className="form-group">
                <label htmlFor="team-members">Members (one per line: name,role)</label>
                <textarea
                  id="team-members"
                  name="members"
                  autoComplete="off"
                  value={formData.members}
                  onChange={handleChange}
                  rows={4}
                  placeholder="e.g.,&#10;John Smith,Captain&#10;Jane Doe,Engineer"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="team-order">Order</label>
                  <input
                    id="team-order"
                    type="number"
                    name="order"
                    autoComplete="off"
                    value={formData.order}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label htmlFor="team-active">
                    <input
                      id="team-active"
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

export default Teams;
