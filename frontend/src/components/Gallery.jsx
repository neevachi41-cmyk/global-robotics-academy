import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { galleryAPI } from '../services/api';
import { DEFAULT_GALLERY_ITEMS } from '../data/defaultGallery';

const CATEGORY_ORDER = [
  'Team Activities',
  'Robot Testing',
  'Achievements',
  'Event Management',
  'Online Workshop',
];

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

  const renderCard = (item, globalIndex) => (
    <div
      className={`gallery-card ${visibleCards.has(globalIndex) ? 'visible' : ''}`}
      key={item._id || `${item.title}-${globalIndex}`}
      data-index={globalIndex}
    >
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
          GRA / {String(globalIndex + 1).padStart(2, '0')}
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
  );

  // Build ordered category groups when showing full gallery / Our Impact page
  const groupedSections = (() => {
    if (!showAll) return [];
    let runningIndex = 0;
    const sections = [];

    CATEGORY_ORDER.forEach((category) => {
      const items = galleryItems.filter(
        (item) => String(item.category || '').toLowerCase() === category.toLowerCase()
      );
      if (items.length > 0) {
        sections.push({
          category,
          items: items.map((item) => ({ item, globalIndex: runningIndex++ })),
        });
      }
    });

    const knownSet = new Set(CATEGORY_ORDER.map((c) => c.toLowerCase()));
    const remaining = galleryItems.filter(
      (item) => !knownSet.has(String(item.category || '').toLowerCase())
    );
    if (remaining.length > 0) {
      sections.push({
        category: 'More Highlights',
        items: remaining.map((item) => ({ item, globalIndex: runningIndex++ })),
      });
    }

    return sections;
  })();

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

        {showAll ? (
          <div className="gallery-categories-stack">
            {groupedSections.map((section) => (
              <div className="gallery-category-group" key={section.category}>
                <div className="gallery-category-header">
                  <h3>{section.category}</h3>
                </div>
                <div className="gallery-grid">
                  {section.items.map(({ item, globalIndex }) =>
                    renderCard(item, globalIndex)
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="gallery-grid">
            {displayedItems.map((item, index) => renderCard(item, index))}
          </div>
        )}

        {!showAll && galleryItems.length > 3 && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '8px' }}>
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
