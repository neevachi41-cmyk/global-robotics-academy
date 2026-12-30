import React from 'react';
import { Link } from 'react-router-dom';

const CAMPUS_CAPABILITIES = [
  {
    icon: 'fa-solid fa-gavel',
    title: 'Expert Jury Members',
  },
  {
    icon: 'fa-solid fa-chess-board',
    title: 'Professional Arenas',
  },
  {
    icon: 'fa-solid fa-bullhorn',
    title: 'Promotional Support',
  },
  {
    icon: 'fa-solid fa-microchip',
    title: 'Technical Infrastructure',
  },
  {
    icon: 'fa-solid fa-clipboard-check',
    title: 'Complete Event Execution',
  },
  {
    icon: 'fa-solid fa-gears',
    title: 'Industrial Workshop Support',
  },
];

const SchoolsCollegesBand = ({ onPage = false }) => {
  return (
    <section className="schools-colleges-band" id="schools-colleges">
      <div className="wrap">
        <div className="schools-band-grid">
          <div className="schools-band-copy">
            <span className="schools-eyebrow">FOR SCHOOLS &amp; COLLEGES</span>
            <h2>Host a professional robotics competition on your campus.</h2>
            <p className="schools-subtitle">Partner with us and we will bring everything.</p>
            <div className="schools-band-cta" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link
                className="btn schools-host-btn"
                to="/partner-with-us#partnership-form"
                state={{
                  preselectedCategory: 'Event / Competition Partner',
                  preselectedService: 'Campus Competition Hosting',
                  scrollToForm: true,
                }}
              >
                Host a Competition ↗
              </Link>
              {!onPage && (
                <Link className="btn outline" to="/schools-colleges">
                  Explore School Programs ↗
                </Link>
              )}
            </div>
          </div>

          <div className="schools-vectors-grid">
            {CAMPUS_CAPABILITIES.map((item) => (
              <div className="schools-vector-card" key={item.title}>
                <span className="schools-vector-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </span>
                <span className="schools-vector-label">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SchoolsCollegesBand;
