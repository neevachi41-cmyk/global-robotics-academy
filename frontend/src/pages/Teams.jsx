import React from 'react';
import PageHero from '../components/PageHero.jsx';
import TeamSection from '../components/TeamSection.jsx';
import Footer from '../components/Footer.jsx';

const TeamsPage = () => {
  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow="TEAM ECOSYSTEM"
        title="We don't just train students. We build teams."
        subtitle="Meet the student-led robotics squads mentored within the Global Robotics Academy ecosystem across school, college, and national leagues."
      />
      <TeamSection showAll={true} />
      <Footer />
    </div>
  );
};

export default TeamsPage;
