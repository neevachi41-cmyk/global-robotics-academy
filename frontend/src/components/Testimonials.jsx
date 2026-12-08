import React, { useEffect, useState } from 'react';
import { testimonialsAPI } from '../services/api';
import { DEFAULT_TESTIMONIALS } from '../data/defaultTestimonials';

function getInitials(name = 'GRA') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);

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

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="wrap">
        <div className="testimonials-header">
          <span className="testimonials-eyebrow">WHAT PEOPLE SAY</span>
          <h2>Trusted by schools, parents &amp; students.</h2>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((item, idx) => (
            <article className="testimonial-card" key={item._id || idx}>
              <div className="testimonial-person">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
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
              <blockquote className="testimonial-quote">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
