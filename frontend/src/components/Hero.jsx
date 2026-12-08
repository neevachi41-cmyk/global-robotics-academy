import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { settingsAPI } from '../services/api';

const Hero = () => {
  const [media, setMedia] = useState({
    heroVideoUrl: '',
    heroPosterUrl: '/robot_image_1.webp',
  });

  useEffect(() => {
    let isMounted = true;
    settingsAPI
      .get()
      .then((res) => {
        if (isMounted && res.data) {
          setMedia({
            heroVideoUrl: res.data.heroVideoUrl || '',
            heroPosterUrl: res.data.heroPosterUrl || '/robot_image_1.webp',
          });
        }
      })
      .catch(() => {
        // Use fallback poster/video settings silently
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const hasVideo = Boolean(media.heroVideoUrl && media.heroVideoUrl.trim());

  return (
    <section className="hero hero-video-section" id="about">
      {/* Background Video or Fallback Robotics Arena Backdrop */}
      <div className="hero-media-bg" aria-hidden="true">
        {hasVideo ? (
          <video
            className="hero-bg-video"
            src={media.heroVideoUrl}
            poster={media.heroPosterUrl || '/robot_image_1.webp'}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <div
            className="hero-bg-fallback"
            style={{
              backgroundImage: `url("${media.heroPosterUrl || '/robot_image_1.webp'}")`,
            }}
          />
        )}
        <div className="hero-bg-overlay" />
      </div>

      <div className="wrap hero-video-inner">
        <div className="hero-content hero-intro">
          <div className="hero-eyebrow">
            NATIONAL &amp; INTERNATIONAL COMPETITION PREPARATION
          </div>
          <h1>
            FROM
            <br />
            CLASSROOM
            <br />
            <span className="hero-accent">TO COMPETITION.</span>
          </h1>
          <p className="hero-subtitle">
            Global Robotics Academy prepares students for national and international robotics, STEM, AI, coding, innovation and technology competitions.
          </p>
          <div className="hero-ctas">
            <Link className="btn hero-btn-primary" to="/programs">
              For Students &amp; Parents &rsaquo;
            </Link>
            <Link className="btn hero-btn-outline" to="/schools-colleges">
              For Schools &amp; Colleges &rsaquo;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
