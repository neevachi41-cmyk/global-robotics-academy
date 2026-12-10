import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import SITE from '../config/site';
import './Partnership.css';

const CORE_OFFERINGS = [
  {
    icon: 'fa-solid fa-flask',
    tag: 'ATL & NEP 2020 Aligned',
    title: 'School & College STEM / Robotics Lab Setup',
    serviceChip: 'STEM / Robotics Lab Setup',
    category: 'School',
    idealFor: 'K-12 Schools & Colleges',
    description:
      'Turnkey design, hardware procurement, workbench zoning, and commissioning of future-ready Robotics, IoT, Drone, and AI Innovation Labs.',
    deliverables: [
      'Modular DIY plug-and-play robotics, electronics & sensor stations',
      'Aligned with Atal Tinkering Lab (ATL) & NEP 2020 experiential mandates',
      '3D printing, microcontroller, soldering & testing safety infrastructure',
      'Inventory management, annual maintenance & teacher handover manuals',
    ],
  },
  {
    icon: 'fa-solid fa-chalkboard-user',
    tag: 'Structured Pedagogy',
    title: 'Year-Round Curriculum & Dedicated Trainer Deployment',
    serviceChip: 'Year-Round Curriculum & Trainers',
    category: 'School',
    idealFor: 'Grades 1–12 & Degree Campuses',
    description:
      'Grade-wise progressive robotics and coding curriculum delivered on your timetable by trained GRA Robo-Guides and competition mentors.',
    deliverables: [
      'Age-graded syllabus covering mechanics, Arduino/ESP32, Python & AI',
      'On-campus dedicated GRA trainers or faculty Train-the-Trainer (TTT)',
      'Gamified learning resources, project workbooks & term assessments',
      'Parent showcase exhibitions & student portfolio certification',
    ],
  },
  {
    icon: 'fa-solid fa-trophy',
    tag: 'Turnkey Championships',
    title: 'Campus Robotics Competition Hosting',
    serviceChip: 'Campus Competition Hosting',
    category: 'Event / Competition Partner',
    idealFor: 'Inter-School & National Leagues',
    description:
      'Transform your campus into a premier robotics arena with standardised rulebooks, competition-grade tracks, electronic timing, and neutral jury panels.',
    deliverables: [
      'Standardised competition rulebooks, safety checks & robot inspection',
      'Modular arenas, electronic lap timers, pit zones & power routing',
      'Experienced national robotics referees and transparent scoring',
      'Co-branded outreach creatives, brackets & award ceremony execution',
    ],
  },
  {
    icon: 'fa-solid fa-house-chimney-user',
    tag: 'Community Hubs',
    title: 'Residential Society Robotics Clubs',
    serviceChip: 'Residential Society Robotics Club',
    category: 'Housing Society',
    idealFor: 'Gated Communities & Clubhouses',
    description:
      'Bring structured weekend hands-on STEM and competitive robotics sessions directly inside your housing society clubhouse — zero commute for parents.',
    deliverables: [
      'All robotics kits, tools & project consumables brought by GRA mentors',
      'Age-grouped batches (Junior Builders, Explorers & Arena Competitors)',
      'Free trial discovery workshop for society residents before launch',
      'Quarterly Robo-Fair inside the society premises for families',
    ],
  },
  {
    icon: 'fa-solid fa-robot',
    tag: 'High-Octane Tech-Fests',
    title: 'College Tech-Fest & Competitive Bootcamps',
    serviceChip: 'Tech-Fest & Competitive Bootcamps',
    category: 'College / University',
    idealFor: 'Engineering & Degree Colleges',
    description:
      'Intensive build-and-battle bootcamps and flagship tech-fest event execution across combat, aerial, racing, and autonomous robotics categories.',
    deliverables: [
      'Hands-on tracks: RoboWars, FPV & Autonomous Drones, RoboRace & Line Follower',
      'Enclosed safety arenas, Technical Referee Panels & match orchestration',
      'Pre-fest hardware readiness workshops to boost campus participation',
      'Mentorship pathway into national & international collegiate leagues',
    ],
  },
  {
    icon: 'fa-solid fa-hand-holding-heart',
    tag: 'Measurable Social Impact',
    title: 'Corporate CSR & STEM Outreach Initiatives',
    serviceChip: 'Corporate CSR & STEM Outreach',
    category: 'Corporate / CSR',
    idealFor: 'CSR Foundations & NGOs',
    description:
      'High-impact, measurable STEM & Robotics access programs for underserved and government schools, complete with baseline-to-endline reporting.',
    deliverables: [
      'Mobile STEM labs or permanent innovation corners in beneficiary schools',
      'Vernacular-friendly hands-on kits, teacher capacity building & mentoring',
      'District/state-level student innovation showcases with employee volunteering',
      'Transparent impact dashboards, media documentation & CSR compliance reports',
    ],
  },
];

const DELIVERY_MODELS = [
  {
    badge: 'Model 01 · Institutional',
    title: 'Turnkey Lab + Training',
    subtitle:
      'Complete academic-year robotics ecosystem — hardware lab setup, progressive curriculum, and dedicated GRA mentors embedded in your timetable.',
    meta: ['1–3 Year Engagement', 'Full Kit & Lab Ownership'],
    featured: false,
    category: 'School',
    serviceChip: 'STEM / Robotics Lab Setup',
    points: [
      'Custom lab layout & NEP 2020 / ATL-compliant kit inventory',
      'Weekly scheduled classes across all participating grades',
      'Faculty enablement + periodic hardware maintenance',
      'Annual Intra-Campus Innovation Day & certification',
    ],
    ctaLabel: 'Request Turnkey Proposal',
  },
  {
    badge: 'Model 02 · Most Popular',
    title: 'Co-Branded Championship Host',
    subtitle:
      'Position your school, university, or tech-fest as a regional robotics hub by co-hosting an official GRA-managed inter-institutional tournament.',
    meta: ['1–3 Day Flagship Event', '100–1,000+ Participants'],
    featured: true,
    category: 'Event / Competition Partner',
    serviceChip: 'Campus Competition Hosting',
    points: [
      'Competition arenas, electronic timing gates & pit infrastructure',
      'Standardised GRA rulebooks, technical scrutiny & neutral jury',
      'Pre-event readiness workshops & regional school/college outreach',
      'Pathway qualification to national & international robotics stages',
    ],
    ctaLabel: 'Host a Championship',
  },
  {
    badge: 'Model 03 · Flexible Rollout',
    title: 'Modular Workshop Partner',
    subtitle:
      'High-energy short-format bootcamps, summer camps, society clubs, or semester electives with zero upfront capital expenditure.',
    meta: ['2 Days to 12 Weeks', 'Zero Capex · Bring-Your-Lab'],
    featured: false,
    category: 'College / University',
    serviceChip: 'Tech-Fest & Competitive Bootcamps',
    points: [
      'GRA brings portable toolkits, practice tracks & specialist mentors',
      'Customised themes: Drones, Autonomous Bots, IoT, AI & RoboRace',
      'Ideal for housing societies, tech-fests, clubs & pilot semesters',
      'Optional take-home DIY kits for participating students',
    ],
    ctaLabel: 'Launch a Bootcamp',
  },
];

const IMPLEMENTATION_STEPS = [
  {
    num: 'STEP 01',
    icon: 'fa-solid fa-magnifying-glass-chart',
    title: 'Discovery & Audit',
    description:
      'We evaluate your campus space, student strength, academic calendar, existing hardware, and institutional goals.',
    deliverable: 'Output: Campus Readiness & Needs Assessment',
  },
  {
    num: 'STEP 02',
    icon: 'fa-solid fa-compass-drafting',
    title: 'Custom Proposal & Curriculum',
    description:
      'Our academic & technical leads craft a tailored lab blueprint, grade-wise syllabus or tournament format, and commercial plan.',
    deliverable: 'Output: Tailored Blueprint, BoM & Academic Calendar',
  },
  {
    num: 'STEP 03',
    icon: 'fa-solid fa-screwdriver-wrench',
    title: 'Kit, Arena & Mentor Deployment',
    description:
      'GRA installs plug-and-play kits or competition arenas, onboards certified Robo-Guides, and conducts orientation sessions.',
    deliverable: 'Output: Live Lab / Arena + Deployed Mentors',
  },
  {
    num: 'STEP 04',
    icon: 'fa-solid fa-medal',
    title: 'Showcase & Global Competition Pathway',
    description:
      'Students demonstrate working robots at parent/campus showcases and advance as mentored teams to national & global arenas.',
    deliverable: 'Output: Parent Expo & National Team Progression',
  },
];

const PARTNERSHIP_FAQS = [
  {
    question: 'Do we need an existing robotics lab or prior STEM infrastructure to partner with GRA?',
    answer:
      'Not at all. Under our Modular Workshop and Society Club models, GRA brings portable kits, tools, and practice arenas directly to regular classrooms or clubhouses. If you want a permanent lab, our Turnkey Lab + Training team handles everything from room layout to equipment commissioning.',
  },
  {
    question: 'Is GRA’s school curriculum aligned with NEP 2020 and Atal Tinkering Lab (ATL) guidelines?',
    answer:
      'Yes. Every module emphasises experiential, project-based engineering aligned with NEP 2020 skill mandates and NITI Aayog ATL competencies — spanning mechanical design, electronics, embedded coding, IoT, drones, and artificial intelligence.',
  },
  {
    question: 'What does GRA provide when we host an inter-school or college robotics competition?',
    answer:
      'We provide end-to-end technical and operational execution: standardised rulebooks, professional modular arenas, electronic timing gates, robot inspection stations, experienced jury members, bracket management, and co-branded promotional assets.',
  },
  {
    question: 'Can our existing school or college faculty also be trained to run the lab?',
    answer:
      'Absolutely. Alongside deploying dedicated GRA mentors, we include structured Train-the-Trainer (TTT) bootcamps, lesson plans, troubleshooting guides, and ongoing mentor support so your internal faculty builds lasting capability.',
  },
  {
    question: 'How quickly can a partnership program or campus event go live?',
    answer:
      'Modular workshops, housing society clubs, and tech-fest bootcamps can launch within 2–3 weeks of confirmation. Full turnkey STEM/Robotics lab setups and large inter-institutional championships typically take 3–6 weeks from audit to inauguration.',
  },
];

const ServicesPartnership = () => {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? -1 : index));
  };

  return (
    <div className="page part-page">
      {/* Dark Grid Hero */}
      <section className="prog-hero part-hero">
        <div className="wrap">
          <div className="part-hero-layout">
            <div className="part-hero-copy">
              <span className="part-eyebrow">
                <i className="fa-solid fa-handshake-angle" aria-hidden="true"></i>
                SERVICES PARTNERSHIP
              </span>
              <h1>
                End-to-end robotics labs,
                <br />
                curriculum &amp;{' '}
                <span className="part-hero-accent">competition ecosystems.</span>
              </h1>
              <p className="part-hero-sub">
                Global Robotics Academy partners with schools, engineering colleges, residential societies, and CSR foundations to deploy hands-on STEM labs, year-round mentors, and professional campus tournaments.
              </p>

              <div className="part-hero-ctas">
                <Link to="/partner-with-us" className="part-pill-btn part-pill-btn-primary">
                  Apply for Partnership <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
                <button
                  type="button"
                  className="part-pill-btn part-pill-btn-ghost"
                  onClick={() => scrollToSection('core-offerings')}
                >
                  Explore 6 Core Services
                </button>
              </div>

              <div className="part-hero-jumps" aria-label="Section shortcuts">
                <button type="button" className="part-jump-pill" onClick={() => scrollToSection('core-offerings')}>
                  Core Offerings
                </button>
                <button type="button" className="part-jump-pill" onClick={() => scrollToSection('delivery-models')}>
                  Delivery Models
                </button>
                <button type="button" className="part-jump-pill" onClick={() => scrollToSection('implementation-process')}>
                  4-Step Rollout
                </button>
                <button type="button" className="part-jump-pill" onClick={() => scrollToSection('partnership-faq')}>
                  FAQs
                </button>
              </div>
            </div>

            <aside className="part-hero-panel" aria-label="GRA Ecosystem Snapshot">
              <span className="part-hero-panel-tag">
                <i className="fa-solid fa-bolt" aria-hidden="true"></i>
                PROVEN INSTITUTIONAL ECOSYSTEM
              </span>
              <div className="part-hero-stats-grid">
                <div className="part-hero-stat">
                  <strong>5,000+</strong>
                  <span>Students trained across classrooms &amp; arenas</span>
                </div>
                <div className="part-hero-stat">
                  <strong>20+</strong>
                  <span>Competitive robotics teams mentored</span>
                </div>
                <div className="part-hero-stat">
                  <strong>11+</strong>
                  <span>Partner schools, colleges &amp; institutes</span>
                </div>
                <div className="part-hero-stat">
                  <strong>360&deg;</strong>
                  <span>Kits, curriculum, arenas &amp; expert jury</span>
                </div>
              </div>
              <div className="part-hero-backed">
                <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                <span>
                  Backed by <strong>{SITE.legalEntity}</strong> &mdash; standardised competitive robotics infrastructure.
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 01 · CORE PARTNERSHIP OFFERINGS GRID (6 RICH CARDS) */}
      <section id="core-offerings" className="part-section part-section-white">
        <div className="wrap">
          <div className="part-section-head">
            <span className="part-kicker">01 &middot; CORE PARTNERSHIP OFFERINGS</span>
            <h2>Six turnkey pillars built for campuses &amp; communities.</h2>
            <p>
              Whether you are establishing a NEP 2020-aligned STEM lab, hosting an inter-college championship, or launching a weekend society club, GRA delivers the hardware, mentors, and arena standards.
            </p>
          </div>

          <div className="part-offerings-grid">
            {CORE_OFFERINGS.map((item) => (
              <article key={item.title} className="part-offering-card">
                <div className="part-offering-top">
                  <span className="part-icon-box" aria-hidden="true">
                    <i className={item.icon}></i>
                  </span>
                  <span className="part-tag-pill">{item.tag}</span>
                </div>

                <h3>{item.title}</h3>
                <p className="part-offering-desc">{item.description}</p>

                <ul className="part-bullet-list">
                  {item.deliverables.map((point) => (
                    <li key={point}>
                      <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="part-offering-footer">
                  <span className="part-offering-ideal">
                    <i className="fa-solid fa-users" aria-hidden="true"></i> {item.idealFor}
                  </span>
                  <Link
                    to="/partner-with-us"
                    state={{
                      preselectedService: item.serviceChip,
                      preselectedCategory: item.category,
                      scrollToForm: true,
                    }}
                    className="part-card-pill-link"
                  >
                    Enquire <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · PARTNERSHIP DELIVERY MODELS */}
      <section id="delivery-models" className="part-section part-section-blue">
        <div className="wrap">
          <div className="part-section-head">
            <span className="part-kicker">02 &middot; PARTNERSHIP DELIVERY MODELS</span>
            <h2>Flexible engagement models that fit your calendar &amp; budget.</h2>
            <p>
              Start with a modular bootcamp or championship event, or deploy a full academic-year robotics lab and mentorship track.
            </p>
          </div>

          <div className="part-models-grid">
            {DELIVERY_MODELS.map((model) => (
              <article
                key={model.title}
                className={`part-model-card ${model.featured ? 'is-featured' : ''}`}
              >
                <span className="part-model-badge">
                  <i className="fa-solid fa-layer-group" aria-hidden="true"></i>
                  {model.badge}
                </span>

                <h3>{model.title}</h3>
                <p className="part-model-subtitle">{model.subtitle}</p>

                <div className="part-model-meta-row">
                  {model.meta.map((chip) => (
                    <span key={chip} className="part-model-meta-chip">
                      {chip}
                    </span>
                  ))}
                </div>

                <ul className="part-bullet-list">
                  {model.points.map((pt) => (
                    <li key={pt}>
                      <i className="fa-solid fa-check" aria-hidden="true"></i>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/partner-with-us"
                  state={{
                    preselectedService: model.serviceChip,
                    preselectedCategory: model.category,
                    scrollToForm: true,
                  }}
                  className={`part-pill-btn part-model-cta ${
                    model.featured ? 'part-pill-btn-primary' : 'part-pill-btn-outline'
                  }`}
                >
                  {model.ctaLabel} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · 4-STEP IMPLEMENTATION PROCESS */}
      <section id="implementation-process" className="part-section part-section-white">
        <div className="wrap">
          <div className="part-section-head">
            <span className="part-kicker">03 &middot; IMPLEMENTATION PROCESS</span>
            <h2>From first audit to national competition arenas in 4 steps.</h2>
            <p>
              A structured, transparent rollout managed end-to-end by GRA&rsquo;s academic engineers and competition directors.
            </p>
          </div>

          <div className="part-steps-grid">
            {IMPLEMENTATION_STEPS.map((step) => (
              <div key={step.num} className="part-step-card">
                <div className="part-step-top">
                  <span className="part-step-num">{step.num}</span>
                  <span className="part-step-icon" aria-hidden="true">
                    <i className={step.icon}></i>
                  </span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <div className="part-step-deliverable">{step.deliverable}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · INTERACTIVE FAQ ACCORDION */}
      <section id="partnership-faq" className="part-section part-section-blue">
        <div className="wrap">
          <div className="part-section-head">
            <span className="part-kicker">04 &middot; FREQUENTLY ASKED QUESTIONS</span>
            <h2>Common questions from institutional partners.</h2>
            <p>
              Everything principals, deans, society committees, and CSR leads ask before launching with Global Robotics Academy.
            </p>
          </div>

          <div className="part-faq-wrap">
            {PARTNERSHIP_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className={`part-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="part-faq-btn"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="part-faq-q">{faq.question}</span>
                    <span className="part-faq-toggle" aria-hidden="true">
                      <i className="fa-solid fa-chevron-down"></i>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="part-faq-body">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 05 · STRONG BOTTOM CTA */}
      <section className="part-section part-section-white">
        <div className="wrap">
          <div className="part-cta-banner">
            <div className="part-cta-copy">
              <span className="part-eyebrow">
                <i className="fa-solid fa-rocket" aria-hidden="true"></i>
                READY TO LAUNCH ON YOUR CAMPUS?
              </span>
              <h2>Let&rsquo;s build your institution&rsquo;s robotics ecosystem.</h2>
              <p>
                Share your requirements for a customised lab blueprint, curriculum proposal, or campus championship deck within 24 hours.
              </p>
            </div>
            <div className="part-cta-actions">
              <Link to="/partner-with-us" className="part-pill-btn part-pill-btn-primary">
                Partner With Us <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </Link>
              <Link to="/contact" className="part-pill-btn part-pill-btn-ghost">
                Contact Our Team <i className="fa-solid fa-envelope" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ServicesPartnership;
