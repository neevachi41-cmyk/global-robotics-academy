import React from 'react';
import { Link } from 'react-router-dom';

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
            <p className="contact-item"><a href="tel:+919922552891">+91 9922552891</a></p>
            <p className="contact-item"><a href="mailto:gra.stemsage@gmail.com">gra.stemsage@gmail.com</a></p>
            <p className="contact-item">Mumbai, India</p>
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
          <Link to="/videos">Videos</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div className="footer-col">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-and-conditions">Terms & Conditions</Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        © {currentYear} GLOBAL ROBOTICS ACADEMY. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
};

export default Footer;