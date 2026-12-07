import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './index.css';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import MomentumStats from './components/MomentumStats.jsx';
import Difference from './components/Difference.jsx';
import PartnerBand from './components/PartnerBand.jsx';
import Pathway from './components/Pathway.jsx';
import Competitions from './components/Competitions.jsx';
import TeamSection from './components/TeamSection.jsx';
import Gallery from './components/Gallery.jsx';
import Footer from './components/Footer.jsx';
import About from './pages/About.jsx';
import CompetitionsPage from './pages/Competitions.jsx';
import Programs from './pages/Programs.jsx';
import TeamsPage from './pages/Teams.jsx';
import Impact from './pages/Impact.jsx';
import Partners from './pages/Partners.jsx';
import GalleryPage from './pages/Gallery.jsx';
import Videos from './pages/Videos.jsx';
import ContactPage from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import TeamForm from './pages/TeamForm.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import ProtectedRoute from './components/admin/ProtectedRoute.jsx';
import AdminLogin from './pages/admin/Login.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminCompetitions from './pages/admin/Competitions.jsx';
import AdminPrograms from './pages/admin/Programs.jsx';
import AdminPathway from './pages/admin/Pathway.jsx';
import AdminStats from './pages/admin/Stats.jsx';
import AdminSlideshows from './pages/admin/Slideshows.jsx';
import AdminTeams from './pages/admin/Teams.jsx';
import AdminGallery from './pages/admin/Gallery.jsx';
import AdminContact from './pages/admin/Contact.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import TermsAndConditions from './pages/TermsAndConditions.jsx';
import NotFound from './pages/NotFound.jsx';

// Page metadata configuration
const pageMetadata = {
  '/': {
    title: 'Global Robotics Academy — From Classroom to Competition',
    description: 'Global Robotics Academy empowers students to excel in robotics competitions, STEM programs, and AI competitions. Build, innovate, and compete globally.'
  },
  '/about': {
    title: 'About Us — Global Robotics Academy',
    description: 'Learn about Global Robotics Academy\'s mission to bring robotics education to students worldwide and prepare them for international competitions.'
  },
  '/programs': {
    title: 'Programs — Global Robotics Academy',
    description: 'Explore our comprehensive robotics training programs, AI competition preparation, and STEM courses designed for students of all levels.'
  },
  '/competitions': {
    title: 'Competitions — Global Robotics Academy',
    description: 'Discover the robotics competitions our teams participate in, including WRO, Technoxian, and other international challenges.'
  },
  '/teams': {
    title: 'Our Teams — Global Robotics Academy',
    description: 'Meet the talented teams from Global Robotics Academy who compete at national and international robotics competitions.'
  },
  '/impact': {
    title: 'Our Impact — Global Robotics Academy',
    description: 'See how Global Robotics Academy is making a difference in STEM education and preparing students for future careers in technology.'
  },
  '/partners': {
    title: 'Schools & Partners — Global Robotics Academy',
    description: 'Partner with Global Robotics Academy to bring world-class robotics education to your school or organization.'
  },
  '/gallery': {
    title: 'Gallery — Global Robotics Academy',
    description: 'View photos and highlights from our robotics competitions, training sessions, and team achievements.'
  },
  '/videos': {
    title: 'Videos — Global Robotics Academy',
    description: 'Watch videos of our robotics teams in action, competition highlights, and educational content.'
  },
  '/contact': {
    title: 'Contact Us — Global Robotics Academy',
    description: 'Get in touch with Global Robotics Academy to learn more about our programs, partnerships, and enrollment opportunities.'
  },
  '/login': {
    title: 'Login — Global Robotics Academy',
    description: 'Sign in to your Global Robotics Academy account to access programs and team management features.'
  },
  '/signup': {
    title: 'Sign Up — Global Robotics Academy',
    description: 'Create an account with Global Robotics Academy to start your robotics journey and access our programs.'
  },
  '/team-form': {
    title: 'Build Your Team — Global Robotics Academy',
    description: 'Register your robotics team with Global Robotics Academy and start competing in national and international competitions.'
  },
  '/forgot-password': {
    title: 'Forgot Password — Global Robotics Academy',
    description: 'Reset your Global Robotics Academy account password to regain access to your account.'
  },
  '/privacy-policy': {
    title: 'Privacy Policy — Global Robotics Academy',
    description: 'Read Global Robotics Academy\'s privacy policy to understand how we protect your personal information.'
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions — Global Robotics Academy',
    description: 'Review Global Robotics Academy\'s terms and conditions for using our platform and services.'
  },
  '/admin': {
    title: 'Admin Dashboard — Global Robotics Academy',
    description: 'Access the Global Robotics Academy admin dashboard to manage programs, teams, and competitions.'
  },
  '/admin/pathway': {
    title: 'Pathway Boxes — Global Robotics Academy Admin',
    description: 'Manage and edit the pathway milestone boxes shown on the Home and About pages.'
  },
  '/admin/stats': {
    title: 'Impact Stats — Global Robotics Academy Admin',
    description: 'Manage and edit the impact statistics boxes shown on the website.'
  },
  '/admin/slideshows': {
    title: 'Slideshow Boxes — Global Robotics Academy Admin',
    description: 'Manage Hero and Momentum slideshow images and captions.'
  },
  '/admin/login': {
    title: 'Admin Login — Global Robotics Academy',
    description: 'Sign in to the Global Robotics Academy admin panel to manage the platform.'
  }
};

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = pageMetadata[pathname] || pageMetadata['/'];
    document.title = metadata.title;

    // Update or create meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.name = 'description';
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = metadata.description;
  }, [pathname]);

  return null;
}

function App() {
  return (
    <Router>
      <div className="App">
        <ScrollToTop />
        <PageMetadata />
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              <>
                <Hero />
                <Pathway />
                <MomentumStats />
                <Difference />
                <PartnerBand />
                <Competitions showAllCompetitions={false} />
                <Gallery />
                <Footer />
              </>
            } />
            <Route path="/about" element={<About />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/competitions" element={<CompetitionsPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/partners" element={<Partners />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/team-form" element={<TeamForm />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/competitions" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminCompetitions />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/programs" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminPrograms />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/pathway" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminPathway />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/stats" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminStats />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/slideshows" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminSlideshows />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/teams" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminTeams />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/gallery" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminGallery />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/contact" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminContact />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminUsers />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;