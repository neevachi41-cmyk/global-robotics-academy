import React from 'react';
import { Link } from 'react-router-dom';
import Slideshow from './Slideshow.jsx';

const Hero = () => {
  return (
    <section className="hero" id="about">
      {/* Background decoration */}
      <div className="bg-circle hero-circle-one"></div>
      <div className="bg-circle hero-circle-two"></div>
      
      <div className="wrap hero-grid">
        <div className="hero-content hero-intro">
          <div className="section-label" style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 'clamp(12px, 1.8vw, 20px)', color: '#0096B9' }}>
            NATIONAL & INTERNATIONAL COMPETITION PREPARATION
            <span></span>
          </div>
          <h1 style={{ fontWeight: '800', lineHeight: '1.15', marginBottom: 'clamp(14px, 2vw, 24px)', color: '#12181c' }}>From<br/>Classroom<br/><span className="orange" style={{ color: '#0096B9' }}>to<br/>Competition.</span></h1>
          <p className="lede" style={{ lineHeight: '1.6', marginBottom: 'clamp(18px, 2.5vw, 32px)', color: '#5a6067' }}>Global Robotics Academy prepares students for national and international robotics, STEM, AI, coding, innovation and technology competitions.</p>
          <div className="hero-ctas">
            <Link className="btn" to="/login" style={{whiteSpace: 'nowrap'}}>Start Your Competition Journey↗</Link>
            <Link className="btn outline" to="/competitions" style={{whiteSpace: 'nowrap'}}>Explore Competitions</Link>
          </div>
        </div>
        <div className="hero-card">
          <Slideshow />
        </div>
      </div>
    </section>
  );
};

export default Hero;