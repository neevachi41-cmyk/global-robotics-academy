import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import { contactAPI } from '../services/api';
import SITE from '../config/site';
import './Partnership.css';

const WHO_CAN_PARTNER = [
  {
    icon: 'fa-solid fa-school',
    title: 'Schools (K-12)',
    category: 'School',
    defaultService: 'STEM / Robotics Lab Setup',
    description:
      'CBSE, ICSE, IB, and State Board schools seeking NEP 2020 & ATL-aligned robotics labs, graded curriculum, and inter-school teams.',
    tag: 'Select School Track',
  },
  {
    icon: 'fa-solid fa-graduation-cap',
    title: 'Engineering & Degree Colleges',
    category: 'College / University',
    defaultService: 'Tech-Fest & Competitive Bootcamps',
    description:
      'Universities and polytechnics hosting RoboWars, Drone & Autonomous bootcamps, robotics clubs, and flagship tech-fest arenas.',
    tag: 'Select College Track',
  },
  {
    icon: 'fa-solid fa-building-user',
    title: 'Residential Societies',
    category: 'Housing Society',
    defaultService: 'Residential Society Robotics Club',
    description:
      'Gated communities and RWAs bringing weekend hands-on robotics clubs and free discovery trials right inside their clubhouse.',
    tag: 'Select Society Track',
  },
  {
    icon: 'fa-solid fa-seedling',
    title: 'CSR & Foundations',
    category: 'Corporate / CSR',
    defaultService: 'Corporate CSR & STEM Outreach',
    description:
      'Corporate CSR teams and NGOs funding high-impact STEM innovation labs, teacher enablement, and district showcases.',
    tag: 'Select CSR Track',
  },
  {
    icon: 'fa-solid fa-globe',
    title: 'Event & EdTech Collaborators',
    category: 'Event / Competition Partner',
    defaultService: 'Campus Competition Hosting',
    description:
      'Tournament organisers, EdTech platforms, and robotics mentors collaborating on championships, arenas, and regional centres.',
    tag: 'Select Collaborator Track',
  },
];

const WHY_PARTNER_BENEFITS = [
  {
    icon: 'fa-solid fa-cubes',
    title: 'Standardised Arena & Kits',
    text: 'Plug-and-play DIY kits, competition-grade tracks, and safety-tested hardware engineered in-house.',
  },
  {
    icon: 'fa-solid fa-award',
    title: 'Active Competition Champions',
    text: 'Mentored by engineers and national team builders competing across premier Indian & global leagues.',
  },
  {
    icon: 'fa-solid fa-clipboard-check',
    title: 'Zero Operational Friction',
    text: 'GRA handles syllabus planning, mentor deployment, hardware maintenance, and jury scoring.',
  },
  {
    icon: 'fa-solid fa-earth-asia',
    title: 'National-to-Global Pathway',
    text: 'Direct progression from classroom builds to campus expos, national qualifiers, and international stages.',
  },
];

const PARTNERSHIP_CATEGORIES = [
  'School',
  'College / University',
  'Housing Society',
  'Corporate / CSR',
  'Event / Competition Partner',
  'Mentor / Franchise Collaborator',
];

const SERVICE_OPTIONS = [
  'STEM / Robotics Lab Setup',
  'Year-Round Curriculum & Trainers',
  'Campus Competition Hosting',
  'Residential Society Robotics Club',
  'Tech-Fest & Competitive Bootcamps',
  'Corporate CSR & STEM Outreach',
  'DIY Robotics Kits & Bulk Supply',
  'Faculty Train-the-Trainer (TTT)',
];

const AUDIENCE_SIZES = [
  'Under 50 students / participants',
  '50 – 150 students',
  '150 – 500 students',
  '500 – 1,500 students',
  '1,500+ students / multi-campus',
];

const INITIAL_FORM = {
  organizationName: '',
  partnershipCategory: 'School',
  contactName: '',
  designation: '',
  email: '',
  phone: '',
  cityState: '',
  audienceSize: '',
  details: '',
};

const PartnerWithUs = () => {
  const location = useLocation();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [selectedServices, setSelectedServices] = useState(['STEM / Robotics Lab Setup']);
  const [validationError, setValidationError] = useState('');
  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'

  useEffect(() => {
    const navState = location.state;
    if (navState?.preselectedCategory && PARTNERSHIP_CATEGORIES.includes(navState.preselectedCategory)) {
      setFormData((prev) => ({
        ...prev,
        partnershipCategory: navState.preselectedCategory,
      }));
    }
    if (navState?.preselectedService && SERVICE_OPTIONS.includes(navState.preselectedService)) {
      setSelectedServices([navState.preselectedService]);
    }

    if (navState?.scrollToForm || window.location.hash === '#partnership-form') {
      setTimeout(() => {
        const formEl = document.getElementById('partnership-form');
        if (formEl) {
          formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.state]);

  const scrollToFormWithTrack = (category, service) => {
    if (category) {
      setFormData((prev) => ({ ...prev, partnershipCategory: category }));
    }
    if (service) {
      setSelectedServices((prev) => (prev.includes(service) ? prev : [service, ...prev]));
    }
    const formEl = document.getElementById('partnership-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (validationError) setValidationError('');
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const toggleServiceChip = (service) => {
    if (validationError) setValidationError('');
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service]
    );
  };

  const validateForm = () => {
    if (!formData.organizationName.trim()) {
      return 'Please enter your Organisation or Institution Name.';
    }
    if (!formData.partnershipCategory) {
      return 'Please choose a Partnership Category.';
    }
    if (!formData.contactName.trim()) {
      return 'Please enter the Contact Person Name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      return 'Please enter a valid official or personal Email Address.';
    }
    const digitsOnly = formData.phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      return 'Please enter a valid 10-digit Phone / WhatsApp Number.';
    }
    if (!formData.cityState.trim()) {
      return 'Please enter your City & State.';
    }
    if (selectedServices.length === 0) {
      return 'Please select at least one Service Interested In.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errMsg = validateForm();
    if (errMsg) {
      setValidationError(errMsg);
      return;
    }

    setValidationError('');
    setSubmitState('submitting');

    const contactPersonFormatted = formData.designation.trim()
      ? `${formData.contactName.trim()} (${formData.designation.trim()})`
      : formData.contactName.trim();

    const structuredMessage = [
      `[PARTNERSHIP ENQUIRY — ${formData.partnershipCategory}]`,
      `Organisation: ${formData.organizationName.trim()}`,
      `Contact Person: ${contactPersonFormatted}`,
      `City & State: ${formData.cityState.trim()}`,
      `Audience / Student Strength: ${formData.audienceSize || 'Not specified'}`,
      `Services Interested In: ${selectedServices.join(', ')}`,
      formData.details.trim() ? `Project Details: ${formData.details.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    // Maps cleanly onto backend Contact model (parentName, schoolName, city, phone, email, areaOfInterest, message)
    const payload = {
      parentName: contactPersonFormatted,
      schoolName: `${formData.organizationName.trim()} (${formData.partnershipCategory})`,
      city: formData.cityState.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      areaOfInterest: 'School Partnership',
      message: structuredMessage,
    };

    try {
      await contactAPI.create(payload);
      setSubmitState('success');
      setFormData(INITIAL_FORM);
      setSelectedServices(['STEM / Robotics Lab Setup']);
    } catch (err) {
      console.error('Error submitting partnership enquiry:', err);
      setSubmitState('error');
    }
  };

  const partnershipWhatsappUrl = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    `Hi ${SITE.name}! I would like to discuss an institutional / services partnership with GRA.`
  )}`;

  return (
    <div className="page part-page">
      {/* Dark Grid Hero */}
      <section className="prog-hero part-hero">
        <div className="wrap">
          <div className="part-hero-layout">
            <div className="part-hero-copy">
              <span className="part-eyebrow">
                <i className="fa-solid fa-people-arrows" aria-hidden="true"></i>
                PARTNER WITH US
              </span>
              <h1>
                Bring world-class competitive
                <br />
                robotics to{' '}
                <span className="part-hero-accent">your campus or community.</span>
              </h1>
              <p className="part-hero-sub">
                Collaborate with {SITE.name} (backed by {SITE.legalEntity}) to launch hands-on STEM labs, residential robotics clubs, CSR outreach programs, and national-grade robotics championships.
              </p>

              <div className="part-hero-ctas">
                <button
                  type="button"
                  className="part-pill-btn part-pill-btn-primary"
                  onClick={() => scrollToFormWithTrack()}
                >
                  Start Partnership Application <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
                </button>
                <Link to="/services-partnership" className="part-pill-btn part-pill-btn-ghost">
                  Explore Services &amp; Models <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </div>
            </div>

            <aside className="part-hero-panel" aria-label="Partnership Response Promise">
              <span className="part-hero-panel-tag">
                <i className="fa-solid fa-headset" aria-hidden="true"></i>
                DEDICATED PARTNERSHIP DESK
              </span>
              <div className="part-hero-stats-grid">
                <div className="part-hero-stat">
                  <strong>&lt; 24 hrs</strong>
                  <span>Discovery call with GRA partnership lead</span>
                </div>
                <div className="part-hero-stat">
                  <strong>Custom</strong>
                  <span>Proposal tailored to student strength &amp; budget</span>
                </div>
                <div className="part-hero-stat">
                  <strong>Pan-India</strong>
                  <span>Workshops, arenas &amp; online-hybrid delivery</span>
                </div>
                <div className="part-hero-stat">
                  <strong>NEP 2020</strong>
                  <span>Experiential STEM &amp; ATL-aligned pedagogy</span>
                </div>
              </div>
              <div className="part-hero-backed">
                <i className="fa-solid fa-building-shield" aria-hidden="true"></i>
                <span>
                  Official institutional division of <strong>{SITE.legalEntity}</strong>.
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 01 · WHO CAN PARTNER WITH GRA + WHY PARTNER BENEFITS STRIP */}
      <section className="part-section part-section-white">
        <div className="wrap">
          <div className="part-section-head">
            <span className="part-kicker">01 &middot; WHO CAN PARTNER WITH GRA</span>
            <h2>Built for institutions, communities &amp; impact leaders.</h2>
            <p>
              Select your category below to pre-fill your partnership track, or explore how we tailor our ecosystem for each partner type.
            </p>
          </div>

          <div className="part-who-grid">
            {WHO_CAN_PARTNER.map((partner) => (
              <article key={partner.title} className="part-who-card">
                <span className="part-icon-box" aria-hidden="true">
                  <i className={partner.icon}></i>
                </span>
                <h3>{partner.title}</h3>
                <p>{partner.description}</p>
                <button
                  type="button"
                  onClick={() => scrollToFormWithTrack(partner.category, partner.defaultService)}
                  className="part-card-pill-link"
                  style={{ width: 'fit-content', cursor: 'pointer' }}
                >
                  {partner.tag} <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </button>
              </article>
            ))}
          </div>

          {/* Why Partner Benefits Strip */}
          <div className="part-benefits-strip" aria-label="Why Partner With GRA">
            {WHY_PARTNER_BENEFITS.map((benefit) => (
              <div key={benefit.title} className="part-benefit-item">
                <span className="part-benefit-icon" aria-hidden="true">
                  <i className={benefit.icon}></i>
                </span>
                <div>
                  <strong>{benefit.title}</strong>
                  <span>{benefit.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · PARTNERSHIP APPLICATION / ENQUIRY FORM + DIRECT QUICK CONTACT */}
      <section id="partnership-form" className="part-section part-section-blue">
        <div className="wrap">
          <div className="part-section-head">
            <span className="part-kicker">02 &middot; PARTNERSHIP APPLICATION</span>
            <h2>Tell us about your campus, society or initiative.</h2>
            <p>
              Complete the enquiry form below and our institutional partnerships team will prepare a customised proposal and schedule a discovery call.
            </p>
          </div>

          <div className="part-apply-layout">
            {/* Main Form Card */}
            <div className="part-form-card">
              {submitState === 'success' ? (
                <div className="part-success-box" role="status" aria-live="polite">
                  <span className="part-success-icon" aria-hidden="true">
                    <i className="fa-solid fa-circle-check"></i>
                  </span>
                  <h3>Partnership Enquiry Received!</h3>
                  <p>
                    Thank you for reaching out to <strong>{SITE.name}</strong>. Our partnerships desk has logged your requirements and will connect with you within 24 business hours.
                  </p>
                  <div className="part-success-actions">
                    <button
                      type="button"
                      className="part-pill-btn part-pill-btn-primary"
                      onClick={() => setSubmitState('idle')}
                    >
                      Submit Another Enquiry
                    </button>
                    <a
                      href={partnershipWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="part-pill-btn part-pill-btn-whatsapp"
                    >
                      <i className="fa-brands fa-whatsapp" aria-hidden="true"></i> Chat on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <div className="part-form-card-head">
                    <h3>Institutional &amp; Community Partnership Form</h3>
                    <p>Fields marked with * are required so we can route your enquiry to the right specialist.</p>
                  </div>

                  <form className="part-form-grid" onSubmit={handleSubmit} noValidate>
                    <div className="part-field">
                      <label htmlFor="organizationName">
                        Organisation / Institution Name <span className="part-req">*</span>
                      </label>
                      <input
                        type="text"
                        id="organizationName"
                        name="organizationName"
                        autoComplete="organization"
                        placeholder="e.g., Delhi Public School / Apex Tech Fest"
                        value={formData.organizationName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="part-field">
                      <label htmlFor="partnershipCategory">
                        Partnership Category <span className="part-req">*</span>
                      </label>
                      <select
                        id="partnershipCategory"
                        name="partnershipCategory"
                        autoComplete="off"
                        value={formData.partnershipCategory}
                        onChange={handleChange}
                        required
                      >
                        {PARTNERSHIP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="part-field">
                      <label htmlFor="contactName">
                        Contact Person Name <span className="part-req">*</span>
                      </label>
                      <input
                        type="text"
                        id="contactName"
                        name="contactName"
                        autoComplete="name"
                        placeholder="Full name"
                        value={formData.contactName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="part-field">
                      <label htmlFor="designation">Designation / Role</label>
                      <input
                        type="text"
                        id="designation"
                        name="designation"
                        autoComplete="organization-title"
                        placeholder="e.g., Principal, HOD, RWA Secretary, CSR Lead"
                        value={formData.designation}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="part-field">
                      <label htmlFor="email">
                        Email Address <span className="part-req">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        autoComplete="email"
                        placeholder="you@institution.edu"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="part-field">
                      <label htmlFor="phone">
                        Phone / WhatsApp Number <span className="part-req">*</span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        autoComplete="tel"
                        placeholder="+91 98XXXXXXXX"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="part-field">
                      <label htmlFor="cityState">
                        City &amp; State <span className="part-req">*</span>
                      </label>
                      <input
                        type="text"
                        id="cityState"
                        name="cityState"
                        autoComplete="address-level2"
                        placeholder="e.g., Mumbai, Maharashtra"
                        value={formData.cityState}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="part-field">
                      <label htmlFor="audienceSize">Estimated Student Strength / Audience Size</label>
                      <select
                        id="audienceSize"
                        name="audienceSize"
                        autoComplete="off"
                        value={formData.audienceSize}
                        onChange={handleChange}
                      >
                        <option value="">Select estimated strength</option>
                        {AUDIENCE_SIZES.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="part-field is-full">
                      <span className="part-field-label">
                        Services Interested In <span className="part-req">*</span>
                        <span className="part-chips-hint">(Select one or more)</span>
                      </span>
                      <div className="part-chips-grid" role="group" aria-label="Services Interested In">
                        {SERVICE_OPTIONS.map((service) => {
                          const active = selectedServices.includes(service);
                          return (
                            <button
                              key={service}
                              type="button"
                              className={`part-service-chip ${active ? 'is-selected' : ''}`}
                              onClick={() => toggleServiceChip(service)}
                              aria-pressed={active}
                            >
                              <i
                                className={active ? 'fa-solid fa-check' : 'fa-solid fa-plus'}
                                aria-hidden="true"
                              ></i>
                              {service}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="part-field is-full">
                      <label htmlFor="details">Project / Partnership Details</label>
                      <textarea
                        id="details"
                        name="details"
                        autoComplete="off"
                        rows="4"
                        placeholder="Share preferred timeline, grades/departments involved, existing lab facilities, or competition dates..."
                        value={formData.details}
                        onChange={handleChange}
                      />
                    </div>

                    {validationError && (
                      <div className="part-form-alert is-error" role="alert">
                        <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                        <span>{validationError}</span>
                      </div>
                    )}

                    {submitState === 'error' && (
                      <div className="part-form-alert is-error" role="alert">
                        <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                        <span>
                          We couldn&rsquo;t submit your application right now. Please try again or message our partnership desk directly on WhatsApp ({SITE.phoneDisplay}).
                        </span>
                      </div>
                    )}

                    <div className="part-form-submit-row">
                      <span className="part-form-note">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        Your institutional details remain confidential with {SITE.legalEntity}.
                      </span>
                      <button
                        type="submit"
                        className="part-pill-btn part-pill-btn-primary"
                        disabled={submitState === 'submitting'}
                      >
                        {submitState === 'submitting' ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Submitting Application...
                          </>
                        ) : (
                          <>
                            Submit Partnership Enquiry <i className="fa-solid fa-paper-plane" aria-hidden="true"></i>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* Sidebar: Direct Quick Contact + Next Steps + STEMSAGE Card */}
            <aside className="part-sidebar">
              <div className="part-contact-card">
                <span className="part-hero-panel-tag">
                  <i className="fa-solid fa-bolt" aria-hidden="true"></i>
                  QUICK PARTNERSHIP DESK
                </span>
                <h3>Prefer an instant conversation?</h3>
                <p>
                  Connect directly with our institutional partnerships team via WhatsApp, email, or phone for urgent tech-fest or academic-year schedules.
                </p>

                <div className="part-direct-list">
                  <a
                    href={partnershipWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="part-direct-item"
                  >
                    <span className="part-direct-icon is-wa" aria-hidden="true">
                      <i className="fa-brands fa-whatsapp"></i>
                    </span>
                    <span className="part-direct-meta">
                      <small>WhatsApp Direct</small>
                      <strong>{SITE.phoneDisplay}</strong>
                    </span>
                  </a>

                  <a href={`mailto:${SITE.email}`} className="part-direct-item">
                    <span className="part-direct-icon" aria-hidden="true">
                      <i className="fa-solid fa-envelope"></i>
                    </span>
                    <span className="part-direct-meta">
                      <small>Official Email</small>
                      <strong>{SITE.email}</strong>
                    </span>
                  </a>

                  <a href={`tel:${SITE.phone}`} className="part-direct-item">
                    <span className="part-direct-icon" aria-hidden="true">
                      <i className="fa-solid fa-phone"></i>
                    </span>
                    <span className="part-direct-meta">
                      <small>Call Partnerships Desk</small>
                      <strong>{SITE.phoneDisplay}</strong>
                    </span>
                  </a>
                </div>

                <div className="part-contact-actions">
                  <a
                    href={partnershipWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="part-pill-btn part-pill-btn-whatsapp"
                  >
                    <i className="fa-brands fa-whatsapp" aria-hidden="true"></i> Message on WhatsApp
                  </a>
                </div>
              </div>

              <div className="part-next-card">
                <h4>What happens after you apply?</h4>
                <ol className="part-next-steps">
                  <li>
                    <span className="part-next-badge">1</span>
                    <div>
                      <strong>Discovery Call (Within 24 Hours)</strong>
                      <span>We align on student grades, space, academic calendar, and objectives.</span>
                    </div>
                  </li>
                  <li>
                    <span className="part-next-badge">2</span>
                    <div>
                      <strong>Tailored Blueprint &amp; Commercials</strong>
                      <span>Receive a detailed kit BoM, syllabus map, or competition execution deck.</span>
                    </div>
                  </li>
                  <li>
                    <span className="part-next-badge">3</span>
                    <div>
                      <strong>Pilot Session / MoU &amp; Launch</strong>
                      <span>Host a demo robotics experience on campus and kick off deployment.</span>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="part-stemsage-box">
                <img src="/stemsage-logo.jpg" alt={SITE.legalEntity} />
                <div>
                  <strong>{SITE.legalEntity}</strong>
                  <span>Headquartered in {SITE.address} &middot; Powering {SITE.name}.</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PartnerWithUs;
