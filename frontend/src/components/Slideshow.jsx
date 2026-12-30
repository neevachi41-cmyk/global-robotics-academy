import React from 'react';
import { DEFAULT_HERO_SLIDES } from '../data/defaultSlides';
import { useSlideshow } from '../hooks/useSlideshow';

const Slideshow = () => {
  const { slides, current } = useSlideshow('hero', DEFAULT_HERO_SLIDES);
  const visibleSlides = (slides || []).filter(
    (s) => s?.imageUrl && !/^\/?robot_image_\d+\.webp$/i.test(s.imageUrl)
  );

  if (visibleSlides.length === 0) {
    return null;
  }

  return (
    <div className="slideshow-container">
      <div className="slideshow-frame">
        <div className="stage-outer">
          <div className="diamond">
            <div className="stage">
              {visibleSlides.map((slide, index) => (
                <div
                  key={slide._id || slide.imageUrl || index}
                  className={`slide ${index === current ? 'active' : ''}`}
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.alt || slide.title || `Robot Competition ${index + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Slideshow;
