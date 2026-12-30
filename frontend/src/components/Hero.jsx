import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { settingsAPI } from '../services/api';

const DEFAULT_HERO_VIDEO = '/Mix workshops reel.mp4';
const DEFAULT_VIDEO_SETTINGS = {
  fit: 'cover',
  widthPct: 72,
  zoom: 1,
  positionX: 50,
  positionY: 50,
};

const Hero = () => {
  const videoRef = useRef(null);
  const [heroVideoUrl, setHeroVideoUrl] = useState(DEFAULT_HERO_VIDEO);
  const [videoSettings, setVideoSettings] = useState(DEFAULT_VIDEO_SETTINGS);

  useEffect(() => {
    let isMounted = true;
    settingsAPI
      .get()
      .then((res) => {
        if (isMounted && res.data) {
          setHeroVideoUrl(res.data.heroVideoUrl || DEFAULT_HERO_VIDEO);
          if (res.data.heroVideoSettings) {
            setVideoSettings({ ...DEFAULT_VIDEO_SETTINGS, ...res.data.heroVideoSettings });
          }
        }
      })
      .catch(() => {
        // Use fallback video settings silently
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.defaultMuted = true;
    }
  }, [heroVideoUrl]);

  const videoSrc = (heroVideoUrl && heroVideoUrl.trim()) || DEFAULT_HERO_VIDEO;
  const widthPct = Math.min(100, Math.max(50, Number(videoSettings.widthPct) || 72));
  const zoom = Math.min(1.6, Math.max(0.6, Number(videoSettings.zoom) || 1));
  const posX = Math.min(100, Math.max(0, Number(videoSettings.positionX ?? 50)));
  const posY = Math.min(100, Math.max(0, Number(videoSettings.positionY ?? 50)));

  return (
    <section className="hero hero-video-section" id="about">
      {/* Background Video Only (strictly muted, looping, no fallback image) */}
      <div className="hero-media-bg" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero-bg-video"
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          style={{
            left: `${100 - widthPct}%`,
            width: `${widthPct}%`,
            objectFit: videoSettings.fit === 'contain' ? 'contain' : 'cover',
            objectPosition: `${posX}% ${posY}%`,
            transform: `scale(${zoom})`,
            transformOrigin: `${posX}% ${posY}%`,
          }}
        />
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
