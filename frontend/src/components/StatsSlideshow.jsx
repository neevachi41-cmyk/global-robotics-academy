import React from 'react';
import { DEFAULT_MOMENTUM_SLIDES } from '../data/defaultSlides';
import { useSlideshow } from '../hooks/useSlideshow';

const StatsSlideshow = () => {
  const { slides, current } = useSlideshow('momentum', DEFAULT_MOMENTUM_SLIDES);

  return (
    <div className="slideshow-container" style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div className="slideshow-frame" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <div className="stage-outer" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <div className="diamond" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div className="stage" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
              {slides.map((slide, index) => (
                <div
                  key={slide._id || slide.imageUrl || index}
                  className={`slide ${index === current ? 'active' : ''}`}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: index === current ? 1 : 0
                  }}
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.alt || slide.title || `Stats Image ${index + 1}`}
                    style={{ objectFit: 'cover', width: '100%', height: '100%' }}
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

export default StatsSlideshow;
