import React, { useCallback, useEffect, useRef, useState } from 'react';
import { testimonialsAPI } from '../services/api';
import { DEFAULT_TESTIMONIALS } from '../data/defaultTestimonials';
import './Testimonials.css';

function getInitials(name = 'GRA') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function parseVideoMedia(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;

  let url = trimmed;
  const iframeSrcMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  if (iframeSrcMatch && iframeSrcMatch[1]) {
    url = iframeSrcMatch[1].trim();
  }

  if (url.startsWith('data:video/')) {
    return { kind: 'video', src: url };
  }

  // YouTube: watch?v=, youtu.be/, shorts/, embed/, live/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // Vimeo: player.vimeo.com/video/ID or vimeo.com/ID (with optional unlisted hash)
  const vimeoPlayerMatch = url.match(/player\.vimeo\.com\/video\/(\d+)(?:\?.*)?/i);
  if (vimeoPlayerMatch && vimeoPlayerMatch[1]) {
    return {
      kind: 'iframe',
      src: url.startsWith('http') ? url : `https://${url}`,
    };
  }

  const vimeoMatch = url.match(
    /vimeo\.com\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/)?(\d+)(?:\/([A-Za-z0-9]+))?/i
  );
  if (vimeoMatch && vimeoMatch[1]) {
    const hashParam = vimeoMatch[2] ? `?h=${vimeoMatch[2]}` : '';
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}${hashParam}`,
    };
  }

  // Direct .mp4 / .webm / hosted video URL
  return { kind: 'video', src: url };
}

function getVisibleCardsForWidth(width) {
  if (width <= 640) return 1;
  if (width <= 960) return 2;
  return 3;
}

const TestimonialCard = ({ item }) => {
  const videoMedia = parseVideoMedia(item.videoUrl);
  const quoteText = (item.quote || '').trim();

  return (
    <article className="testimonial-card">
      <div className="testimonial-person">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="testimonial-avatar-img"
          />
        ) : (
          <div className="testimonial-avatar-fallback" aria-hidden="true">
            {getInitials(item.name)}
          </div>
        )}
        <div className="testimonial-meta">
          <h4>{item.name}</h4>
          {item.role && <span>{item.role}</span>}
        </div>
      </div>

      {videoMedia && (
        <div className="testimonial-video-frame">
          {videoMedia.kind === 'iframe' ? (
            <iframe
              src={videoMedia.src}
              title={`${item.name} video review`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video
              src={videoMedia.src}
              controls
              playsInline
              preload="metadata"
            />
          )}
        </div>
      )}

      {quoteText && (
        <blockquote className="testimonial-quote">
          &ldquo;{quoteText}&rdquo;
        </blockquote>
      )}
    </article>
  );
};

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [visibleCount, setVisibleCount] = useState(() =>
    typeof window !== 'undefined' ? getVisibleCardsForWidth(window.innerWidth) : 3
  );
  const [currentIndex, setCurrentIndex] = useState(0);

  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    testimonialsAPI
      .getAll()
      .then((res) => {
        if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
          setTestimonials(res.data);
        }
      })
      .catch((error) => {
        console.error('Error fetching testimonials:', error);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getVisibleCardsForWidth(window.innerWidth));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isCarousel = testimonials.length > 3;
  const maxIndex = Math.max(0, testimonials.length - visibleCount);
  const totalStops = maxIndex + 1;

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  const scrollToIndex = useCallback(
    (targetIdx) => {
      const clamped = Math.max(0, Math.min(maxIndex, targetIdx));
      setCurrentIndex(clamped);

      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;

      const targetCard = track.children[clamped];
      if (targetCard) {
        const left = targetCard.offsetLeft - track.offsetLeft;
        viewport.scrollTo({ left, behavior: 'smooth' });
      }
    },
    [maxIndex]
  );

  const handleViewportScroll = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || track.children.length === 0) return;

    const scrollLeft = viewport.scrollLeft;
    if (viewport.scrollWidth - viewport.clientWidth - scrollLeft <= 4) {
      setCurrentIndex(maxIndex);
      return;
    }

    let closestIdx = 0;
    let smallestDiff = Infinity;
    const limit = Math.min(maxIndex, track.children.length - 1);

    for (let i = 0; i <= limit; i += 1) {
      const cardLeft = track.children[i].offsetLeft - track.offsetLeft;
      const diff = Math.abs(cardLeft - scrollLeft);
      if (diff < smallestDiff) {
        smallestDiff = diff;
        closestIdx = i;
      }
    }

    setCurrentIndex(closestIdx);
  }, [maxIndex]);

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="wrap">
        <div className="testimonials-header">
          <span className="testimonials-eyebrow">WHAT PEOPLE SAY</span>
          <h2>Trusted by schools, parents &amp; students.</h2>
        </div>

        {!isCarousel ? (
          <div className="testimonials-grid">
            {testimonials.map((item, idx) => (
              <TestimonialCard key={item._id || idx} item={item} />
            ))}
          </div>
        ) : (
          <div className="testimonials-carousel">
            <div
              className="testimonials-carousel-viewport"
              ref={viewportRef}
              onScroll={handleViewportScroll}
            >
              <div className="testimonials-carousel-track" ref={trackRef}>
                {testimonials.map((item, idx) => (
                  <TestimonialCard key={item._id || idx} item={item} />
                ))}
              </div>
            </div>

            <div className="testimonials-carousel-controls" aria-label="Testimonials navigation">
              <button
                type="button"
                className="testimonials-scroll-btn"
                onClick={() => scrollToIndex(currentIndex - 1)}
                disabled={currentIndex <= 0}
                aria-label="Previous reviews"
              >
                <span className="testimonials-scroll-arrow" aria-hidden="true">
                  ←
                </span>
                <span>Prev</span>
              </button>

              {totalStops > 1 && (
                <div className="testimonials-dots" role="tablist" aria-label="Review pages">
                  {Array.from({ length: totalStops }).map((_, stopIdx) => (
                    <button
                      key={stopIdx}
                      type="button"
                      className={`testimonials-dot ${currentIndex === stopIdx ? 'is-active' : ''}`}
                      onClick={() => scrollToIndex(stopIdx)}
                      aria-label={`Go to review position ${stopIdx + 1}`}
                      aria-selected={currentIndex === stopIdx}
                      role="tab"
                    />
                  ))}
                </div>
              )}

              <button
                type="button"
                className="testimonials-scroll-btn"
                onClick={() => scrollToIndex(currentIndex + 1)}
                disabled={currentIndex >= maxIndex}
                aria-label="Next reviews"
              >
                <span>Next</span>
                <span className="testimonials-scroll-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
