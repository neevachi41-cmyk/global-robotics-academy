import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import ProgramIllustration from '../components/ProgramIllustration.jsx';

const ONLINE_COURSES = [
  {
    kind: 'arduino',
    icon: 'fa-solid fa-microchip',
    badge: 'Online',
    variant: 'online',
    title: 'Arduino Master Class',
    description: 'Build real circuits and program microcontrollers from first blink to full projects.',
    age: '11+',
    duration: '1 Week',
  },
  {
    kind: 'iot',
    icon: 'fa-solid fa-wifi',
    badge: 'Online',
    variant: 'online',
    title: 'IoT Master Class',
    description: 'Connect sensors and devices to the internet and build smart, connected projects.',
    age: '14+',
    duration: '2 Week',
  },
  {
    kind: 'gamedev',
    icon: 'fa-solid fa-gamepad',
    badge: 'Online',
    variant: 'online',
    title: 'Game Development Workshop',
    description: 'Design, code and publish your own playable games.',
    age: '10+',
    duration: '2 Week',
  },
  {
    kind: 'scratch',
    icon: 'fa-solid fa-cubes',
    badge: 'Online',
    variant: 'online',
    title: 'Scratch Programming Workshop',
    description: 'Block-based coding that makes programming logic fun for young learners.',
    age: '8+',
    duration: '1 Week',
  },
  {
    kind: 'aiml',
    icon: 'fa-solid fa-microchip',
    badge: 'Online',
    variant: 'online',
    title: 'AIML Workshop',
    description: 'Hands-on introduction to Artificial Intelligence and Machine Learning.',
    age: '10+',
    duration: '1 Week',
  },
  {
    kind: 'space',
    icon: 'fa-solid fa-rocket',
    badge: 'Online',
    variant: 'online',
    title: 'Space Learning Workshop',
    description: 'Explore rockets, satellites and space science through activities and builds.',
    age: '10+',
    duration: '1 Week',
  },
  {
    kind: 'arduino-adv',
    icon: 'fa-solid fa-gear',
    badge: 'Online · Advanced',
    variant: 'advanced',
    title: 'Arduino Master Class (Advanced)',
    description: 'Go beyond the basics: advanced sensors, communication protocols and complete embedded projects.',
    age: '18+',
    duration: '30+ hrs',
  },
  {
    kind: 'iot-adv',
    icon: 'fa-solid fa-wifi',
    badge: 'Online · Advanced',
    variant: 'advanced',
    title: 'IoT Master Class (Advanced)',
    description: 'Build cloud-connected systems with dashboards, remote control and real-time data.',
    age: '18+',
    duration: '30+ hrs',
  },
  {
    kind: 'autonomous',
    icon: 'fa-solid fa-robot',
    badge: 'Online · Advanced',
    variant: 'advanced',
    title: 'Autonomous Robotics Master Class',
    description: 'Design robots that sense, decide and navigate on their own, from sensors to path planning.',
    age: '18+',
    duration: '30+ hrs',
  },
];

const OFFLINE_WORKSHOPS = [
  {
    kind: 'roborace',
    icon: 'fa-solid fa-car-side',
    title: 'RoboRace & Pick and Place Workshop',
    description: 'Build fast, controllable race robots and gripper bots for pick-and-place challenges.',
    age: '8+',
    duration: '12+ hrs',
  },
  {
    kind: 'robosoccer',
    icon: 'fa-solid fa-futbol',
    title: 'RoboSoccer & RoboSumo Workshop',
    description: 'Design robots that push, defend and score on real competition arenas.',
    age: '10+',
    duration: '12+ hrs',
  },
  {
    kind: 'linefollower',
    icon: 'fa-solid fa-route',
    title: 'Line Follower & Maze Solver Workshop',
    description: 'Program autonomous robots with sensors to follow lines and solve mazes.',
    age: '14+',
    duration: '12+ hrs',
  },
  {
    kind: 'robowars',
    icon: 'fa-solid fa-shield-halved',
    title: 'Robo Wars Workshop',
    description: 'Engineer strong, safe combat robots for battle competitions.',
    age: '14+',
    duration: '12+ hrs',
  },
  {
    kind: 'drone',
    icon: 'fa-solid fa-plane-up',
    title: 'Drone Workshop',
    description: 'Assemble, calibrate and fly your own drone.',
    age: '14+',
    duration: '12+ hrs',
  },
  {
    kind: 'customised',
    icon: 'fa-solid fa-gears',
    title: 'Customised Robotics Workshop',
    description: 'A workshop designed around your school, college or event’s needs.',
    age: 'Customised',
    duration: 'Customised',
  },
];

const Programs = () => {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="page prog-page">
      {/* Dark Grid Hero */}
      <section className="prog-hero">
        <div className="wrap">
          <div className="prog-hero-inner">
            <span className="prog-eyebrow">PROGRAMS</span>
            <h1>
              Learn online. Build at home.
              <br />
              <span className="prog-hero-accent">Compete on the arena.</span>
            </h1>
            <p className="prog-hero-sub">
              Choose the program that fits your child ; from online master classes to hands-on competitive robotics workshops.
            </p>
            <div className="prog-hero-pills">
              <button type="button" onClick={() => scrollToSection('online-courses')}>
                Online Courses
              </button>
              <button type="button" onClick={() => scrollToSection('society-program')}>
                Society Residential Program
              </button>
              <button type="button" onClick={() => scrollToSection('guidance-classes')}>
                1:1 Guidance Classes
              </button>
              <button type="button" onClick={() => scrollToSection('offline-workshops')}>
                Offline Competitive Workshops
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 01 · ONLINE COURSES */}
      <section id="online-courses" className="prog-section-light">
        <div className="wrap">
          <span className="prog-section-kicker">01 &middot; ONLINE COURSES</span>
          <h2 className="prog-section-title">
            Master classes &amp; workshops, from
            <br />
            anywhere.
          </h2>

          <div className="prog-cards-grid">
            {ONLINE_COURSES.map((course) => (
              <article key={course.title} className="prog-card-light">
                <div className="prog-card-art">
                  <ProgramIllustration kind={course.kind} />
                  <span className="prog-age-circle" title={`Age group: ${course.age}`}>
                    {course.age}
                  </span>
                </div>
                <div className="prog-card-toprow">
                  <span className={`prog-card-icon ${course.variant === 'advanced' ? 'is-dark' : ''}`} aria-hidden="true">
                    <i className={course.icon}></i>
                  </span>
                  <span className={`prog-badge ${course.variant === 'advanced' ? 'is-advanced' : ''}`}>
                    {course.badge}
                  </span>
                </div>
                <h3>{course.title}</h3>
                <p className="prog-card-desc">{course.description}</p>
                <div className="prog-card-meta">
                  <span>Duration: {course.duration}</span>
                </div>
                <Link to="/contact" className="prog-card-link">
                  Enquire &rarr;
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · SOCIETY RESIDENTIAL PROGRAM */}
      <section id="society-program" className="prog-feature-section prog-feature-cyan">
        <div className="wrap">
          <div className="prog-feature-grid">
            <div className="prog-feature-copy">
              <span className="prog-section-kicker">02 &middot; SOCIETY RESIDENTIAL PROGRAM</span>
              <h2>
                Robotics, right inside your
                <br />
                society.
              </h2>
              <p>
                We bring the lab to your housing society &mdash; regular hands-on sessions close to home.
              </p>
              <ul className="prog-check-list is-cyan">
                <li>Sessions held within your society premises</li>
                <li>Kits, mentors and projects provided by GRA</li>
                <li>Batches grouped by age and level</li>
                <li>Showcase events for parents</li>
              </ul>
              <Link to="/contact" className="prog-feature-btn is-cyan">
                Enquire Now &rarr;
              </Link>
            </div>

            <div className="prog-photo-placeholder is-cyan">
              <i className="fa-solid fa-house" aria-hidden="true"></i>
              <span>[PHOTO &mdash; session in a housing society]</span>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · 1:1 ROBOTICS GUIDANCE CLASSES */}
      <section id="guidance-classes" className="prog-feature-section prog-feature-peach">
        <div className="wrap">
          <div className="prog-feature-grid">
            <div className="prog-feature-copy">
              <span className="prog-section-kicker is-orange">03 &middot; 1:1 ROBOTICS GUIDANCE CLASSES</span>
              <h2>
                Personal mentoring, at your
                <br />
                child&rsquo;s pace.
              </h2>
              <p>
                One student. One mentor. A plan built around their goals &mdash; from basics to competition prep.
              </p>
              <ul className="prog-check-list is-orange">
                <li>Personalised learning plan</li>
                <li>Flexible timings, online or offline</li>
                <li>Competition-specific guidance</li>
                <li>Regular progress updates for parents</li>
              </ul>
              <Link to="/contact" className="prog-feature-btn is-orange">
                Enquire Now &rarr;
              </Link>
            </div>

            <div className="prog-photo-placeholder is-orange">
              <i className="fa-solid fa-user-group" aria-hidden="true"></i>
              <span>[PHOTO &mdash; mentor with student]</span>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · OFFLINE COMPETITIVE ROBOTICS WORKSHOPS */}
      <section id="offline-workshops" className="prog-section-dark">
        <div className="wrap">
          <span className="prog-section-kicker">04 &middot; OFFLINE COMPETITIVE ROBOTICS WORKSHOPS</span>
          <h2 className="prog-section-title is-white">
            Build it. Test it. Take it to the arena.
          </h2>

          <div className="prog-cards-grid">
            {OFFLINE_WORKSHOPS.map((ws) => (
              <article key={ws.title} className="prog-card-dark">
                <div className="prog-card-art">
                  <ProgramIllustration kind={ws.kind} />
                  <span className="prog-age-circle" title={`Age group: ${ws.age}`}>
                    {ws.age === 'Customised' ? 'All' : ws.age}
                  </span>
                </div>
                <div className="prog-card-toprow">
                  <span className="prog-card-icon is-dark-blue" aria-hidden="true">
                    <i className={ws.icon}></i>
                  </span>
                  <span className="prog-badge is-offline">Offline</span>
                </div>
                <h3>{ws.title}</h3>
                <p className="prog-card-desc">{ws.description}</p>
                <div className="prog-card-meta">
                  <span>Duration: {ws.duration}</span>
                </div>
                <Link to="/contact" className="prog-card-link">
                  Enquire &rarr;
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Cyan CTA Strip */}
      <section className="prog-bottom-cta">
        <div className="wrap">
          <div className="prog-bottom-cta-inner">
            <h2>
              Not sure which program fits?
              <br />
              We&rsquo;ll help you choose.
            </h2>
            <Link to="/contact" className="prog-bottom-cta-btn">
              Talk to Us &rarr;
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Programs;
