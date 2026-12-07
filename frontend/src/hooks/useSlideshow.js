import { useEffect, useState } from 'react';
import { slidesAPI } from '../services/api';

/**
 * Shared slideshow hook that fetches section slides from the backend API
 * with fallback to static defaults and handles auto-advance.
 */
export function useSlideshow(section, fallbackSlides, intervalMs = 3200) {
  const [slides, setSlides] = useState(fallbackSlides);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadSlides = async () => {
      try {
        const response = await slidesAPI.getBySection(section);
        if (isMounted && Array.isArray(response.data) && response.data.length > 0) {
          setSlides(response.data);
          setCurrent(0);
        }
      } catch (error) {
        console.error(`Error fetching ${section} slides:`, error);
      }
    };

    loadSlides();
    return () => {
      isMounted = false;
    };
  }, [section]);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [slides.length, intervalMs]);

  return { slides, current };
}
