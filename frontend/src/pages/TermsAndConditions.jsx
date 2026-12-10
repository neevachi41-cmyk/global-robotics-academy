import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';

const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    number: '01',
    title: 'Acceptance of Terms & Legal Entity',
    paragraphs: [
      'Global Robotics Academy ("GRA", "we", "our", or "us") is an educational and competitive robotics brand operated by STEMSAGE Techworld LLP, based in Mumbai, Maharashtra, India.',
      'By accessing our website, submitting an enquiry, booking a free trial, enrolling in any course or workshop, registering a team, or partnering with us as a school, college, or housing society, you ("User", "Student", "Parent/Guardian", or "Partner Institution") agree to be bound by these Terms and Conditions and our Privacy Policy.',
    ],
  },
  {
    id: 'programs-services',
    number: '02',
    title: 'Scope of Programs & Services',
    paragraphs: [
      'GRA provides structured STEM, coding, and competitive robotics education across four primary tracks:',
    ],
    bullets: [
      'Online Courses & Master Classes: Live interactive batches covering Arduino, IoT, Game Development, Scratch, AI/ML, Space Robotics, and Advanced tracks.',
      'Society Residential Program: In-person robotics labs conducted inside participating housing societies with GRA kits, mentors, and parent showcase events.',
      '1:1 Robotics Guidance Classes: Personalised one-on-one mentoring (online or offline) tailored to student pace, project building, and competition readiness.',
      'Offline Competitive Robotics Workshops & Campus Partnerships: Hands-on workshops (RoboRace, RoboSoccer, RoboSumo, Line Follower, Maze Solver, Robo Wars, Drone, and Customised Workshops) for schools, colleges, and tech fests, plus national/international competition team coaching.',
    ],
  },
  {
    id: 'eligibility-minors',
    number: '03',
    title: 'Eligibility & Parental / Guardian Consent',
    paragraphs: [
      'Our programs are designed for students across age groups (including 6+, 8+, 10+, 14+, and 18+ tracks). Where a participant is under 18 years of age, registration, enquiry submission, fee payment, and participation must be authorised by a parent or legal guardian.',
      'Parents/guardians are responsible for ensuring accurate student age, skill level, and medical or safety disclosures prior to hands-on hardware or arena workshops.',
    ],
  },
  {
    id: 'trials-enrollment-fees',
    number: '04',
    title: 'Free Trials, Enrollment, Fees & Cancellations',
    bullets: [
      'Free Trial Sessions: Free trial classes are offered specifically for eligible Society Residential Program and 1:1 Robotics Guidance Classes enquiries, subject to mentor and batch availability (limit one trial per student/society unless otherwise approved).',
      'Course & Workshop Fees: Program pricing displayed on course pages is subject to applicable taxes and batch schedules. Enrolment is confirmed only upon fee receipt or formal institutional work order.',
      'Rescheduling & Missed Sessions: For 1:1 classes, rescheduling requires at least 24 hours prior notice. For group batches, mentors provide guided catch-up notes for missed sessions; individual make-up classes are not guaranteed.',
      'Refunds: Fees paid for confirmed batches, customised campus workshops, or dispatched hardware kits are non-refundable once sessions commence or kits are shipped, unless a program is cancelled by GRA.',
    ],
  },
  {
    id: 'kits-safety',
    number: '05',
    title: 'Hardware Kits, Workshop Tools & Arena Safety',
    paragraphs: [
      'Many GRA courses include curated project hardware kits (such as Arduino, IoT, sensor, chassis, or drone kits) or provide shared kits during on-site society and campus workshops.',
    ],
    bullets: [
      'Students must follow all mentor safety instructions when working with soldering tools, LiPo/rechargeable batteries, high-RPM motors, drones, and Robo Wars combat mechanisms.',
      'Shared GRA lab/society kits remain the property of Global Robotics Academy and must be handled responsibly during sessions.',
      'GRA is not liable for damage caused by misuse, unauthorised modification, improper battery charging, or unsupervised operation of hardware outside guided sessions.',
    ],
  },
  {
    id: 'competitions-conduct',
    number: '06',
    title: 'Competitions, Team Registration & Code of Conduct',
    paragraphs: [
      'Students and teams participating in GRA training, mock arenas, or external competitions (such as WRO, Technoxian, and national/international robotics events) must uphold integrity, sportsmanship, and respectful behaviour toward mentors, peers, and judges.',
      'GRA reserves the right to suspend or remove any participant for unsafe conduct, harassment, academic dishonesty, plagiarism of competition builds, or violation of event rules without refund.',
    ],
  },
  {
    id: 'intellectual-property',
    number: '07',
    title: 'Intellectual Property & Course Materials',
    paragraphs: [
      'All curriculum documents, 5-phase academic structures, booklets, circuit diagrams, code templates, videos, logos, and website content are the intellectual property of Global Robotics Academy and STEMSAGE Techworld LLP.',
      'Enrolled students are granted a personal, non-transferable licence to use learning materials for educational purposes only. Reproduction, commercial redistribution, or sharing of proprietary booklets and recordings without written consent is prohibited.',
    ],
  },
  {
    id: 'media-showcase',
    number: '08',
    title: 'Photos, Videos & Student Project Showcase',
    paragraphs: [
      'GRA celebrates student achievements through our website Gallery, Videos, Testimonials, and Parent Showcase events. By participating in GRA events or submitting project media, parents/participants grant GRA permission to feature non-sensitive event photos, robot builds, and testimonials unless a written opt-out request is sent to gra.stemsage@gmail.com.',
    ],
  },
  {
    id: 'liability-governing-law',
    number: '09',
    title: 'Limitation of Liability & Governing Law',
    paragraphs: [
      'To the maximum extent permitted by law, Global Robotics Academy and STEMSAGE Techworld LLP shall not be liable for any indirect, incidental, or consequential damages arising from website use, third-party competition rule changes, or network interruptions during online classes. Total liability for any claim shall not exceed the fees paid by the user for the specific program.',
      'These Terms are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.',
    ],
  },
];

const TermsAndConditions = () => {
  return (
    <div className="page legal-page">
      <section className="prog-hero legal-hero">
        <div className="wrap">
          <div className="prog-hero-inner">
            <span className="prog-eyebrow">LEGAL &amp; POLICIES</span>
            <h1>
              Terms &amp; <span className="prog-hero-accent">Conditions</span>
            </h1>
            <p className="prog-hero-sub">
              Governing all Global Robotics Academy programs, online courses, society labs, 1:1 mentoring, hardware kits, workshops, and competitions.
              <br />
              Last updated: December 2026 &middot; Operated by STEMSAGE Techworld LLP
            </p>
            <div className="prog-hero-pills">
              <Link to="/privacy-policy" className="legal-hero-link">
                Read Privacy Policy &rarr;
              </Link>
              <Link to="/contact" className="legal-hero-link">
                Contact Legal / Support &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="legal-body-section">
        <div className="wrap">
          <div className="legal-grid">
            {TERMS_SECTIONS.map((sec, idx) => (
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
              <span className="prog-section-kicker">QUESTIONS OR CLARIFICATIONS?</span>
              <h3>Reach out to the GRA &amp; STEMSAGE Team</h3>
              <p>
                Email us at <a href="mailto:gra.stemsage@gmail.com">gra.stemsage@gmail.com</a> or call{' '}
                <a href="tel:+919922552891">+91 9922552891</a> (Mumbai, India).
              </p>
            </div>
            <div className="legal-contact-actions">
              <Link to="/privacy-policy" className="cd-btn-outline">
                Privacy Policy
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

export default TermsAndConditions;
