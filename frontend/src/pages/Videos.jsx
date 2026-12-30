import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Footer from '../components/Footer.jsx';
import { testimonialsAPI } from '../services/api';

function parseVideoUrl(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;

  const iframeSrcMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  const url = iframeSrcMatch?.[1]?.trim() || trimmed;

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch?.[1]) {
    return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  return { kind: 'video', src: url };
}

const FEATURED_REEL = {
  id: 'gra-workshops-reel',
  title: 'Hands-on robotics workshops & competition prep reel',
  category: 'Workshops & Arenas',
  description:
    'Watch students wire sensors, calibrate autonomous bots, and test competition prototypes across GRA labs and campus arenas.',
  videoUrl: '/Mix workshops reel.mp4',
};

const Videos = () => {
  const [testimonialVideos, setTestimonialVideos] = useState([]);

  useEffect(() => {
    let active = true;
    testimonialsAPI
      .getAll()
      .then((res) => {
        if (!active || !Array.isArray(res.data)) return;
        const withVideos = res.data
          .filter((item) => item?.videoUrl && String(item.videoUrl).trim())
          .map((item, idx) => ({
            id: item._id || `review-video-${idx}`,
            title: `${item.name || 'GRA Community'}${item.role ? ` — ${item.role}` : ''}`,
            category: 'Student & Parent Story',
            description: item.quote || 'Experience with Global Robotics Academy.',
            videoUrl: item.videoUrl,
          }));
        setTestimonialVideos(withVideos);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const allVideos = useMemo(() => [FEATURED_REEL, ...testimonialVideos], [testimonialVideos]);

  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow="VIDEO SHOWCASE"
        title="See GRA workshops and robotics arenas in motion."
        subtitle="Watch highlights from hands-on lab sessions, student builds, and stories from our partner community."
      />

      <section className="gra-videos-section">
        <div className="wrap">
          <div className="gra-videos-grid">
            {allVideos.map((vid) => {
              const parsed = parseVideoUrl(vid.videoUrl);
              if (!parsed) return null;
              return (
                <article key={vid.id} className="gra-video-card">
                  <div className="gra-video-player-wrap">
                    {parsed.kind === 'iframe' ? (
                      <iframe
                        src={parsed.src}
                        title={vid.title}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    ) : (
                      <video src={parsed.src} controls playsInline preload="metadata" />
                    )}
                  </div>
                  <div className="gra-video-card-body">
                    <span className="gra-video-kicker">{vid.category}</span>
                    <h2>{vid.title}</h2>
                    <p>{vid.description}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="gra-videos-cta-bar">
            <div>
              <h3>Explore photos, achievements &amp; upcoming workshops</h3>
              <p>See competition moments in our gallery or book a free 1:1 robotics demo class.</p>
            </div>
            <div className="gra-videos-cta-actions">
              <Link className="btn" to="/guidance">Book Free Demo ↗</Link>
              <Link className="btn outline" to="/gallery">View Photo Gallery ↗</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Videos;
