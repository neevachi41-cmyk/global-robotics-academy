import React, { useEffect, useState } from 'react';
import { contactAPI } from '../services/api';
import { useToast } from './ToastProvider.jsx';
import { validateDemoForm } from '../utils/formValidation';
import './DemoLectureForm.css';

const CITY_LOCALITIES = {
  Pune: ['Baner', 'Hinjewadi', 'Wakad', 'Moshi', 'Bhosari', 'Akurdi', 'Hadapsar', 'Viman Nagar', 'Kothrud', 'Other Pune Area'],
  Nashik: ['College Road', 'Gangapur Road', 'Indira Nagar', 'Nashik Road', 'Panchavati', 'Cidco', 'Satpur', 'Other Nashik Area'],
  Mumbai: ['Andheri', 'Bandra', 'Powai', 'Thane', 'Navi Mumbai', 'Borivali', 'Dadar', 'Other Mumbai Area'],
  Nagpur: ['Dharampeth', 'Civil Lines', 'Wardha Road', 'Other Nagpur Area'],
  Surat: ['Vesu', 'Adajan', 'Piplod', 'Other Surat Area'],
  Ahmedabad: ['Satellite', 'SG Highway', 'Prahlad Nagar', 'Other Ahmedabad Area'],
  Hyderabad: ['Gachibowli', 'HITEC City', 'Banjara Hills', 'Other Hyderabad Area'],
  Solapur: ['Vijapur Road', 'Saat Rasta', 'Other Solapur Area'],
  Other: ['Online / Other Locality'],
};

const DemoLectureForm = ({
  programName = '1:1 Robotics Guidance',
  isModal = false,
  onClose,
  id = 'demo-lecture-form',
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    locality: '',
    classType: '',
    grade: '',
    domain: '',
    level: '',
    requirements: '',
  });
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!isModal) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isModal, onClose]);

  const localityOptions = formData.city
    ? CITY_LOCALITIES[formData.city] || ['Online / Other Locality']
    : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'city' ? { locality: '' } : {}),
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (status.message) setStatus({ type: '', message: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateDemoForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstErr = Object.values(errors)[0];
      setStatus({ type: 'error', message: 'Please fix the highlighted fields below.' });
      toast.error(firstErr);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const summary = [
        `Program: ${programName}`,
        `City: ${formData.city || 'Not specified'}`,
        `Locality: ${formData.locality || 'Not specified'}`,
        `Class Type: ${formData.classType || 'Not specified'}`,
        `Class / Grade: ${formData.grade || 'Not specified'}`,
        `Robotics Domain: ${formData.domain || 'Not specified'}`,
        `Current Level: ${formData.level || 'Not specified'}`,
        formData.requirements.trim() ? `Specific Requirements: ${formData.requirements.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      await contactAPI.create({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: `Free Demo Class Request — ${programName}`,
        areaOfInterest: '1:1 Guidance',
        message: summary,
      });

      setStatus({
        type: 'success',
        message: 'Thank you! Your free demo class request has been submitted. Our Robo Guru team will reach out within 24 hours.',
      });
      toast.success('Free demo class booked! Our Robo Guru team will contact you within 24 hours.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        city: '',
        locality: '',
        classType: '',
        grade: '',
        domain: '',
        level: '',
        requirements: '',
      });
    } catch (err) {
      console.error('Demo lecture form error:', err);
      setStatus({
        type: 'error',
        message: 'Could not submit right now. Please try again or call +91 9922552891.',
      });
      toast.error('Could not submit your request. Please try again or call +91 9922552891.');
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = (
    <div className="dlf-grid">
      <div className="dlf-copy">
        <span className="dlf-kicker">LET&rsquo;S BEGIN THEIR NEXT BIG ADVENTURE</span>
        <h2>Discover the joy of personalized robotics learning with GRA.</h2>
        <p className="dlf-sub">
          Every great invention starts with a curious mind.
          <br />
          Let&rsquo;s find the right guide for your child.
        </p>
        <ul className="dlf-perks">
          <li>
            <i className="fa-regular fa-circle-check" aria-hidden="true"></i>
            <span>A free demo to find the right fit</span>
          </li>
          <li>
            <i className="fa-solid fa-desktop" aria-hidden="true"></i>
            <span>Learn online or at home</span>
          </li>
          <li>
            <i className="fa-regular fa-message" aria-hidden="true"></i>
            <span>Guidance built around your goals</span>
          </li>
        </ul>
      </div>

      <form className="dlf-form" onSubmit={handleSubmit} noValidate>
        {/* C28: Primary 4 required fields first — Name, Phone, City, Grade */}
        <div className="dlf-row">
          <div className="dlf-field">
            <label htmlFor={`${id}-name`}>Parent / student name *</label>
            <input
              id={`${id}-name`}
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Your full name"
              value={formData.name}
              onChange={handleChange}
              className={fieldErrors.name ? 'gra-input-invalid' : ''}
              aria-invalid={Boolean(fieldErrors.name)}
              required
            />
            {fieldErrors.name && <span className="gra-field-error">{fieldErrors.name}</span>}
          </div>
          <div className="dlf-field">
            <label htmlFor={`${id}-phone`}>Phone number *</label>
            <input
              id={`${id}-phone`}
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="Your mobile number"
              value={formData.phone}
              onChange={handleChange}
              className={fieldErrors.phone ? 'gra-input-invalid' : ''}
              aria-invalid={Boolean(fieldErrors.phone)}
              required
            />
            {fieldErrors.phone && <span className="gra-field-error">{fieldErrors.phone}</span>}
          </div>
        </div>

        <div className="dlf-row">
          <div className="dlf-field">
            <label htmlFor={`${id}-city`}>City *</label>
            <select
              id={`${id}-city`}
              name="city"
              autoComplete="address-level2"
              value={formData.city}
              onChange={handleChange}
              className={fieldErrors.city ? 'gra-input-invalid' : ''}
              aria-invalid={Boolean(fieldErrors.city)}
              required
            >
              <option value="">Select your city</option>
              {Object.keys(CITY_LOCALITIES).map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {fieldErrors.city && <span className="gra-field-error">{fieldErrors.city}</span>}
          </div>
          <div className="dlf-field">
            <label htmlFor={`${id}-grade`}>Class / grade *</label>
            <select
              id={`${id}-grade`}
              name="grade"
              autoComplete="off"
              value={formData.grade}
              onChange={handleChange}
              className={fieldErrors.grade ? 'gra-input-invalid' : ''}
              aria-invalid={Boolean(fieldErrors.grade)}
              required
            >
              <option value="">Select student&rsquo;s grade</option>
              <option value="Pre-Primary">Pre-Primary</option>
              <option value="Primary (Grade 1–5)">Primary (Grade 1&ndash;5)</option>
              <option value="Secondary (Grade 6–8)">Secondary (Grade 6&ndash;8)</option>
              <option value="Higher Secondary (Grade 9–10)">Higher Secondary (Grade 9&ndash;10)</option>
              <option value="Jr. College (Grade 11–12)">Jr. College (Grade 11&ndash;12)</option>
              <option value="Engineering / College">Engineering / College</option>
            </select>
            {fieldErrors.grade && <span className="gra-field-error">{fieldErrors.grade}</span>}
          </div>
        </div>

        {/* Optional preferences */}
        <details className="dlf-optional-details">
          <summary>Additional preferences (optional — email, locality, mode &amp; domain)</summary>
          <div className="dlf-optional-body">
            <div className="dlf-row">
              <div className="dlf-field">
                <label htmlFor={`${id}-email`}>Email address</label>
                <input
                  id={`${id}-email`}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={fieldErrors.email ? 'gra-input-invalid' : ''}
                  aria-invalid={Boolean(fieldErrors.email)}
                />
                {fieldErrors.email && <span className="gra-field-error">{fieldErrors.email}</span>}
              </div>
              <div className="dlf-field">
                <label htmlFor={`${id}-locality`}>Locality</label>
                <select
                  id={`${id}-locality`}
                  name="locality"
                  autoComplete="off"
                  value={formData.locality}
                  onChange={handleChange}
                >
                  <option value="">Select your locality</option>
                  {localityOptions.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                  {!formData.city && (
                    <option value="Online / Any Locality">Online / Any Locality</option>
                  )}
                </select>
              </div>
            </div>

            <div className="dlf-row">
              <div className="dlf-field">
                <label htmlFor={`${id}-classType`}>Class type</label>
                <select
                  id={`${id}-classType`}
                  name="classType"
                  autoComplete="off"
                  value={formData.classType}
                  onChange={handleChange}
                >
                  <option value="">Online or offline?</option>
                  <option value="Online 1:1 Live">Online (1:1 Live)</option>
                  <option value="Offline at Home">Offline (At Home)</option>
                  <option value="Society Residential Batch">Society Residential Batch</option>
                  <option value="Either Online or Offline">Either Online or Offline</option>
                </select>
              </div>
              <div className="dlf-field">
                <label htmlFor={`${id}-domain`}>Robotics domain</label>
                <select
                  id={`${id}-domain`}
                  name="domain"
                  autoComplete="off"
                  value={formData.domain}
                  onChange={handleChange}
                >
                  <option value="">What interests your child?</option>
                  <option value="Arduino & Electronics">Arduino &amp; Electronics</option>
                  <option value="IoT & Smart Systems">IoT &amp; Smart Systems</option>
                  <option value="Scratch & Block Coding">Scratch &amp; Block Coding</option>
                  <option value="Game Development">Game Development</option>
                  <option value="AI & Machine Learning">AI &amp; Machine Learning</option>
                  <option value="Competitive Robotics (WRO / Technoxian)">Competitive Robotics (WRO / Technoxian)</option>
                  <option value="Drones & Autonomous Bots">Drones &amp; Autonomous Bots</option>
                  <option value="Space Robotics">Space Robotics</option>
                </select>
              </div>
            </div>

            <div className="dlf-field">
              <label htmlFor={`${id}-level`}>Current robotics learning level</label>
              <select
                id={`${id}-level`}
                name="level"
                autoComplete="off"
                value={formData.level}
                onChange={handleChange}
              >
                <option value="">Select current learning level</option>
                <option value="Complete Beginner">Complete Beginner (No prior experience)</option>
                <option value="Basic Exposure">Basic Exposure (School labs / DIY kits)</option>
                <option value="Intermediate">Intermediate (Built projects / coded before)</option>
                <option value="Competition Level">Competition Level (Preparing for tournaments)</option>
              </select>
            </div>

            <div className="dlf-field">
              <label htmlFor={`${id}-requirements`}>Your specific requirements</label>
              <textarea
                id={`${id}-requirements`}
                name="requirements"
                autoComplete="off"
                rows="3"
                placeholder="Tell us about your child's interests, goals and preferred timings..."
                value={formData.requirements}
                onChange={handleChange}
              />
            </div>
          </div>
        </details>

        {status.message && (
          <div className={`dlf-status ${status.type === 'success' ? 'is-success' : 'is-error'}`}>
            {status.message}
          </div>
        )}

        <button
          type="submit"
          className={`dlf-submit-btn gra-btn-progress ${submitting ? 'is-loading' : status.type === 'success' ? 'is-done' : ''}`}
          disabled={submitting}
        >
          {submitting
            ? 'Submitting Request...'
            : status.type === 'success'
            ? '✓ Free Demo Booked!'
            : 'Book a Free Demo Class ↗'}
        </button>
      </form>
    </div>
  );

  if (isModal) {
    return (
      <div
        className="dlf-modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Book a Free Demo Class"
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
      >
        <div className="dlf-modal-dialog">
          <button
            type="button"
            className="dlf-modal-close"
            onClick={onClose}
            aria-label="Close demo lecture form"
          >
            &times;
          </button>
          {formContent}
        </div>
      </div>
    );
  }

  return (
    <section id={id} className="dlf-section">
      <div className="wrap">{formContent}</div>
    </section>
  );
};

export default DemoLectureForm;
