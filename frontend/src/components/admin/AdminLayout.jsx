import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/hero-media', label: 'Hero Video & Media', icon: '🎥' },
    { path: '/admin/competitions', label: 'Competitions', icon: '🏆' },
    { path: '/admin/programs', label: 'Programs', icon: '📚' },
    { path: '/admin/services', label: 'Our Services', icon: '⚙️' },
    { path: '/admin/partner-culture', label: 'Partner Culture', icon: '🤝' },
    { path: '/admin/pathway', label: 'Pathway Boxes', icon: '🧭' },
    { path: '/admin/stats', label: 'Impact Stats', icon: '📈' },
    { path: '/admin/teams', label: 'Teams', icon: '👥' },
    { path: '/admin/staff', label: 'GRA People', icon: '🧑‍🏫' },
    { path: '/admin/testimonials', label: 'Testimonials', icon: '💬' },
    { path: '/admin/gallery', label: 'Our Impact / Gallery', icon: '🖼️' },
    { path: '/admin/contact', label: 'Contact Submissions', icon: '📧' },
    { path: '/admin/students', label: 'Students & Progress', icon: '🎓' },
    { path: '/admin/feature-flags', label: 'Feature Flags', icon: '🚩' },
    { path: '/admin/errors', label: 'Error Tracking', icon: '🚨' },
    { path: '/admin/users', label: 'Admin Users & 2FA', icon: '👤' },
  ];

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="admin-sidebar-header">
          <h2>Admin Panel</h2>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>
        <nav className="admin-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <span className="nav-icon">🚪</span>
            {sidebarOpen && <span className="nav-label">Logout</span>}
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-header">
          <h1>Global Robotics Academy - Admin</h1>
          <div className="admin-user-info">
            <span>👤 {localStorage.getItem('adminUser') || 'Admin'}</span>
          </div>
        </header>
        <div className="admin-content">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
