import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import { ALL_COURSES } from '../data/courseDetails';
import { studentAPI } from '../services/api';
import { useToast } from '../components/ToastProvider.jsx';
import {
  clearStudentSession,
  computeOverallCompletion,
  getStoredStudentProfile,
  getStudentToken,
  getUserInitials,
  isStudentLoggedIn,
  updateStoredStudentProfile,
} from '../utils/studentAuth';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [profile, setProfile] = useState(() => getStoredStudentProfile());
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('courses');
  const [expandedSlug, setExpandedSlug] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [busyCourseSlug, setBusyCourseSlug] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    school: '',
    grade: '',
    parentName: '',
    bio: '',
    currentPassword: '',
    newPassword: '',
  });

  const hydrateForm = (data) => {
    if (!data) return;
    setFormData((prev) => ({
      ...prev,
      name: data.name || '',
      phone: data.phone || '',
      city: data.city || '',
      school: data.school || '',
      grade: data.grade || '',
      parentName: data.parentName || '',
      bio: data.bio || '',
      currentPassword: '',
      newPassword: '',
    }));
  };

  useEffect(() => {
    if (!isStudentLoggedIn()) {
      navigate('/login', { replace: true });
      return;
    }

    const cached = getStoredStudentProfile();
    if (cached) {
      setProfile(cached);
      hydrateForm(cached);
    }

    const token = getStudentToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let mounted = true;
    studentAPI
      .getMe()
      .then((res) => {
        if (mounted && res.data) {
          setProfile(res.data);
          hydrateForm(res.data);
          updateStoredStudentProfile(res.data);
        }
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          clearStudentSession();
          navigate('/login', { replace: true });
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [navigate]);

  const purchasedCourses = useMemo(
    () => (Array.isArray(profile?.purchasedCourses) ? profile.purchasedCourses : []),
    [profile]
  );

  const overallCompletion = useMemo(() => {
    if (profile?.overallCompletion !== undefined) {
      return Number(profile.overallCompletion) || 0;
    }
    return computeOverallCompletion(purchasedCourses);
  }, [profile, purchasedCourses]);

  const completedCoursesCount = useMemo(
    () => purchasedCourses.filter((c) => Number(c.completionPercent) >= 100 || c.status === 'Completed').length,
    [purchasedCourses]
  );

  const certificatesCount = useMemo(
    () => purchasedCourses.filter((c) => c.certificateIssued || Number(c.completionPercent) >= 100).length,
    [purchasedCourses]
  );

  const handleTogglePhase = async (course, phaseIdx, totalPhases) => {
    const existing = Array.isArray(course.completedPhases) ? course.completedPhases : [];
    const nextPhases = existing.includes(phaseIdx)
      ? existing.filter((p) => p !== phaseIdx)
      : [...existing, phaseIdx].sort((a, b) => a - b);

    const token = getStudentToken();
    if (!token) {
      // Offline / local fallback update
      const pct = Math.min(100, Math.round((nextPhases.length / Math.max(1, totalPhases)) * 100));
      const updatedCourses = purchasedCourses.map((c) =>
        c.programSlug === course.programSlug
          ? {
              ...c,
              completedPhases: nextPhases,
              totalPhases,
              completionPercent: pct,
              status: pct >= 100 ? 'Completed' : pct > 0 ? 'In Progress' : 'Not Started',
              certificateIssued: pct >= 100,
            }
          : c
      );
      const nextProfile = {
        ...profile,
        purchasedCourses: updatedCourses,
        overallCompletion: computeOverallCompletion(updatedCourses),
      };
      setProfile(nextProfile);
      updateStoredStudentProfile(nextProfile);
      return;
    }

    setBusyCourseSlug(course.programSlug);
    try {
      const res = await studentAPI.updateCourseProgress(course.programSlug, {
        completedPhases: nextPhases,
        totalPhases,
      });
      setProfile(res.data);
      updateStoredStudentProfile(res.data);
      toast.success('Course completion updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update course progress.');
    } finally {
      setBusyCourseSlug('');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        school: formData.school.trim(),
        grade: formData.grade.trim(),
        parentName: formData.parentName.trim(),
        bio: formData.bio.trim(),
      };
      if (formData.newPassword) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
      }

      if (getStudentToken()) {
        const res = await studentAPI.updateMe(payload);
        setProfile(res.data);
        hydrateForm(res.data);
        updateStoredStudentProfile(res.data);
      } else {
        const nextProfile = { ...profile, ...payload };
        setProfile(nextProfile);
        updateStoredStudentProfile(nextProfile);
      }
      toast.success('Profile details saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile details.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    clearStudentSession();
    toast.info('Signed out of your student account.');
    navigate('/');
  };

  const initials = getUserInitials(profile?.name, profile?.email);
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : 'GRA Student';

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div className="wrap">
          <div className="profile-hero-card">
            <div className="profile-identity">
              <div className="profile-avatar-circle" aria-label={`User avatar ${initials}`}>
                <img src="/user-solid-full.svg" alt="Student profile symbol" className="profile-avatar-svg" />
              </div>
              <div className="profile-identity-text">
                <div className="profile-role-pill">
                  <i className="fa-solid fa-user-graduate" aria-hidden="true"></i>
                  <span>Student Profile</span>
                  <span>&middot;</span>
                  <span>Joined {memberSince}</span>
                </div>
                <h1>{profile?.name || 'GRA Student'}</h1>
                <p className="profile-email-line">
                  <i className="fa-regular fa-envelope" aria-hidden="true"></i> {profile?.email}
                  {profile?.city ? ` · ${profile.city}` : ''}
                  {profile?.school ? ` · ${profile.school}` : ''}
                </p>
              </div>
            </div>

            <div className="profile-hero-actions">
              <Link to="/programs" className="profile-btn-secondary">
                <i className="fa-solid fa-book-open" aria-hidden="true"></i> Explore Courses
              </Link>
              <Link to="/team-form" className="profile-btn-secondary">
                <i className="fa-solid fa-users" aria-hidden="true"></i> Build Team
              </Link>
              <button type="button" className="profile-btn-logout" onClick={handleLogout}>
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Logout
              </button>
            </div>
          </div>

          <div className="profile-stats-grid">
            <article className="profile-stat-card profile-stat-highlight">
              <div className="profile-stat-top">
                <span className="profile-stat-label">Course Completion</span>
                <i className="fa-solid fa-chart-line" aria-hidden="true"></i>
              </div>
              <div className="profile-stat-value">{overallCompletion}%</div>
              <div className="profile-progress-track">
                <div
                  className="profile-progress-fill"
                  style={{ width: `${overallCompletion}%` }}
                />
              </div>
              <p className="profile-stat-sub">Overall completion across purchased courses</p>
            </article>

            <article className="profile-stat-card">
              <div className="profile-stat-top">
                <span className="profile-stat-label">Purchased Courses</span>
                <i className="fa-solid fa-bag-shopping" aria-hidden="true"></i>
              </div>
              <div className="profile-stat-value">{purchasedCourses.length}</div>
              <p className="profile-stat-sub">Active robotics &amp; STEM enrollments</p>
            </article>

            <article className="profile-stat-card">
              <div className="profile-stat-top">
                <span className="profile-stat-label">Courses Completed</span>
                <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
              </div>
              <div className="profile-stat-value">{completedCoursesCount}</div>
              <p className="profile-stat-sub">100% modules finished</p>
            </article>

            <article className="profile-stat-card">
              <div className="profile-stat-top">
                <span className="profile-stat-label">Certificates</span>
                <i className="fa-solid fa-award" aria-hidden="true"></i>
              </div>
              <div className="profile-stat-value">{certificatesCount}</div>
              <p className="profile-stat-sub">GRA verified completion credentials</p>
            </article>
          </div>
        </div>
      </section>

      <section className="profile-body">
        <div className="wrap">
          <div className="profile-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'courses'}
              className={`profile-tab-btn ${activeTab === 'courses' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('courses')}
            >
              <i className="fa-solid fa-graduation-cap" aria-hidden="true"></i>
              Purchased Courses &amp; Progress ({purchasedCourses.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'details'}
              className={`profile-tab-btn ${activeTab === 'details' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              <i className="fa-solid fa-id-card" aria-hidden="true"></i>
              Basic Profile Details
            </button>
          </div>

          {activeTab === 'courses' && (
            <div className="profile-panel">
              <div className="profile-panel-head">
                <div>
                  <h2>My Purchased Courses &amp; Completion</h2>
                  <p>
                    Track your progress percentage and check off modules completed in each robotics program.
                  </p>
                </div>
                <Link to="/programs" className="btn">
                  Browse All Courses &rsaquo;
                </Link>
              </div>

              {loading ? (
                <div className="profile-empty-box">Loading your courses...</div>
              ) : purchasedCourses.length === 0 ? (
                <div className="profile-empty-box">
                  <div className="profile-empty-icon" aria-hidden="true">
                    <i className="fa-solid fa-robot"></i>
                  </div>
                  <h3>No Purchased Courses Yet</h3>
                  <p>
                    Once you enroll in or purchase a GRA course, it will appear here along with your live completion percentage and phase checklist.
                  </p>
                  <div className="profile-empty-actions">
                    <Link to="/programs" className="btn">
                      Explore Programs &rsaquo;
                    </Link>
                    <Link to="/guidance" className="profile-btn-outline-dark">
                      Book Free 1:1 Trial &rsaquo;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="profile-courses-grid">
                  {purchasedCourses.map((course) => {
                    const catalogMatch = ALL_COURSES.find((c) => c.slug === course.programSlug);
                    const phases =
                      catalogMatch?.phases && catalogMatch.phases.length > 0
                        ? catalogMatch.phases
                        : Array.from({ length: course.totalPhases || 4 }, (_, i) => ({
                            number: `Module ${i + 1}`,
                            title: `Learning Phase ${i + 1}`,
                            subtitle: 'Core concepts and hands-on practice',
                          }));
                    const pct = Math.min(100, Math.max(0, Number(course.completionPercent) || 0));
                    const isExpanded = expandedSlug === course.programSlug;
                    const completedPhases = Array.isArray(course.completedPhases)
                      ? course.completedPhases
                      : [];

                    return (
                      <article key={course.programSlug} className="profile-course-card">
                        <div className="profile-course-top">
                          <div className="profile-course-badges">
                            <span className="profile-course-badge">{course.badge || 'Course'}</span>
                            <span
                              className={`profile-status-pill ${
                                pct >= 100
                                  ? 'is-done'
                                  : pct > 0
                                    ? 'is-progress'
                                    : 'is-pending'
                              }`}
                            >
                              {course.status || (pct >= 100 ? 'Completed' : 'In Progress')}
                            </span>
                            {(course.certificateIssued || pct >= 100) && (
                              <span className="profile-cert-pill">
                                <i className="fa-solid fa-award" aria-hidden="true"></i> Certificate Ready
                              </span>
                            )}
                          </div>
                          {course.price && <span className="profile-course-price">{course.price}</span>}
                        </div>

                        <h3>{course.title}</h3>
                        <p className="profile-course-meta">
                          <span>
                            <i className="fa-regular fa-calendar" aria-hidden="true"></i> Purchased{' '}
                            {course.purchasedAt
                              ? new Date(course.purchasedAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : 'Recently'}
                          </span>
                          {course.duration && (
                            <span>
                              <i className="fa-regular fa-clock" aria-hidden="true"></i> {course.duration}
                            </span>
                          )}
                        </p>

                        <div className="profile-course-progress-box">
                          <div className="profile-course-progress-head">
                            <span>Completion Percentage</span>
                            <strong>{pct}%</strong>
                          </div>
                          <div className="profile-progress-track">
                            <div
                              className="profile-progress-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        {course.notes && (
                          <p className="profile-course-notes">
                            <i className="fa-solid fa-note-sticky" aria-hidden="true"></i> Mentor Note: {course.notes}
                          </p>
                        )}

                        <div className="profile-course-actions">
                          <button
                            type="button"
                            className="profile-btn-outline-dark"
                            onClick={() =>
                              setExpandedSlug(isExpanded ? '' : course.programSlug)
                            }
                          >
                            {isExpanded ? 'Hide Phases ▲' : 'Update Phase Checklist ▼'}
                          </button>
                          <Link
                            to={`/programs/${course.programSlug}`}
                            className="profile-course-link"
                          >
                            Open Course Page &rsaquo;
                          </Link>
                        </div>

                        {isExpanded && (
                          <div className="profile-phases-list">
                            <div className="profile-phases-caption">
                              Mark completed phases to update your course completion percentage:
                            </div>
                            {phases.map((phase, idx) => {
                              const checked = completedPhases.includes(idx);
                              return (
                                <label
                                  key={`${course.programSlug}-phase-${idx}`}
                                  className={`profile-phase-row ${checked ? 'is-checked' : ''}`}
                                >
                                  <input
                                    id={`pf-phase-${course.programSlug}-${idx}`}
                                    name={`phase-${course.programSlug}-${idx}`}
                                    type="checkbox"
                                    checked={checked}
                                    disabled={busyCourseSlug === course.programSlug}
                                    onChange={() =>
                                      handleTogglePhase(course, idx, phases.length)
                                    }
                                  />
                                  <span>
                                    <strong>
                                      {phase.number || `Phase ${idx + 1}`}: {phase.title}
                                    </strong>
                                    {phase.subtitle && <small>{phase.subtitle}</small>}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'details' && (
            <div className="profile-panel">
              <div className="profile-panel-head">
                <div>
                  <h2>Basic Student &amp; Contact Information</h2>
                  <p>Keep your academic details up to date for batch scheduling and certificates.</p>
                </div>
              </div>

              <form className="profile-details-form" onSubmit={handleSaveProfile}>
                <div className="profile-form-grid">
                  <div className="profile-field">
                    <label htmlFor="pf-name">Student Full Name</label>
                    <input
                      id="pf-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="pf-email">Email Address</label>
                    <input
                      id="pf-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={profile?.email || ''}
                      disabled
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="pf-phone">Phone / WhatsApp Number</label>
                    <input
                      id="pf-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="pf-city">City</label>
                    <input
                      id="pf-city"
                      name="city"
                      type="text"
                      autoComplete="address-level2"
                      placeholder="Mumbai, Pune, Delhi..."
                      value={formData.city}
                      onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="pf-school">School / College Name</label>
                    <input
                      id="pf-school"
                      name="school"
                      type="text"
                      autoComplete="organization"
                      placeholder="Enter school or college name"
                      value={formData.school}
                      onChange={(e) => setFormData((p) => ({ ...p, school: e.target.value }))}
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="pf-grade">Class / Grade / Age Group</label>
                    <input
                      id="pf-grade"
                      name="grade"
                      type="text"
                      autoComplete="off"
                      placeholder="e.g., Grade 8 / Engineering 1st Year"
                      value={formData.grade}
                      onChange={(e) => setFormData((p) => ({ ...p, grade: e.target.value }))}
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="pf-parent">Parent / Guardian Name</label>
                    <input
                      id="pf-parent"
                      name="parentName"
                      type="text"
                      autoComplete="name"
                      placeholder="Parent or guardian full name"
                      value={formData.parentName}
                      onChange={(e) => setFormData((p) => ({ ...p, parentName: e.target.value }))}
                    />
                  </div>
                  <div className="profile-field profile-field-full">
                    <label htmlFor="pf-bio">Robotics Interests &amp; Competition Goals</label>
                    <textarea
                      id="pf-bio"
                      name="bio"
                      rows={3}
                      autoComplete="off"
                      placeholder="e.g., Interested in Arduino, Drones, WRO 2026..."
                      value={formData.bio}
                      onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))}
                    />
                  </div>
                </div>

                {getStudentToken() && (
                  <div className="profile-password-box">
                    <h3>Change Password (Optional)</h3>
                    <div className="profile-form-grid">
                      <div className="profile-field">
                        <label htmlFor="pf-cur-pwd">Current Password</label>
                        <input
                          id="pf-cur-pwd"
                          name="currentPassword"
                          type="password"
                          autoComplete="current-password"
                          placeholder="Leave blank to keep unchanged"
                          value={formData.currentPassword}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, currentPassword: e.target.value }))
                          }
                        />
                      </div>
                      <div className="profile-field">
                        <label htmlFor="pf-new-pwd">New Password</label>
                        <input
                          id="pf-new-pwd"
                          name="newPassword"
                          type="password"
                          autoComplete="new-password"
                          minLength={6}
                          placeholder="Minimum 6 characters"
                          value={formData.newPassword}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, newPassword: e.target.value }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="profile-form-footer">
                  <button type="submit" className="btn" disabled={savingProfile}>
                    {savingProfile ? 'Saving Changes...' : 'Save Profile Details'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Profile;
