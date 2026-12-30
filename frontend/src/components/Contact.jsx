import React, { useState } from 'react';
import { contactAPI } from '../services/api';
import SITE from '../config/site';

const Contact = () => {
  const [formData, setFormData] = useState({
    parentName: '',
    schoolName: '',
    city: '',
    phone: '',
    email: '',
    areaOfInterest: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.areaOfInterest) {
      setSubmitStatus('missing-interest');
      return;
    }
    setIsSubmitting(true);
    setSubmitStatus('');

    try {
      await contactAPI.create(formData);
      setSubmitStatus('success');
      setFormData({
        parentName: '',
        schoolName: '',
        city: '',
        phone: '',
        email: '',
        areaOfInterest: '',
        message: '',
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="contact"
      id="contact"
      style={{
        minHeight: 'auto',
        maxHeight: 'none',
        padding: 'clamp(40px, 6vw, 72px) 0',
      }}
    >
      <div className="wrap">
        <div className="contact-split-grid">
          <div className="contact-form-container" style={{ maxWidth: '100%', margin: 0 }}>
            <div className="form-header">
              <h2>Send us a message</h2>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="parentName">Parent / student name *</label>
                <input
                  type="text"
                  id="parentName"
                  name="parentName"
                  autoComplete="name"
                  placeholder="Enter full name"
                  value={formData.parentName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-two-col">
                <div className="form-group">
                  <label htmlFor="phone">Phone number *</label>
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

                <div className="form-group">
                  <label htmlFor="email">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="contact-form-two-col">
                <div className="form-group">
                  <label htmlFor="schoolName">School name</label>
                  <input
                    type="text"
                    id="schoolName"
                    name="schoolName"
                    autoComplete="organization"
                    placeholder="Optional"
                    value={formData.schoolName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    autoComplete="address-level2"
                    placeholder="Optional"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="areaOfInterest">Area of interest *</label>
                <select
                  id="areaOfInterest"
                  name="areaOfInterest"
                  autoComplete="off"
                  value={formData.areaOfInterest}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select an option</option>
                  <option value="Robotics Competition Training">Robotics Competition Training</option>
                  <option value="AI Competition Preparation">AI Competition Preparation</option>
                  <option value="STEM Competition Preparation">STEM Competition Preparation</option>
                  <option value="Coding Competition Preparation">Coding Competition Preparation</option>
                  <option value="Drone Competition Preparation">Drone Competition Preparation</option>
                  <option value="1:1 Robotics Guidance">1:1 Robotics Guidance</option>
                  <option value="School Partnership">School Partnership</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  autoComplete="off"
                  placeholder="Tell us about your child's age, goals, or questions..."
                  value={formData.message}
                  onChange={handleChange}
                  rows="4"
                />
              </div>

              <button type="submit" className="btn submit-btn" disabled={isSubmitting}>
                {isSubmitting ? 'Sending...' : 'Connect With the Academy ↗'}
              </button>

              {submitStatus === 'missing-interest' && (
                <p className="error-message">Please select an area of interest before submitting.</p>
              )}
              {submitStatus === 'success' && (
                <p className="success-message">Thank you! Your message has been sent successfully.</p>
              )}
              {submitStatus === 'error' && (
                <p className="error-message">Sorry, there was an error sending your message. Please try again.</p>
              )}
            </form>
          </div>

          {/* C33: Direct Phone, Email, WhatsApp & Address beside the form */}
          <aside className="contact-direct-sidebar" aria-label="Direct Contact Options">
            <div className="contact-direct-card">
              <span className="contact-direct-kicker">DIRECT CONTACT</span>
              <h3>Reach our academic &amp; admissions desk</h3>
              <p>
                Prefer speaking directly? Call, email, or message us on WhatsApp for quick answers on batches, fees, or trial demos.
              </p>

              <div className="contact-direct-items">
                <a href={`tel:${SITE.phone}`} className="contact-direct-row">
                  <span className="contact-direct-icon" aria-hidden="true">
                    <i className="fa-solid fa-phone"></i>
                  </span>
                  <span>
                    <small>Call us</small>
                    <strong>{SITE.phoneDisplay}</strong>
                  </span>
                </a>

                <a href={`mailto:${SITE.email}`} className="contact-direct-row">
                  <span className="contact-direct-icon" aria-hidden="true">
                    <i className="fa-solid fa-envelope"></i>
                  </span>
                  <span>
                    <small>Email</small>
                    <strong>{SITE.email}</strong>
                  </span>
                </a>

                <a
                  href={SITE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-direct-row is-whatsapp"
                >
                  <span className="contact-direct-icon is-wa" aria-hidden="true">
                    <i className="fa-brands fa-whatsapp"></i>
                  </span>
                  <span>
                    <small>WhatsApp Us</small>
                    <strong>Chat on WhatsApp ↗</strong>
                  </span>
                </a>

                <div className="contact-direct-row is-static">
                  <span className="contact-direct-icon" aria-hidden="true">
                    <i className="fa-solid fa-location-dot"></i>
                  </span>
                  <span>
                    <small>Location</small>
                    <strong>{SITE.address}</strong>
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default Contact;
