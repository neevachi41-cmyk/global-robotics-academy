import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { servicesAPI } from '../services/api';
import { DEFAULT_SERVICES } from '../data/defaultServices';

const HUB_SLOTS = [
  'service-pos-top',
  'service-pos-mid-left',
  'service-pos-mid-right',
  'service-pos-bot-left',
  'service-pos-bot-right',
];

const BRANCHES = [
  {
    id: 'top',
    slot: 'service-pos-top',
    path: 'M 550 205 L 550 152',
    endX: 550,
    endY: 146,
    lineClass: 'line-top',
    dotClass: 'dot-top',
    botBegin: '2.0s',
    pulseBegin: '5.2s',
    accent: '#0096B9',
  },
  {
    id: 'mid-left',
    slot: 'service-pos-mid-left',
    path: 'M 428 310 L 340 310 L 340 212 L 292 212',
    endX: 286,
    endY: 212,
    lineClass: 'line-mid-left',
    dotClass: 'dot-mid-left',
    botBegin: '2.0s',
    pulseBegin: '5.2s',
    accent: '#e86c2c',
  },
  {
    id: 'mid-right',
    slot: 'service-pos-mid-right',
    path: 'M 672 310 L 760 310 L 760 212 L 808 212',
    endX: 814,
    endY: 212,
    lineClass: 'line-mid-right',
    dotClass: 'dot-mid-right',
    botBegin: '2.0s',
    pulseBegin: '5.2s',
    accent: '#e86c2c',
  },
  {
    id: 'bot-left',
    slot: 'service-pos-bot-left',
    path: 'M 452 378 L 395 378 L 395 418',
    endX: 395,
    endY: 424,
    lineClass: 'line-bot-left',
    dotClass: 'dot-bot-left',
    botBegin: '2.0s',
    pulseBegin: '5.2s',
    accent: '#0096B9',
  },
  {
    id: 'bot-right',
    slot: 'service-pos-bot-right',
    path: 'M 648 378 L 705 378 L 705 418',
    endX: 705,
    endY: 424,
    lineClass: 'line-bot-right',
    dotClass: 'dot-bot-right',
    botBegin: '2.0s',
    pulseBegin: '5.2s',
    accent: '#0096B9',
  },
];

const isExternalUrl = (url = '') => /^(https?:\/\/|mailto:|tel:)/i.test(url);

const ServicesEcosystem = () => {
  const stageRef = useRef(null);
  const [isEntered, setIsEntered] = useState(false);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    let mounted = true;
    servicesAPI
      .getAll()
      .then((res) => {
        if (mounted && Array.isArray(res.data)) {
          setServices(res.data);
        }
      })
      .catch(() => {
        // Keep DEFAULT_SERVICES fallback if API is unreachable
      });

    return () => {
      mounted = false;
    };
  }, []);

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

  const { hubCards, overflowCards, activeBranches } = useMemo(() => {
    const activeList = services.filter((item) => item && item.isActive !== false);
    const usedSlots = new Set();
    const assigned = new Array(activeList.length).fill(null);

    // First honor explicit valid non-duplicate hub slot assignments
    activeList.forEach((item, idx) => {
      if (item.positionClass && HUB_SLOTS.includes(item.positionClass) && !usedSlots.has(item.positionClass)) {
        usedSlots.add(item.positionClass);
        assigned[idx] = item.positionClass;
      }
    });

    // Assign remaining items up to 5 hub slots in order
    activeList.forEach((item, idx) => {
      if (assigned[idx]) return;
      const availableSlot = HUB_SLOTS.find((slot) => !usedSlots.has(slot));
      if (availableSlot) {
        usedSlots.add(availableSlot);
        assigned[idx] = availableSlot;
      }
    });

    const primary = [];
    const extra = [];

    activeList.forEach((item, idx) => {
      if (assigned[idx]) {
        primary.push({ ...item, resolvedPositionClass: assigned[idx] });
      } else {
        extra.push(item);
      }
    });

    const branches = BRANCHES.filter((branch) => usedSlots.has(branch.slot));

    return {
      hubCards: primary,
      overflowCards: extra,
      activeBranches: branches,
    };
  }, [services]);

  const renderCardContent = (service, cardKey) => {
    const rawImg = typeof service.image === 'string' ? service.image.trim() : '';
    const imgFailKey = `${cardKey}:${rawImg}`;
    const hasValidImage = Boolean(rawImg) && !failedImages[imgFailKey];
    const isVectorIcon = rawImg.startsWith('data:image/svg+xml');

    return (
      <>
        {service.subtitle && (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: '999px',
              background: '#e0f2fe',
              color: '#0096B9',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {service.subtitle}
          </span>
        )}

        {hasValidImage && (
          <div className="service-hub-icon">
            <img
              src={rawImg}
              alt={service.title}
              onError={() =>
                setFailedImages((prev) => ({
                  ...prev,
                  [imgFailKey]: true,
                }))
              }
              style={
                isVectorIcon
                  ? {
                      width: 'clamp(32px, 4.2vw, 52px)',
                      height: 'clamp(32px, 4.2vw, 52px)',
                      objectFit: 'contain',
                      display: 'block',
                    }
                  : {
                      width: 'clamp(44px, 5.2vw, 68px)',
                      height: 'clamp(44px, 5.2vw, 68px)',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      borderRadius: '8px',
                      display: 'block',
                    }
              }
            />
          </div>
        )}

        <h4>{service.title}</h4>

        {service.description && (
          <p
            style={{
              margin: 0,
              fontSize: 'clamp(10.5px, 0.9vw, 12px)',
              color: '#5a6067',
              lineHeight: 1.35,
            }}
          >
            {service.description}
          </p>
        )}

        {Array.isArray(service.bullets) && service.bullets.length > 0 && (
          <ul
            style={{
              listStyle: 'none',
              margin: '2px 0 0',
              padding: 0,
              fontSize: '11px',
              color: '#475569',
              lineHeight: 1.35,
            }}
          >
            {service.bullets.slice(0, 3).map((point, idx) => (
              <li key={idx}>• {point}</li>
            ))}
          </ul>
        )}

        {service.ctaText && <span className="service-hub-link">{service.ctaText}</span>}
      </>
    );
  };

  const renderCardElement = (service, cardKey, className, inlineStyle) => {
    const targetLink = service.link || service.to || '/programs';
    if (isExternalUrl(targetLink)) {
      return (
        <a
          key={cardKey}
          href={targetLink}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
          style={inlineStyle}
        >
          {renderCardContent(service, cardKey)}
        </a>
      );
    }

    return (
      <Link key={cardKey} to={targetLink} className={className} style={inlineStyle}>
        {renderCardContent(service, cardKey)}
      </Link>
    );
  };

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
          {isEntered && activeBranches.length > 0 && (
            <svg
              className="services-connectors-svg"
              viewBox="0 0 1100 620"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {activeBranches.map((branch) => (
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
                      dur="1.5s"
                      begin={branch.botBegin}
                      fill="freeze"
                    />
                    <animate
                      attributeName="opacity"
                      values="0;1;1;0"
                      keyTimes="0;0.15;0.85;1"
                      dur="1.55s"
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
                      dur="7s"
                      begin={branch.pulseBegin}
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0;0.9;0.9;0"
                      keyTimes="0;0.15;0.8;1"
                      dur="7s"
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

          {/* Hub Service Cards */}
          {hubCards.map((service, index) => {
            const cardKey = service._id || service.slug || `hub-${index}`;
            const delayMs = service.delayMs ?? 3600;
            return renderCardElement(
              service,
              cardKey,
              `service-hub-card ${service.resolvedPositionClass}`,
              { '--service-delay': `${delayMs}ms` }
            );
          })}
        </div>

        {/* Additional Service Cards if more than 5 boxes are added in Admin */}
        {overflowCards.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 240px))',
              justifyContent: 'center',
              gap: '20px',
              marginTop: '28px',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {overflowCards.map((service, index) => {
              const cardKey = service._id || service.slug || `extra-${index}`;
              return renderCardElement(service, cardKey, 'service-hub-card', {
                position: 'static',
                width: '100%',
                opacity: 1,
                transform: 'none',
                transition: 'box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease',
              });
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesEcosystem;
