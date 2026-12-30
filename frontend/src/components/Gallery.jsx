import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { galleryAPI } from '../services/api';
import { DEFAULT_GALLERY_ITEMS } from '../data/defaultGallery';

const CATEGORIES = [
  'All',
  'Team Activities',
  'Robot Testing',
  'Achievements',
  'Event Management',
  'Online Workshop',
];

const INITIAL_PAGE_SIZE = 6;

const PARTNER_LOGO_URLS = new Set(['/P 1.jpeg', '/P 2.jpeg', '/P 3.jpeg', '/P 4.jpeg']);

const Gallery = ({ showAll = true }) => {
  const navigate = useNavigate();
  const [galleryItems, setGalleryItems] = useState(DEFAULT_GALLERY_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_PAGE_SIZE);
  const [visibleCards, setVisibleCards] = useState(new Set());
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  const fetchGalleryItems = async () => {
    try {
      const response = await galleryAPI.getAll();
      if (Array.isArray(response.data) && response.data.length > 0) {
        // C23 + C24: Exclude partner logos accidentally placed in gallery and deduplicate image URLs
        const seenImages = new Set();
        const cleaned = [];
        const fallbackPool = DEFAULT_GALLERY_ITEMS.map((d) => d.imageUrl);
        let fallbackCursor = 0;

        response.data.forEach((item) => {
          let img = item.imageUrl || '';
          if (!img || PARTNER_LOGO_URLS.has(img)) {
            img = '';
          }
          if (!img || seenImages.has(img)) {
            while (fallbackCursor < fallbackPool.length && seenImages.has(fallbackPool[fallbackCursor])) {
              fallbackCursor += 1;
            }
            if (fallbackCursor < fallbackPool.length) {
              img = fallbackPool[fallbackCursor];
              fallbackCursor += 1;
            }
          }
          if (img && !seenImages.has(img)) {
            seenImages.add(img);
            cleaned.push({ ...item, imageUrl: img });
          }
        });

        if (cleaned.length > 0) {
          // Ensure first item ("Robotics arena") uses arena photo rather than cropped portrait (C22)
          if (cleaned[0] && String(cleaned[0].title || '').toLowerCase().includes('robotics arena') && cleaned[0].imageUrl.includes('1796717622616')) {
            cleaned[0] = { ...cleaned[0], imageUrl: '/1796717622471.webp' };
          }
          setGalleryItems(cleaned);
        }
      }
    } catch (error) {
      console.error('Error fetching gallery items:', error);
      setGalleryItems(DEFAULT_GALLERY_ITEMS);
    }
  };

  const filteredItems = useMemo(() => {
    if (!showAll) return galleryItems.slice(0, 3);
    if (selectedCategory === 'All') return galleryItems;
    return galleryItems.filter(
      (item) => String(item.category || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [galleryItems, showAll, selectedCategory]);

  const displayedItems = useMemo(() => {
    if (!showAll) return filteredItems;
    return filteredItems.slice(0, visibleLimit);
  }, [filteredItems, showAll, visibleLimit]);

  useEffect(() => {
    if (displayedItems.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index, 10);
            setTimeout(() => {
              setVisibleCards((prev) => new Set([...prev, index]));
            }, (index % 3) * 50);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    document.querySelectorAll('.gallery-card').forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [displayedItems]);

  useEffect(() => {
    if (lightboxIndex < 0) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(-1);
      else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const activeLightboxItem = lightboxIndex >= 0 ? filteredItems[lightboxIndex] : null;

  return (
    <section className="gallery" id="gallery">
      <div className="wrap">
        {!showAll && (
          <div className="gallery-top">
            <div>
              <h2>See the teams in action.</h2>
              <p className="lede">
                Training, robot building, testing and competition stories from the academy ecosystem.
              </p>
            </div>
          </div>
        )}

        {/* C26: Interactive category filter pills replace redundant category tags */}
        {showAll && (
          <div className="gallery-filter-pills" role="tablist" aria-label="Filter gallery by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`gallery-filter-pill ${selectedCategory === cat ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedCategory(cat);
                  setVisibleLimit(INITIAL_PAGE_SIZE);
                  setLightboxIndex(-1);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="gallery-grid">
          {displayedItems.map((item, idx) => (
            <article
              className={`gallery-card gallery-card-clickable ${visibleCards.has(idx) ? 'visible' : ''}`}
              key={item._id || `${item.title}-${idx}`}
              data-index={idx}
            >
              <button
                type="button"
                className="gallery-thumb gallery-thumb-btn"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`View full size photo: ${item.title}`}
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: item.imagePosition || 'center center',
                      display: 'block',
                    }}
                  />
                )}
                <span className="tag">
                  GRA / {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="gallery-zoom-hint" aria-hidden="true">
                  <i className="fa-solid fa-expand"></i>
                </span>
              </button>
              <div className="gallery-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        {/* D3: Load More on full Gallery to avoid 15-screen endless scroll on mobile */}
        {showAll && visibleLimit < filteredItems.length && (
          <div className="gallery-load-more-wrap">
            <button
              type="button"
              className="btn outline"
              onClick={() => setVisibleLimit((prev) => prev + INITIAL_PAGE_SIZE)}
            >
              Load More Photos ({filteredItems.length - visibleLimit} remaining)
            </button>
          </div>
        )}

        {!showAll && galleryItems.length > 3 && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '24px' }}>
            <button type="button" className="see-more-btn" onClick={() => navigate('/gallery')}>
              See More Photos ↗
            </button>
          </div>
        )}
      </div>

      {/* C25: Full-screen Photo Lightbox Viewer */}
      {activeLightboxItem && (
        <div
          className="gra-lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(-1);
          }}
        >
          <button
            type="button"
            className="gra-lightbox-close"
            onClick={() => setLightboxIndex(-1)}
            aria-label="Close photo viewer"
          >
            &times;
          </button>

          {filteredItems.length > 1 && (
            <button
              type="button"
              className="gra-lightbox-nav is-prev"
              onClick={() =>
                setLightboxIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
              }
              aria-label="Previous photo"
            >
              <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
            </button>
          )}

          <div className="gra-lightbox-content">
            <img src={activeLightboxItem.imageUrl} alt={activeLightboxItem.title} />
            <div className="gra-lightbox-caption">
              <h3>{activeLightboxItem.title}</h3>
              {activeLightboxItem.description && <p>{activeLightboxItem.description}</p>}
            </div>
          </div>

          {filteredItems.length > 1 && (
            <button
              type="button"
              className="gra-lightbox-nav is-next"
              onClick={() => setLightboxIndex((prev) => (prev + 1) % filteredItems.length)}
              aria-label="Next photo"
            >
              <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default Gallery;
