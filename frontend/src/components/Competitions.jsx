import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { competitionsAPI } from '../services/api';
import { DEFAULT_COMPETITIONS } from '../data/defaultCompetitions';

const LOGO_FALLBACKS = [
  { match: 'technoxian', image: '/technoxian.jpg', url: 'https://www.technoxian.com', eligibility: 'Ages 8–22', schedule: 'Annual · Aug / Sep', location: 'New Delhi, India' },
  { match: 'wro', image: '/wro.png', url: 'https://wroindia.org', eligibility: 'Ages 8–19', schedule: 'Season · May–Nov', location: 'Regional & Global' },
  { match: 'anvesh', image: '/Anvesh Bharat.jpg', url: 'https://www.anveshbharat.com', eligibility: 'School & College', schedule: 'Annual League', location: 'India' },
  { match: 'mekathlon', image: '/mekathlon.webp', url: 'https://www.mekathlon.com', eligibility: 'Ages 10–18', schedule: 'Annual · Multi-City', location: 'India & Global' },
  { match: 'techfest', image: '/WhatsApp Image 2026-12-30 at 8.25.49 PM.jpeg', url: 'https://techfest.org', eligibility: 'School & College', schedule: 'Annual · Dec', location: 'IIT Bombay, Mumbai' },
  { match: 'techfeast', image: '/WhatsApp Image 2026-12-30 at 8.25.49 PM.jpeg', url: 'https://techfest.org', eligibility: 'School & College', schedule: 'Annual · Dec', location: 'IIT Bombay, Mumbai' },
  { match: 'first', image: '/WhatsApp Image 2026-12-30 at 8.23.02 PM.jpeg', url: 'https://www.firstinspires.org', eligibility: 'Ages 14–18', schedule: 'Season · Jan–Apr', location: 'National & Global' },
  { match: 'blix', image: '/WhatsApp Image 2026-12-30 at 7.12.45 PM.jpeg', url: '', eligibility: 'Ages 7–16', schedule: 'Annual · Oct–Feb', location: 'Pan-India' },
  { match: 'robotex', image: '/WhatsApp Image 2026-12-30 at 8.20.01 PM.jpeg', url: 'https://robotex-international.com', eligibility: 'Ages 8–20', schedule: 'Annual', location: 'National & Estonia' },
];

function cleanCompetitionText(text = '') {
  return String(text || '')
    .replace(/\bIIT Bomaby\s*:\s*Techfeast\b/gi, 'IIT Bombay: Techfest')
    .replace(/\bIIT Bomaby\b/gi, 'IIT Bombay')
    .replace(/\bTechfeast\b/gi, 'Techfest')
    .replace(/\bhand-on\b/gi, 'hands-on');
}

function formatConciseDescription(desc = '') {
  const fixed = cleanCompetitionText(desc).trim().replace(/\s+/g, ' ');
  if (!fixed) return '';
  const words = fixed.split(' ');
  const shortened = words.length > 25 ? `${words.slice(0, 24).join(' ').replace(/[.,;:!?]+$/, '')}.` : fixed;
  return /[.!?]$/.test(shortened) ? shortened : `${shortened}.`;
}

function normalizeCompetition(item) {
  const cleanedName = cleanCompetitionText(item.name || '');
  const lower = cleanedName.toLowerCase();
  const matched = LOGO_FALLBACKS.find((entry) => lower.includes(entry.match));
  return {
    ...item,
    name: cleanedName,
    description: formatConciseDescription(item.description || ''),
    image: item.image !== undefined && item.image !== '' ? item.image : matched?.image || '',
    officialUrl: item.officialUrl !== undefined && item.officialUrl !== '' ? item.officialUrl : matched?.url || '',
    eligibility: item.eligibility || matched?.eligibility || 'School & College Students',
    schedule: item.schedule || matched?.schedule || 'Annual Season',
    location: item.location || matched?.location || 'India & Global',
  };
}

const Competitions = ({ showAllCompetitions = false }) => {
  const navigate = useNavigate();
  const [competitions, setCompetitions] = useState(DEFAULT_COMPETITIONS.map(normalizeCompetition));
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
        setCompetitions(DEFAULT_COMPETITIONS.map(normalizeCompetition));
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
            }, (index % 4) * 60);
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
          {!showAllCompetitions && (
            <div className="competitions-header">
              <span className="comp-eyebrow">COMPETITIONS</span>
              <h2>Prepare for the competitions that matter.</h2>
              {competitions.length > 4 && (
                <div>
                  <button type="button" className="see-more-btn" onClick={() => navigate('/competitions')}>
                    See More Competitions ↗
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="comp-cards-grid">
            {displayed.map((competition, index) => (
              <div
                className={`comp-card comp-feature-card ${visibleCards.has(index) ? 'visible' : ''}`}
                key={competition._id || competition.name || index}
                data-index={index}
              >
                {competition.image && (
                  <div className="comp-logo-box">
                    <img
                      src={competition.image}
                      alt={competition.name}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}

                <div className="comp-card-content">
                  <h3>{competition.name}</h3>
                  {competition.description && (
                    <p className="comp-one-liner">{competition.description}</p>
                  )}

                  <div className="comp-meta-chips">
                    <span>
                      <i className="fa-regular fa-calendar" aria-hidden="true"></i>{' '}
                      {competition.schedule}
                    </span>
                    <span>
                      <i className="fa-solid fa-user-graduate" aria-hidden="true"></i>{' '}
                      {competition.eligibility}
                    </span>
                    <span>
                      <i className="fa-solid fa-location-dot" aria-hidden="true"></i>{' '}
                      {competition.location}
                    </span>
                  </div>

                  <div className="comp-card-actions">
                    <Link
                      to="/contact"
                      state={{ competitionName: competition.name }}
                      className="btn comp-btn-call-primary"
                    >
                      Book a Call to Participate ↗
                    </Link>
                    {competition.officialUrl && (
                      <a
                        href={competition.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn outline comp-btn-website-outline"
                      >
                        View Official Website ↗
                      </a>
                    )}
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
