import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import ProgramIllustration from '../components/ProgramIllustration.jsx';
import DemoLectureForm from '../components/DemoLectureForm.jsx';
import { ONLINE_COURSES, OFFLINE_WORKSHOPS, normalizeCourseRecord } from '../data/courseDetails';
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

const Programs = () => {
  const [onlineCourses, setOnlineCourses] = useState(ONLINE_COURSES);
  const [offlineWorkshops, setOfflineWorkshops] = useState(OFFLINE_WORKSHOPS);
  const [trialAlert, setTrialAlert] = useState(null);
  const [demoModalProgram, setDemoModalProgram] = useState(null);
  const dismissedRef = useRef(new Set());
  const hideTimerRef = useRef(null);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await programsAPI.getAll();
        if (!Array.isArray(res.data) || res.data.length === 0) return;

        const dbCourses = res.data
          .filter((item) => item.section === 'Online Courses' || item.section === 'Offline Competitive Robotics Workshops' || item.slug)
          .map(normalizeCourseRecord)
          .filter(Boolean);

        if (dbCourses.length === 0) return;

        const mergeList = (defaults, sectionName) => {
          const dbForSection = dbCourses.filter((c) => c.section === sectionName);
          if (dbForSection.length === 0) return defaults;

          const usedSlugs = new Set();
          const merged = defaults.map((def) => {
            const match = dbForSection.find((c) => c.slug === def.slug || c.title.toLowerCase() === def.title.toLowerCase());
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

  return (
    <div className="page prog-page">
      {trialAlert && (
        <aside
          key={trialAlert.id}
          className="prog-trial-alert"
          role="alert"
          aria-live="polite"
        >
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
              Book Free Trial &rarr;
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
      {/* Dark Grid Hero */}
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
              Choose the program that fits your child ; from online master classes to hands-on competitive robotics workshops.
            </p>
            <div className="prog-hero-pills">
              <button type="button" onClick={() => scrollToSection('online-courses')}>
                Online Courses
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

      {/* 01 · ONLINE COURSES */}
      <section id="online-courses" className="prog-section-light">
        <div className="wrap">
          <span className="prog-section-kicker">ONLINE COURSES</span>
          <h2 className="prog-section-title">
            Master classes &amp; workshops, from
            <br />
            anywhere.
          </h2>

          <div className="prog-cards-grid">
            {onlineCourses.map((course) => (
              <article key={course.title} className="prog-card-light">
                <div className="prog-card-art">
                  <ProgramIllustration kind={course.kind} />
                  <span className="prog-age-circle" title={`Age group: ${course.age}`}>
                    {course.age}
                  </span>
                </div>
                <div className="prog-card-toprow">
                  <span className={`prog-card-icon ${course.variant === 'advanced' ? 'is-dark' : ''}`} aria-hidden="true">
                    <i className={course.icon}></i>
                  </span>
                  <div className="prog-card-badges-right">
                    <span className="prog-rating-pill" title="Course Rating">
                      <i className="fa-solid fa-star" aria-hidden="true"></i> {course.rating || '4.9'}
                    </span>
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
                  </div>
                  <Link to={`/programs/${course.slug}`} className="prog-card-link">
                    Enquire &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · SOCIETY RESIDENTIAL PROGRAM */}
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
                Robotics, right inside your
                <br />
                society.
              </h2>
              <p>
                We bring the lab to your housing society &mdash; regular hands-on sessions close to home.
              </p>
              <ul className="prog-check-list is-cyan">
                <li>Sessions held within your society premises</li>
                <li>Kits, mentors and projects provided by GRA</li>
                <li>Batches grouped by age and level</li>
                <li>Showcase events for parents</li>
              </ul>
              <Link to="/programs/society-residential-program" className="prog-feature-btn is-cyan">
                Enquire Now &rarr;
              </Link>
            </div>

            <div className="prog-photo-placeholder is-cyan">
              <i className="fa-solid fa-house" aria-hidden="true"></i>
              <span>[PHOTO &mdash; session in a housing society]</span>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · 1:1 ROBOTICS GUIDANCE CLASSES */}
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
                Personal mentoring, at your
                <br />
                child&rsquo;s pace.
              </h2>
              <p>
                One student. One mentor. A plan built around their goals &mdash; from basics to competition prep.
              </p>
              <ul className="prog-check-list is-cyan">
                <li>Personalised learning plan</li>
                <li>Flexible timings, online or offline</li>
                <li>Competition-specific guidance</li>
                <li>Regular progress updates for parents</li>
              </ul>
              <Link to="/programs/1-on-1-robotics-guidance" className="prog-feature-btn is-cyan">
                Enquire Now &rarr;
              </Link>
            </div>

            <div className="prog-photo-placeholder is-cyan">
              <i className="fa-solid fa-user-group" aria-hidden="true"></i>
              <span>[PHOTO &mdash; mentor with student]</span>
            </div>
          </div>
        </div>
      </section>

      {/* OFFLINE COMPETITIVE ROBOTICS WORKSHOPS */}
      <section id="offline-workshops" className="prog-section-light">
        <div className="wrap">
          <span className="prog-section-kicker">OFFLINE COMPETITIVE ROBOTICS WORKSHOPS</span>
          <h2 className="prog-section-title">
            Build it. Test it. Take it to the arena.
          </h2>

          <div className="prog-cards-grid">
            {offlineWorkshops.map((ws) => (
              <article key={ws.title} className="prog-card-light">
                <div className="prog-card-art">
                  <ProgramIllustration kind={ws.kind} />
                  <span className="prog-age-circle" title={`Age group: ${ws.age}`}>
                    {ws.age === 'Customised' ? 'All' : ws.age}
                  </span>
                </div>
                <div className="prog-card-toprow">
                  <span className="prog-card-icon" aria-hidden="true">
                    <i className={ws.icon}></i>
                  </span>
                  <div className="prog-card-badges-right">
                    <span className="prog-rating-pill" title="Course Rating">
                      <i className="fa-solid fa-star" aria-hidden="true"></i> {ws.rating || '4.9'}
                    </span>
                    <span className="prog-badge">Offline</span>
                  </div>
                </div>
                <h3>{ws.title}</h3>
                <p className="prog-card-desc">{ws.description}</p>
                <div className="prog-card-footer">
                  <div className="prog-card-meta">
                    <span>Duration: {ws.duration}</span>
                  </div>
                  <Link to={`/programs/${ws.slug}`} className="prog-card-link">
                    Enquire &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Cyan CTA Strip */}
      <section className="prog-bottom-cta">
        <div className="wrap">
          <div className="prog-bottom-cta-inner">
            <h2>
              Not sure which program fits?
              <br />
              We&rsquo;ll help you choose.
            </h2>
            <Link to="/contact" className="prog-bottom-cta-btn">
              Talk to Us &rarr;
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
