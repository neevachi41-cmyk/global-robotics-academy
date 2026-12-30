import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { competitionsAPI } from '../services/api';
import { DEFAULT_COMPETITIONS } from '../data/defaultCompetitions';

const LOGO_FALLBACKS = [
  { match: 'technoxian', image: '/technoxian.jpg', url: 'https://www.technoxian.com' },
  { match: 'wro', image: '/wro.png', url: 'https://wroindia.org' },
  { match: 'anvesh', image: '/Anvesh Bharat.jpg', url: 'https://www.anveshbharat.com' },
  { match: 'mekathlon', image: '/mekathlon.webp', url: 'https://www.mekathlon.com' },
];

function normalizeCompetition(item) {
  const lower = String(item.name || '').toLowerCase();
  const matched = LOGO_FALLBACKS.find((entry) => lower.includes(entry.match));
  return {
    ...item,
    image: item.image !== undefined && item.image !== '' ? item.image : matched?.image || '',
    officialUrl: item.officialUrl !== undefined && item.officialUrl !== '' ? item.officialUrl : matched?.url || '',
  };
}

const Competitions = ({ showAllCompetitions = false }) => {
  const navigate = useNavigate();
  const [competitions, setCompetitions] = useState(DEFAULT_COMPETITIONS);
  const [visibleCards, setVisibleCards] = useState(new Set());

  useEffect(() => {
    let isMounted = true;
    competitionsAPI
      .getAll()
      .then((response) => {
        if (isMounted && Array.isArray(response.data) && response.data.length > 0) {
          setCompetitions(response.data.map(normalizeCompetition));
        }
      })
      .catch((error) => {
        console.error('Error fetching competitions:', error);
        setCompetitions(DEFAULT_COMPETITIONS);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (competitions.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index, 10);
            setTimeout(() => {
              setVisibleCards((prev) => new Set([...prev, index]));
            }, (index % 4) * 80);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    document.querySelectorAll('.comp-card').forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [competitions, showAllCompetitions]);

  const displayed = showAllCompetitions ? competitions : competitions.slice(0, 4);

  return (
    <section className={`competitions ${showAllCompetitions ? 'competitions-all' : ''}`} id="competitions">
      <div className="wrap">
        <div className="competitions-layout">
          <div className="competitions-header">
            <span className="comp-eyebrow">COMPETITIONS</span>
            <h2>Prepare for the competitions that matter.</h2>
            {showAllCompetitions && (
              <p className="lede">
                Competition availability, eligibility and participation depend on each competition&apos;s official rules, age categories, selection process and registration timelines.
              </p>
            )}
            {!showAllCompetitions && competitions.length > 4 && (
              <div>
                <button className="see-more-btn" onClick={() => navigate('/competitions')}>
                  See More Competitions
                </button>
              </div>
            )}
          </div>

          <div className="comp-cards-grid">
            {displayed.map((competition, index) => (
              <div
                className={`comp-card comp-feature-card ${visibleCards.has(index) ? 'visible' : ''}`}
                key={competition._id || competition.name || index}
                data-index={index}
              >
                {competition.image && (
                  <div className="comp-logo-box">
                    <img src={competition.image} alt={competition.name} />
                  </div>
                )}

                <div className="comp-card-content">
                  <h4>{competition.name}</h4>
                  {competition.description && (
                    <p className="comp-one-liner">{competition.description}</p>
                  )}

                  <div className="comp-card-actions">
                    {competition.officialUrl && (
                      <a
                        href={competition.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn comp-btn-website"
                      >
                        View Official Website &rsaquo;
                      </a>
                    )}
                    <Link
                      to="/contact"
                      state={{ competitionName: competition.name }}
                      className="btn comp-btn-call"
                    >
                      Book a Call to Participate
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Competitions;
