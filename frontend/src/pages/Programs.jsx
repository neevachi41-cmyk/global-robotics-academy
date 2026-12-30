import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import ProgramIllustration from '../components/ProgramIllustration.jsx';
import DemoLectureForm from '../components/DemoLectureForm.jsx';
import {
  ONLINE_COURSES,
  OFFLINE_WORKSHOPS,
  LONG_TERM_PROGRAMS,
  normalizeCourseRecord,
} from '../data/courseDetails';
import { programsAPI } from '../services/api';

const TRIAL_ALERTS = {
  'society-program': {
    badge: 'FREE TRIAL AVAILABLE',
    title: 'Society Residential Program',
    message: 'Book a FREE trial robotics session inside your housing society — kits & mentors provided by GRA.',
  },
  'guidance-classes': {
    badge: 'FREE TRIAL AVAILABLE',
    title: '1:1 Robotics Guidance Classes',
    message: 'Claim a FREE 1:1 trial class with a dedicated mentor tailored to your child’s pace and goals.',
  },
};

function matchesAgeFilter(courseAge = '', filter) {
  if (filter === 'all') return true;
  const nums = String(courseAge).match(/\d+/g)?.map(Number) || [10];
  const minAge = nums[0];
  if (filter === '8-10') return minAge <= 10;
  if (filter === '11-14') return minAge >= 11 && minAge <= 14;
  if (filter === '15+') return minAge >= 15;
  return true;
}

function matchesDurationFilter(duration = '', filter) {
  if (filter === 'all') return true;
  const d = String(duration).toLowerCase();
  if (filter === '1-week') return d.includes('1 week');
  if (filter === '2-weeks') return d.includes('2 week');
  if (filter === '30-hrs') return d.includes('30+');
  return true;
}

const Programs = () => {
  const [onlineCourses, setOnlineCourses] = useState(ONLINE_COURSES);
  const [offlineWorkshops, setOfflineWorkshops] = useState(OFFLINE_WORKSHOPS);
  const [longTermPrograms, setLongTermPrograms] = useState(LONG_TERM_PROGRAMS);
  const [ageFilter, setAgeFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState('all');
  const [trialAlert, setTrialAlert] = useState(null);
  const [demoModalProgram, setDemoModalProgram] = useState(null);
  const dismissedRef = useRef(new Set());
  const hideTimerRef = useRef(null);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await programsAPI.getAll();
        if (!Array.isArray(res.data) || res.data.length === 0) return;

        const dbCourses = res.data.map(normalizeCourseRecord).filter(Boolean);
        if (dbCourses.length === 0) return;

        const mergeList = (defaults, sectionName) => {
          const dbForSection = dbCourses.filter((c) => c.section === sectionName);
          if (dbForSection.length === 0) return defaults;

          const usedSlugs = new Set();
          const merged = defaults.map((def) => {
            const match = dbForSection.find(
              (c) => c.slug === def.slug || c.title.toLowerCase() === def.title.toLowerCase()
            );
            if (match) {
              usedSlugs.add(match.slug);
              return match;
            }
            return def;
          });
          const extras = dbForSection.filter((c) => !usedSlugs.has(c.slug));
          return [...merged, ...extras];
        };

        setOnlineCourses(mergeList(ONLINE_COURSES, 'Online Courses'));
        setOfflineWorkshops(mergeList(OFFLINE_WORKSHOPS, 'Offline Competitive Robotics Workshops'));
        setLongTermPrograms(mergeList(LONG_TERM_PROGRAMS, 'Long-Term Competition Programs'));
      } catch (err) {
        console.error('Using default courses:', err);
      }
    };
    loadCourses();
  }, []);

  const triggerTrialAlert = (id, force = false) => {
    const data = TRIAL_ALERTS[id];
    if (!data) return;
    if (!force && dismissedRef.current.has(id)) return;
    if (force) dismissedRef.current.delete(id);

    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setTrialAlert({ id, ...data });
    hideTimerRef.current = setTimeout(() => {
      setTrialAlert((curr) => (curr?.id === id ? null : curr));
    }, 10000);
  };

  const dismissTrialAlert = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (trialAlert?.id) {
      dismissedRef.current.add(trialAlert.id);
    }
    setTrialAlert(null);
  };

  useEffect(() => {
    const hashId = window.location.hash?.replace('#', '');
    if (hashId && TRIAL_ALERTS[hashId]) {
      triggerTrialAlert(hashId, true);
    }

    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (TRIAL_ALERTS[id]) {
      triggerTrialAlert(id, true);
    } else {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setTrialAlert(null);
    }
  };

  const filteredOnlineCourses = useMemo(() => {
    return onlineCourses.filter((course) => {
      if (!matchesAgeFilter(course.age, ageFilter)) return false;
      if (levelFilter === 'beginner' && course.variant === 'advanced') return false;
      if (levelFilter === 'advanced' && course.variant !== 'advanced') return false;
      if (!matchesDurationFilter(course.duration, durationFilter)) return false;
      return true;
    });
  }, [onlineCourses, ageFilter, levelFilter, durationFilter]);

  const hasActiveFilters = ageFilter !== 'all' || levelFilter !== 'all' || durationFilter !== 'all';

  return (
    <div className="page prog-page">
      {trialAlert && (
        <aside className="prog-trial-alert" role="alert" aria-live="polite">
          <div className="prog-trial-alert-icon" aria-hidden="true">
            <i className="fa-solid fa-gift"></i>
          </div>
          <div className="prog-trial-alert-body">
            <span className="prog-trial-alert-badge">{trialAlert.badge}</span>
            <h4>{trialAlert.title}</h4>
            <p>{trialAlert.message}</p>
            <button
              type="button"
              className="prog-trial-alert-cta"
              style={{ border: 'none', cursor: 'pointer' }}
              onClick={() => {
                setDemoModalProgram(trialAlert.title);
                dismissTrialAlert();
              }}
            >
              Book Free Trial ↗
            </button>
          </div>
          <button
            type="button"
            className="prog-trial-alert-close"
            onClick={dismissTrialAlert}
            aria-label="Dismiss free trial notification"
          >
            &times;
          </button>
        </aside>
      )}

      {/* Main Dark Grid Hero */}
      <section className="prog-hero">
        <div className="wrap">
          <div className="prog-hero-inner">
            <span className="prog-eyebrow">PROGRAMS</span>
            <h1>
              Learn online. Build at home.
              <br />
              <span className="prog-hero-accent">Compete on the arena.</span>
            </h1>
            <p className="prog-hero-sub">
              Choose the program that fits your child, from online master classes to hands-on competitive robotics workshops.
            </p>
            <div className="prog-hero-pills">
              <button type="button" onClick={() => scrollToSection('online-courses')}>
                Online Courses
              </button>
              <button type="button" onClick={() => scrollToSection('long-term-programs')}>
                Competition Tracks
              </button>
              <button type="button" onClick={() => scrollToSection('society-program')}>
                Society Residential Program
              </button>
              <button type="button" onClick={() => scrollToSection('guidance-classes')}>
                1:1 Guidance Classes
              </button>
              <button type="button" onClick={() => scrollToSection('offline-workshops')}>
                Offline Competitive Workshops
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 01 · ONLINE COURSES WITH FILTERS (C10, C11, C12, C13, C14) */}
      <section id="online-courses" className="prog-section-light">
        <div className="wrap">
          <span className="prog-section-kicker">ONLINE COURSES</span>
          <h2 className="prog-section-title">
            Master classes &amp; workshops, from anywhere.
          </h2>

          {/* C12 Interactive Filter Bar */}
          <div className="prog-filter-bar" role="region" aria-label="Filter online courses">
            <div className="prog-filter-group">
              <label htmlFor="prog-filter-age">Age group</label>
              <select
                id="prog-filter-age"
                name="ageFilter"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
              >
                <option value="all">All ages</option>
                <option value="8-10">Ages 8–10+</option>
                <option value="11-14">Ages 11–14+</option>
                <option value="15+">Ages 15–18+</option>
              </select>
            </div>

            <div className="prog-filter-group">
              <label htmlFor="prog-filter-level">Skill level</label>
              <select
                id="prog-filter-level"
                name="levelFilter"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
              >
                <option value="all">All levels</option>
                <option value="beginner">Foundation &amp; Intermediate</option>
                <option value="advanced">Advanced (18+)</option>
              </select>
            </div>

            <div className="prog-filter-group">
              <label htmlFor="prog-filter-duration">Duration</label>
              <select
                id="prog-filter-duration"
                name="durationFilter"
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
              >
                <option value="all">Any duration</option>
                <option value="1-week">1 week</option>
                <option value="2-weeks">2 weeks</option>
                <option value="30-hrs">30+ hours</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="prog-filter-reset"
                onClick={() => {
                  setAgeFilter('all');
                  setLevelFilter('all');
                  setDurationFilter('all');
                }}
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredOnlineCourses.length === 0 ? (
            <div className="prog-empty-state">
              <p>No online courses match the selected filters.</p>
              <button
                type="button"
                className="btn outline"
                onClick={() => {
                  setAgeFilter('all');
                  setLevelFilter('all');
                  setDurationFilter('all');
                }}
              >
                Show all online courses
              </button>
            </div>
          ) : (
            <div className="prog-cards-grid">
              {filteredOnlineCourses.map((course) => (
                <article key={course.slug || course.title} className="prog-card-light">
                  <div className="prog-card-art">
                    <ProgramIllustration kind={course.kind} />
                    <span className="prog-age-pill" title={`Age group: ${course.age}`}>
                      Age {course.age}
                    </span>
                  </div>
                  <div className="prog-card-toprow">
                    <span className={`prog-card-icon ${course.variant === 'advanced' ? 'is-dark' : ''}`} aria-hidden="true">
                      <i className={course.icon}></i>
                    </span>
                    <div className="prog-card-badges-right">
                      {course.rating && (
                        <span className="prog-rating-pill" title="Course Rating">
                          <i className="fa-solid fa-star" aria-hidden="true"></i> {course.rating}
                        </span>
                      )}
                      <span className={`prog-badge ${course.variant === 'advanced' ? 'is-advanced' : ''}`}>
                        {course.badge}
                      </span>
                    </div>
                  </div>
                  <h3>{course.title}</h3>
                  <p className="prog-card-desc">{course.description}</p>
                  <div className="prog-card-footer">
                    <div className="prog-card-meta">
                      <span>Duration: {course.duration}</span>
                      <span className="prog-fee-tag">{course.price || 'Fee on request'}</span>
                    </div>
                    <Link to={`/programs/${course.slug}`} className="prog-card-link">
                      Enquire ↗
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* LONG-TERM COMPETITION TRACKS (A6, C10, C11, C14) */}
      {longTermPrograms.length > 0 && (
        <section id="long-term-programs" className="prog-section-light" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
          <div className="wrap">
            <span className="prog-section-kicker">LONG-TERM COMPETITION TRACKS</span>
            <h2 className="prog-section-title">
              Multi-month coaching for competition squads.
            </h2>

            <div className="prog-cards-grid">
              {longTermPrograms.map((course) => (
                <article key={course.slug || course.title} className="prog-card-light">
                  <div className="prog-card-art">
                    <ProgramIllustration kind={course.kind} />
                    <span className="prog-age-pill" title={`Age group: ${course.age}`}>
                      Age {course.age}
                    </span>
                  </div>
                  <div className="prog-card-toprow">
                    <span className="prog-card-icon is-dark" aria-hidden="true">
                      <i className={course.icon}></i>
                    </span>
                    <div className="prog-card-badges-right">
                      <span className="prog-badge">{course.badge || 'Long-Term'}</span>
                    </div>
                  </div>
                  <h3>{course.title}</h3>
                  <p className="prog-card-desc">{course.description}</p>
                  <div className="prog-card-footer">
                    <div className="prog-card-meta">
                      <span>Duration: {course.duration}</span>
                      <span className="prog-fee-tag">{course.price || 'Fee on request'}</span>
                    </div>
                    <Link to={`/programs/${course.slug}`} className="prog-card-link">
                      Enquire ↗
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 02 · SOCIETY RESIDENTIAL PROGRAM (A1 real photo) */}
      <section
        id="society-program"
        className="prog-feature-section prog-feature-cyan"
        onClick={() => triggerTrialAlert('society-program', true)}
      >
        <div className="wrap">
          <div className="prog-feature-grid">
            <div className="prog-feature-copy">
              <span className="prog-section-kicker">SOCIETY RESIDENTIAL PROGRAM</span>
              <h2>
                Robotics, right inside your society.
              </h2>
              <p>
                We bring the lab to your housing society — regular hands-on sessions close to home.
              </p>
              <ul className="prog-check-list is-cyan">
                <li>Sessions held within your society premises</li>
                <li>Kits, mentors and projects provided by GRA</li>
                <li>Batches grouped by age and level</li>
                <li>Showcase events for parents</li>
              </ul>
              <Link to="/programs/society-residential-program" className="prog-feature-btn is-cyan">
                Enquire Now ↗
              </Link>
            </div>

            <div className="prog-feature-media">
              <img
                src="/1796717622471.webp"
                alt="Students participating in a GRA society robotics arena session"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 03 · 1:1 ROBOTICS GUIDANCE CLASSES (A1 real photo) */}
      <section
        id="guidance-classes"
        className="prog-feature-section prog-feature-peach"
        onClick={() => triggerTrialAlert('guidance-classes', true)}
      >
        <div className="wrap">
          <div className="prog-feature-grid">
            <div className="prog-feature-copy">
              <span className="prog-section-kicker">1:1 ROBOTICS GUIDANCE CLASSES</span>
              <h2>
                Personal mentoring, at your child&rsquo;s pace.
              </h2>
              <p>
                One student. One mentor. A plan built around their goals — from basics to competition prep.
              </p>
              <ul className="prog-check-list is-cyan">
                <li>Personalised learning plan</li>
                <li>Flexible timings, online or offline</li>
                <li>Competition-specific guidance</li>
                <li>Regular progress updates for parents</li>
              </ul>
              <Link to="/programs/1-on-1-robotics-guidance" className="prog-feature-btn is-cyan">
                Enquire Now ↗
              </Link>
            </div>

            <div className="prog-feature-media">
              <img
                src="/one-on-one-mentoring.webp"
                alt="Dedicated 1:1 robotics mentor guiding a student"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* OFFLINE COMPETITIVE ROBOTICS WORKSHOPS (C10, C13, C14) */}
      <section id="offline-workshops" className="prog-section-light">
        <div className="wrap">
          <span className="prog-section-kicker">OFFLINE COMPETITIVE ROBOTICS WORKSHOPS</span>
          <h2 className="prog-section-title">
            Build it. Test it. Take it to the arena.
          </h2>

          <div className="prog-cards-grid">
            {offlineWorkshops.map((ws) => (
              <article key={ws.slug || ws.title} className="prog-card-light">
                <div className="prog-card-art">
                  <ProgramIllustration kind={ws.kind} />
                  <span className="prog-age-pill" title={`Age group: ${ws.age}`}>
                    {ws.age === 'Customised' ? 'All ages' : `Age ${ws.age}`}
                  </span>
                </div>
                <div className="prog-card-toprow">
                  <span className="prog-card-icon" aria-hidden="true">
                    <i className={ws.icon}></i>
                  </span>
                  <div className="prog-card-badges-right">
                    {ws.rating && (
                      <span className="prog-rating-pill" title="Course Rating">
                        <i className="fa-solid fa-star" aria-hidden="true"></i> {ws.rating}
                      </span>
                    )}
                    <span className="prog-badge">Offline</span>
                  </div>
                </div>
                <h3>{ws.title}</h3>
                <p className="prog-card-desc">{ws.description}</p>
                <div className="prog-card-footer">
                  <div className="prog-card-meta">
                    <span>Duration: {ws.duration}</span>
                    <span className="prog-fee-tag">{ws.price || 'Fee on request'}</span>
                  </div>
                  <Link to={`/programs/${ws.slug}`} className="prog-card-link">
                    Enquire ↗
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="prog-bottom-cta">
        <div className="wrap">
          <div className="prog-bottom-cta-inner">
            <h2>
              Not sure which program fits?
              <br />
              We&rsquo;ll help you choose.
            </h2>
            <Link to="/contact" className="prog-bottom-cta-btn">
              Talk to Us ↗
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      {demoModalProgram && (
        <DemoLectureForm
          isModal
          programName={demoModalProgram}
          onClose={() => setDemoModalProgram(null)}
        />
      )}
    </div>
  );
};

export default Programs;
