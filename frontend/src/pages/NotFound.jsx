import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';

const NotFound = () => {
  return (
    <div className="page">
      <section className="gra-page-hero gra-page-hero-simple" style={{ minHeight: 'calc(100vh - 140px)', display: 'flex', alignItems: 'center' }}>
        <div className="wrap" style={{ textAlign: 'center', width: '100%' }}>
          <div style={{
            fontSize: 'clamp(5rem, 14vw, 10rem)',
            fontWeight: '800',
            color: '#006E8A',
            lineHeight: '1',
            marginBottom: '1rem',
            fontFamily: 'var(--font-site)'
          }}>
            404
          </div>
          <h1 style={{ marginBottom: '1rem', color: '#091322' }}>
            Page not found
          </h1>
          <p className="lede" style={{ marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem', color: '#475569' }}>
            The page you are looking for does not exist or has been moved. Let&apos;s get you back on track.
          </p>
          <div className="hero-ctas" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link className="btn" to="/">Return Home ↗</Link>
            <Link className="btn outline" to="/programs">View Programs ↗</Link>
            <Link className="btn outline" to="/contact">Contact Us ↗</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default NotFound;
