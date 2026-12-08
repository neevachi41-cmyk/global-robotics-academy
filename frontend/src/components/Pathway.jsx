import React, { useEffect, useState } from 'react';
import { pathwayAPI } from '../services/api';
import { DEFAULT_PATHWAY_STEPS } from '../data/defaultPathway';

const Pathway = ({ dataSection }) => {
  const [milestones, setMilestones] = useState(DEFAULT_PATHWAY_STEPS);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadPathway = async () => {
      try {
        const response = await pathwayAPI.getAll();
        if (isMounted && Array.isArray(response.data) && response.data.length > 0) {
          setMilestones(response.data);
        }
      } catch (error) {
        console.error('Error fetching pathway boxes:', error);
      }
    };

    loadPathway();
    return () => {
      isMounted = false;
    };
  }, []);

  const getMilestoneLeft = (index, total) => {
    if (total <= 1) return '50%';
    const leftPercent = 8 + (index / (total - 1)) * 84;
    return `${leftPercent.toFixed(2)}%`;
  };

  return (
    <section className="roadmap-section" id="journey" {...(dataSection ? { 'data-section': dataSection } : {})}>
      <div className="roadmap-container">
        <div className="hero">
          <span className="journey-eyebrow">THE JOURNEY</span>
          <h1 style={{ fontWeight: '800', lineHeight: '1.15', color: '#12181c' }}>
            FROM FIRST BUILD<br />TO COMPETITION DAY.
          </h1>
        </div>

        <div className="timeline">
          <div className="timeline-line">
            <div className="timeline-progress"></div>
          </div>

          {milestones.map((milestone, index) => {
            const isOpen = activeIndex === index;
            return (
              <div
                className={`milestone ${index % 2 === 0 ? 'milestone-above' : 'milestone-below'} ${isOpen ? 'is-open' : ''}`}
                key={milestone._id || index}
                style={{ '--milestone-left': getMilestoneLeft(index, milestones.length) }}
              >
                <div className="connector"></div>
                <div className="node"></div>
                <div
                  className="card journey-hover-card"
                  tabIndex={0}
                  onClick={() => setActiveIndex(isOpen ? null : index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex(isOpen ? null : index);
                    }
                  }}
                >
                  <h2>{milestone.title}</h2>
                  <div className="journey-card-reveal">
                    <div className="journey-card-reveal-inner">
                      <p>{milestone.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Pathway;
