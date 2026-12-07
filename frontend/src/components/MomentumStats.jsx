import React, { useEffect, useState } from 'react';
import StatsSlideshow from './StatsSlideshow';
import { statsAPI } from '../services/api';
import { DEFAULT_STATS } from '../data/defaultStats';

const MomentumStats = () => {
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      try {
        const response = await statsAPI.getAll();
        if (isMounted && Array.isArray(response.data) && response.data.length > 0) {
          setStats(response.data);
        }
      } catch (error) {
        console.error('Error fetching stats boxes:', error);
      }
    };

    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      className="momentum-stats-section"
      id="momentum"
      style={{
        backgroundColor: 'var(--cream)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Decorative elements */}
      <div style={{
        position: 'absolute',
        top: '-100px',
        left: '-100px',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(0, 150, 185, 0.05)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-150px',
        right: '-150px',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'rgba(0, 150, 185, 0.05)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        top: '50%',
        right: '10%',
        width: '200px',
        height: '200px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0, 150, 185, 0.03) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        pointerEvents: 'none'
      }} />

      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="content-wrapper">
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="momentum-header" style={{ marginBottom: 'clamp(20px, 3vw, 36px)' }}>
              <h2 style={{
                color: '#12181c',
                fontWeight: '800',
                margin: '0',
                lineHeight: '1.15',
                textTransform: 'uppercase',
                letterSpacing: '0.02em'
              }}>WHERE STUDENTS<br />BECOME COMPETITORS.</h2>
            </div>

            <div className="stats-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
              {stats.map((stat, index) => (
                <div
                  key={stat._id || index}
                  className="stat-item"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: 'clamp(12px, 2vw, 18px) clamp(14px, 2.5vw, 20px)',
                    background: '#ffffff',
                    borderRadius: 'clamp(8px, 1.5vw, 12px)',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    gap: 'clamp(12px, 2vw, 20px)'
                  }}
                >
                  <div
                    className="stat-number"
                    style={{
                      fontSize: 'var(--font-size-xl)',
                      fontWeight: '800',
                      color: '#0096B9',
                      lineHeight: '1',
                      minWidth: 'clamp(70px, 9vw, 110px)',
                      textAlign: 'left'
                    }}
                  >
                    {stat.number}
                  </div>
                  <div style={{
                    width: '1px',
                    height: '30px',
                    background: '#E3E1DA',
                    flexShrink: 0
                  }} />
                  <div
                    className="stat-label"
                    style={{
                      fontSize: 'var(--font-size-xs)',
                      color: '#5a6067',
                      fontWeight: '600',
                      lineHeight: '1.3',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      flex: 1
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="slideshow-wrapper">
            <div className="hero-card" style={{
              width: '100%',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
              position: 'relative',
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <StatsSlideshow />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MomentumStats;
