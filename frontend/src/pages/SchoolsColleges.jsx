import React from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import SchoolsCollegesBand from '../components/SchoolsCollegesBand.jsx';
import PartnerBand from '../components/PartnerBand.jsx';
import Footer from '../components/Footer.jsx';

const DELIVERABLES = [
  {
    icon: 'fa-solid fa-gavel',
    title: 'Expert Jury Members',
    description: 'Trained competition judges delivering transparent scoring, rule enforcement, and student feedback.',
  },
  {
    icon: 'fa-solid fa-chess-board',
    title: 'Professional Arenas',
    description: 'Competition-grade robotics tracks, modular arenas, and match setups delivered right to your campus.',
  },
  {
    icon: 'fa-solid fa-bullhorn',
    title: 'Promotional Support',
    description: 'Creative outreach kits, digital posters, and institutional branding to maximize student registrations.',
  },
  {
    icon: 'fa-solid fa-microchip',
    title: 'Technical Infrastructure',
    description: 'Electronic timing gates, arena controllers, power routing, and pit-area troubleshooting hardware.',
  },
  {
    icon: 'fa-solid fa-clipboard-check',
    title: 'Complete Event Execution',
    description: 'End-to-end tournament coordination including match brackets, team check-ins, and award ceremonies.',
  },
  {
    icon: 'fa-solid fa-gears',
    title: 'Industrial Workshop Support',
    description: 'Hands-on technical bootcamps and pre-event readiness sessions led by robotics mentors.',
  },
];

const SchoolsColleges = () => {
  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow="FOR SCHOOLS & COLLEGES"
        title="Bring robotics labs and campus championships to your institution."
        subtitle="Partner with us and we will bring everything — STEM curriculum, DIY robotics kits, neutral jury panels, and complete event execution."
      >
        <div className="hero-ctas" style={{ marginTop: '24px', flexWrap: 'wrap' }}>
          <Link
            className="btn"
            to="/partner-with-us#partnership-form"
            state={{
              preselectedCategory: 'School',
              preselectedService: 'Campus Competition Hosting',
              scrollToForm: true,
            }}
          >
            Host a Competition ↗
          </Link>
          <Link className="btn outline" to="/services-partnership">
            Services Partnership Models ↗
          </Link>
          <Link
            className="btn outline"
            to="/partner-with-us#partnership-form"
            state={{ preselectedCategory: 'School', scrollToForm: true }}
          >
            Partner With Us ↗
          </Link>
        </div>
      </PageHero>

      <SchoolsCollegesBand onPage={true} />

      <section className="service-detail-section">
        <div className="wrap">
          <div className="service-detail-header">
            <span className="schools-eyebrow">CAMPUS PARTNERSHIPS</span>
            <h2>Everything you need to host &amp; run STEM events.</h2>
            <p className="lede">
              Beyond yearlong institutional STEM &amp; Robotics labs, GRA manages turnkey inter-school and college robotics tournaments on your campus.
            </p>
          </div>

          <div className="service-deliverables-grid">
            {DELIVERABLES.map((item) => (
              <div className="service-deliverable-card" key={item.title}>
                <span className="service-deliverable-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>

          <div className="service-detail-cta">
            <Link
              className="btn"
              to="/partner-with-us#partnership-form"
              state={{
                preselectedCategory: 'School',
                preselectedService: 'STEM / Robotics Lab Setup',
                scrollToForm: true,
              }}
            >
              Request Campus Partnership ↗
            </Link>
            <Link className="btn outline" to="/services-partnership">
              Compare Delivery Models ↗
            </Link>
          </div>
        </div>
      </section>

      <PartnerBand />
      <Footer />
    </div>
  );
};

export default SchoolsColleges;
