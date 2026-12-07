import React, { useEffect, useState } from 'react';
import { GraduationCap, Bot, School, Trophy } from 'lucide-react';
import { statsAPI } from '../services/api';
import { DEFAULT_STATS } from '../data/defaultStats';
import './Statistics.css';

const STAT_ICONS = [GraduationCap, Bot, School, Trophy];

const Statistics = () => {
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
        console.error('Error fetching statistics:', error);
      }
    };

    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="statistics-section">
      <div className="statistics-container">
        <div className="statistics-grid">
          {stats.map((stat, index) => {
            const IconComponent = STAT_ICONS[index % STAT_ICONS.length];
            return (
              <div
                key={stat._id || index}
                className="stat-card"
              >
                <div className="stat-icon-wrapper">
                  <IconComponent className="stat-icon" />
                </div>
                <div className="stat-divider"></div>
                <div className="stat-content">
                  <div className="stat-number">{stat.number}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Statistics;
