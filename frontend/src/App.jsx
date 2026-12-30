import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './index.css';
import './components/MicroInteractions.css';
import Navbar from './components/Navbar.jsx';
import SkeletonLoader from './components/SkeletonLoader.jsx';
import { getCourseBySlug } from './data/courseDetails';
import Hero from './components/Hero.jsx';
import KnowGraBand from './components/KnowGraBand.jsx';
import ServicesEcosystem from './components/ServicesEcosystem.jsx';
import PartnerBand from './components/PartnerBand.jsx';
import Pathway from './components/Pathway.jsx';
import Competitions from './components/Competitions.jsx';
import SchoolsCollegesBand from './components/SchoolsCollegesBand.jsx';
import Testimonials from './components/Testimonials.jsx';
import Gallery from './components/Gallery.jsx';
import Footer from './components/Footer.jsx';
import ErrorBoundary, { attachGlobalErrorTracking } from './components/ErrorBoundary.jsx';
import ToastProvider from './components/ToastProvider.jsx';
import FeatureFlagsProvider, { useFeatureFlags } from './context/FeatureFlagsContext.jsx';

// Route-level code splitting so the Home page loads fast on all devices
const About = lazy(() => import('./pages/About.jsx'));
const CompetitionsPage = lazy(() => import('./pages/Competitions.jsx'));
const Programs = lazy(() => import('./pages/Programs.jsx'));
const CourseDetail = lazy(() => import('./pages/CourseDetail.jsx'));
const SchoolsColleges = lazy(() => import('./pages/SchoolsColleges.jsx'));
const Guidance = lazy(() => import('./pages/Guidance.jsx'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail.jsx'));
const TeamsPage = lazy(() => import('./pages/Teams.jsx'));
const Impact = lazy(() => import('./pages/Impact.jsx'));
const ServicesPartnership = lazy(() => import('./pages/ServicesPartnership.jsx'));
const PartnerWithUs = lazy(() => import('./pages/PartnerWithUs.jsx'));
const GalleryPage = lazy(() => import('./pages/Gallery.jsx'));
const Videos = lazy(() => import('./pages/Videos.jsx'));
const ContactPage = lazy(() => import('./pages/Contact.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Signup = lazy(() => import('./pages/Signup.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const TeamForm = lazy(() => import('./pages/TeamForm.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.jsx'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute.jsx'));
const AdminLogin = lazy(() => import('./pages/admin/Login.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminHeroMedia = lazy(() => import('./pages/admin/HeroMedia.jsx'));
const AdminCompetitions = lazy(() => import('./pages/admin/Competitions.jsx'));
const AdminPrograms = lazy(() => import('./pages/admin/Programs.jsx'));
const AdminServices = lazy(() => import('./pages/admin/Services.jsx'));
const AdminPartnerCulture = lazy(() => import('./pages/admin/PartnerCulture.jsx'));
const AdminPathway = lazy(() => import('./pages/admin/Pathway.jsx'));
const AdminStats = lazy(() => import('./pages/admin/Stats.jsx'));
const AdminTeams = lazy(() => import('./pages/admin/Teams.jsx'));
const AdminStaff = lazy(() => import('./pages/admin/Staff.jsx'));
const AdminTestimonials = lazy(() => import('./pages/admin/Testimonials.jsx'));
const AdminGallery = lazy(() => import('./pages/admin/Gallery.jsx'));
const AdminContact = lazy(() => import('./pages/admin/Contact.jsx'));
const AdminFeatureFlags = lazy(() => import('./pages/admin/FeatureFlags.jsx'));
const AdminErrorLogs = lazy(() => import('./pages/admin/ErrorLogs.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/Users.jsx'));
const AdminStudents = lazy(() => import('./pages/admin/Students.jsx'));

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
  '/schools-colleges': {
    title: 'For Schools & Colleges — Global Robotics Academy',
    description: 'Host a professional robotics competition on your campus or launch yearlong STEM & Robotics programs with GRA.'
  },
  '/guidance': {
    title: '1:1 Guidance & Robotics Classes — Global Robotics Academy',
    description: 'Book personalized 1:1 robotics mentorship, custom competition coaching, and learning roadmap guidance.'
  },
  '/society-program': {
    title: 'Society Residential Program — Global Robotics Academy',
    description: 'Hands-on robotics clubs and plug-and-play STEM workshops inside residential societies.'
  },
  '/online-workshops': {
    title: 'Online Robotics Workshops — Global Robotics Academy',
    description: 'Live interactive robotics workshops and shipped DIY robotics kits for students anywhere.'
  },
  '/partners': {
    title: 'Schools & Partners — Global Robotics Academy',
    description: 'Partner with Global Robotics Academy to bring world-class robotics education to your school or organization.'
  },
  '/services-partnership': {
    title: 'Services Partnership — Global Robotics Academy',
    description: 'Turnkey robotics labs, STEM curriculum, society clubs, and campus robotics competition hosting with Global Robotics Academy.'
  },
  '/partner-with-us': {
    title: 'Partner With Us — Global Robotics Academy',
    description: 'Collaborate with Global Robotics Academy to launch robotics labs, workshops, and championships on your campus or in your society.'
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
  '/profile': {
    title: 'My Profile & Course Progress — Global Robotics Academy',
    description: 'View your purchased robotics courses, track completion percentages, and manage your student profile.'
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
    let metadata = pageMetadata[pathname];

    if (!metadata && pathname.startsWith('/programs/')) {
      const slug = pathname.replace('/programs/', '').split('/')[0];
      const matchedCourse = getCourseBySlug(slug);
      const formattedSlug = slug
        .split('-')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      const titleName = matchedCourse?.title || formattedSlug || 'Program Details';
      metadata = {
        title: `${titleName} — Global Robotics Academy`,
        description:
          matchedCourse?.description ||
          `Explore ${titleName} syllabus, kits, and batch details at Global Robotics Academy.`,
      };
    }

    if (!metadata) {
      metadata = pathname.startsWith('/admin')
        ? pageMetadata['/admin']
        : {
            title: 'Global Robotics Academy — From Classroom to Competition',
            description: pageMetadata['/'].description,
          };
    }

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

const PageLoader = () => <SkeletonLoader />;

function HomePage() {
  const { isEnabled } = useFeatureFlags();
  return (
    <>
      <Hero />
      <Pathway />
      <KnowGraBand />
      <ServicesEcosystem />
      <Competitions showAllCompetitions={false} />
      <SchoolsCollegesBand />
      <Gallery showAll={false} />
      <Testimonials />
      {isEnabled('partnerCultureSlider') && <PartnerBand />}
      <Footer />
    </>
  );
}

function MaintenanceNotice() {
  const { isEnabled } = useFeatureFlags();
  if (!isEnabled('maintenanceBanner')) return null;
  return (
    <div
      style={{
        background: '#091322',
        color: '#38bdf8',
        textAlign: 'center',
        padding: '8px 16px',
        fontSize: '0.85rem',
        fontWeight: 600,
        borderBottom: '1px solid rgba(56, 189, 248, 0.25)',
      }}
    >
      Scheduled maintenance notice: Some features may refresh briefly. Call +91 9922552891 for urgent enquiries.
    </div>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="App">
      <ScrollToTop />
      <PageMetadata />
      {!isAdminRoute && <MaintenanceNotice />}
      {!isAdminRoute && <Navbar />}
      <main className="main-content">
        <Suspense fallback={<PageLoader />}>
          <Routes>
                    <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/programs/:slug" element={<CourseDetail />} />
            <Route path="/competitions" element={<CompetitionsPage />} />
            <Route path="/schools-colleges" element={<SchoolsColleges />} />
            <Route path="/guidance" element={<Guidance />} />
            <Route path="/society-program" element={<ServiceDetail variant="society" />} />
            <Route path="/online-workshops" element={<ServiceDetail variant="workshops" />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/partners" element={<SchoolsColleges />} />
            <Route path="/services-partnership" element={<ServicesPartnership />} />
            <Route path="/partner-with-us" element={<PartnerWithUs />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/profile" element={<Profile />} />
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
            <Route path="/admin/hero-media" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminHeroMedia />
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
            <Route path="/admin/services" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminServices />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/partner-culture" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminPartnerCulture />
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
            <Route path="/admin/staff" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminStaff />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/testimonials" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminTestimonials />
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
            <Route path="/admin/feature-flags" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminFeatureFlags />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/errors" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminErrorLogs />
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
            <Route path="/admin/students" element={
              <ProtectedRoute>
                <AdminLayout>
                  <AdminStudents />
                </AdminLayout>
              </ProtectedRoute>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

function App() {
  useEffect(() => {
    attachGlobalErrorTracking();
  }, []);

  return (
    <ErrorBoundary>
      <ToastProvider>
        <FeatureFlagsProvider>
          <Router>
            <AppShell />
          </Router>
        </FeatureFlagsProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;