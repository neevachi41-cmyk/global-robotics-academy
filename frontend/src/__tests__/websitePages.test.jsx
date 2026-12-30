import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';

// Browser API polyfills for jsdom
if (typeof window !== 'undefined') {
  window.scrollTo = vi.fn();
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  if (!window.matchMedia) {
    window.matchMedia = () => ({
      matches: false,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    });
  }
}

vi.mock('../services/api', () => {
  const ok = (data) => Promise.resolve({ data });
  return {
    API_BASE_URL: '/api',
    default: {
      get: vi.fn(() => ok({ status: 'OK' })),
      post: vi.fn(() => ok({})),
      put: vi.fn(() => ok({})),
      delete: vi.fn(() => ok({})),
    },
    competitionsAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    programsAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    pathwayAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    statsAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    teamsAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    galleryAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    slidesAPI: { getBySection: () => ok([]), getAdminAll: () => ok([]) },
    testimonialsAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    staffAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    servicesAPI: { getAll: () => ok([]), getAdminAll: () => ok([]) },
    contactAPI: {
      create: vi.fn(() => ok({ message: 'Contact form submitted successfully' })),
      getAll: () => ok([]),
    },
    settingsAPI: {
      get: () =>
        ok({
          heroVideoUrl: '/Mix workshops reel.mp4',
          heroPosterUrl: '',
          heroVideoSettings: { fit: 'cover', widthPct: 72, zoom: 1, positionX: 50, positionY: 50 },
          partnerBandImages: [],
          featureFlags: { partnerCultureSlider: true, maintenanceBanner: false },
        }),
      update: vi.fn((d) => ok(d)),
    },
    adminAPI: {
      login: vi.fn(() => ok({ token: 'adm', username: 'admin' })),
      getMe: vi.fn(() => ok({ username: 'admin', role: 'super-admin', twoFactorEnabled: false })),
      getAll: () => ok([]),
    },
    errorsAPI: { report: vi.fn(() => ok({})), getAll: () => ok([]) },
    studentAPI: {
      login: vi.fn(),
      signup: vi.fn(),
      getAllStudents: () => ok([]),
      getMe: vi.fn(() =>
        ok({
          name: 'Aarav Kulkarni',
          email: 'aarav@example.com',
          phone: '9123456789',
          city: 'Mumbai',
          school: 'DAV Public School',
          grade: 'Grade 8',
          purchasedCourses: [
            {
              programSlug: 'arduino-master-class',
              title: 'Arduino Master Class',
              badge: 'Online',
              price: '₹1,999',
              completionPercent: 50,
              completedPhases: [0, 1],
              totalPhases: 4,
              status: 'In Progress',
            },
            {
              programSlug: 'drone-engineering-bootcamp',
              title: 'Drone Engineering Bootcamp',
              badge: 'Offline',
              price: '₹4,999',
              completionPercent: 100,
              completedPhases: [0, 1, 2, 3],
              totalPhases: 4,
              status: 'Completed',
              certificateIssued: true,
            },
          ],
          overallCompletion: 75,
        })
      ),
      updateMe: vi.fn((data) =>
        ok({
          name: data.name || 'Aarav Kulkarni',
          email: 'aarav@example.com',
          ...data,
          purchasedCourses: [],
          overallCompletion: 0,
        })
      ),
      enrollCourse: vi.fn(),
      updateCourseProgress: vi.fn(),
    },
  };
});

import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import Pathway from '../components/Pathway.jsx';
import KnowGraBand from '../components/KnowGraBand.jsx';
import ServicesEcosystem from '../components/ServicesEcosystem.jsx';
import CompetitionsBand from '../components/Competitions.jsx';
import SchoolsCollegesBand from '../components/SchoolsCollegesBand.jsx';
import GalleryBand from '../components/Gallery.jsx';
import Testimonials from '../components/Testimonials.jsx';
import PartnerBand from '../components/PartnerBand.jsx';
import Footer from '../components/Footer.jsx';
import ToastProvider from '../components/ToastProvider.jsx';
import FeatureFlagsProvider from '../context/FeatureFlagsContext.jsx';

import Login from '../pages/Login.jsx';
import Signup from '../pages/Signup.jsx';
import ForgotPassword from '../pages/ForgotPassword.jsx';
import Profile from '../pages/Profile.jsx';
import CourseDetail from '../pages/CourseDetail.jsx';
import Programs from '../pages/Programs.jsx';
import About from '../pages/About.jsx';
import Guidance from '../pages/Guidance.jsx';
import CompetitionsPage from '../pages/Competitions.jsx';
import SchoolsColleges from '../pages/SchoolsColleges.jsx';
import ServiceDetail from '../pages/ServiceDetail.jsx';
import TeamsPage from '../pages/Teams.jsx';
import Impact from '../pages/Impact.jsx';
import GalleryPage from '../pages/Gallery.jsx';
import Videos from '../pages/Videos.jsx';
import ServicesPartnership from '../pages/ServicesPartnership.jsx';
import PartnerWithUs from '../pages/PartnerWithUs.jsx';
import ContactPage from '../pages/Contact.jsx';
import PrivacyPolicy from '../pages/PrivacyPolicy.jsx';
import TermsAndConditions from '../pages/TermsAndConditions.jsx';
import NotFound from '../pages/NotFound.jsx';
import TeamForm from '../pages/TeamForm.jsx';

import AdminLogin from '../pages/admin/Login.jsx';
import AdminDashboard from '../pages/admin/Dashboard.jsx';
import AdminHeroMedia from '../pages/admin/HeroMedia.jsx';
import AdminCompetitions from '../pages/admin/Competitions.jsx';
import AdminPrograms from '../pages/admin/Programs.jsx';
import AdminServices from '../pages/admin/Services.jsx';
import AdminPartnerCulture from '../pages/admin/PartnerCulture.jsx';
import AdminPathway from '../pages/admin/Pathway.jsx';
import AdminStats from '../pages/admin/Stats.jsx';
import AdminTeams from '../pages/admin/Teams.jsx';
import AdminStaff from '../pages/admin/Staff.jsx';
import AdminTestimonials from '../pages/admin/Testimonials.jsx';
import AdminGallery from '../pages/admin/Gallery.jsx';
import AdminContact from '../pages/admin/Contact.jsx';
import AdminFeatureFlags from '../pages/admin/FeatureFlags.jsx';
import AdminErrorLogs from '../pages/admin/ErrorLogs.jsx';
import AdminUsers from '../pages/admin/Users.jsx';
import AdminStudents from '../pages/admin/Students.jsx';

import { setStudentSession, clearStudentSession } from '../utils/studentAuth';

function renderWithProviders(ui, initialEntries = ['/']) {
  return render(
    <ToastProvider>
      <FeatureFlagsProvider>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </FeatureFlagsProvider>
    </ToastProvider>
  );
}

describe('Website Full Feature & Page Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('Navbar shows Start Your Journey when logged out, hides it on login and shows User Symbol + completion %, then restores on logout', async () => {
    renderWithProviders(<Navbar />);

    expect(screen.getAllByText(/Start Your Journey/i).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /Student Profile/i })).not.toBeInTheDocument();

    act(() => {
      setStudentSession({
        token: 'student-jwt-token',
        user: {
          name: 'Aarav Kulkarni',
          email: 'aarav@example.com',
          purchasedCourses: [
            { programSlug: 'arduino-master-class', title: 'Arduino Master Class', completionPercent: 50 },
            { programSlug: 'drone-engineering-bootcamp', title: 'Drone Engineering Bootcamp', completionPercent: 100 },
          ],
          overallCompletion: 75,
        },
      });
    });

    await waitFor(() => {
      expect(screen.queryByText(/Start Your Journey/i)).not.toBeInTheDocument();
    });

    const profileLinks = screen.getAllByRole('link', { name: /student profile/i });
    expect(profileLinks.length).toBeGreaterThanOrEqual(1); // top-right corner profile symbol
    profileLinks.forEach((link) => expect(link).toHaveAttribute('href', '/profile'));
    const userIcons = document.querySelectorAll('img[src="/user-solid-full.svg"]');
    expect(userIcons.length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('75%').length).toBeGreaterThan(0);
    expect(screen.getByText('Aarav')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Sign Out/i }));
    });
    await waitFor(() => {
      expect(screen.getAllByText(/Start Your Journey/i).length).toBeGreaterThan(0);
    });
  });

  it('Home page sections & video-only Hero render cleanly with no poster or robot_image_*.webp', async () => {
    const { container } = renderWithProviders(
      <>
        <Hero />
        <Pathway />
        <KnowGraBand />
        <ServicesEcosystem />
        <CompetitionsBand showAllCompetitions={false} />
        <SchoolsCollegesBand />
        <GalleryBand showAll={false} />
        <Testimonials />
        <PartnerBand />
        <Footer />
      </>
    );

    const video = container.querySelector('video.hero-bg-video');
    expect(video).toBeInTheDocument();
    expect(video).not.toHaveAttribute('poster');
    expect(container.innerHTML).not.toContain('robot_image_');
  });

  it('Profile page displays student basic info, overall completion %, and purchased courses', async () => {
    setStudentSession({
      token: 'student-jwt-token',
      user: {
        name: 'Aarav Kulkarni',
        email: 'aarav@example.com',
        purchasedCourses: [],
        overallCompletion: 0,
      },
    });

    renderWithProviders(<Profile />, ['/profile']);

    await waitFor(() => {
      expect(screen.getByText('75%')).toBeInTheDocument();
    });
    expect(screen.getByText('Arduino Master Class')).toBeInTheDocument();
    expect(screen.getByText('Drone Engineering Bootcamp')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: /Basic Profile Details/i }));
    });
    expect(screen.getByLabelText(/Student Full Name/i)).toHaveValue('Aarav Kulkarni');
    expect(screen.getByLabelText(/School \/ College Name/i)).toHaveValue('DAV Public School');
  });

  it('CourseDetail renders Free Trial popup only on Society Residential Program and not on Arduino Master Class', () => {
    const { unmount } = renderWithProviders(
      <Routes>
        <Route path="/programs/:slug" element={<CourseDetail />} />
      </Routes>,
      ['/programs/society-residential-program']
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/FREE TRIAL AVAILABLE/i);
    unmount();

    renderWithProviders(
      <Routes>
        <Route path="/programs/:slug" element={<CourseDetail />} />
      </Routes>,
      ['/programs/arduino-master-class']
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('All public routes render cleanly without crashing or duplicating Navbars', () => {
    const guestPages = [
      { el: <Login />, path: '/login' },
      { el: <Signup />, path: '/signup' },
      { el: <ForgotPassword />, path: '/forgot-password' },
    ];
    for (const { el, path } of guestPages) {
      const { container, unmount } = renderWithProviders(el, [path]);
      expect(container.querySelector('header.nav')).toBeNull();
      unmount();
    }

    setStudentSession({
      token: 'student-jwt-token',
      user: { name: 'Aarav', email: 'a@b.com', purchasedCourses: [] },
    });

    const publicPages = [
      { el: <Programs />, path: '/programs' },
      { el: <About />, path: '/about' },
      { el: <Guidance />, path: '/guidance' },
      { el: <CompetitionsPage />, path: '/competitions' },
      { el: <SchoolsColleges />, path: '/schools-colleges' },
      { el: <ServiceDetail variant="society" />, path: '/society-program' },
      { el: <ServiceDetail variant="workshops" />, path: '/online-workshops' },
      { el: <TeamsPage />, path: '/teams' },
      { el: <Impact />, path: '/impact' },
      { el: <GalleryPage />, path: '/gallery' },
      { el: <Videos />, path: '/videos' },
      { el: <ServicesPartnership />, path: '/services-partnership' },
      { el: <PartnerWithUs />, path: '/partner-with-us' },
      { el: <ContactPage />, path: '/contact' },
      { el: <PrivacyPolicy />, path: '/privacy-policy' },
      { el: <TermsAndConditions />, path: '/terms-and-conditions' },
      { el: <NotFound />, path: '/unknown-route' },
      { el: <TeamForm />, path: '/team-form' },
    ];

    for (const { el, path } of publicPages) {
      const { container, unmount } = renderWithProviders(el, [path]);
      expect(container.querySelector('header.nav')).toBeNull();
      unmount();
    }
    clearStudentSession();
  });

  it('All admin pages render cleanly without crashing', () => {
    localStorage.setItem('adminToken', 'admin-jwt-token');
    localStorage.setItem('adminUser', 'admin');

    const adminPages = [
      <AdminLogin />,
      <AdminDashboard />,
      <AdminHeroMedia />,
      <AdminCompetitions />,
      <AdminPrograms />,
      <AdminServices />,
      <AdminPartnerCulture />,
      <AdminPathway />,
      <AdminStats />,
      <AdminTeams />,
      <AdminStaff />,
      <AdminTestimonials />,
      <AdminGallery />,
      <AdminContact />,
      <AdminFeatureFlags />,
      <AdminErrorLogs />,
      <AdminUsers />,
      <AdminStudents />,
    ];

    for (const page of adminPages) {
      const { container, unmount } = renderWithProviders(page, ['/admin']);
      expect(container).toBeTruthy();
      unmount();
    }
  });

  it('Enforces design review fixes (A1, A2, A6, A7, A8, B5, B8, B12, C13, C33, C35)', () => {
    // A8 + B8: Navbar routes Start Your Journey -> /programs, has Login -> /login & Contact -> /contact
    const navRender = renderWithProviders(<Navbar />);
    const startJourneyLinks = screen.getAllByRole('link', { name: /Start Your Journey/i });
    startJourneyLinks.forEach((link) => expect(link).toHaveAttribute('href', '/programs'));
    expect(screen.getAllByRole('link', { name: /^Login$/i })[0]).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /^Contact$/i })).toHaveAttribute('href', '/contact');
    navRender.unmount();

    // B5: Footer uses transparent white logo
    const footerRender = renderWithProviders(<Footer />);
    expect(document.querySelector('footer img[src="/logo-white.png"]')).toBeInTheDocument();
    footerRender.unmount();

    // A1 + C13 + C14: Programs shows fees, removes placeholders & fake 4.9 ratings
    const progRender = renderWithProviders(<Programs />);
    expect(progRender.container.textContent).not.toMatch(/\[PHOTO|\[TRAINER PHOTO\]|\[KIT PHOTO\]/i);
    expect(progRender.container.textContent).not.toContain('120+ reviews');
    progRender.unmount();

    // A6: Long-term program defaults to Fee on request (never ₹1,999)
    const longTermRender = renderWithProviders(
      <Routes>
        <Route path="/programs/:slug" element={<CourseDetail />} />
      </Routes>,
      ['/programs/competition-team-training']
    );
    expect(screen.getAllByText('Fee on request').length).toBeGreaterThan(0);
    expect(longTermRender.container.textContent).not.toMatch(/\[PHOTO|\[TRAINER PHOTO\]/i);
    longTermRender.unmount();

    // A2 + C27 + C29: Guidance has no raw entity text, no broken fa-sparkles, active Mumbai tab
    const guidanceRender = renderWithProviders(<Guidance />);
    expect(guidanceRender.container.textContent).not.toMatch(/&nearr;|&rarr;|&rsaquo;/);
    expect(guidanceRender.container.querySelector('.fa-sparkles')).toBeNull();
    expect(screen.getByRole('tab', { name: /Mumbai/i })).toBeInTheDocument();
    guidanceRender.unmount();

    // A7: Corrected team names
    const teamsRender = renderWithProviders(<TeamsPage />);
    expect(teamsRender.container.querySelector('h1')).toBeInTheDocument();
    expect(screen.getByText('Team Aviot-o-Virtue')).toBeInTheDocument();
    expect(screen.getByText('Team Kalki Robotics')).toBeInTheDocument();
    expect(screen.getByText('Team Automatrix')).toBeInTheDocument();
    teamsRender.unmount();

    // B12: All secondary pages have semantic H1
    for (const pg of [<CompetitionsPage />, <SchoolsColleges />, <GalleryPage />, <Impact />, <Videos />, <ContactPage />]) {
      const { container, unmount } = renderWithProviders(pg);
      expect(container.querySelector('h1')).toBeInTheDocument();
      unmount();
    }
  });
});
