import React, { useEffect, useState } from 'react';
import { teamsAPI } from '../services/api';
import { DEFAULT_TEAMS } from '../data/defaultTeams';
import { Link } from 'react-router-dom';
import './TeamSection.css';

const DEFAULT_IMAGE_MAP = {
  'TEAM AVIOT-O-VIRTURE': '/Team  Aviot-o-Virture.png',
  'Team Aviot-o-Virture': '/Team  Aviot-o-Virture.png',
  'TEAM KAKLI ROBOTICS': '/Team Kakli Robotics.png',
  'Team Kakli Robotics': '/Team Kakli Robotics.png',
  'TEAM FORTRANS': '/team FORTRANS.png',
  'Team FORTRANS': '/team FORTRANS.png',
  'TEAM ATUTOMATRIX': '/team Atutomatrix.png',
  'Team Atutomatrix': '/team Atutomatrix.png',
  'TEAM VHYUASTRA': '/Vyuhaastra Robotics.png',
  'Team Vhyuastra': '/Vyuhaastra Robotics.png',
  'TEAM VHYUASTRA JUNIOR': '/Vyuhaastra Robotics.png',
  'Team VhyuAstra Junior': '/Vyuhaastra Robotics.png',
};

const HAS_BACKGROUND_MAP = {
  'TEAM VHYUASTRA': true,
  'Team Vhyuastra': true,
  'TEAM VHYUASTRA JUNIOR': true,
  'Team VhyuAstra Junior': true,
};

const TeamSection = ({ showAll = false }) => {
  const [teams, setTeams] = useState(DEFAULT_TEAMS);
  const [visibleCards, setVisibleCards] = useState(new Set());

  useEffect(() => {
    fetchTeams();
  }, []);

  useEffect(() => {
    if (teams.length > 0) {
      return setupScrollAnimation();
    }
  }, [teams]);

  const setupScrollAnimation = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index, 10);
            setTimeout(() => {
              setVisibleCards((prev) => new Set([...prev, index]));
            }, index * 100);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.team-card').forEach((card) => {
      observer.observe(card);
    });

    return () => observer.disconnect();
  };

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.getAll();
      if (Array.isArray(response.data)) {
        const teamsWithImages = response.data.map((team) => ({
          ...team,
          image: team.image || DEFAULT_IMAGE_MAP[team.name] || '',
          color: team.color || '#00a9d6',
          hasBackground: team.hasBackground || Boolean(HAS_BACKGROUND_MAP[team.name]),
        }));
        setTeams(teamsWithImages);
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
      {/* Background decoration */}
      <div className="bg-circle circle-one"></div>
      <div className="bg-circle circle-two"></div>

      <div className="wrap teams-container">
        {/* LEFT CONTENT */}
        <div className="teams-intro">
          <div className="section-label">
            TEAM ECOSYSTEM
            <span></span>
          </div>

          <h2>
            WE DON'T JUST TRAIN STUDENTS.{' '}
            <span>WE BUILD TEAMS.</span>
          </h2>

          <p>
            Global Robotics Academy provides the training ecosystem
            behind student-led robotics teams participating in different
            technology competitions.
          </p>

          <Link to="/contact" className="btn outline">
            BUILD YOUR TEAM ↗
          </Link>
        </div>

        {/* RIGHT TEAM GRID */}
        <div className="teams-grid">
          {displayTeams.map((team, index) => (
            <div
              className={`team-card ${visibleCards.has(index) ? 'visible' : ''}`}
              key={team._id || team.id || index}
              data-index={index}
              style={{
                '--team-color': team.color || '#00a9d6',
              }}
            >
              {/* TEAM IMAGE */}
              <div className={`team-image-wrapper ${team.hasBackground ? 'has-background' : ''}`}>
                <img
                  src={team.image || DEFAULT_IMAGE_MAP[team.name] || '/robot_image_1.webp'}
                  alt={team.name}
                  className="team-image"
                />
                <div className="image-overlay"></div>
              </div>

              {/* CONTENT */}
              <div className="team-content">
                <div
                  className="team-number"
                  style={{ color: team.color || '#00a9d6' }}
                >
                  Team {team.id || String(index + 1).padStart(2, '0')}
                </div>

                <h3>{team.name}</h3>

                <p>{team.description}</p>
              </div>
            </div>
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
    </section>
  );
};

export default TeamSection;
