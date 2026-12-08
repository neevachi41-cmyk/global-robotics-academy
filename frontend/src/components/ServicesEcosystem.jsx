import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const SERVICES = [
  {
    id: 'society',
    title: 'Society Residential Program',
    to: '/society-program',
    positionClass: 'service-pos-top',
    delayMs: 1120,
    icon: (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
        <circle cx="48" cy="11" r="4" fill="#f59e0b" />
        <rect x="8" y="20" width="16" height="34" rx="2" fill="#0f2942" />
        <rect x="26" y="13" width="16" height="41" rx="2" fill="#1e3a5f" />
        <rect x="44" y="23" width="13" height="31" rx="2" fill="#0f2942" />
        <rect x="11" y="24" width="4" height="4" fill="#fbbf24" />
        <rect x="17" y="24" width="4" height="4" fill="#fbbf24" />
        <rect x="11" y="31" width="4" height="4" fill="#38bdf8" />
        <rect x="17" y="31" width="4" height="4" fill="#38bdf8" />
        <rect x="29" y="18" width="4" height="4" fill="#38bdf8" />
        <rect x="35" y="18" width="4" height="4" fill="#fbbf24" />
        <rect x="29" y="25" width="4" height="4" fill="#fbbf24" />
        <rect x="35" y="25" width="4" height="4" fill="#38bdf8" />
        <rect x="47" y="27" width="3" height="3" fill="#fbbf24" />
        <rect x="52" y="27" width="3" height="3" fill="#38bdf8" />
        <rect x="47" y="33" width="3" height="3" fill="#38bdf8" />
        <rect x="52" y="33" width="3" height="3" fill="#fbbf24" />
        <rect x="27" y="38" width="14" height="12" rx="3" fill="#e86c2c" />
        <circle cx="31" cy="43" r="1.8" fill="#ffffff" />
        <circle cx="37" cy="43" r="1.8" fill="#ffffff" />
        <line x1="34" y1="38" x2="34" y2="34" stroke="#0096B9" strokeWidth="2" />
        <circle cx="34" cy="33" r="2" fill="#0096B9" />
      </svg>
    ),
  },
  {
    id: 'competition-training',
    title: 'Competition-Specific Training',
    to: '/competitions',
    positionClass: 'service-pos-mid-left',
    delayMs: 1680,
    icon: (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
        <path d="M12 18h14v7c0 4.5-3.1 8-7 8s-7-3.5-7-8v-7z" fill="#f59e0b" />
        <rect x="17.5" y="33" width="3" height="6" fill="#d97706" />
        <rect x="13" y="39" width="12" height="3" rx="1.5" fill="#0f2942" />
        <rect x="12" y="45" width="14" height="10" rx="2.5" fill="#1e3a5f" />
        <circle cx="16.5" cy="49.5" r="1.5" fill="#fbbf24" />
        <circle cx="21.5" cy="49.5" r="1.5" fill="#fbbf24" />
        <circle cx="43" cy="31" r="15" fill="#ffffff" stroke="#0f2942" strokeWidth="3.5" />
        <circle cx="43" cy="31" r="10" fill="#ffffff" stroke="#0096B9" strokeWidth="3" />
        <circle cx="43" cy="31" r="5" fill="#e86c2c" />
        <line x1="43" y1="31" x2="57" y2="17" stroke="#0f2942" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="57,17 51,17 57,23" fill="#e86c2c" />
      </svg>
    ),
  },
  {
    id: 'online-workshops',
    title: 'Online Robotics Workshops',
    to: '/online-workshops',
    positionClass: 'service-pos-mid-right',
    delayMs: 1820,
    icon: (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
        <rect x="10" y="16" width="44" height="29" rx="3" fill="#0f2942" />
        <rect x="13.5" y="19.5" width="37" height="22" rx="1.5" fill="#e0f2fe" />
        <path d="M5 47h54l-4 5H9l-4-5z" fill="#1e3a5f" />
        <rect x="26" y="27" width="12" height="10" rx="2" fill="#0096B9" />
        <rect x="28" y="22" width="8" height="5" rx="1.5" fill="#0f2942" />
        <circle cx="30" cy="24.5" r="1" fill="#ffffff" />
        <circle cx="34" cy="24.5" r="1" fill="#ffffff" />
        <circle cx="48" cy="14" r="6" fill="#e86c2c" />
        <polygon points="46.5,11.5 51,14 46.5,16.5" fill="#ffffff" />
        <circle cx="11" cy="23" r="2.2" fill="#0096B9" />
      </svg>
    ),
  },
  {
    id: 'guidance',
    title: '1:1 Robotics Classes',
    to: '/guidance',
    positionClass: 'service-pos-bot-left',
    delayMs: 2380,
    icon: (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
        <rect x="21" y="12" width="22" height="12" rx="4" fill="#ffffff" stroke="#0f2942" strokeWidth="2.5" />
        <circle cx="27" cy="18" r="1.4" fill="#0f2942" />
        <circle cx="32" cy="18" r="1.4" fill="#0f2942" />
        <circle cx="37" cy="18" r="1.4" fill="#0f2942" />
        <circle cx="16" cy="31" r="4.5" fill="#e86c2c" />
        <path d="M10 43c0-3.5 2.7-6 6-6s6 2.5 6 6v9H10v-9z" fill="#0f2942" />
        <circle cx="48" cy="31" r="4.5" fill="#e86c2c" />
        <path d="M42 43c0-3.5 2.7-6 6-6s6 2.5 6 6v9H42v-9z" fill="#1e3a5f" />
        <rect x="27" y="34" width="10" height="9" rx="2" fill="#fbbf24" stroke="#0f2942" strokeWidth="1.5" />
        <rect x="8" y="44" width="48" height="3.5" rx="1.5" fill="#0096B9" />
      </svg>
    ),
  },
  {
    id: 'campus-management',
    title: 'Competition Management on Campus',
    to: '/schools-colleges',
    positionClass: 'service-pos-bot-right',
    delayMs: 2540,
    icon: (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
        <rect x="22" y="11" width="20" height="8" rx="1.5" fill="#0f2942" />
        <text x="32" y="17" textAnchor="middle" fill="#fbbf24" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
          3 : 2
        </text>
        <polygon points="16,23 48,23 55,46 9,46" fill="#0096B9" stroke="#0f2942" strokeWidth="2.5" />
        <line x1="32" y1="23" x2="32" y2="46" stroke="#ffffff" strokeWidth="1.8" strokeDasharray="3 2" />
        <circle cx="32" cy="34.5" r="4.5" fill="none" stroke="#ffffff" strokeWidth="1.8" />
        <rect x="19" y="30" width="7" height="8" rx="1.5" fill="#fbbf24" />
        <rect x="38" y="30" width="7" height="8" rx="1.5" fill="#e86c2c" />
        <polygon points="10,16 17,18 10,21" fill="#0096B9" />
        <line x1="10" y1="15" x2="10" y2="26" stroke="#0f2942" strokeWidth="2" />
        <polygon points="54,16 47,18 54,21" fill="#e86c2c" />
        <line x1="54" y1="15" x2="54" y2="26" stroke="#0f2942" strokeWidth="2" />
      </svg>
    ),
  },
];

const BRANCHES = [
  {
    id: 'top',
    path: 'M 550 205 L 550 152',
    endX: 550,
    endY: 146,
    lineClass: 'line-top',
    dotClass: 'dot-top',
    botBegin: '0.72s',
    pulseBegin: '3.0s',
    accent: '#0096B9',
  },
  {
    id: 'mid-left',
    path: 'M 428 310 L 340 310 L 340 212 L 292 212',
    endX: 286,
    endY: 212,
    lineClass: 'line-mid-left',
    dotClass: 'dot-mid-left',
    botBegin: '1.22s',
    pulseBegin: '3.4s',
    accent: '#e86c2c',
  },
  {
    id: 'mid-right',
    path: 'M 672 310 L 760 310 L 760 212 L 808 212',
    endX: 814,
    endY: 212,
    lineClass: 'line-mid-right',
    dotClass: 'dot-mid-right',
    botBegin: '1.36s',
    pulseBegin: '3.6s',
    accent: '#e86c2c',
  },
  {
    id: 'bot-left',
    path: 'M 452 378 L 395 378 L 395 418',
    endX: 395,
    endY: 424,
    lineClass: 'line-bot-left',
    dotClass: 'dot-bot-left',
    botBegin: '1.92s',
    pulseBegin: '3.8s',
    accent: '#0096B9',
  },
  {
    id: 'bot-right',
    path: 'M 648 378 L 705 378 L 705 418',
    endX: 705,
    endY: 424,
    lineClass: 'line-bot-right',
    dotClass: 'dot-bot-right',
    botBegin: '2.08s',
    pulseBegin: '4.0s',
    accent: '#0096B9',
  },
];

const ServicesEcosystem = () => {
  const stageRef = useRef(null);
  const [isEntered, setIsEntered] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="services-ecosystem-section" id="services">
      {/* Subtle corner blobs matching reference motion video */}
      <div className="services-blob services-blob-tl" aria-hidden="true" />
      <div className="services-blob services-blob-br" aria-hidden="true" />

      <div className="wrap">
        <div className="services-header">
          <span className="services-eyebrow">OUR SERVICES</span>
          <h2>Our Services</h2>
          <p className="lede">One ecosystem. Every way to learn, build &amp; compete.</p>
        </div>

        {/* Desktop Hub-and-Spoke Ecosystem Graphic */}
        <div ref={stageRef} className={`services-hub-stage ${isEntered ? 'is-entered' : ''}`}>
          {/* Circuit / Spoke Connector Lines + Mini-Bot Runners + Live Signal Pulses */}
          {isEntered && (
            <svg
              className="services-connectors-svg"
              viewBox="0 0 1100 620"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {BRANCHES.map((branch) => (
                <g key={branch.id}>
                  <path
                    className={`services-connector-line ${branch.lineClass}`}
                    d={branch.path}
                    fill="none"
                    stroke="#93c5fd"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    className={`services-connector-dot ${branch.dotClass}`}
                    cx={branch.endX}
                    cy={branch.endY}
                    r="5.5"
                    fill="#ffffff"
                    stroke={branch.accent}
                    strokeWidth="2.5"
                  />

                  {/* Mini-bot riding along the circuit line on entry */}
                  <g opacity="0">
                    <animateMotion
                      path={branch.path}
                      dur="0.52s"
                      begin={branch.botBegin}
                      fill="freeze"
                    />
                    <animate
                      attributeName="opacity"
                      values="0;1;1;0"
                      keyTimes="0;0.15;0.85;1"
                      dur="0.54s"
                      begin={branch.botBegin}
                      fill="freeze"
                    />
                    <rect x="-12" y="-10" width="24" height="20" rx="5" fill="#0f2942" stroke="#38bdf8" strokeWidth="1.5" />
                    <circle cx="-4" cy="-1" r="2.2" fill="#38bdf8" />
                    <circle cx="4" cy="-1" r="2.2" fill="#fbbf24" />
                    <rect x="-6" y="4" width="12" height="2.5" rx="1" fill="#e86c2c" />
                  </g>

                  {/* Continuous ambient signal pulse along circuit after reveal */}
                  <circle r="4" fill={branch.accent} opacity="0">
                    <animateMotion
                      path={branch.path}
                      dur="2.2s"
                      begin={branch.pulseBegin}
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0;0.9;0.9;0"
                      keyTimes="0;0.15;0.8;1"
                      dur="2.2s"
                      begin={branch.pulseBegin}
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              ))}
            </svg>
          )}

          {/* Center Brand Hub with Dashed Rotating Outer Ring */}
          <div className="services-center-hub">
            <div className="services-hub-ring">
              <div className="services-hub-dashed-ring" aria-hidden="true" />
              <div className="services-hub-circle">
                <img src="/logo.png" alt="Global Robotics Academy" />
              </div>
            </div>
          </div>

          {/* 5 Clickable Service Cards */}
          {SERVICES.map((service) => (
            <Link
              key={service.id}
              to={service.to}
              className={`service-hub-card ${service.positionClass}`}
              style={{ '--service-delay': `${service.delayMs}ms` }}
            >
              <div className="service-hub-icon">{service.icon}</div>
              <h4>{service.title}</h4>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesEcosystem;
