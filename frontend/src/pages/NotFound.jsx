import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

const NotFound = () => {
  return (
    <div className="page">
      <Navbar />
      <section className="hero" style={{ minHeight: 'calc(100vh - 70px)', padding: 'clamp(40px, 8vw, 80px) 0', display: 'flex', alignItems: 'center' }}>
        <div className="wrap" style={{ textAlign: 'center', width: '100%' }}>
          <div style={{
            fontSize: 'clamp(6rem, 15vw, 12rem)',
            fontWeight: '800',
            color: 'var(--orange)',
            lineHeight: '1',
            marginBottom: 'clamp(1rem, 2vw, 2rem)',
            fontFamily: 'var(--font-heading)'
          }}>
            404
          </div>
          <h1 style={{ marginBottom: 'clamp(1rem, 2vw, 1.5rem)' }}>
            Page Not Found
          </h1>
          <p className="lede" style={{ marginBottom: 'clamp(2rem, 4vw, 3rem)', maxWidth: '600px', margin: '0 auto clamp(2rem, 4vw, 3rem)' }}>
            The page you are looking for does not exist or has been moved. Let's get you back on track.
          </p>
          <div className="hero-ctas" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link className="btn" to="/" style={{ marginBottom: 'clamp(0.5rem, 1vw, 1rem)' }}>Return Home ↗</Link>
            <Link className="btn outline" to="/programs" style={{ marginBottom: 'clamp(0.5rem, 1vw, 1rem)' }}>View Programs</Link>
            <Link className="btn outline" to="/contact" style={{ marginBottom: 'clamp(0.5rem, 1vw, 1rem)' }}>Contact Us</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default NotFound;
