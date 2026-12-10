import React, { useEffect, useState } from 'react';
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
                Global Robotics Academy (GRA) is a complete ecosystem for Robotics, STEM, and Competitive Innovation, empowering students to move beyond learning and become creators, builders, and competitors, creating opportunities to learn, collaborate, innovate, and compete at national and international levels. Through our interactive and gamified online learning platform, DIY Plug-and-Play Robotics and Electronics Kits, and guided hands-on learning experiences, we enable students to explore technology both inside and outside the classroom.
              </p>
              <p>
                GRA also partners with schools, colleges, and organisations to conduct professional robotics competitions on their campuses, providing expert jury members, competition arenas, and complete event support. Alongside this, we deliver structured, yearlong STEM, Robotics, and Innovation programs for educational institutions, nurturing practical skills, engineering mindsets, and a spirit of innovation from an early age. At GRA, we don&apos;t just teach robotics; we build the ecosystem where young innovators learn, create, compete, and shape the future.
              </p>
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
