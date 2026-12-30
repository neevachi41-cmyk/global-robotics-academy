import React, { useEffect, useState } from 'react';
import { teamsAPI } from '../services/api';
import { DEFAULT_TEAMS } from '../data/defaultTeams';
import { Link } from 'react-router-dom';
import './TeamSection.css';

const TEAM_NAME_CORRECTIONS = {
  'team aviot-o-virture': 'Team Aviot-o-Virtue',
  'team kakli robotics': 'Team Kalki Robotics',
  'team atutomatrix': 'Team Automatrix',
  'team vhyuastra': 'Team VyuhaAstra',
  'team vhyuastra junior': 'Team VyuhaAstra Junior',
};

const DEFAULT_META_BY_NAME = new Map(
  DEFAULT_TEAMS.map((t) => [t.name.toLowerCase(), t])
);

const DEFAULT_IMAGE_MAP = {
  'team aviot-o-virtue': '/Team  Aviot-o-Virture.webp',
  'team aviot-o-virture': '/Team  Aviot-o-Virture.webp',
  'team kalki robotics': '/Team Kakli Robotics.webp',
  'team kakli robotics': '/Team Kakli Robotics.webp',
  'team fortrans': '/team FORTRANS.png',
  'team automatrix': '/team Atutomatrix.webp',
  'team atutomatrix': '/team Atutomatrix.webp',
  'team vyuhaastra': '/Vyuhaastra Robotics.webp',
  'team vhyuastra': '/Vyuhaastra Robotics.webp',
  'team vyuhaastra junior': '/Vyuhaastra Robotics.webp',
  'team vhyuastra junior': '/Vyuhaastra Robotics.webp',
};

const normalizeTeamRecord = (team) => {
  const rawLower = String(team?.name || '').trim().toLowerCase();
  const correctedName = TEAM_NAME_CORRECTIONS[rawLower] || team.name;
  const fallback = DEFAULT_META_BY_NAME.get(correctedName.toLowerCase());
  const isGenericDesc = String(team.description || '').toLowerCase().includes('student-led robotics team within');

  return {
    ...fallback,
    ...team,
    name: correctedName,
    description: !team.description || isGenericDesc ? fallback?.description || team.description : team.description,
    image: team.image || DEFAULT_IMAGE_MAP[correctedName.toLowerCase()] || DEFAULT_IMAGE_MAP[rawLower] || '/our-story-team.webp',
    color: team.color || fallback?.color || '#00a9d6',
    hasBackground: false,
  };
};

const TeamSection = ({ showAll = false }) => {
  const [teams, setTeams] = useState(DEFAULT_TEAMS);
  const [visibleCards, setVisibleCards] = useState(new Set());
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  useEffect(() => {
    if (teams.length > 0) {
      return setupScrollAnimation();
    }
  }, [teams]);

  useEffect(() => {
    if (!selectedTeam) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedTeam(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedTeam]);

  const setupScrollAnimation = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index, 10);
            setTimeout(() => {
              setVisibleCards((prev) => new Set([...prev, index]));
            }, index * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    document.querySelectorAll('.team-card').forEach((card) => {
      observer.observe(card);
    });

    return () => observer.disconnect();
  };

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.getAll();
      if (Array.isArray(response.data) && response.data.length > 0) {
        setTeams(response.data.map(normalizeTeamRecord));
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      setTeams(DEFAULT_TEAMS);
    }
  };

  const displayTeams = showAll ? teams : teams.slice(0, 4);
  const isTeamsPage = showAll;

  return (
    <section className={`teams-section ${isTeamsPage ? 'teams-page' : ''}`} id="teams">
      <div className="bg-circle circle-one"></div>
      <div className="bg-circle circle-two"></div>

      <div className="wrap teams-container">
        {!isTeamsPage && (
          <div className="teams-intro">
            <div className="section-label">
              TEAM ECOSYSTEM
              <span></span>
            </div>

            <h2>
              We don&apos;t just train students.{' '}
              <span>We build teams.</span>
            </h2>

            <p>
              Global Robotics Academy provides the training ecosystem behind student-led robotics teams participating in national and international technology competitions.
            </p>

            <Link to="/contact" className="btn outline">
              Build Your Team ↗
            </Link>
          </div>
        )}

        <div className="teams-grid">
          {displayTeams.map((team, index) => (
            <button
              type="button"
              className={`team-card team-card-interactive ${visibleCards.has(index) ? 'visible' : ''}`}
              key={team._id || team.id || index}
              data-index={index}
              style={{
                '--team-color': team.color || '#00a9d6',
              }}
              onClick={() => setSelectedTeam(team)}
            >
              <div className="team-image-wrapper">
                <img
                  src={team.image}
                  alt={team.name}
                  className="team-image"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="team-content">
                <div className="team-card-meta-top">
                  <span className="team-number" style={{ color: '#006E8A' }}>
                    Team {team.id || String(index + 1).padStart(2, '0')}
                  </span>
                  {team.category && <span className="team-category-chip">{team.category}</span>}
                </div>

                <h3>{team.name}</h3>

                <p>{team.description}</p>

                <span className="team-view-more-hint">View squad details ↗</span>
              </div>
            </button>
          ))}

          {!isTeamsPage && teams.length > 4 && (
            <div className="view-more-link-container">
              <Link to="/teams" className="view-more-link">
                View More Teams ↗
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* C21 Interactive Team Detail Modal */}
      {selectedTeam && (
        <div
          className="gra-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedTeam.name}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedTeam(null);
          }}
        >
          <div className="gra-team-modal">
            <button
              type="button"
              className="gra-team-modal-close"
              onClick={() => setSelectedTeam(null)}
              aria-label="Close team details"
            >
              &times;
            </button>

            <div className="gra-team-modal-head">
              <div className="gra-team-modal-logo">
                <img src={selectedTeam.image} alt={selectedTeam.name} />
              </div>
              <div>
                <span className="team-category-chip">{selectedTeam.category || 'Robotics Team'}</span>
                <h3>{selectedTeam.name}</h3>
                {selectedTeam.city && (
                  <p className="gra-team-modal-city">
                    <i className="fa-solid fa-location-dot" aria-hidden="true"></i> {selectedTeam.city}
                  </p>
                )}
              </div>
            </div>

            {selectedTeam.specialty && (
              <div className="gra-team-modal-block">
                <strong>Specialty &amp; focus</strong>
                <p>{selectedTeam.specialty}</p>
              </div>
            )}

            {selectedTeam.bestResult && (
              <div className="gra-team-modal-block">
                <strong>Highlight result</strong>
                <p>{selectedTeam.bestResult}</p>
              </div>
            )}

            {Array.isArray(selectedTeam.achievements) && selectedTeam.achievements.length > 0 && (
              <div className="gra-team-modal-block">
                <strong>Competition milestones</strong>
                <ul>
                  {selectedTeam.achievements.map((ach, i) => (
                    <li key={i}>{ach}</li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(selectedTeam.members) && selectedTeam.members.length > 0 && (
              <div className="gra-team-modal-block">
                <strong>Squad roles</strong>
                <div className="gra-team-roles-list">
                  {selectedTeam.members.map((m, i) => (
                    <span key={i} className="gra-team-role-pill">
                      {m.name ? `${m.name} — ${m.role || 'Member'}` : m.role || 'Squad Member'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="gra-team-modal-actions">
              <Link
                to="/contact"
                state={{ subject: `Join or Build Team like ${selectedTeam.name}` }}
                className="btn"
                onClick={() => setSelectedTeam(null)}
              >
                Build a Similar Team ↗
              </Link>
              <button
                type="button"
                className="btn outline"
                onClick={() => setSelectedTeam(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default TeamSection;
