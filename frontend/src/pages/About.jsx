import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import TeamSection from '../components/TeamSection.jsx';

const MISSION_HIGHLIGHTS = [
  {
    icon: 'fa-solid fa-compass',
    title: 'Classroom to Arena',
    description: 'Bridging school STEM foundations directly into real national and international competition stages.',
  },
  {
    icon: 'fa-solid fa-screwdriver-wrench',
    title: 'Hands-On Engineering',
    description: 'Students design, wire, code, debug, and iterate on physical robots instead of following kits.',
  },
  {
    icon: 'fa-solid fa-award',
    title: 'Global Mentorship',
    description: 'Guided by competition mentors covering technical execution, teamwork, and arena strategy.',
  },
];

const ECOSYSTEM_PILLARS = [
  {
    number: '01',
    icon: 'fa-solid fa-trophy',
    title: 'Competition Training',
    description: 'Specialized preparation for national and international robotics, STEM, AI, coding, and innovation competitions with real scenarios and strategies.',
  },
  {
    number: '02',
    icon: 'fa-solid fa-robot',
    title: 'Robot Building',
    description: 'Hands-on experience designing, assembling, programming, testing, and optimizing robots for specific competition challenges.',
  },
  {
    number: '03',
    icon: 'fa-solid fa-users',
    title: 'Team Development',
    description: 'Forming and nurturing student-led robotics teams with focus on teamwork, leadership, communication, and collaboration.',
  },
  {
    number: '04',
    icon: 'fa-solid fa-layer-group',
    title: 'Structured Learning',
    description: 'Progressive curriculum from foundations to advanced concepts, covering electronics, mechanics, sensors, motors, and coding.',
  },
];

const PATHWAY_TRACKS = [
  { tag: 'Robotics', icon: 'fa-solid fa-robot', title: 'Robotics Competition Preparation', description: 'Comprehensive training for school and national robotics championships.' },
  { tag: 'Drones', icon: 'fa-solid fa-helicopter', title: 'Drone Competition Preparation', description: 'Specialized program for drone racing, surveillance, and payload competitions.' },
  { tag: 'AI & Coding', icon: 'fa-solid fa-laptop-code', title: 'AI & Coding Competition Preparation', description: 'Training for hackathons, AI challenges, and coding competitions.' },
  { tag: 'Innovation', icon: 'fa-solid fa-lightbulb', title: 'Innovation Challenge Preparation', description: 'Program focused on creative problem-solving and prototyping skills.' },
];

const GRA_DIFFERENCES = [
  { number: '01', title: 'Competition-Focused Training', description: 'Real competition challenges, rules, strategy, and performance metrics—not just theoretical concepts.' },
  { number: '02', title: 'Real Robot Building', description: 'Design, assemble, program, test, and improve actual robots—no simulations or pre-built kits.' },
  { number: '03', title: 'Team Development', description: 'Form and develop competition-ready teams with proper structure, roles, and collaboration.' },
  { number: '04', title: 'National & International Exposure', description: 'Prepare for opportunities beyond the classroom with access to prestigious competitions.' },
  { number: '05', title: 'Experienced Mentorship', description: 'Guidance from mentors with competition experience and technical expertise.' },
  { number: '06', title: 'Complete Ecosystem', description: 'From training to team formation to competition participation—we handle the entire journey.' },
];

const About = () => {
  const [visibleSections, setVisibleSections] = useState(new Set(['hero']));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.dataset.section;
            setVisibleSections((prev) => new Set([...prev, sectionId]));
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
  }, []);

  return (
    <div className="page about-page">
      {/* Editorial About Banner */}
      <section className="about-banner" data-section="hero">
        <div className="wrap">
          <div className={`about-banner-inner ${visibleSections.has('hero') ? 'visible' : ''}`}>
            <span className="about-eyebrow">ABOUT GLOBAL ROBOTICS ACADEMY</span>
            <h1>
              Building the Next Generation of{' '}
              <span className="orange">Robotics Champions</span>
            </h1>
            <p className="lede">
              We don't just teach robotics—we prepare students to compete, win, and lead in national and international technology competitions.
            </p>
            <div className="about-banner-actions">
              <Link className="btn" to="/contact">Get Started ↗</Link>
              <Link className="btn outline" to="/programs">Explore Programs</Link>
            </div>

            <div className="about-metrics-bar">
              <div className="about-metric">
                <div className="about-metric-value">5,000+</div>
                <div className="about-metric-label">Students Trained</div>
              </div>
              <div className="about-metric">
                <div className="about-metric-value">Multiple</div>
                <div className="about-metric-label">Robotics Teams</div>
              </div>
              <div className="about-metric">
                <div className="about-metric-value">National</div>
                <div className="about-metric-label">&amp; International Competitions</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story & Mission */}
      <section className="about-story-section" data-section="mission">
        <div className="wrap">
          <div className={`about-story-grid ${visibleSections.has('mission') ? 'visible' : ''}`}>
            <div className="about-story-copy">
              <span className="about-eyebrow">OUR MISSION</span>
              <h2>Transforming Students into Competition-Ready Innovators</h2>
              <p>
                Global Robotics Academy exists to bridge the gap between classroom learning and real-world competition success. We believe every student has the potential to excel in robotics, STEM, AI, coding, and innovation when given the right training, mentorship, and opportunities.
              </p>
              <p>
                Our academy provides a complete ecosystem where students don't just learn concepts—they apply them in real competition scenarios. From building their first robot to representing their schools and countries on international stages, we guide them through every step of their competitive journey.
              </p>
            </div>

            <div className="about-highlight-list">
              {MISSION_HIGHLIGHTS.map((item) => (
                <div className="about-highlight-card" key={item.title}>
                  <div className="about-highlight-icon" aria-hidden="true">
                    <i className={item.icon}></i>
                  </div>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What We Do - 4-Column Ecosystem */}
      <section className="about-ecosystem-section" data-section="what-we-do">
        <div className="wrap">
          <div className={`about-section-head ${visibleSections.has('what-we-do') ? 'visible' : ''}`}>
            <span className="about-eyebrow">WHAT WE DO</span>
            <h2>Comprehensive Competition Preparation Ecosystem</h2>
            <p>We provide end-to-end training and support for students aspiring to excel in technology competitions.</p>
          </div>

          <div className="about-ecosystem-grid">
            {ECOSYSTEM_PILLARS.map((item) => (
              <div className={`about-ecosystem-card ${visibleSections.has('what-we-do') ? 'visible' : ''}`} key={item.number}>
                <div className="about-ecosystem-top">
                  <span className="about-card-num">{item.number}</span>
                  <span className="about-card-icon" aria-hidden="true">
                    <i className={item.icon}></i>
                  </span>
                </div>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialized Competition Pathways */}
      <section className="about-programs-section" data-section="programs">
        <div className="wrap">
          <div className={`about-section-head ${visibleSections.has('programs') ? 'visible' : ''}`}>
            <span className="about-eyebrow">TRAINING TRACKS</span>
            <h2>Specialized Competition Pathways</h2>
            <p>We offer focused training programs for different competition categories and skill levels.</p>
          </div>

          <div className="about-tracks-grid">
            {PATHWAY_TRACKS.map((track) => (
              <div className={`about-track-card ${visibleSections.has('programs') ? 'visible' : ''}`} key={track.tag}>
                <div className="about-track-head">
                  <span className="about-track-tag">{track.tag}</span>
                  <span className="about-card-icon" aria-hidden="true">
                    <i className={track.icon}></i>
                  </span>
                </div>
                <h4>{track.title}</h4>
                <p>{track.description}</p>
              </div>
            ))}
          </div>

          <div className="about-tracks-cta">
            <Link className="btn" to="/programs">Explore All Programs ↗</Link>
          </div>
        </div>
      </section>

      {/* Team Ecosystem Section (unique to About & Teams) */}
      <TeamSection showAll={false} />

      {/* The GRA Difference */}
      <section className="about-why-us-section" data-section="why-us">
        <div className="wrap">
          <div className={`about-section-head ${visibleSections.has('why-us') ? 'visible' : ''}`}>
            <span className="about-eyebrow">WHY CHOOSE US</span>
            <h2>The GRA Difference</h2>
            <p>What sets us apart from traditional robotics training programs.</p>
          </div>

          <div className="about-diff-grid">
            {GRA_DIFFERENCES.map((item) => (
              <div className={`about-diff-card ${visibleSections.has('why-us') ? 'visible' : ''}`} key={item.number}>
                <span className="about-diff-num">{item.number}</span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
