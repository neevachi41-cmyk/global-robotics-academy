import React, { useState } from 'react';
import Footer from '../components/Footer.jsx';
import DemoLectureForm from '../components/DemoLectureForm.jsx';
import './Guidance.css';

const STAGES = [
  { icon: 'fa-solid fa-seedling', title: 'Pre-Primary', sub: 'Little minds, big ideas' },
  { icon: 'fa-solid fa-shapes', title: 'Primary', sub: 'Explore & discover' },
  { icon: 'fa-solid fa-microchip', title: 'Secondary', sub: 'Build & experiment' },
  { icon: 'fa-solid fa-rocket', title: 'Higher Secondary', sub: 'Innovate & compete' },
  { icon: 'fa-solid fa-graduation-cap', title: 'Jr. College', sub: 'Engineer your future' },
];

const GUIDANCE_SERVICES = [
  {
    icon: 'fa-solid fa-user-graduate',
    title: 'Expert tutors. Every robotics domain.',
    desc: 'Competent, experienced Robo Gurus who bring the right expertise to your child’s learning journey.',
  },
  {
    icon: 'fa-solid fa-house-laptop',
    title: 'Learn from the comfort of home',
    desc: 'Choose engaging online classes or personalized offline guidance, right where your child feels comfortable.',
  },
  {
    icon: 'fa-regular fa-clock',
    title: 'Your time. Your learning pace.',
    desc: 'Affordable guidance and convenient timings, customized around your child’s availability.',
  },
  {
    icon: 'fa-solid fa-flask',
    title: 'A truly engaging experience',
    desc: 'Turn curiosity into confidence with hands-on experiments, creative projects and real-world problem solving.',
  },
  {
    icon: 'fa-solid fa-location-dot',
    title: 'Great mentors, closer to you',
    desc: 'Access top-notch tutors in Pune and Nashik, with more cities joining our robotics community soon.',
  },
  {
    icon: 'fa-solid fa-trophy',
    title: 'Ready for a bigger stage',
    desc: 'Achieve academic excellence and prepare for national and global robotics competitions with a handpicked Robo Guru.',
  },
];

const BENEFITS = [
  'Personalized 1:1 mentorship',
  'Project & competition guidance',
  'Online & offline learning',
  'Learn at your own pace',
  'Customized class timings',
  'A wide network of trainers',
  'Free demo classes',
  'Build, experiment & innovate',
];

const StepVector01 = () => (
  <svg viewBox="0 0 180 180" className="g11-step-vector" aria-hidden="true">
    {/* Outer editorial ring */}
    <circle cx="90" cy="90" r="76" fill="#f0f9ff" stroke="#0096B9" strokeWidth="1.6" />
    {/* Subtle leaf/organic background shapes */}
    <ellipse cx="48" cy="128" rx="14" ry="22" fill="#e0f2fe" transform="rotate(-18 48 128)" />
    <ellipse cx="132" cy="132" rx="12" ry="18" fill="#e0f2fe" transform="rotate(20 132 132)" />
    {/* Smartphone frame */}
    <rect x="64" y="34" width="56" height="106" rx="10" fill="#1e293b" />
    <rect x="68" y="42" width="48" height="90" rx="6" fill="#ffffff" />
    <rect x="84" y="37" width="16" height="2.5" rx="1.2" fill="#64748b" />
    {/* Form fields inside phone */}
    <circle cx="92" cy="54" r="6" fill="#e0f2fe" />
    <circle cx="92" cy="53" r="2.5" fill="#0096B9" />
    <rect x="74" y="66" width="36" height="8" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
    <rect x="74" y="79" width="36" height="8" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
    <rect x="74" y="92" width="36" height="8" rx="3" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
    <rect x="79" y="106" width="26" height="9" rx="4.5" fill="#0096B9" />
    {/* Flat character standing & tapping form */}
    <circle cx="96" cy="84" r="6.5" fill="#1e293b" />
    {/* Torso (accent orange-amber shirt like reference) */}
    <path d="M89 92 L105 92 L103 114 L90 114 Z" fill="#0284c7" />
    {/* Raised arm tapping screen */}
    <path d="M103 95 L117 85 L114 75" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Left arm on hip */}
    <path d="M90 95 L81 103 L89 109" fill="none" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Legs */}
    <path d="M92 114 L85 148" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    <path d="M101 114 L106 148" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    {/* Shoes */}
    <ellipse cx="83" cy="150" rx="5" ry="2.5" fill="#0f172a" />
    <ellipse cx="108" cy="150" rx="5" ry="2.5" fill="#0f172a" />
  </svg>
);

const StepVector02 = () => (
  <svg viewBox="0 0 180 180" className="g11-step-vector" aria-hidden="true">
    {/* Outer editorial ring */}
    <circle cx="90" cy="90" r="76" fill="#f0f9ff" stroke="#0096B9" strokeWidth="1.6" />
    {/* Browser / Dashboard window */}
    <rect x="44" y="44" width="96" height="82" rx="9" fill="#334155" />
    <circle cx="53" cy="51" r="2" fill="#94a3b8" />
    <circle cx="60" cy="51" r="2" fill="#94a3b8" />
    <circle cx="67" cy="51" r="2" fill="#94a3b8" />
    {/* Left mini mentor card */}
    <rect x="52" y="60" width="32" height="44" rx="5" fill="#ffffff" />
    <circle cx="68" cy="74" r="8" fill="#e0f2fe" />
    <circle cx="68" cy="72" r="4" fill="#0284c7" />
    <rect x="58" y="86" width="20" height="3.5" rx="1.5" fill="#cbd5e1" />
    <rect x="61" y="93" width="14" height="3.5" rx="1.5" fill="#e2e8f0" />
    {/* Right highlighted demo card */}
    <rect x="90" y="58" width="44" height="58" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
    <circle cx="112" cy="73" r="9" fill="#e0f2fe" />
    <circle cx="112" cy="71" r="4" fill="#0096B9" />
    <rect x="98" y="86" width="28" height="4" rx="2" fill="#0284c7" />
    <rect x="100" y="94" width="24" height="3.5" rx="1.5" fill="#cbd5e1" />
    <rect x="102" y="102" width="20" height="7" rx="3.5" fill="#0096B9" />
    {/* Flat character selecting mentor card */}
    <circle cx="72" cy="91" r="6.5" fill="#1e293b" />
    <path d="M64 99 L81 99 L79 122 L65 122 Z" fill="#0284c7" />
    {/* Arm pointing to highlighted card */}
    <path d="M79 103 L96 96 L104 86" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Legs */}
    <path d="M68 122 L60 150" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    <path d="M76 122 L80 150" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
    <ellipse cx="58" cy="152" rx="5" ry="2.5" fill="#0f172a" />
    <ellipse cx="82" cy="152" rx="5" ry="2.5" fill="#0f172a" />
  </svg>
);

const StepVector03 = () => (
  <svg viewBox="0 0 180 180" className="g11-step-vector" aria-hidden="true">
    {/* Outer editorial ring */}
    <circle cx="90" cy="90" r="76" fill="#f0f9ff" stroke="#0096B9" strokeWidth="1.6" />
    {/* Smartphone checklist screen */}
    <rect x="52" y="34" width="58" height="108" rx="10" fill="#1e293b" />
    <rect x="56" y="42" width="50" height="92" rx="6" fill="#ffffff" />
    <rect x="73" y="37" width="16" height="2.5" rx="1.2" fill="#64748b" />
    {/* Checklist rows */}
    {[56, 70, 84, 98, 112].map((y, i) => (
      <g key={y}>
        <circle cx="65" cy={y} r="3.5" fill={i === 1 ? '#0e7490' : '#e2e8f0'} />
        <rect x="73" y={y - 2} width={i === 1 ? 26 : 24} height="4" rx="2" fill={i === 1 ? '#0e7490' : '#cbd5e1'} />
      </g>
    ))}
    {/* Highlighted selection bar */}
    <line x1="65" y1="70" x2="114" y2="70" stroke="#0096B9" strokeWidth="2.5" strokeLinecap="round" />
    {/* Flat character standing on right checking off match */}
    <circle cx="122" cy="84" r="6" fill="#1e293b" />
    <path d="M115 92 L130 92 L129 116 L116 116 Z" fill="#0284c7" />
    {/* Arm reaching to checklist */}
    <path d="M116 95 L103 86 L100 72" fill="none" stroke="#0284c7" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Document/tablet held */}
    <rect x="115" y="102" width="12" height="10" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
    {/* Legs */}
    <path d="M119 116 L116 149" stroke="#1e293b" strokeWidth="5.8" strokeLinecap="round" />
    <path d="M126 116 L131 149" stroke="#1e293b" strokeWidth="5.8" strokeLinecap="round" />
    <ellipse cx="114" cy="151" rx="5" ry="2.5" fill="#0f172a" />
    <ellipse cx="133" cy="151" rx="5" ry="2.5" fill="#0f172a" />
  </svg>
);

const STEPS = [
  {
    num: '01',
    title: 'Tell us about your child',
    desc: 'Register on the GRA website or contact us with your child’s interests and learning goals.',
    Vector: StepVector01,
  },
  {
    num: '02',
    title: 'Book a free demo class',
    desc: 'Meet a robotics mentor and experience personalized learning with a free demo.',
    Vector: StepVector02,
  },
  {
    num: '03',
    title: 'Meet your perfect Robo Guru',
    desc: 'Choose the right mentor for your child and begin their robotics adventure.',
    Vector: StepVector03,
  },
];

const GRA_DIFFERENCE = [
  { icon: 'fa-solid fa-indian-rupee-sign', text: 'Affordable learning' },
  { icon: 'fa-solid fa-chalkboard-user', text: 'Experienced robotics tutors' },
  { icon: 'fa-solid fa-shield-halved', text: 'Transparent payment system' },
  { icon: 'fa-solid fa-bolt', text: 'Connect with a tutor in 24 hours' },
  { icon: 'fa-solid fa-house-circle-check', text: 'Free demo at home' },
  { icon: 'fa-solid fa-bullseye', text: 'Personalized learning & attention' },
  { icon: 'fa-solid fa-chart-line', text: 'Monthly progress feedback' },
  { icon: 'fa-solid fa-rotate', text: 'Teacher replacement facility' },
  { icon: 'fa-solid fa-user-check', text: 'Male & female tutors on request' },
];

const NEIGHBOURHOODS = {
  Pune: ['Baner', 'Hinjewadi', 'Wakad', 'Moshi', 'Bhosari', 'Akurdi', 'Hadapsar'],
  Nashik: ['College Road', 'Gangapur Road', 'Indira Nagar', 'Nashik Road', 'Panchavati', 'Cidco', 'Satpur'],
  Mumbai: ['Powai', 'Andheri', 'Bandra', 'Thane', 'Navi Mumbai', 'Dadar', 'Borivali'],
};

const Guidance = () => {
  const [selectedCity, setSelectedCity] = useState('Pune');
  const cities = Object.keys(NEIGHBOURHOODS);
  const selectedCityIndex = Math.max(0, cities.indexOf(selectedCity));

  const scrollToId = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="page g11-page">
      {/* 1. Dark Teal/Navy Hero */}
      <section className="g11-hero">
        <div className="wrap">
          <div className="g11-hero-grid">
            <div className="g11-hero-copy">
              <h1>
                1:1 Robotics
                <br />
                Guidance.
                <br />
                <span className="g11-hero-accent">
                  Built around your
                  <br />
                  child.
                </span>
              </h1>
              <p className="g11-hero-sub">
                One curious mind. One dedicated Robo Guru.
                <br />
                Personalized mentorship to help your child learn, build and take their ideas to the world.
              </p>
              <div className="g11-hero-actions">
                <button
                  type="button"
                  className="g11-btn-primary"
                  onClick={() => scrollToId('guidance-demo-form')}
                >
                  Book a Free Demo ↗
                </button>
                <button
                  type="button"
                  className="g11-btn-ghost"
                  onClick={() => scrollToId('guidance-services')}
                >
                  Explore our guidance ↗
                </button>
              </div>
              <div className="g11-hero-trust">
                <span>
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i> Expert Robo Gurus
                </span>
                <span>
                  <i className="fa-solid fa-laptop-house" aria-hidden="true"></i> Online &amp; Offline
                </span>
                <span>
                  <i className="fa-solid fa-layer-group" aria-hidden="true"></i> Every learning stage
                </span>
              </div>
            </div>

            <div className="g11-hero-visual">
              <div className="g11-robot-stage" aria-hidden="true">
                <svg viewBox="0 0 360 320" className="g11-robot-svg">
                  {/* Subtle accent dots & orbit */}
                  <circle cx="52" cy="58" r="7" fill="#0096B9" opacity="0.7" />
                  <circle cx="315" cy="84" r="5" fill="#38bdf8" opacity="0.85" />
                  <circle cx="305" cy="222" r="6" fill="#38bdf8" opacity="0.7" />
                  <circle cx="58" cy="226" r="5" fill="#0096B9" opacity="0.8" />
                  {/* Antenna */}
                  <line x1="180" y1="30" x2="180" y2="62" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="180" cy="24" r="10" fill="#0096B9" />
                  {/* Robot Head */}
                  <rect x="108" y="60" width="144" height="96" rx="28" fill="#ffffff" />
                  {/* Ears */}
                  <rect x="92" y="90" width="16" height="36" rx="8" fill="#38bdf8" />
                  <rect x="252" y="90" width="16" height="36" rx="8" fill="#38bdf8" />
                  {/* Visor */}
                  <rect x="124" y="76" width="112" height="64" rx="18" fill="#091322" />
                  {/* Glowing Eyes & Smile */}
                  <circle cx="154" cy="104" r="10" fill="#38bdf8" />
                  <circle cx="206" cy="104" r="10" fill="#38bdf8" />
                  <circle cx="157" cy="101" r="3" fill="#ffffff" />
                  <circle cx="209" cy="101" r="3" fill="#ffffff" />
                  <path d="M162 124 Q180 136 198 124" fill="none" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
                  {/* Neck */}
                  <rect x="164" y="156" width="32" height="14" rx="4" fill="#94a3b8" />
                  {/* Torso */}
                  <rect x="120" y="168" width="120" height="96" rx="24" fill="#ffffff" />
                  <rect x="142" y="190" width="76" height="44" rx="12" fill="#e6f4f7" />
                  <circle cx="162" cy="212" r="7" fill="#0096B9" />
                  <circle cx="180" cy="212" r="7" fill="#38bdf8" />
                  <circle cx="198" cy="212" r="7" fill="#0284c7" />
                  {/* Arms */}
                  <path d="M120 192 C86 194 76 168 86 144" fill="none" stroke="#ffffff" strokeWidth="18" strokeLinecap="round" />
                  <path d="M240 192 C274 194 284 168 274 144" fill="none" stroke="#ffffff" strokeWidth="18" strokeLinecap="round" />
                  {/* Legs */}
                  <rect x="142" y="262" width="24" height="32" rx="10" fill="#cbd5e1" />
                  <rect x="194" y="262" width="24" height="32" rx="10" fill="#cbd5e1" />
                </svg>
                <div className="g11-hero-float-card">
                  <span className="g11-float-icon">
                    <i className="fa-solid fa-star" aria-hidden="true"></i>
                  </span>
                  <div>
                    <strong>Small steps. Big discoveries.</strong>
                    <span>A mentor for every young innovator.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Age / Learning Stages Strip */}
      <section className="g11-stages-band">
        <div className="wrap">
          <p className="g11-stages-caption">
            Big ideas have no age limit. Find your child&rsquo;s starting point.
          </p>
          <div className="g11-stages-grid">
            {STAGES.map((stage) => (
              <button
                key={stage.title}
                type="button"
                className="g11-stage-card"
                onClick={() => scrollToId('guidance-demo-form')}
              >
                <span className="g11-stage-icon" aria-hidden="true">
                  <i className={stage.icon}></i>
                </span>
                <div>
                  <strong>{stage.title}</strong>
                  <span>{stage.sub}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Personalized 1:1 Robotics Guidance Services */}
      <section id="guidance-services" className="g11-section g11-bg-white">
        <div className="wrap">
          <div className="g11-section-head">
            <span className="g11-kicker">GUIDANCE THAT MAKES A DIFFERENCE</span>
            <h2>Personalized 1:1 Robotics Guidance Services</h2>
            <p>
              The right mentor. The right approach. Everything your child needs to turn a spark of curiosity into something extraordinary.
            </p>
          </div>
          <div className="g11-services-grid">
            {GUIDANCE_SERVICES.map((item) => (
              <article key={item.title} className="g11-service-item">
                <div className="g11-service-icon" aria-hidden="true">
                  <i className={item.icon}></i>
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How can students benefit? */}
      <section className="g11-section g11-bg-tint">
        <div className="wrap">
          <div className="g11-benefit-grid">
            <div className="g11-benefit-art" aria-hidden="true">
              <div className="g11-benefit-card-art">
                <svg viewBox="0 0 380 280" className="g11-benefit-svg">
                  {/* Desk */}
                  <rect x="34" y="214" width="312" height="14" rx="7" fill="#091322" />
                  {/* Mentor figure */}
                  <circle cx="102" cy="112" r="24" fill="#091322" />
                  <path d="M62 214 C62 162 142 162 142 214 Z" fill="#0096B9" />
                  {/* Student figure */}
                  <circle cx="278" cy="126" r="21" fill="#091322" />
                  <path d="M242 214 C242 168 314 168 314 214 Z" fill="#38bdf8" />
                  {/* Robot on desk */}
                  <rect x="160" y="164" width="60" height="44" rx="10" fill="#0096B9" />
                  <circle cx="176" cy="210" r="10" fill="#091322" />
                  <circle cx="204" cy="210" r="10" fill="#091322" />
                  <rect x="172" y="174" width="36" height="16" rx="5" fill="#ffffff" />
                  <circle cx="184" cy="182" r="3" fill="#091322" />
                  <circle cx="196" cy="182" r="3" fill="#091322" />
                  {/* Floating code & idea bubbles */}
                  <circle cx="190" cy="108" r="20" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2.5" />
                  <circle cx="190" cy="108" r="7" fill="#38bdf8" />
                  <rect x="242" y="54" width="76" height="34" rx="10" fill="#e0f2fe" />
                  <text x="280" y="76" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="700">{'{ run() }'}</text>
                </svg>
                <div className="g11-art-footer-pill">
                  <span>&#123; run() &#125;</span>
                </div>
              </div>
            </div>

            <div className="g11-benefit-copy">
              <span className="g11-kicker is-left">EVERY STUDENT IS ONE OF A KIND</span>
              <h2>How can students benefit?</h2>
              <p>
                At Global Robotics Academy (GRA), we understand that every student has a unique imagination, learning pace and robotics interests.
              </p>
              <p>
                Our 1:1 Robotics Guidance Program connects your child with experienced mentors who help them learn, build, innovate and compete. From a beginner&rsquo;s first robot to national and international competitions, we guide every stage of their journey.
              </p>
              <ul className="g11-benefit-list">
                {BENEFITS.map((b) => (
                  <li key={b}>
                    <i className="fa-solid fa-check" aria-hidden="true"></i>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="g11-btn-primary"
                onClick={() => scrollToId('guidance-demo-form')}
              >
                Find your child&rsquo;s Robo Guru ↗
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Three Simple Steps */}
      <section className="g11-section g11-bg-white">
        <div className="wrap">
          <div className="g11-section-head">
            <span className="g11-kicker">A SIMPLE START TO SOMETHING AMAZING</span>
            <h2>Your Robo Guru, in three simple steps.</h2>
            <p>Less searching. More discovering. Let&rsquo;s get your child started.</p>
          </div>
          <div className="g11-steps-grid">
            {STEPS.map((step) => {
              const StepVector = step.Vector;
              return (
                <article key={step.num} className="g11-step-card">
                  <div className="g11-step-vector-wrap">
                    <StepVector />
                    <span className="g11-step-badge">{step.num}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. The GRA Difference (Dark Band) */}
      <section className="g11-section g11-bg-dark">
        <div className="wrap">
          <div className="g11-section-head is-dark">
            <span className="g11-kicker is-dark">THE GRA DIFFERENCE</span>
            <h2>Thoughtfully designed for your family.</h2>
            <p>Great learning, with the flexibility and peace of mind you deserve.</p>
          </div>
          <div className="g11-diff-grid">
            {GRA_DIFFERENCE.map((item) => (
              <div key={item.text} className="g11-diff-item">
                <i className={item.icon} aria-hidden="true"></i>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Find us in your neighbourhood */}
      <section className="g11-section g11-bg-white">
        <div className="wrap">
          <div className="g11-section-head">
            <span className="g11-kicker">LEARNING, A LITTLE CLOSER TO HOME</span>
            <h2>Find us in your neighbourhood.</h2>
            <p>Personalized offline guidance in Pune, Nashik and Mumbai. Online learning, wherever you are.</p>
          </div>

          <div className="g11-city-tabs">
            <div className="gra-glide-tabs" role="tablist" aria-label="Choose city">
              <span
                className="gra-glide-indicator"
                aria-hidden="true"
                style={{
                  width: `calc(${100 / cities.length}% - 4px)`,
                  transform: `translateX(${selectedCityIndex * 100}%)`,
                }}
              />
              {cities.map((city) => (
                <button
                  key={city}
                  type="button"
                  role="tab"
                  aria-selected={selectedCity === city}
                  className={`gra-glide-tab ${selectedCity === city ? 'is-active' : ''}`}
                  onClick={() => setSelectedCity(city)}
                >
                  <i className="fa-solid fa-location-dot" aria-hidden="true"></i> {city}
                </button>
              ))}
            </div>
          </div>

          <div className="g11-city-card">
            <div className="g11-city-card-head">
              <h3>
                <i className="fa-solid fa-map-pin" aria-hidden="true"></i> Now guiding young innovators in {selectedCity}
              </h3>
              <span className="g11-active-pill">&bull; Active</span>
            </div>
            <div className="g11-locality-chips">
              {NEIGHBOURHOODS[selectedCity].map((loc) => (
                <span key={loc} className="g11-locality-chip">
                  {loc}
                </span>
              ))}
            </div>
          </div>

          <p className="g11-coming-soon">
            <strong>Coming soon:</strong> Shirpur &middot; Dhule &middot; Nagpur &middot; Surat &middot; Ahmedabad &middot; Hyderabad &middot; Solapur &middot; &amp; more
          </p>
        </div>
      </section>

      {/* 8. Demo Lecture Form */}
      <DemoLectureForm id="guidance-demo-form" programName="1:1 Robotics Guidance" />

      <Footer />
    </div>
  );
};

export default Guidance;
