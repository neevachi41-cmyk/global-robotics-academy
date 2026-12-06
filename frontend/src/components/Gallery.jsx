import React, { useEffect, useState } from 'react';
import { galleryAPI } from '../services/api';

const DEFAULT_GALLERY_ITEMS = [
  {
    title: 'ROBOTICS ARENA',
    description: 'Students practicing on competition-grade robotics arenas with real challenges.',
    category: 'TRAINING',
    imageUrl: '/20261004_184340.jpg.jpeg',
  },
  {
    title: 'TEAM WORK',
    description: 'Collaborative problem-solving and team building during robotics training sessions.',
    category: 'TEAM ACTIVITIES',
    imageUrl: '/ChatGPT Image Sep 9, 2026, 11_51_14 PM.png',
  },
  {
    title: 'TEST & OPTIMIZE',
    description: 'Systematic testing and optimization of robots for competition performance.',
    category: 'ROBOT TESTING',
    imageUrl: '/WhatsApp Image 2026-10-04 at 21.44.33.jpeg',
  },
];

const Gallery = () => {
  const [galleryItems, setGalleryItems] = useState(DEFAULT_GALLERY_ITEMS);
  const [visibleCards, setVisibleCards] = useState(new Set());

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  useEffect(() => {
    if (galleryItems.length > 0) {
      return setupScrollAnimation();
    }
  }, [galleryItems]);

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

    document.querySelectorAll('.gallery-card').forEach((card) => {
      observer.observe(card);
    });

    return () => observer.disconnect();
  };

  const fetchGalleryItems = async () => {
    try {
      const response = await galleryAPI.getAll();
      if (Array.isArray(response.data) && response.data.length > 0) {
        setGalleryItems(
          response.data.map((item, idx) => ({
            ...item,
            imageUrl: item.imageUrl || DEFAULT_GALLERY_ITEMS[idx % DEFAULT_GALLERY_ITEMS.length].imageUrl,
          }))
        );
      }
    } catch (error) {
      console.error('Error fetching gallery items:', error);
      setGalleryItems(DEFAULT_GALLERY_ITEMS);
    }
  };

  return (
    <section className="gallery" id="gallery">
      <div className="wrap">
        <div className="gallery-top" style={{ textAlign: 'left' }}>
          <div>
            <h2
              style={{
                color: '#12181c',
                fontWeight: '800',
                lineHeight: '1.15',
                marginBottom: 'clamp(16px, 2.5vw, 24px)',
              }}
            >
              See the Teams in Action.
            </h2>
            <p className="lede" style={{ lineHeight: '1.6', color: '#5a6067' }}>
              Training, robot building, testing and competition stories from the academy ecosystem.
            </p>
          </div>
        </div>

        <div className="gallery-grid">
          {galleryItems.map((item, index) => (
            <div className={`gallery-card ${visibleCards.has(index) ? 'visible' : ''}`} key={item._id || index} data-index={index}>
              <div
                className="gallery-thumb"
                style={{
                  height: 'clamp(180px, 24vh, 220px)',
                  background: 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)',
                  position: 'relative',
                  borderRadius: '12px 12px 0 0',
                  overflow: 'hidden',
                }}
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                )}
                <span
                  className="tag"
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'rgba(0, 150, 185, 0.9)',
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    letterSpacing: '0.05em',
                    zIndex: 2,
                  }}
                >
                  GRA / 0{index + 1}
                </span>
              </div>
              <div className="gallery-body">
                <h4
                  style={{
                    color: '#12181c',
                    fontWeight: '800',
                    lineHeight: '1.25',
                    marginBottom: '8px',
                  }}
                >
                  {item.title}
                </h4>
                <p
                  style={{
                    color: '#5a6067',
                    lineHeight: '1.6',
                  }}
                >
                  {item.description}
                </p>
                <span className="cat">{item.category}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
