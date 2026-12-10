import React, { useEffect, useState } from 'react';
import { GraduationCap, Bot, School, Trophy } from 'lucide-react';
import AutoFitText, { AutoFitGroup } from './AutoFitText';
import { statsAPI } from '../services/api';
import { DEFAULT_STATS } from '../data/defaultStats';
import './Statistics.css';

const STAT_ICONS = [GraduationCap, Bot, School, Trophy];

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

const Statistics = () => {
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
        <AutoFitGroup>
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
                    <AutoFitText
                      className="stat-number"
                      maxPx={32}
                      minPx={13}
                    >
                      {stat.number}
                    </AutoFitText>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </AutoFitGroup>
      </div>
    </section>
  );
};

export default Statistics;
