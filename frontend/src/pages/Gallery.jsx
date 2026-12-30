import React from 'react';
import PageHero from '../components/PageHero.jsx';
import Gallery from '../components/Gallery.jsx';
import Footer from '../components/Footer.jsx';

const GalleryPage = () => {
  return (
    <div className="page gallery-standalone-page">
      <PageHero
        variant="simple"
        eyebrow="GALLERY"
        title="See the teams in action."
        subtitle="Training, robot building, testing, and competition stories from across the Global Robotics Academy ecosystem."
      />
      <Gallery showAll={true} />
      <Footer />
    </div>
  );
};

export default GalleryPage;
