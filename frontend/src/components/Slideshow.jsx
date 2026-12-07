import React from 'react';
import { DEFAULT_HERO_SLIDES } from '../data/defaultSlides';
import { useSlideshow } from '../hooks/useSlideshow';

const Slideshow = () => {
  const { slides, current } = useSlideshow('hero', DEFAULT_HERO_SLIDES);

  return (
    <div className="slideshow-container">
      <div className="slideshow-frame">
        <div className="stage-outer">
          <div className="diamond">
            <div className="stage">
              {slides.map((slide, index) => (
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
