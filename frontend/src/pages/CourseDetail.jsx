import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import ProgramIllustration from '../components/ProgramIllustration.jsx';
import DemoLectureForm from '../components/DemoLectureForm.jsx';
import { getCourseBySlug, normalizeCourseRecord } from '../data/courseDetails';
import { contactAPI, programsAPI, studentAPI } from '../services/api';
import {
  getStoredStudentProfile,
  getStudentToken,
  isStudentLoggedIn,
  updateStoredStudentProfile,
} from '../utils/studentAuth';
import { useToast } from '../components/ToastProvider.jsx';

const STANDARD_FAQS = [
  {
    q: 'Do students need any prior coding or robotics experience?',
    a: 'No prior experience is required for beginner and intermediate tracks. Our mentors start from core concepts and guide students step by step. Advanced (18+) tracks recommend basic familiarity with electronics or programming.',
  },
  {
    q: 'What equipment or software is needed to attend?',
    a: 'For online workshops, a laptop/desktop with a stable internet connection is enough—software setup is guided in Session 1, and hardware kits are listed per course. For offline workshops, GRA provides all kits and arena access.',
  },
  {
    q: 'Will students receive a certificate after completion?',
    a: 'Yes! Every student who completes the program and final showcase project receives an official Global Robotics Academy completion certificate.',
  },
  {
    q: 'How are batches grouped and what if a student misses a session?',
    a: 'Batches are grouped by age and skill level for personalized mentor attention. If a student misses a session, our mentors help them catch up with summary notes and guided doubt-clearing.',
  },
];

const FREE_TRIAL_ALERTS = {
  'society-residential-program': {
    badge: 'FREE TRIAL AVAILABLE',
    title: 'Society Residential Program',
    message: 'Book a FREE trial robotics session inside your housing society — kits & mentors provided by GRA.',
  },
  '1-on-1-robotics-guidance': {
    badge: 'FREE TRIAL AVAILABLE',
    title: '1:1 Robotics Guidance Classes',
    message: 'Claim a FREE 1:1 trial class with a dedicated mentor tailored to your child’s pace and goals.',
  },
};

const CourseDetail = () => {
  const { slug } = useParams();
  const toast = useToast();
  const [course, setCourse] = useState(() => normalizeCourseRecord(getCourseBySlug(slug)));
  const [selectedKits, setSelectedKits] = useState([]);
  const [showTrialAlert, setShowTrialAlert] = useState(() => Boolean(FREE_TRIAL_ALERTS[slug]));
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [studentProfile, setStudentProfile] = useState(() => getStoredStudentProfile());

  const loggedIn = isStudentLoggedIn();
  const purchasedRecord = Array.isArray(studentProfile?.purchasedCourses)
    ? studentProfile.purchasedCourses.find((c) => c.programSlug === slug)
    : null;

  const handleEnrollInCourse = async () => {
    if (!loggedIn || !course) return;
    setEnrolling(true);
    try {
      if (getStudentToken()) {
        const res = await studentAPI.enrollCourse({
          programSlug: course.slug,
          title: course.title,
          badge: course.badge || 'Course',
          category: course.section || 'Robotics',
          price: course.price || '',
          duration: course.duration || '',
          totalPhases: Array.isArray(course.phases) && course.phases.length > 0 ? course.phases.length : 4,
        });
        setStudentProfile(res.data);
        updateStoredStudentProfile(res.data);
      } else {
        const existing = Array.isArray(studentProfile?.purchasedCourses) ? studentProfile.purchasedCourses : [];
        if (!existing.some((c) => c.programSlug === course.slug)) {
          const updated = {
            ...(studentProfile || {}),
            purchasedCourses: [
              ...existing,
              {
                programSlug: course.slug,
                title: course.title,
                badge: course.badge || 'Course',
                category: course.section || 'Robotics',
                price: course.price || '',
                duration: course.duration || '',
                totalPhases: Array.isArray(course.phases) && course.phases.length > 0 ? course.phases.length : 4,
                completionPercent: 0,
                completedPhases: [],
                status: 'In Progress',
                purchasedAt: new Date().toISOString(),
              },
            ],
          };
          setStudentProfile(updated);
          updateStoredStudentProfile(updated);
        }
      }
      toast.success(`Added "${course.title}" to your purchased courses!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add course to your profile.');
    } finally {
      setEnrolling(false);
    }
  };

  useEffect(() => {
    setShowTrialAlert(Boolean(FREE_TRIAL_ALERTS[slug]));
    const fallback = normalizeCourseRecord(getCourseBySlug(slug));
    setCourse(fallback);
    setSelectedKits([]);

    const loadCourseFromApi = async () => {
      try {
        const res = await programsAPI.getAll();
        if (!Array.isArray(res.data)) return;
        const normalized = res.data.map(normalizeCourseRecord).filter(Boolean);
        const match = normalized.find((c) => c.slug === slug);
        if (match) {
          setCourse(match);
        }
      } catch (err) {
        console.error('Using default course detail:', err);
      }
    };
    loadCourseFromApi();
  }, [slug]);

  const [openPhase, setOpenPhase] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [formData, setFormData] = useState({
    parentName: '',
    phone: '',
    email: '',
    city: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');

  if (!course) {
    return (
      <div className="page cd-page">
        <section className="cd-notfound">
          <div className="wrap">
            <h1>Course Not Found</h1>
            <p>The requested course details could not be found.</p>
            <Link to="/programs" className="cd-btn-primary">
              &larr; Back to Programs
            </Link>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('');

    try {
      const kitsSummary =
        selectedKits.length > 0 ? ` Selected Add-On Kits: ${selectedKits.join(', ')}.` : '';

      await contactAPI.create({
        parentName: formData.parentName,
        phone: formData.phone,
        email: formData.email,
        city: formData.city || 'Not specified',
        schoolName: 'Course Enquiry',
        areaOfInterest: course.title,
        message: `Quick course enquiry for ${course.title} (${course.badge}, Age ${course.age}, Duration ${course.duration}, Fee ${course.price}).${kitsSummary}`,
      });
      setSubmitStatus('success');
      setFormData({ parentName: '', phone: '', email: '', city: '' });
      setSelectedKits([]);
    } catch (error) {
      console.error('Error submitting course enquiry:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleKit = (kitName) => {
    setSelectedKits((prev) =>
      prev.includes(kitName) ? prev.filter((k) => k !== kitName) : [...prev, kitName]
    );
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const trialAlertData = FREE_TRIAL_ALERTS[slug];

  return (
    <div className="page cd-page">
      {showTrialAlert && trialAlertData && (
        <aside
          key={slug}
          className="prog-trial-alert"
          role="alert"
          aria-live="polite"
        >
          <div className="prog-trial-alert-icon" aria-hidden="true">
            <i className="fa-solid fa-gift"></i>
          </div>
          <div className="prog-trial-alert-body">
            <span className="prog-trial-alert-badge">{trialAlertData.badge}</span>
            <h4>{trialAlertData.title}</h4>
            <p>{trialAlertData.message}</p>
            <button
              type="button"
              className="prog-trial-alert-cta"
              style={{ border: 'none', cursor: 'pointer' }}
              onClick={() => {
                setShowTrialAlert(false);
                setShowDemoModal(true);
              }}
            >
              Book Free Trial ↗
            </button>
          </div>
          <button
            type="button"
            className="prog-trial-alert-close"
            onClick={() => setShowTrialAlert(false)}
            aria-label="Dismiss free trial notification"
          >
            &times;
          </button>
        </aside>
      )}
      {/* 1. Course Hero + Inline Quick Enquiry Card */}
      <section className="cd-hero" id="course-enquiry-top">
        <div className="wrap">
          <Link to="/programs" className="cd-back-link">
            &larr; Back to Programs
          </Link>

          <div className="cd-hero-grid">
            <div className="cd-hero-copy">
              <div className="cd-top-fee-strip">
                <div>
                  <span className="cd-top-fee-label">Program Fee</span>
                  <strong className="cd-top-fee-value">{course.price || 'Fee on request'}</strong>
                </div>
                <button
                  type="button"
                  className="cd-btn-primary cd-btn-reset"
                  onClick={() => scrollToSection('course-enquiry-form')}
                >
                  Enquire ↗
                </button>
              </div>

              <div className="cd-hero-badges">
                <span className={`prog-badge ${course.variant === 'advanced' ? 'is-advanced' : ''}`}>
                  {course.badge}
                </span>
                <span className="cd-pill">Age group: {course.age}</span>
                <span className="cd-pill">Duration: {course.duration}</span>
                {course.rating && (
                  <span className="cd-pill cd-rating-pill">
                    <i className="fa-solid fa-star" aria-hidden="true"></i> {course.rating}
                    {course.ratingCount ? ` (${course.ratingCount} reviews)` : ''}
                  </span>
                )}
              </div>

              <h1>{course.title}</h1>
              <p className="cd-tagline">{course.tagline}</p>
              <p className="cd-hero-desc">{course.description}</p>

              <div className="cd-highlights-row">
                {course.highlights.map((item) => (
                  <span key={item} className="cd-highlight-chip">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    {item}
                  </span>
                ))}
              </div>

              <div className="cd-trust-strip">
                <div className="cd-trust-item">
                  <strong>5,000+</strong>
                  <span>Students Trained</span>
                </div>
                <div className="cd-trust-item">
                  <strong>100%</strong>
                  <span>Hands-On Projects</span>
                </div>
                <div className="cd-trust-item">
                  <strong>Certified</strong>
                  <span>Completion Certificate</span>
                </div>
              </div>

              <div className="cd-hero-actions" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="cd-btn-primary cd-btn-reset"
                  onClick={() => scrollToSection('course-syllabus')}
                >
                  Explore Curriculum ↗
                </button>
                {loggedIn && (
                  purchasedRecord ? (
                    <Link to="/profile" className="cd-btn-outline">
                      ✓ Enrolled ({purchasedRecord.completionPercent || 0}% Complete) · View in Profile ↗
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="cd-btn-outline cd-btn-reset"
                      onClick={handleEnrollInCourse}
                      disabled={enrolling}
                    >
                      {enrolling ? 'Adding Course...' : '+ Add to My Purchased Courses'}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Right Column: Illustration + Quick Enquiry Box */}
            <div className="cd-enquiry-card" id="course-enquiry-form">
              <div className="cd-hero-art-box cd-hero-art-compact">
                <ProgramIllustration kind={course.kind} />
              </div>

              <div className="cd-price-bar">
                <div>
                  <span className="cd-price-label">Course Fee</span>
                  <strong className="cd-price-value">{course.price}</strong>
                </div>
                <span className="cd-price-note">{course.priceNote}</span>
              </div>

              <div className="cd-enquiry-form-wrap">
                <h3>Enquire for {course.title}</h3>
                <p>Get batch dates, fee details &amp; a free counseling call.</p>

                {submitStatus === 'success' ? (
                  <div className="cd-form-success">
                    <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                    <div>
                      <strong>Enquiry Submitted!</strong>
                      <span>Our academic advisor will contact you shortly.</span>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="cd-enquiry-form">
                    <input
                      id="cd-enquiry-parentName"
                      type="text"
                      name="parentName"
                      aria-label="Student or Parent Name"
                      autoComplete="name"
                      placeholder="Student / Parent Name *"
                      value={formData.parentName}
                      onChange={handleChange}
                      required
                    />
                    <input
                      id="cd-enquiry-phone"
                      type="tel"
                      name="phone"
                      aria-label="Phone or WhatsApp Number"
                      autoComplete="tel"
                      placeholder="Phone / WhatsApp Number *"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                    <input
                      id="cd-enquiry-email"
                      type="email"
                      name="email"
                      aria-label="Email Address"
                      autoComplete="email"
                      placeholder="Email Address *"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                    <input
                      id="cd-enquiry-city"
                      type="text"
                      name="city"
                      aria-label="City or School Name"
                      autoComplete="address-level2"
                      placeholder="City / School Name (Optional)"
                      value={formData.city}
                      onChange={handleChange}
                    />
                    {submitStatus === 'error' && (
                      <p className="cd-form-error">Could not submit right now. Please try again or use the Contact page.</p>
                    )}
                    <button
                      type="submit"
                      className={`cd-btn-primary cd-submit-btn gra-btn-progress ${isSubmitting ? 'is-loading' : submitStatus === 'success' ? 'is-done' : ''}`}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Submitting Request...' : 'Request Call Back →'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Executive Overview */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">EXECUTIVE OVERVIEW</span>
          <h2>What You Will Learn</h2>
          <div className="cd-overview-body">
            {course.overview.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. 5-Phase Academic Structure (Interactive Accordion) */}
      <section className="cd-section" id="course-syllabus">
        <div className="wrap">
          <span className="cd-kicker">5-PHASE ACADEMIC STRUCTURE</span>
          <h2>Structured Learning Progression</h2>
          <div className="cd-accordion-list">
            {course.phases.map((phase, idx) => {
              const isOpen = openPhase === idx;
              return (
                <article key={phase.number} className={`cd-accordion-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="cd-accordion-trigger"
                    onClick={() => setOpenPhase(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <div className="cd-phase-head">
                      <span className="cd-phase-num">{phase.number}</span>
                      <div>
                        <h3>{phase.title}</h3>
                        <p className="cd-phase-sub">{phase.subtitle}</p>
                      </div>
                    </div>
                    <span className="cd-accordion-chevron" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="cd-accordion-panel">
                      <ul className="cd-phase-topics">
                        {phase.topics.map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Relevance in Today's Education */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">RELEVANCE IN TODAY&rsquo;S EDUCATION</span>
          <h2>Why This Program Matters</h2>
          <div className="cd-relevance-grid">
            <div className="cd-info-card">
              <h3>Modern Education Demands</h3>
              <ul className="prog-check-list is-cyan">
                {course.studentGains.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="cd-info-card">
              <h3>This Program Enables</h3>
              <ul className="prog-check-list is-cyan">
                {course.programEnables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Course Photos & Highlights (A1: only render when real photos exist) */}
      {Array.isArray(course.images) && course.images.length > 0 && (
        <section className="cd-section">
          <div className="wrap">
            <span className="cd-kicker">COURSE GALLERY</span>
            <h2>Photos &amp; Project Highlights</h2>
            <div className="cd-gallery-grid">
              {course.images.map((imgItem, idx) => {
                const imgUrl = typeof imgItem === 'string' ? imgItem : imgItem?.url;
                const imgDesc = typeof imgItem === 'string' ? '' : imgItem?.description;
                if (!imgUrl) return null;
                return (
                  <div key={idx} className="cd-gallery-card">
                    <img src={imgUrl} loading="lazy" decoding="async" alt={imgDesc || `${course.title} highlight ${idx + 1}`} />
                    {imgDesc && <p className="cd-gallery-caption">{imgDesc}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6. Meet Your Trainer (A1: only render photo block when real trainer photo exists) */}
      {course.trainer?.photo && (
        <section className="cd-section">
          <div className="wrap">
            <span className="cd-kicker">MEET YOUR TRAINER</span>
            <h2>Learn from experienced robotics mentors</h2>
            <div className="cd-trainer-card">
              <div className="cd-trainer-media">
                <img src={course.trainer.photo} loading="lazy" decoding="async" alt={course.trainer.name || 'Course Trainer'} />
              </div>
              <div className="cd-trainer-info">
                <span className="cd-trainer-role">{course.trainer?.role || 'Competition & STEM Mentor'}</span>
                <h3>{course.trainer?.name || 'GRA Lead Robotics Mentor'}</h3>
                <p>
                  {course.trainer?.bio ||
                    'Experienced robotics engineer and competition mentor guiding students through hands-on builds, debugging, and real-world problem solving.'}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Course Hardware Kit */}
      {Array.isArray(course.addonKits) && course.addonKits.length > 0 && (
        <section className="cd-section">
          <div className="wrap">
            <div className="cd-kit-showcase-list">
              {course.addonKits.map((kit, idx) => {
                const boxItems = Array.isArray(course.toolkit) ? course.toolkit.slice(0, 8) : [];
                return (
                  <article key={kit.name || idx} className={`cd-kit-showcase ${!kit.image ? 'is-no-media' : ''}`}>
                    <div className="cd-kit-showcase-info">
                      <h3>{kit.name}</h3>
                      <p>{kit.description}</p>

                      {boxItems.length > 0 && (
                        <div className="cd-kit-box">
                          <span className="cd-kit-box-title">What&rsquo;s in the box</span>
                          <ul>
                            {boxItems.map((item) => (
                              <li key={item.sr || item.name}>
                                <i className="fa-solid fa-check" aria-hidden="true"></i>
                                {item.name}
                                {item.qty && typeof item.qty === 'number' && item.qty > 1 ? ` × ${item.qty}` : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="cd-kit-perks">
                        <span><i className="fa-solid fa-truck-fast" aria-hidden="true"></i> Doorstep Delivery</span>
                        <span><i className="fa-solid fa-shield-halved" aria-hidden="true"></i> Tested Components</span>
                        <span><i className="fa-solid fa-book-open" aria-hidden="true"></i> Project Guide Included</span>
                      </div>
                    </div>

                    {kit.image && (
                      <div className="cd-kit-showcase-media">
                        <img src={kit.image} loading="lazy" decoding="async" alt={kit.name} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. Frequently Asked Questions */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">FAQS</span>
          <h2>Frequently Asked Questions</h2>
          <div className="cd-accordion-list">
            {STANDARD_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <article key={faq.q} className={`cd-accordion-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="cd-accordion-trigger"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <h3 className="cd-faq-question">{faq.q}</h3>
                    <span className="cd-accordion-chevron" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="cd-accordion-panel">
                      <p className="cd-faq-answer">{faq.a}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Bottom CTA */}
      <section className="cd-bottom-cta">
        <div className="wrap">
          <div className="cd-bottom-cta-inner">
            <div>
              <h2>Ready to join {course.title}?</h2>
              <p>Talk to our academic team for batch dates, kit details, and enrollment.</p>
            </div>
            <div className="cd-bottom-cta-actions">
              <button
                type="button"
                className="cd-btn-primary cd-btn-reset"
                onClick={() => scrollToSection('course-enquiry-form')}
              >
                Enquire Now ↗
              </button>
              <Link to="/programs" className="cd-btn-outline">
                All Programs ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* D6 Mobile Sticky Bottom Fee + Enquire Bar */}
      <div className="cd-mobile-sticky-bar">
        <div className="cd-mobile-sticky-fee">
          <span>Course fee</span>
          <strong>{course.price || 'Fee on request'}</strong>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => scrollToSection('course-enquiry-form')}
        >
          Enquire Now ↗
        </button>
      </div>

      <Footer />
      {showDemoModal && (
        <DemoLectureForm
          isModal
          programName={course.title}
          onClose={() => setShowDemoModal(false)}
        />
      )}
    </div>
  );
};

export default CourseDetail;
