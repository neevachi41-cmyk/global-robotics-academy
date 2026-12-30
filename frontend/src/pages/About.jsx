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
            const resolvedImageUrl =
              member.imageUrl !== undefined ? member.imageUrl : canonicalPhoto || '';
            return {
              ...member,
              imageUrl: resolvedImageUrl,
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
          style={{ backgroundImage: "url('/about-hero-team.webp')" }}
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

      {/* Know GRA First (C7: <= 700px wide, scannable subheads + icons; C9: STEMSAGE brand blue) */}
      <section className="about-story-section" data-section="know-gra">
        <div className="wrap">
          <div className={`about-story-grid about-know-gra ${visibleSections.has('know-gra') ? 'visible' : ''}`}>
            <div className="about-story-copy">
              <span className="about-eyebrow">KNOW GRA FIRST</span>
              <h2>A complete robotics learning &amp; competition ecosystem</h2>
              <p className="about-know-lead">
                Global Robotics Academy (GRA) is a part of{' '}
                <strong className="stemsage-highlight">STEMSAGE TECHWORLD LLP</strong>, bringing together 5,000+ students, 20+ robotics teams, and 11+ partner schools and institutes to collaborate and compete at national and international levels.
              </p>

              <div className="about-know-pillars">
                <div className="about-know-pillar">
                  <span className="about-know-icon" aria-hidden="true">
                    <i className="fa-solid fa-microchip"></i>
                  </span>
                  <div>
                    <h3>Interactive Learning &amp; DIY Robotics Kits</h3>
                    <p>
                      Through our gamified online platform, DIY Plug-and-Play Robotics Kits, and dedicated Robo Gurus, students learn to build, test, break, and innovate both inside and outside the classroom.
                    </p>
                  </div>
                </div>

                <div className="about-know-pillar">
                  <span className="about-know-icon" aria-hidden="true">
                    <i className="fa-solid fa-school"></i>
                  </span>
                  <div>
                    <h3>Yearlong School &amp; Campus Programs</h3>
                    <p>
                      We deliver structured yearlong STEM, Robotics, and Innovation programs that nurture practical engineering mindsets, creativity, and problem-solving through continuous hands-on building.
                    </p>
                  </div>
                </div>

                <div className="about-know-pillar">
                  <span className="about-know-icon" aria-hidden="true">
                    <i className="fa-solid fa-trophy"></i>
                  </span>
                  <div>
                    <h3>Turnkey Campus Robotics Competitions</h3>
                    <p>
                      GRA partners with schools, colleges, and organisations to organise professional campus robotics competitions with expert jury panels, standardised arenas, and end-to-end event execution.
                    </p>
                  </div>
                </div>
              </div>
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
                <img src="/our-story-team.webp" loading="lazy" decoding="async" alt="Global Robotics Academy founding team with trophies and medals" />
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
                    <img src={member.imageUrl} loading="lazy" decoding="async" alt={member.name} />
                  ) : (
                    <div className="about-person-placeholder" aria-hidden="true">
                      <i className="fa-solid fa-user"></i>
                    </div>
                  )}
                </div>
                <div className="about-person-info">
                  <div className="about-person-headrow">
                    <h4>{member.name}</h4>
                    {member.linkedinUrl && (
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="about-person-linkedin"
                        aria-label={`${member.name} LinkedIn profile`}
                      >
                        <i className="fa-brands fa-linkedin" aria-hidden="true"></i>
                      </a>
                    )}
                  </div>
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
              <h2>
                A brand of
                <br />
                STEMSAGE Techworld LLP.
              </h2>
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
