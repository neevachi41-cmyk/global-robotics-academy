import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../../services/adminService';
import { API_BASE_URL } from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    competitions: 0,
    programs: 0,
    pathway: 0,
    stats: 0,
    slides: 0,
    teams: 0,
    gallery: 0,
    testimonials: 0,
    staff: 0,
    contact: 0,
    students: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Competitions', value: stats.competitions, icon: '🏆', color: '#e94560' },
    { title: 'Programs', value: stats.programs, icon: '📚', color: '#0f3460' },
    { title: 'Pathway Boxes', value: stats.pathway, icon: '🧭', color: '#0096b9' },
    { title: 'Impact Stats', value: stats.stats, icon: '📈', color: '#0284c7' },
    { title: 'Testimonials', value: stats.testimonials, icon: '💬', color: '#0891b2' },
    { title: 'GRA People', value: stats.staff, icon: '🧑‍🏫', color: '#0ea5e9' },
    { title: 'Teams', value: stats.teams, icon: '👥', color: '#16c79a' },
    { title: 'Gallery Items', value: stats.gallery, icon: '🖼️', color: '#f39c12' },
    { title: 'Contact Messages', value: stats.contact, icon: '📧', color: '#9b59b6' },
    { title: 'Students', value: stats.students || 0, icon: '🎓', color: '#0284c7' },
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2 className="dashboard-title">Dashboard Overview</h2>
      <div className="stats-grid">
        {statCards.map((stat) => (
          <div key={stat.title} className="stat-card" style={{ '--card-color': stat.color }}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <h3 className="stat-title">{stat.title}</h3>
              <p className="stat-value">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <Link to="/admin/competitions" className="action-btn">
            <span>➕</span> Add Competition
          </Link>
          <Link to="/admin/programs" className="action-btn">
            <span>➕</span> Add Program
          </Link>
          <Link to="/admin/pathway" className="action-btn">
            <span>🧭</span> Edit Pathway Boxes
          </Link>
          <Link to="/admin/stats" className="action-btn">
            <span>📈</span> Edit Impact Stats
          </Link>
          <Link to="/admin/services" className="action-btn">
            <span>⚙️</span> Edit Our Services
          </Link>
          <Link to="/admin/partner-culture" className="action-btn">
            <span>🤝</span> Edit Partner Culture Images
          </Link>
          <Link to="/admin/teams" className="action-btn">
            <span>➕</span> Add Team
          </Link>
          <Link to="/admin/hero-media" className="action-btn">
            <span>🎥</span> Edit Hero Video
          </Link>
          <Link to="/admin/testimonials" className="action-btn">
            <span>💬</span> Edit Testimonials
          </Link>
          <Link to="/admin/staff" className="action-btn">
            <span>🧑‍🏫</span> Edit GRA People
          </Link>
          <Link to="/admin/gallery" className="action-btn">
            <span>➕</span> Add Gallery Item
          </Link>
        </div>
      </div>

      <div className="dashboard-info">
        <h3>System Information</h3>
        <div className="info-card">
          <p><strong>Admin Panel Version:</strong> 1.0.0</p>
          <p><strong>Backend API:</strong> {API_BASE_URL}</p>
          <p><strong>Status:</strong> <span className="status-online">Online</span></p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
