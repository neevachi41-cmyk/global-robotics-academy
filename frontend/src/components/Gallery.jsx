import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { galleryAPI } from '../services/api';
import { DEFAULT_GALLERY_ITEMS } from '../data/defaultGallery';

const Gallery = ({ showAll = true }) => {
  const navigate = useNavigate();
  const [galleryItems, setGalleryItems] = useState(DEFAULT_GALLERY_ITEMS);
  const [visibleCards, setVisibleCards] = useState(new Set());

  const displayedItems = showAll ? galleryItems : galleryItems.slice(0, 3);

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  useEffect(() => {
    if (displayedItems.length > 0) {
      return setupScrollAnimation();
    }
  }, [galleryItems, showAll]);

  const setupScrollAnimation = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index, 10);
            setTimeout(() => {
              setVisibleCards((prev) => new Set([...prev, index]));
            }, (index % 3) * 70);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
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
        <div className="gallery-top">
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
          {displayedItems.map((item, index) => (
            <div className={`gallery-card ${visibleCards.has(index) ? 'visible' : ''}`} key={item._id || index} data-index={index}>
              <div
                className="gallery-thumb"
                style={{
                  height: 'clamp(180px, 24vh, 220px)',
                  background: 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)',
                  position: 'relative',
                  borderRadius: '12px 12px 0 0',
                  overflow: 'hidden',
                  flexShrink: 0,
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
                  GRA / {String(index + 1).padStart(2, '0')}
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

        {!showAll && galleryItems.length > 3 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
            <button className="see-more-btn" onClick={() => navigate('/impact')}>
              See More
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Gallery;
