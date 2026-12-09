import React, { useEffect, useState } from 'react';
import Footer from '../components/Footer.jsx';
import { staffAPI } from '../services/api';
import { DEFAULT_STAFF } from '../data/defaultStaff';

const DEFAULT_PHOTO_BY_NAME = new Map(
  DEFAULT_STAFF.map((d) => [d.name.toLowerCase(), d.imageUrl])
);

const About = () => {
  const [staffMembers, setStaffMembers] = useState(DEFAULT_STAFF);
  const [visibleSections, setVisibleSections] = useState(new Set(['hero']));

  useEffect(() => {
    let isMounted = true;
    staffAPI
      .getAll()
      .then((res) => {
        if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
          const normalized = res.data.map((member) => {
            const nameKey = (member.name || '').trim().toLowerCase();
            const canonicalPhoto = DEFAULT_PHOTO_BY_NAME.get(nameKey);
            const hasCustomRemoteOrUpload =
              member.imageUrl &&
              (member.imageUrl.startsWith('http') || member.imageUrl.startsWith('data:'));
            return {
              ...member,
              imageUrl: hasCustomRemoteOrUpload ? member.imageUrl : canonicalPhoto || member.imageUrl,
            };
          });
          const existingNames = new Set(normalized.map((m) => (m.name || '').toLowerCase()));
          const missingDefaults = DEFAULT_STAFF.filter(
            (d) => !existingNames.has(d.name.toLowerCase())
          );
          const orderLookup = new Map(
            DEFAULT_STAFF.map((d) => [d.name.toLowerCase(), d.order])
          );
          const combined = [...normalized, ...missingDefaults].sort((a, b) => {
            const oa = orderLookup.get((a.name || '').toLowerCase()) ?? a.order ?? 99;
            const ob = orderLookup.get((b.name || '').toLowerCase()) ?? b.order ?? 99;
            return oa - ob;
          });
          setStaffMembers(combined);
        }
      })
      .catch((error) => {
        console.error('Error fetching GRA people:', error);
      });
    return () => {
      isMounted = false;
    };
  }, []);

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
      { threshold: 0.08 }
    );

    document.querySelectorAll('[data-section]').forEach((section) => {
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="page about-page">
      {/* Top Editorial Banner (PDF Page 9: no buttons, no metric boxes) */}
      <section className="about-banner about-banner-clean" data-section="hero">
        <div
          className="about-banner-bg"
          style={{ backgroundImage: "url('/about-hero-team.jpg')" }}
          aria-hidden="true"
        />
        <div className="about-banner-overlay" aria-hidden="true" />
        <div className="wrap">
          <div className={`about-banner-inner ${visibleSections.has('hero') ? 'visible' : ''}`}>
            <span className="about-pill-badge">ABOUT GRA</span>
            <h1>
              We don&apos;t just teach robotics.
              <br />
              <span className="about-hero-accent">We build the ecosystem.</span>
            </h1>
            <p className="lede">
              Global Robotics Academy is a complete ecosystem for Robotics, STEM, and Competitive Innovation — empowering students to move beyond learning and become creators, builders and competitors.
            </p>
          </div>
        </div>
      </section>

      {/* Know GRA First (PDF Pages 9-10) */}
      <section className="about-story-section" data-section="know-gra">
        <div className="wrap">
          <div className={`about-story-grid about-know-gra ${visibleSections.has('know-gra') ? 'visible' : ''}`}>
            <div className="about-story-copy">
              <h2>Know GRA First</h2>
              <p>
                Global Robotics Academy (GRA) is a part of{' '}
                <strong className="stemsage-highlight">STEMSAGE TECHWORLD LLP</strong>, a complete ecosystem for Robotics, STEM, and Competitive Innovation, empowering students to move beyond learning and become creators, builders, and competitors. We believe robotics is not just about assembling machines or learning to code; it is about exploring possibilities, solving real-world challenges, experimenting with ideas, and developing the confidence to innovate. GRA brings together a community of 5,000+ students, 20+ professional robotics teams, and 11+ schools and institutes, creating a platform where aspiring innovators learn, collaborate, and compete at national and international levels.
              </p>
              <p>
                Through our interactive and gamified online learning platform, DIY Plug-and-Play Robotics and Electronics Kits, and guided hands-on learning experiences, we enable students to explore technology both inside and outside the classroom. Our Robo Guides empower students to build, experiment, break, rebuild, and innovate independently, transforming learning into an exciting journey of discovery. We also provide structured, yearlong STEM, Robotics, and Innovation programs for schools and educational institutions, nurturing practical skills, creativity, problem-solving abilities, and engineering mindsets through continuous hands-on learning.
              </p>
              <p>
                Beyond education, GRA partners with schools, colleges, and organisations to organise professional robotics competitions on their campuses, providing expert jury members, professional competition arenas, technical infrastructure, and complete event execution support. We aim to create opportunities where students can showcase their engineering capabilities, experience real competitive challenges, and connect with the larger robotics community. At GRA, we don&apos;t just teach robotics; we build the ecosystem where young innovators learn, create, compete, and shape the future.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story & Dark Quote Callout (PDF Page 10) */}
      <section className="about-our-story-section" data-section="our-story">
        <div className="wrap">
          <div className={`about-our-story-inner ${visibleSections.has('our-story') ? 'visible' : ''}`}>
            <span className="about-story-kicker">OUR STORY</span>
            <h2>
              We didn&apos;t start as an academy.
              <br />
              We started as a team.
            </h2>

            <div className="about-our-story-layout">
              <div className="about-our-story-text">
                <div className="about-our-story-body">
                  <p>
                    In 2021, we proudly founded an Indian competitive robotics team and began competing at national-level events. As we built robots, faced challenges, and represented ourselves on bigger platforms, we discovered something that went beyond winning competitions. We realised that India&apos;s competitive robotics ecosystem lacked a standardised and structured foundation. Competition rules, robot specifications, arena designs, and building standards varied from event to event, making it difficult for teams to prepare, innovate, and compete on equal grounds.
                  </p>
                  <p>
                    We also dreamed of taking our robots to international competitions, but finding the right guidance, mentorship, and pathways was another challenge. We knew that countless talented students across India were facing the same barriers, with potential that often remained unexplored simply because they lacked the right platform.
                  </p>
                </div>
              </div>

              <div className="about-our-story-media">
                <img src="/our-story-team.jpg" alt="Global Robotics Academy founding team with trophies and medals" />
              </div>
            </div>

            <p className="about-our-story-continuation">
              That realisation became the foundation of Global Robotics Academy (GRA). We envisioned a platform where students don&apos;t just learn robotics but build, innovate, compete, and represent themselves on national and international stages. At GRA, we are building a competitive robotics ecosystem backed by structured training, standardised infrastructure, expert mentorship, and globally aligned competition pathways.
            </p>

            <div className="about-quote-callout">
              <blockquote>
                &ldquo;We believe the right platform can give wings to your child&apos;s imagination.&rdquo;
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission & Our Vision (PDF Page 11) */}
      <section className="about-mission-vision-section" data-section="mission-vision">
        <div className="wrap">
          <div className={`about-mv-grid ${visibleSections.has('mission-vision') ? 'visible' : ''}`}>
            <div className="about-mv-card about-mv-mission">
              <span className="about-mv-label teal">OUR MISSION</span>
              <p>
                To take every student from classroom to competition. Through hands-on learning, guided building and real competition experience, we help students develop practical skills, creativity, problem-solving and an engineering mindset.
              </p>
            </div>
            <div className="about-mv-card about-mv-vision">
              <span className="about-mv-label warm-orange">OUR VISION</span>
              <p>
                To build India&apos;s strongest competitive robotics community, where young innovators learn, create, compete and represent India on national and international stages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Team - The people behind GRA (PDF Page 11) */}
      <section className="about-people-section" data-section="people">
        <div className="wrap">
          <div className={`about-people-head ${visibleSections.has('people') ? 'visible' : ''}`}>
            <span className="about-eyebrow">THE TEAM</span>
            <h2>The people behind GRA.</h2>
          </div>

          <div className={`about-people-grid ${visibleSections.has('people') ? 'visible' : ''}`}>
            {staffMembers.map((member, idx) => (
              <div className="about-person-card" key={member._id || idx}>
                <div className="about-person-photo">
                  {member.imageUrl ? (
                    <img src={member.imageUrl} alt={member.name} />
                  ) : (
                    <div className="about-person-placeholder" aria-hidden="true">
                      <i className="fa-solid fa-user"></i>
                    </div>
                  )}
                </div>
                <div className="about-person-info">
                  <h4>{member.name}</h4>
                  {member.role && <span className="about-person-role">{member.role}</span>}
                  {member.bio && <p>{member.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Backed by STEMSAGE - Last part of About page (PDF Page 11) */}
      <section className="about-backed-section" data-section="backed">
        <div className="wrap">
          <div className={`about-backed-card ${visibleSections.has('backed') ? 'visible' : ''}`}>
            <div className="about-backed-copy">
              <span className="about-eyebrow">BACKED BY STEMSAGE</span>
              <h2>A brand of STEMSAGE Techworld LLP.</h2>
              <p>Global Robotics Academy is built by STEMSAGE Techworld LLP</p>
            </div>
            <div className="about-backed-logo">
              <img src="/stemsage-logo.jpg" alt="STEMSAGE Techworld LLP" />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
