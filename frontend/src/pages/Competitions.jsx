import React from 'react';
import PageHero from '../components/PageHero.jsx';
import Competitions from '../components/Competitions.jsx';
import Footer from '../components/Footer.jsx';

const CompetitionsPage = () => {
  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow="COMPETITIONS"
        title="Prepare for the competitions that matter."
        subtitle="Competition availability, eligibility and participation depend on each competition's official rules, age categories, selection process and registration timelines."
      />
      <Competitions showAllCompetitions={true} />
      <Footer />
    </div>
  );
};

export default CompetitionsPage;
