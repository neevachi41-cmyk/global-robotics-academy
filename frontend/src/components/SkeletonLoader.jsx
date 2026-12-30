import React from 'react';
import './MicroInteractions.css';

const SkeletonLoader = () => (
  <div className="gra-skeleton-page" aria-busy="true" aria-label="Loading page content">
    <div className="gra-skeleton-hero">
      <div className="wrap">
        <div className="gra-skeleton-bar is-dark" style={{ width: '160px', height: '24px', marginBottom: '18px', borderRadius: '999px' }} />
        <div className="gra-skeleton-bar is-dark" style={{ width: 'min(520px, 85%)', height: '48px', marginBottom: '14px' }} />
        <div className="gra-skeleton-bar is-dark" style={{ width: 'min(420px, 75%)', height: '18px' }} />
      </div>
    </div>
    <div className="wrap">
      <div className="gra-skeleton-cards">
        <div className="gra-skeleton-bar gra-skeleton-card" />
        <div className="gra-skeleton-bar gra-skeleton-card" />
        <div className="gra-skeleton-bar gra-skeleton-card" />
      </div>
    </div>
  </div>
);

export default SkeletonLoader;
