import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero.jsx';
import TeamAchievements from '../components/TeamAchievements.jsx';
import Testimonials from '../components/Testimonials.jsx';
import Footer from '../components/Footer.jsx';
import { statsAPI } from '../services/api';
import { DEFAULT_STATS } from '../data/defaultStats';
import AutoFitText, { AutoFitGroup } from '../components/AutoFitText.jsx';

const IMPACT_STORIES = [
  {
    tag: 'Campus Robotics Culture',
    title: 'From textbook physics to live inter-school arenas',
    summary:
      'Partner schools integrate weekly plug-and-play electronics and sensor labs across grades, culminating in live campus showcase tournaments.',
  },
  {
    tag: 'Competition Mentorship',
    title: 'Teams progressing to WRO, Technoxian & national stages',
    summary:
      'Student squads train with standardised rulebooks, mock inspection rounds, and mechanical-electrical debugging sessions every week.',
  },
  {
    tag: 'Confidence Through Building',
    title: 'Practical engineering habits started early',
    summary:
      'Learners design, test, fail, iterate, and present working hardware—building communication and structured problem-solving alongside STEM fluency.',
  },
];

const Impact = () => {
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    let active = true;
    statsAPI
      .getAll()
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setStats(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow="OUR IMPACT"
        title="Measurable results across classrooms, labs, and competition arenas."
        subtitle="See how Global Robotics Academy is taking students from first circuits to national and international robotics stages."
      >
        <div className="hero-ctas" style={{ marginTop: '24px' }}>
          <Link className="btn" to="/programs">Explore Programs ↗</Link>
          <Link className="btn outline" to="/partner-with-us#partnership-form">Partner With Us ↗</Link>
        </div>
      </PageHero>

      <section className="gra-impact-metrics-section">
        <div className="wrap">
          <div className="gra-section-head-left">
            <span className="gra-kicker-label">BY THE NUMBERS</span>
            <h2>Academy outcomes so far.</h2>
          </div>
          <AutoFitGroup>
            <div className="gra-impact-kpi-grid">
              {stats.slice(0, 4).map((stat, idx) => (
                <div className="gra-impact-kpi-card" key={stat._id || idx}>
                  <AutoFitText className="gra-impact-kpi-num" maxPx={44} minPx={18}>
                    {stat.number}
                  </AutoFitText>
                  <div className="gra-impact-kpi-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </AutoFitGroup>
        </div>
      </section>

      <section className="gra-impact-stories-section">
        <div className="wrap">
          <div className="gra-section-head-left">
            <span className="gra-kicker-label">OUTCOME STORIES</span>
            <h2>How students &amp; schools grow with GRA.</h2>
          </div>
          <div className="gra-impact-stories-grid">
            {IMPACT_STORIES.map((story) => (
              <article key={story.title} className="gra-impact-story-card">
                <span className="gra-impact-story-tag">{story.tag}</span>
                <h3>{story.title}</h3>
                <p>{story.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <TeamAchievements />

      <Testimonials />

      <Footer />
    </div>
  );
};

export default Impact;
