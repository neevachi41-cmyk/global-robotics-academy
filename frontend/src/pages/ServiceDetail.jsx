import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import Footer from '../components/Footer.jsx';

const SERVICE_CONFIG = {
  society: {
    eyebrow: 'OUR SERVICES',
    title: 'Society Residential Program',
    subtitle:
      'Bringing structured, hands-on robotics, electronics, and STEM innovation clubs directly inside residential communities and apartment townships.',
    photo: '/1796717622471.webp',
    photoAlt: 'Students participating in a GRA society robotics workshop',
    fee: 'Free Trial Available',
    schedule: 'Weekend & After-School Batches (Monthly / Quarterly)',
    ageGroup: 'Ages 8+',
    programLink: '/programs/society-residential-program',
    highlights: [
      {
        icon: 'fa-solid fa-building',
        title: 'Convenient sessions in your society',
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
    faqs: [
      {
        q: 'What space does a housing society need to host batches?',
        a: 'Any quiet clubhouse room, community hall, or covered activity area with tables and chairs for 10–20 students.',
      },
      {
        q: 'Do parents need to buy hardware kits separately for the trial?',
        a: 'No. GRA mentors bring all plug-and-play kits, sensors, and laptop tools for the free trial and workshop sessions.',
      },
      {
        q: 'How are students grouped?',
        a: 'Students are grouped into age-appropriate batches (8–10 yrs and 11–16 yrs) so everyone builds at the right pace.',
      },
    ],
    ctaText: 'Book a Free Society Trial',
    ctaLink: '/partner-with-us#partnership-form',
    ctaState: {
      preselectedCategory: 'Housing Society',
      preselectedService: 'Residential Society Robotics Club',
      scrollToForm: true,
    },
  },
  workshops: {
    eyebrow: 'OUR SERVICES',
    title: 'Online Robotics Workshops',
    subtitle:
      'Interactive live sessions, gamified learning challenges, and guided DIY electronics builds connecting young innovators from anywhere.',
    photo: '/1796717622311.webp',
    photoAlt: 'Students assembling circuits and microcontrollers in a workshop',
    fee: 'Starts at ₹1,999',
    schedule: '1-Week & 2-Week Live Online Cohorts',
    ageGroup: 'Ages 8–18+',
    programLink: '/programs#online-courses',
    highlights: [
      {
        icon: 'fa-solid fa-laptop-code',
        title: 'Live Mentor-Led Labs',
        description: 'Real-time demonstrations and code-along hardware debugging led by experienced Robo Gurus.',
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
    faqs: [
      {
        q: 'Are the online robotics workshops live or pre-recorded?',
        a: 'All GRA online workshops are live and interactive with dedicated Robo Gurus guiding circuit builds and code debugging in real time.',
      },
      {
        q: 'What hardware or computer setup is required?',
        a: 'A laptop or desktop with internet access. Hardware kit details and delivery timelines are shared upon batch selection.',
      },
      {
        q: 'Do students get a certificate upon finishing?',
        a: 'Yes, every student receives an official Global Robotics Academy completion certificate after presenting their final project.',
      },
    ],
    ctaText: 'Explore Online Workshops',
    ctaLink: '/programs',
    ctaState: undefined,
  },
};

const ServiceDetail = ({ variant = 'society' }) => {
  const content = SERVICE_CONFIG[variant] || SERVICE_CONFIG.society;
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow={content.eyebrow}
        title={content.title}
        subtitle={content.subtitle}
      />

      <section className="service-detail-section">
        <div className="wrap">
          <div className="service-overview-grid">
            <div className="service-overview-media">
              <img
                src={content.photo}
                alt={content.photoAlt}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="service-overview-meta-card">
              <div className="service-meta-row">
                <div>
                  <span className="service-meta-label">Program Fee</span>
                  <strong className="service-meta-val">{content.fee}</strong>
                </div>
                <div>
                  <span className="service-meta-label">Schedule</span>
                  <strong className="service-meta-val">{content.schedule}</strong>
                </div>
                <div>
                  <span className="service-meta-label">Eligibility</span>
                  <strong className="service-meta-val">{content.ageGroup}</strong>
                </div>
              </div>

              <div className="service-detail-cta">
                <Link className="btn" to={content.ctaLink} state={content.ctaState}>
                  {content.ctaText} ↗
                </Link>
                <Link className="btn outline" to={content.programLink}>
                  View Full Curriculum ↗
                </Link>
              </div>
            </div>
          </div>

          <div className="service-deliverables-grid" style={{ marginTop: '40px' }}>
            {content.highlights.map((item) => (
              <div className="service-deliverable-card" key={item.title}>
                <span className="service-deliverable-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>

          <div className="service-faq-wrap">
            <h2>Frequently asked questions</h2>
            <div className="cd-accordion-list">
              {content.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <article key={faq.q} className={`cd-accordion-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="cd-accordion-trigger"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                    >
                      <h3 className="cd-faq-question">{faq.q}</h3>
                      <span className="cd-accordion-chevron" aria-hidden="true">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="cd-accordion-panel">
                        <p className="cd-faq-answer">{faq.a}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ServiceDetail;
