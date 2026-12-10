import React from 'react';
import { Link } from 'react-router-dom';
import SITE from '../config/site.js';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <div className="footer-logo">
            <Link to="/">
              <img src="/logo.png" alt="Global Robotics Academy" className="logo-image" />
            </Link>
          </div>
          <p className="footer-tag" style={{ lineHeight: '1.6', color: '#5a6067' }}>Build. Innovate. Compete. Go Global.</p>
          <div className="footer-contact">
            <p className="contact-item"><a href={`tel:${SITE.phone}`}>{SITE.phoneDisplay}</a></p>
            <p className="contact-item"><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
            <p className="contact-item">
              <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <i className="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp Us
              </a>
            </p>
            <p className="contact-item">{SITE.address}</p>
            {Object.entries(SITE.social).some(([, url]) => url) && (
              <p className="contact-item" style={{ display: 'flex', gap: '14px', fontSize: '1.15rem' }}>
                {Object.entries(SITE.social)
                  .filter(([, url]) => url)
                  .map(([name, url]) => (
                    <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
                      <i className={`fa-brands fa-${name}`} aria-hidden="true"></i>
                    </a>
                  ))}
              </p>
            )}
          </div>
        </div>
        <div className="footer-col">
          <Link to="/about">About</Link>
          <Link to="/competitions">Competitions</Link>
          <Link to="/programs">Programs</Link>
          <Link to="/schools-colleges">For Schools/Colleges</Link>
          <Link to="/teams">Teams</Link>
          <Link to="/impact">Our Impact</Link>
        </div>
        <div className="footer-col">
          <Link to="/gallery">Gallery</Link>
          <Link to="/guidance">1:1 Guidance</Link>
          <Link to="/services-partnership">Services Partnership</Link>
          <Link to="/partner-with-us">Partner With Us</Link>
          <Link to="/videos">Videos</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div className="footer-col">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-and-conditions">Terms & Conditions</Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        © {currentYear} {SITE.name.toUpperCase()}. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
};

export default Footer;