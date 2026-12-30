import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { statsAPI } from '../services/api';
import { DEFAULT_STATS } from '../data/defaultStats';
import AutoFitText, { AutoFitGroup } from './AutoFitText.jsx';

const KnowGraBand = () => {
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    let isMounted = true;
    statsAPI
      .getAll()
      .then((res) => {
        if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
          setStats(res.data);
        }
      })
      .catch((error) => {
        console.error('Error fetching stats:', error);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="know-gra-section" id="know-gra">
      <div className="wrap">
        <div className="numbers-trust-banner">
          <div className="numbers-trust-overlay" />
          <div className="numbers-trust-grid">
            <div className="numbers-trust-info">
              <span className="numbers-eyebrow">KNOW GRA FIRST</span>
              <h2>
                We don&apos;t just teach robotics.{' '}
                <span className="accent">We build the ecosystem.</span>
              </h2>
              <p>
                Global Robotics Academy empowers students with hands-on DIY kits, guided STEM mentorship, and competition-grade arenas — moving young innovators from their first circuit to national and global stages.
              </p>
              <Link className="know-gra-about-link" to="/about">
                Read our full story ↗
              </Link>
            </div>

            <AutoFitGroup>
              <div className="numbers-kpi-grid">
                {stats.slice(0, 4).map((stat, idx) => (
                  <div className="numbers-kpi-item" key={stat._id || idx} style={{ minWidth: 0, overflow: 'hidden' }}>
                    <AutoFitText
                      className="numbers-kpi-value"
                      maxPx={42}
                      minPx={14}
                      style={{ width: '100%' }}
                    >
                      {stat.number}
                    </AutoFitText>
                    <div className="numbers-kpi-label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </AutoFitGroup>
          </div>
        </div>
      </div>
    </section>
  );
};

export default KnowGraBand;
