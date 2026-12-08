import React, { useState } from 'react';
import { contactAPI } from '../services/api';
import Footer from '../components/Footer.jsx';

const GUIDANCE_HIGHLIGHTS = [
  {
    icon: 'fa-solid fa-user-graduate',
    title: 'Personalized 1:1 Robotics Classes',
    description: 'Tailored pace and hands-on mentorship matched directly to the student’s age, skill level, and goals.',
  },
  {
    icon: 'fa-solid fa-trophy',
    title: 'Targeted Competition Prep',
    description: 'Focused coaching on rulebooks, mechanical design, embedded code, and arena strategy for WRO, Technoxian & more.',
  },
  {
    icon: 'fa-solid fa-compass',
    title: 'Roadmap & Kit Selection',
    description: 'Clear parent & student counseling on choosing the right track, DIY kits, and competition timeline.',
  },
];

const Guidance = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '1:1 Guidance',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await contactAPI.create({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        interestArea: formData.subject,
        message: `[1:1 Guidance Request] ${formData.message}`,
      });
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '1:1 Guidance',
        message: '',
      });
    } catch (error) {
      console.error('Error booking 1:1 guidance:', error);
      alert('Unable to submit request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <section className="guidance-hero-section">
        <div className="wrap">
          <div className="service-detail-header">
            <span className="schools-eyebrow">1:1 GUIDANCE &amp; CLASSES</span>
            <h1>Personalised 1:1 Robotics Mentorship</h1>
            <p className="lede">
              Book a dedicated 1:1 Robotics Class or Guidance Session with GRA mentors to plan your competition pathway or accelerate hands-on robot building.
            </p>
          </div>

          <div className="service-deliverables-grid">
            {GUIDANCE_HIGHLIGHTS.map((item) => (
              <div className="service-deliverable-card" key={item.title}>
                <span className="service-deliverable-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </span>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
          </div>

          <div className="guidance-form-card">
            <h3>Book Your 1:1 Session</h3>
            {submitted ? (
              <div className="guidance-success">
                <h4>Request Received</h4>
                <p>Our mentorship coordinator will reach out shortly to confirm your 1:1 slot.</p>
                <button className="btn" onClick={() => setSubmitted(false)}>
                  Book Another Session
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="guidance-form">
                <div className="guidance-form-row">
                  <div className="form-group">
                    <label>Student / Parent Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div className="guidance-form-row">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="form-group">
                    <label>Session Type</label>
                    <select name="subject" value={formData.subject} onChange={handleChange}>
                      <option value="1:1 Guidance">1:1 Career &amp; Competition Guidance</option>
                      <option value="1:1 Robotics Classes">1:1 Robotics Classes</option>
                      <option value="Team Mentoring">Competition Team Mentoring</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Student Age &amp; Goals *</label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder="Share student age/grade, current experience, and which competitions or skills you are aiming for..."
                  />
                </div>
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Book 1:1 Guidance ›'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Guidance;
