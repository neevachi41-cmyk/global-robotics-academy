import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { settingsAPI } from '../services/api';

const DEFAULT_PARTNER_IMAGES = [
  { title: 'School Robotics Championships', image: '/P 1.jpeg' },
  { title: 'IRC League', image: '/P 2.jpeg' },
  { title: 'Smart India Hackathon – Hardware Edition', image: '/P 3.jpeg' },
  { title: 'ABU Robocon India', image: '/P 4.jpeg' },
];

const PartnerBand = () => {
  const [items, setItems] = useState(DEFAULT_PARTNER_IMAGES);

  useEffect(() => {
    let mounted = true;
    settingsAPI
      .get()
      .then((res) => {
        const list = res.data?.partnerBandImages;
        if (mounted && Array.isArray(list) && list.length > 0) {
          const valid = list.filter((item) => item && item.image);
          if (valid.length > 0) setItems(valid);
        }
      })
      .catch(() => {
        // Keep default images if API is unavailable
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Duplicate the array for seamless infinite scroll
  const doubledItems = [...items, ...items];

  return (
    <section className="partner-band" id="partners" style={{ backgroundColor: '#E3F2FD' }}>
      <style>
        {`
          @keyframes scroll {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }
          .scroll-container {
            animation: scroll 20s linear infinite;
          }
          .scroll-container:hover {
            animation-play-state: paused;
          }
        `}
      </style>
      <div className="wrap">
        <div style={{ textAlign: 'left', marginBottom: 'clamp(24px, 4vw, 44px)' }}>
          <h2
            style={{
              color: '#12181c',
              fontWeight: '800',
              lineHeight: '1.15',
              marginBottom: 'clamp(16px, 2.5vw, 24px)',
            }}
          >
            Build a Competition-Ready
            <br />
            <span className="teal" style={{ color: '#0096B9' }}>
              Robotics Culture.
            </span>
          </h2>
          <Link
            className="btn"
            to="/partner-with-us#partnership-form"
            state={{ scrollToForm: true }}
            style={{
              display: 'inline-flex',
              marginTop: 'clamp(16px, 2.5vw, 20px)',
            }}
          >
            Partner With Us ↗
          </Link>
        </div>

        <div
          style={{
            overflow: 'hidden',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
        >
          <div
            className="scroll-container"
            style={{
              display: 'flex',
              gap: 'clamp(15px, 3vw, 30px)',
              width: 'fit-content',
            }}
          >
            {doubledItems.map((item, index) => (
              <div
                key={`${item.image}-${index}`}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'clamp(8px, 1.5vw, 16px)',
                  padding: 'clamp(12px, 2vw, 20px)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  textAlign: 'center',
                  transition: 'transform 0.3s ease',
                  cursor: 'pointer',
                  flex: '0 0 auto',
                  minWidth: '280px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div
                  style={{
                    width: '240px',
                    height: '150px',
                    borderRadius: 'clamp(8px, 1.5vw, 12px)',
                    overflow: 'hidden',
                    backgroundColor: '#ffffff',
                    padding: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title || 'Robotics Culture'}
                    loading="lazy"
                    decoding="async"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      display: 'block',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnerBand;
