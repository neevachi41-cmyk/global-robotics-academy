import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import TeamSection from '../components/TeamSection.jsx';
import FlowchartGrid from '../components/FlowchartGrid.jsx';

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
  { number: '01', icon: 'fa-solid fa-bullseye', title: 'Competition-Focused Training', description: 'Real competition challenges, rules, strategy, and performance metrics—not just theoretical concepts.' },
  { number: '02', icon: 'fa-solid fa-robot', title: 'Real Robot Building', description: 'Design, assemble, program, test, and improve actual robots—no simulations or pre-built kits.' },
  { number: '03', icon: 'fa-solid fa-users', title: 'Team Development', description: 'Form and develop competition-ready teams with proper structure, roles, and collaboration.' },
  { number: '04', icon: 'fa-solid fa-globe', title: 'National & International Exposure', description: 'Prepare for opportunities beyond the classroom with access to prestigious competitions.' },
  { number: '05', icon: 'fa-solid fa-chalkboard-user', title: 'Experienced Mentorship', description: 'Guidance from mentors with competition experience and technical expertise.' },
  { number: '06', icon: 'fa-solid fa-layer-group', title: 'Complete Ecosystem', description: 'From training to team formation to competition participation—we handle the entire journey.' },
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

      {/* Know GRA First */}
      <section className="about-story-section" data-section="mission">
        <div className="wrap">
          <div className={`about-story-grid about-know-gra ${visibleSections.has('mission') ? 'visible' : ''}`}>
            <div className="about-story-copy">
              <h2>Know GRA First</h2>
              <p>
                Global Robotics Academy (GRA) is a complete ecosystem for Robotics, STEM, and Competitive Innovation, empowering students to move beyond learning and become creators, builders, and competitors. We believe robotics is not just about assembling machines or learning to code; it is about exploring possibilities, solving real-world challenges, experimenting with ideas, and developing the confidence to innovate. GRA brings together a community of 5,000+ students, 20+ professional robotics teams, and 11+ schools and institutes, creating a platform where aspiring innovators learn, collaborate, and compete at national and international levels.
              </p>
              <p>
                Through our interactive and gamified online learning platform, DIY Plug-and-Play Robotics and Electronics Kits, and guided hands-on learning experiences, we enable students to explore technology both inside and outside the classroom. Our Robo Guides empower students to build, experiment, break, rebuild, and innovate independently, transforming learning into an exciting journey of discovery. We also provide structured, yearlong STEM, Robotics, and Innovation programs for schools and educational institutions, nurturing practical skills, creativity, problem-solving abilities, and engineering mindsets through continuous hands-on learning.
              </p>
              <p>
                Beyond education, GRA partners with schools, colleges, and organisations to organise professional robotics competitions on their campuses, providing expert jury members, professional competition arenas, technical infrastructure, and complete event execution support. We aim to create opportunities where students can showcase their engineering capabilities, experience real competitive challenges, and connect with the larger robotics community. At GRA, we don't just teach robotics; we build the ecosystem where young innovators learn, create, compete, and shape the future.
              </p>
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

          <FlowchartGrid steps={GRA_DIFFERENCES} />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
