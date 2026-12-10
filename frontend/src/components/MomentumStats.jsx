import React, { useEffect, useState } from 'react';
import StatsSlideshow from './StatsSlideshow';
import AutoFitText, { AutoFitGroup } from './AutoFitText';
import { statsAPI } from '../services/api';
import { DEFAULT_STATS } from '../data/defaultStats';

const normalizeStats = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && item.isActive !== false)
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const hasOrderA = a.item.order !== undefined && a.item.order !== null && a.item.order !== '';
      const hasOrderB = b.item.order !== undefined && b.item.order !== null && b.item.order !== '';
      const orderA = hasOrderA ? Number(a.item.order) : a.idx + 1;
      const orderB = hasOrderB ? Number(b.item.order) : b.idx + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.idx - b.idx;
    })
    .map(({ item }) => item);
};

const MomentumStats = () => {
  const [stats, setStats] = useState(() => normalizeStats(DEFAULT_STATS));

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      try {
        const response = await statsAPI.getAll();
        if (isMounted && Array.isArray(response.data)) {
          const activeStats = normalizeStats(response.data);
          if (activeStats.length > 0) {
            setStats(activeStats);
          } else if (response.data.length > 0) {
            setStats([]);
          }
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
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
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

            <AutoFitGroup>
              <div className="stats-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, minWidth: 0 }}>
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
                    gap: 'clamp(12px, 2vw, 20px)',
                    minWidth: 0,
                    overflow: 'hidden'
                  }}
                >
                  <div
                    className="stat-number-box"
                    style={{
                      flex: '0 0 clamp(84px, 10.5vw, 126px)',
                      width: 'clamp(84px, 10.5vw, 126px)',
                      maxWidth: '38%',
                      minWidth: 0,
                      overflow: 'hidden'
                    }}
                  >
                    <AutoFitText
                      className="stat-number"
                      maxPx={26}
                      minPx={12}
                      style={{
                        fontWeight: '800',
                        color: '#0096B9',
                        lineHeight: '1.1',
                        textAlign: 'left'
                      }}
                    >
                      {stat.number}
                    </AutoFitText>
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
                      flex: 1,
                      minWidth: 0
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
              </div>
            </AutoFitGroup>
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
