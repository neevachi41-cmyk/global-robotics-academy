import React from 'react';
import { Link } from 'react-router-dom';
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
      <SchoolsCollegesBand />

      <section className="service-detail-section">
        <div className="wrap">
          <div className="service-detail-header">
            <span className="schools-eyebrow">CAMPUS PARTNERSHIPS</span>
            <h2>Everything You Need to Host &amp; Run STEM Events</h2>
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
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>

          <div className="service-detail-cta">
            <Link className="btn" to="/contact" state={{ subject: 'Host Campus Competition' }}>
              Request Campus Partnership &rsaquo;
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
