import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';

const SERVICE_CONFIG = {
  society: {
    eyebrow: 'OUR SERVICES',
    title: 'Society Residential Program',
    subtitle:
      'Bringing structured, hands-on robotics, electronics, and STEM innovation clubs directly inside residential communities and apartment townships.',
    highlights: [
      {
        icon: 'fa-solid fa-building',
        title: 'Convenient On-Campus Sessions',
        description: 'Weekend and after-school cohorts hosted right in your residential clubhouse or community hall.',
      },
      {
        icon: 'fa-solid fa-screwdriver-wrench',
        title: 'Plug-and-Play DIY Kits',
        description: 'Students explore electronics, sensors, actuators, and coding with safe hands-on modular hardware.',
      },
      {
        icon: 'fa-solid fa-users',
        title: 'Peer Innovation Community',
        description: 'Neighborhood teams collaborate on mini showcases, challenge days, and competition pathways.',
      },
    ],
    ctaText: 'Start a Society Cohort',
  },
  workshops: {
    eyebrow: 'OUR SERVICES',
    title: 'Online Robotics Workshops',
    subtitle:
      'Interactive live sessions, gamified learning challenges, and guided DIY electronics builds connecting young innovators from anywhere.',
    highlights: [
      {
        icon: 'fa-solid fa-laptop-code',
        title: 'Live Mentor-Led Labs',
        description: 'Real-time demonstrations and code-along hardware debugging led by experienced Robo Guides.',
      },
      {
        icon: 'fa-solid fa-gamepad',
        title: 'Gamified Learning Platform',
        description: 'Structured challenges, milestones, and interactive robotics concepts built for independent discovery.',
      },
      {
        icon: 'fa-solid fa-box-open',
        title: 'Shipped DIY Robotics Kits',
        description: 'Plug-and-play kits delivered to your doorstep so every student builds real physical circuits at home.',
      },
    ],
    ctaText: 'Join Next Online Workshop',
  },
};

const ServiceDetail = ({ variant = 'society' }) => {
  const content = SERVICE_CONFIG[variant] || SERVICE_CONFIG.society;

  return (
    <div className="page">
      <section className="service-detail-section" style={{ paddingTop: 'clamp(90px, 12vh, 130px)' }}>
        <div className="wrap">
          <div className="service-detail-header">
            <span className="schools-eyebrow">{content.eyebrow}</span>
            <h1>{content.title}</h1>
            <p className="lede">{content.subtitle}</p>
          </div>

          <div className="service-deliverables-grid">
            {content.highlights.map((item) => (
              <div className="service-deliverable-card" key={item.title}>
                <span className="service-deliverable-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>

          <div className="service-detail-cta">
            <Link className="btn" to="/contact" state={{ subject: content.title }}>
              {content.ctaText} &rsaquo;
            </Link>
            <Link className="btn outline" to="/programs">
              Explore All Programs
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ServiceDetail;
