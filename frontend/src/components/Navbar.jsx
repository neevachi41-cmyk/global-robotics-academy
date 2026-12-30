import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ALL_COURSES } from '../data/courseDetails';
import { studentAPI } from '../services/api';
import {
  AUTH_CHANGED_EVENT,
  clearStudentSession,
  computeOverallCompletion,
  getStoredStudentProfile,
  getStudentToken,
  getUserInitials,
  isStudentLoggedIn,
  updateStoredStudentProfile,
} from '../utils/studentAuth';

const QUICK_PAGES = [
  { title: 'Online & Offline Programs', meta: 'All robotics & coding tracks', to: '/programs', badge: 'Programs' },
  { title: '1:1 Robotics Guidance', meta: 'Personal Robo Guru + Free Demo', to: '/guidance', badge: '1:1 Live' },
  { title: 'Society Residential Program', meta: 'In-society robotics labs + Free Trial', to: '/programs/society-residential-program', badge: 'In-Society' },
  { title: 'Services Partnership', meta: 'School & College STEM labs & events', to: '/services-partnership', badge: 'Partners' },
  { title: 'Partner With Us', meta: 'Submit institutional partnership enquiry', to: '/partner-with-us', badge: 'Enquiry' },
  { title: 'Competitions & Arenas', meta: 'WRO, Technoxian & national events', to: '/competitions', badge: 'Events' },
  { title: 'Contact GRA Team', meta: 'Phone, WhatsApp & Mumbai office', to: '/contact', badge: 'Support' },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(() => isStudentLoggedIn());
  const [studentProfile, setStudentProfile] = useState(() => getStoredStudentProfile());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Search Expand state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);

  // Sync auth & profile state across route transitions, same-tab login/logout, and other tabs
  useEffect(() => {
    const syncAuth = () => {
      const loggedIn = isStudentLoggedIn();
      setIsAuthenticated(loggedIn);
      setStudentProfile(loggedIn ? getStoredStudentProfile() : null);
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
    };
  }, [location.pathname]);

  // Refresh completion % from backend when logged in with a token
  useEffect(() => {
    if (!isAuthenticated || !getStudentToken()) return;
    if (location.pathname.startsWith('/admin')) return;

    let active = true;
    studentAPI
      .getMe()
      .then((res) => {
        if (active && res.data) {
          setStudentProfile(res.data);
          updateStoredStudentProfile(res.data);
        }
      })
      .catch(() => {
        // Silently keep cached profile if offline
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, location.pathname]);

  // Close mobile menu or search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobileMenuOpen && !event.target.closest('.nav')) {
        setIsMobileMenuOpen(false);
      }
      if (searchOpen && searchWrapRef.current && !searchWrapRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen, searchOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return [
        ...ALL_COURSES.slice(0, 4).map((c) => ({
          title: c.title,
          meta: `${c.section} · Age ${c.age} · ${c.duration}`,
          to: `/programs/${c.slug}`,
          badge: c.badge,
        })),
        ...QUICK_PAGES.slice(0, 2),
      ];
    }

    const courseHits = ALL_COURSES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.section.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        String(c.age || '').toLowerCase().includes(q)
    ).map((c) => ({
      title: c.title,
      meta: `${c.section} · Age ${c.age} · ${c.duration}`,
      to: `/programs/${c.slug}`,
      badge: c.badge,
    }));

    const pageHits = QUICK_PAGES.filter(
      (p) => p.title.toLowerCase().includes(q) || p.meta.toLowerCase().includes(q)
    );

    return [...courseHits, ...pageHits].slice(0, 8);
  }, [searchQuery]);

  const isActive = (path) => location.pathname === path;

  const overallCompletion = useMemo(() => {
    if (!studentProfile) return 0;
    if (studentProfile.overallCompletion !== undefined) {
      return Number(studentProfile.overallCompletion) || 0;
    }
    return computeOverallCompletion(studentProfile.purchasedCourses);
  }, [studentProfile]);

  const displayFirstName = useMemo(() => {
    const raw = studentProfile?.name || localStorage.getItem('userName') || 'Profile';
    return String(raw).trim().split(/\s+/)[0] || 'Profile';
  }, [studentProfile]);

  const initials = getUserInitials(studentProfile?.name, studentProfile?.email);

  const handleLogout = () => {
    clearStudentSession();
    setIsAuthenticated(false);
    setStudentProfile(null);
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleOpenSearch = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => searchInputRef.current?.focus(), 90);
      }
      return next;
    });
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <div className="logo">
          <Link to="/" onClick={closeMobileMenu}>
            <img src="/logo.png" alt="Global Robotics Academy" className="logo-image" />
          </Link>
        </div>

        {/* Search Expand + Mobile Profile Symbol + Mobile Menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="gra-nav-search-wrap" ref={searchWrapRef}>
            <div className={`gra-nav-search-box ${searchOpen ? 'is-open' : ''}`}>
              <button
                type="button"
                className="gra-nav-search-trigger"
                onClick={handleOpenSearch}
                aria-label="Search courses and pages"
                aria-expanded={searchOpen}
              >
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              </button>
              <input
                ref={searchInputRef}
                type="text"
                className="gra-nav-search-input"
                placeholder="Search Arduino, Drone, 1:1..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchOpen(false);
                  } else if (e.key === 'Enter' && searchResults.length > 0) {
                    navigate(searchResults[0].to);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }
                }}
              />
              {searchOpen && searchQuery && (
                <button
                  type="button"
                  className="gra-nav-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  &times;
                </button>
              )}
            </div>

            {searchOpen && (
              <div className="gra-origin-menu" role="listbox" aria-label="Search results">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <Link
                      key={`${item.to}-${item.title}`}
                      to={item.to}
                      className="gra-search-result"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        closeMobileMenu();
                      }}
                    >
                      <span>
                        <span className="gra-search-result-title">{item.title}</span>
                        <span className="gra-search-result-meta">{item.meta}</span>
                      </span>
                      <span className="gra-search-badge">{item.badge}</span>
                    </Link>
                  ))
                ) : (
                  <div style={{ padding: '14px', textAlign: 'center', color: '#64748b', fontSize: '0.86rem' }}>
                    No matching courses found for &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>

          {isAuthenticated && (
            <Link
              to="/profile"
              className="nav-mobile-user-btn"
              onClick={closeMobileMenu}
              title={`Profile & Course Completion (${overallCompletion}%)`}
              aria-label={`Open student profile (${overallCompletion}% course completion)`}
            >
              <span className="nav-user-avatar" aria-hidden="true">
                <img src="/user-solid-full.svg" alt="" className="nav-user-symbol-img" />
              </span>
              <span className="nav-user-pct">{overallCompletion}%</span>
            </Link>
          )}

          <button
            className={`mobile-menu-btn ${isMobileMenuOpen ? 'open' : ''}`}
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        <nav className={`links ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <Link to="/about" className={isActive('/about') ? 'active' : ''} onClick={closeMobileMenu}>About</Link>
          <Link to="/programs" className={isActive('/programs') ? 'active' : ''} onClick={closeMobileMenu}>Programs</Link>
          <Link to="/competitions" className={isActive('/competitions') ? 'active' : ''} onClick={closeMobileMenu}>Competitions</Link>
          <Link to="/schools-colleges" className={isActive('/schools-colleges') ? 'active' : ''} onClick={closeMobileMenu}>For Schools/Colleges</Link>
          <Link to="/teams" className={isActive('/teams') ? 'active' : ''} onClick={closeMobileMenu}>Teams</Link>
          <Link to="/gallery" className={isActive('/gallery') ? 'active' : ''} onClick={closeMobileMenu}>Gallery</Link>
          <Link to="/guidance" className={isActive('/guidance') ? 'active' : ''} onClick={closeMobileMenu}>1:1 Guidance</Link>
          {isAuthenticated && (
            <Link to="/team-form" className={`special-link ${isActive('/team-form') ? 'active' : ''}`} onClick={closeMobileMenu}>Build Your Team</Link>
          )}
          <div className="mobile-auth">
            {isAuthenticated ? (
              <div className="nav-mobile-auth-stack">
                <Link className="nav-user-pill nav-user-pill-mobile" to="/profile" onClick={closeMobileMenu}>
                  <span className="nav-user-avatar" aria-hidden="true">
                    <img src="/user-solid-full.svg" alt="" className="nav-user-symbol-img" />
                  </span>
                  <span className="nav-user-name">{displayFirstName} &middot; My Profile</span>
                  <span className="nav-user-pct">{overallCompletion}%</span>
                </Link>
                <button type="button" className="btn nav-mobile-logout-btn" onClick={handleLogout}>
                  Logout &rarr;
                </button>
              </div>
            ) : (
              <Link className="btn" to="/login" onClick={closeMobileMenu}>Start Your Journey ↗</Link>
            )}
          </div>
        </nav>

        {/* Desktop auth button — User Symbol when logged in, Start Your Journey ONLY when logged out */}
        <div className="desktop-auth">
          {isAuthenticated ? (
            <div className="nav-user-actions">
              <Link
                to="/profile"
                className={`nav-user-pill ${isActive('/profile') ? 'is-active' : ''}`}
                title="View My Profile, Purchased Courses & Completion %"
                aria-label={`Student Profile (${initials}) — ${overallCompletion}% course completion`}
              >
                <span className="nav-user-avatar" aria-hidden="true">
                  <img src="/user-solid-full.svg" alt="" className="nav-user-symbol-img" />
                </span>
                <span className="nav-user-name">{displayFirstName}</span>
                <span className="nav-user-pct">{overallCompletion}%</span>
              </Link>
              <button
                type="button"
                className="nav-logout-icon"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
              >
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              </button>
            </div>
          ) : (
            <Link className="btn" to="/login">Start Your Journey ↗</Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
