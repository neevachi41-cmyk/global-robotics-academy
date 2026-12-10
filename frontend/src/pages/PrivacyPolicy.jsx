import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';

const PRIVACY_SECTIONS = [
  {
    id: 'who-we-are',
    number: '01',
    title: 'Overview & Data Controller',
    paragraphs: [
      'Global Robotics Academy ("GRA"), a brand of STEMSAGE Techworld LLP (Mumbai, India), respects the privacy of every student, parent/guardian, educator, school/college partner, and visitor using our platform.',
      'This Privacy Policy explains what information we collect across our website, how we use and protect it, and the rights available to you.',
    ],
  },
  {
    id: 'information-collected',
    number: '02',
    title: 'Information We Collect Across the Website',
    bullets: [
      'Account & Authentication Details: Name, email address, phone number, and encrypted credentials when users create a GRA account or sign in.',
      'Course & Free Trial Enquiries: Parent/student name, phone number, email, student age/grade, preferred program (Online Courses, Society Residential Program, 1:1 Guidance, or Offline Workshops), and enquiry notes submitted on course or contact pages.',
      'Competition & Team Registration Data: Team name, member details, mentor/school affiliation, and competition track preferences submitted via our Team Registration forms.',
      'Institutional & Society Partnerships: Contact person details, school/college/housing society name, city, and workshop requirements.',
      'Technical & Session Data: Standard browser metadata and local storage tokens used strictly to keep you signed in and deliver core site functionality.',
    ],
  },
  {
    id: 'how-we-use',
    number: '03',
    title: 'How We Use Your Information',
    bullets: [
      'To respond to course enquiries, schedule free trial classes, and assign age-appropriate batches and mentors.',
      'To coordinate hardware kit delivery, workshop logistics, and on-site society or campus sessions.',
      'To manage competition team registrations, parent progress updates, and completion certificates.',
      'To improve our curriculum, website performance, and student support experience.',
      'To send essential program updates, schedules, and safety notices (we do not spam or sell your contact list).',
    ],
  },
  {
    id: 'children-privacy',
    number: '04',
    title: 'Children & Student Privacy Protection',
    paragraphs: [
      'Because GRA serves students aged 6 to 18+, we strongly encourage parents and legal guardians to submit enquiries, manage accounts, and supervise online/offline participation for minors.',
      'We collect only the minimum student information necessary for educational grouping (such as age group and learning track). Parents may request review, correction, or deletion of their child’s data at any time.',
    ],
  },
  {
    id: 'sharing-security',
    number: '05',
    title: 'Information Sharing & Data Security',
    paragraphs: [
      'We never sell, rent, or trade your personal information to third-party marketers.',
      'Information may be shared strictly on a need-to-know basis with verified GRA mentors, logistics partners delivering hardware kits, or competition organisers when you register for an external event, or when required by applicable Indian law.',
      'We use industry-standard transport encryption (HTTPS), hashed credentials, and restricted admin access controls to safeguard stored records.',
    ],
  },
  {
    id: 'your-rights',
    number: '06',
    title: 'Your Rights & Media Opt-Out',
    bullets: [
      'Access & Correction: Request a copy of your submitted details or ask us to update inaccurate records.',
      'Deletion: Request removal of your account or enquiry data from our active records, subject to statutory record-keeping requirements.',
      'Gallery & Media Opt-Out: Request removal of any student event photo, video, or testimonial from our website Gallery or Videos pages.',
    ],
  },
];

const PrivacyPolicy = () => {
  return (
    <div className="page legal-page">
      <section className="prog-hero legal-hero">
        <div className="wrap">
          <div className="prog-hero-inner">
            <span className="prog-eyebrow">LEGAL &amp; POLICIES</span>
            <h1>
              Privacy <span className="prog-hero-accent">Policy</span>
            </h1>
            <p className="prog-hero-sub">
              How Global Robotics Academy &amp; STEMSAGE Techworld LLP collect, use, and protect student, parent, and partner information.
              <br />
              Last updated: December 2026 &middot; Mumbai, India
            </p>
            <div className="prog-hero-pills">
              <Link to="/terms-and-conditions" className="legal-hero-link">
                Read Terms &amp; Conditions &rarr;
              </Link>
              <Link to="/contact" className="legal-hero-link">
                Data / Privacy Request &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="legal-body-section">
        <div className="wrap">
          <div className="legal-grid">
            {PRIVACY_SECTIONS.map((sec, idx) => (
              <article
                key={sec.id}
                id={sec.id}
                className={`legal-card ${idx % 2 === 1 ? 'is-tinted' : ''}`}
              >
                <div className="legal-card-head">
                  <span className="legal-num">{sec.number}</span>
                  <h2>{sec.title}</h2>
                </div>
                {sec.paragraphs?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {sec.bullets && (
                  <ul className="legal-list">
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>

          <div className="legal-contact-box">
            <div>
              <span className="prog-section-kicker">PRIVACY &amp; DATA REQUESTS</span>
              <h3>Contact our Privacy &amp; Support Team</h3>
              <p>
                Email <a href="mailto:gra.stemsage@gmail.com">gra.stemsage@gmail.com</a> or call{' '}
                <a href="tel:+919922552891">+91 9922552891</a> to access, update, or delete your data.
              </p>
            </div>
            <div className="legal-contact-actions">
              <Link to="/terms-and-conditions" className="cd-btn-outline">
                Terms &amp; Conditions
              </Link>
              <Link to="/contact" className="cd-btn-primary">
                Contact Us &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
