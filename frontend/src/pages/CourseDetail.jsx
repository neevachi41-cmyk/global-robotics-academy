import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import ProgramIllustration from '../components/ProgramIllustration.jsx';
import { getCourseBySlug } from '../data/courseDetails';

const CourseDetail = () => {
  const { slug } = useParams();
  const course = getCourseBySlug(slug);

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

  return (
    <div className="page cd-page">
      {/* 1. Course Hero */}
      <section className="cd-hero">
        <div className="wrap">
          <Link to="/programs" className="cd-back-link">
            &larr; Back to Programs
          </Link>

          <div className="cd-hero-grid">
            <div className="cd-hero-copy">
              <div className="cd-hero-badges">
                <span className={`prog-badge ${course.variant === 'advanced' ? 'is-advanced' : ''}`}>
                  {course.badge}
                </span>
                <span className="cd-pill">Age group: {course.age}</span>
                <span className="cd-pill">Duration: {course.duration}</span>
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

              <div className="cd-hero-actions">
                <Link to="/contact" className="cd-btn-primary">
                  Enquire / Enroll Now &rarr;
                </Link>
              </div>
            </div>

            <div className="cd-hero-art-card">
              <div className="cd-hero-art-box">
                <ProgramIllustration kind={course.kind} />
              </div>
              <div className="cd-hero-art-meta">
                <span>
                  <i className={course.icon} aria-hidden="true"></i> {course.section}
                </span>
                <span>Certified Program</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Executive Overview */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">EXECUTIVE OVERVIEW</span>
          <h2>About This Program</h2>
          <div className="cd-overview-body">
            {course.overview.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Relevance in Today's Education */}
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

      {/* 4. 5-Phase Academic Structure */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">5-PHASE ACADEMIC STRUCTURE</span>
          <h2>Structured Learning Progression</h2>
          <div className="cd-phases-list">
            {course.phases.map((phase) => (
              <article key={phase.number} className="cd-phase-card">
                <div className="cd-phase-head">
                  <span className="cd-phase-num">{phase.number}</span>
                  <div>
                    <h3>{phase.title}</h3>
                    <p className="cd-phase-sub">{phase.subtitle}</p>
                  </div>
                </div>
                <ul className="cd-phase-topics">
                  {phase.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
                <div className="cd-phase-outcome">
                  <strong>NEP Outcome:</strong> {phase.outcome}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Program Duration & Implementation */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">PROGRAM DURATION &amp; IMPLEMENTATION</span>
          <h2>Schedule &amp; Delivery Format</h2>
          <div className="cd-impl-grid">
            <div className="cd-impl-card">
              <span className="cd-impl-label">Total Duration</span>
              <strong>{course.implementation.totalDuration}</strong>
            </div>
            <div className="cd-impl-card">
              <span className="cd-impl-label">Format</span>
              <strong>{course.implementation.format}</strong>
            </div>
            <div className="cd-impl-card">
              <span className="cd-impl-label">Batch Size</span>
              <strong>{course.implementation.batchSize}</strong>
            </div>
            <div className="cd-impl-card">
              <span className="cd-impl-label">Mode</span>
              <strong>{course.implementation.mode}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Program Toolkit */}
      <section className="cd-section">
        <div className="wrap">
          <span className="cd-kicker">PROGRAM TOOLKIT</span>
          <h2>Components &amp; Tools Included</h2>
          <div className="cd-table-wrap">
            <table className="cd-toolkit-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Component / Tool List</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {course.toolkit.map((item) => (
                  <tr key={item.sr}>
                    <td>{item.sr}</td>
                    <td>{item.name}</td>
                    <td>{item.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              <Link to="/contact" className="cd-btn-primary">
                Enquire Now &rarr;
              </Link>
              <Link to="/programs" className="cd-btn-outline">
                All Programs
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CourseDetail;
