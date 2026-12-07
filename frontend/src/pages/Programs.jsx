import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import { programsAPI } from '../services/api';
import { DEFAULT_PROGRAMS } from '../data/defaultPrograms';

const Programs = () => {
  const [visibleSections, setVisibleSections] = useState(new Set());
  const [programs, setPrograms] = useState(DEFAULT_PROGRAMS);

  useEffect(() => {
    const cleanup = setupScrollAnimation();
    loadPrograms();
    return cleanup;
  }, []);

  const loadPrograms = async () => {
    try {
      const response = await programsAPI.getAll();
      if (Array.isArray(response.data) && response.data.length > 0) {
        setPrograms(response.data);
      }
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  };

  const setupScrollAnimation = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.dataset.section;
            setTimeout(() => {
              setVisibleSections((prev) => new Set([...prev, sectionId]));
            }, 100);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('[data-section]').forEach((section) => {
      observer.observe(section);
    });

    return () => observer.disconnect();
  };

  const structureSteps = [
    { number: '01', title: 'Assessment', description: 'Evaluate current skill level and recommend appropriate program pathway.', icon: 'fa-solid fa-clipboard-check' },
    { number: '02', title: 'Foundation Training', description: 'Build core concepts through hands-on projects and experiments.', icon: 'fa-solid fa-cubes' },
    { number: '03', title: 'Advanced Skills', description: 'Develop specialized skills relevant to your chosen competition category.', icon: 'fa-solid fa-microchip' },
    { number: '04', title: 'Competition Prep', description: 'Train on actual competition challenges, rules, and strategies.', icon: 'fa-solid fa-flag-checkered' },
    { number: '05', title: 'Team Integration', description: 'Join or form a team and practice collaborative competition scenarios.', icon: 'fa-solid fa-people-group' },
    { number: '06', title: 'Competition Ready', description: 'Participate in competitions with mentor support and guidance.', icon: 'fa-solid fa-trophy' },
  ];

  return (
    <div className="page">
      {/* Hero Section */}
      <section className="programs-hero" data-section="hero">
        <div className="wrap">
          <div className={`programs-hero-content ${visibleSections.has('hero') ? 'visible' : ''}`} style={{ marginLeft: '0', maxWidth: '100%' }}>
          <h1>Competition-Ready<br/><span className="accent">Training Pathways</span></h1>
          <p className="lede">
            Specialized programs designed to transform students into competition-ready innovators. From foundational skills to advanced competition strategies.
          </p>
          <div className="programs-hero-stats">
            <div className="stat-item">
              <div className="stat-number">6+</div>
              <div className="stat-label">Specialized Programs</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">5000+</div>
              <div className="stat-label">Students Trained</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">100+</div>
              <div className="stat-label">Competition Wins</div>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* Programs Grid Section */}
      <section className="programs-grid-section" data-section="programs">
        <div className="wrap">
          <div className={`section-header ${visibleSections.has('programs') ? 'visible' : ''}`}>
            <h2>Choose Your Competition Pathway</h2>
            <p className="lede">Select a program aligned with your interests and competition goals.</p>
          </div>
          
          <div className="programs-cards-grid">
            {programs.map((program, index) => (
              <div className={`program-card ${visibleSections.has('programs') ? 'visible' : ''}`} key={program._id || program.id || index} style={{ animationDelay: `${index * 100}ms` }}>
                <div className="program-card-header">
                  <div className="program-icon" aria-hidden="true">
                    <i className={program.icon || 'fa-solid fa-robot'}></i>
                  </div>
                  <span className="program-category">{program.category}</span>
                </div>
                <h3>{program.name || program.title}</h3>
                <p className="program-description">{program.description}</p>
                
                <div className="program-details">
                  <div className="detail-item">
                    <span className="detail-label">Duration:</span>
                    <span className="detail-value">{program.duration || 'Flexible'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Age Group:</span>
                    <span className="detail-value">{program.ageGroup || 'All Ages'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Skill Level:</span>
                    <span className="detail-value">{program.skillLevel || 'All Levels'}</span>
                  </div>
                </div>

                {Array.isArray(program.features) && program.features.length > 0 && (
                  <div className="program-features">
                    {program.features.map((feature, idx) => (
                      <span key={idx} className="feature-tag">{feature}</span>
                    ))}
                  </div>
                )}

                <Link className="program-cta" to="/contact">Enroll Now ↗</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Program Structure Section */}
      <section className="program-structure-section" data-section="structure">
        <div className="wrap">
          <div className={`structure-content ${visibleSections.has('structure') ? 'visible' : ''}`}>
            <div className="structure-text">
              <h2>How Our Programs Work</h2>
              <p className="structure-description">
                Our programs follow a structured approach designed to build comprehensive skills and prepare students for real competition scenarios.
              </p>
              
              <div className="flowchart-wrapper">
                <div className="structure-steps structure-row">
                  {structureSteps.slice(0, 3).map((step, index) => (
                    <div className={`structure-step ${index < 2 ? 'has-next-arrow' : 'is-row-end'}`} key={step.number}>
                      <div className="step-header">
                        <span className="step-number">{step.number}</span>
                        <span className="step-icon" aria-hidden="true">
                          <i className={step.icon}></i>
                        </span>
                      </div>
                      <div className="step-content">
                        <h4>{step.title}</h4>
                        <p>{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flowchart-connector" aria-hidden="true">
                  <svg viewBox="0 0 1000 56" preserveAspectRatio="none">
                    <path
                      d="M 845 0 L 845 28 L 155 28 L 155 48"
                      fill="none"
                      stroke="#0096B9"
                      strokeWidth="2.5"
                      strokeDasharray="6 5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <polygon points="155,56 148,44 162,44" fill="#0096B9" />
                  </svg>
                </div>

                <div className="structure-steps structure-row">
                  {structureSteps.slice(3, 6).map((step, index) => (
                    <div className={`structure-step ${index < 2 ? 'has-next-arrow' : ''}`} key={step.number}>
                      <div className="step-header">
                        <span className="step-number">{step.number}</span>
                        <span className="step-icon" aria-hidden="true">
                          <i className={step.icon}></i>
                        </span>
                      </div>
                      <div className="step-content">
                        <h4>{step.title}</h4>
                        <p>{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Programs Section */}
      <section className="programs-why-section" data-section="why">
        <div className="wrap">
          <div className={`section-header ${visibleSections.has('why') ? 'visible' : ''}`}>
            <h2>What Makes Our Training Different</h2>
            <p className="lede">We don't just teach—we prepare students to win.</p>
          </div>
          
          <div className="why-grid">
            <div className={`why-card ${visibleSections.has('why') ? 'visible' : ''}`}>
              <div className="why-icon" aria-hidden="true"><i className="fa-solid fa-bullseye"></i></div>
              <h4>Competition-Focused</h4>
              <p>Every module is designed with real competition challenges and success metrics in mind.</p>
            </div>
            <div className={`why-card ${visibleSections.has('why') ? 'visible' : ''}`}>
              <div className="why-icon" aria-hidden="true"><i className="fa-solid fa-wrench"></i></div>
              <h4>Hands-On Learning</h4>
              <p>Build real robots, write actual code, and solve genuine problems—no simulations.</p>
            </div>
            <div className={`why-card ${visibleSections.has('why') ? 'visible' : ''}`}>
              <div className="why-icon" aria-hidden="true"><i className="fa-solid fa-chalkboard-user"></i></div>
              <h4>Expert Mentorship</h4>
              <p>Learn from mentors with actual competition experience and technical expertise.</p>
            </div>
            <div className={`why-card ${visibleSections.has('why') ? 'visible' : ''}`}>
              <div className="why-icon" aria-hidden="true"><i className="fa-solid fa-trophy"></i></div>
              <h4>Proven Results</h4>
              <p>Our students consistently perform well in national and international competitions.</p>
            </div>
            <div className={`why-card ${visibleSections.has('why') ? 'visible' : ''}`}>
              <div className="why-icon" aria-hidden="true"><i className="fa-solid fa-chart-line"></i></div>
              <h4>Progress Tracking</h4>
              <p>Regular assessments and feedback to ensure continuous improvement.</p>
            </div>
            <div className={`why-card ${visibleSections.has('why') ? 'visible' : ''}`}>
              <div className="why-icon" aria-hidden="true"><i className="fa-solid fa-globe"></i></div>
              <h4>Industry Exposure</h4>
              <p>Connect with industry partners and understand real-world applications.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Programs;