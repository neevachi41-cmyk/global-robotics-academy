import React from 'react';
import PageHero from '../components/PageHero.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';

const ContactPage = () => {
  return (
    <div className="page">
      <PageHero
        variant="simple"
        eyebrow="CONTACT US"
        title="Start a conversation."
        subtitle="Have questions about our programs, 1:1 mentoring, or competition training? Reach out using the form or contact us directly."
      />
      <Contact />
      <Footer />
    </div>
  );
};

export default ContactPage;
