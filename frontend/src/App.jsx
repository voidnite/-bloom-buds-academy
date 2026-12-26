import { Routes, Route } from 'react-router-dom';

// ─── Layouts ──────────────────────────────────────────────────────────────────
import MainLayout from '@/layouts/MainLayout';

// ─── Pages ────────────────────────────────────────────────────────────────────
import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import ProgrammesPage from '@/pages/ProgrammesPage';
import RegistrationPage from '@/pages/RegistrationPage';
import ResourcesPage from '@/pages/ResourcesPage'; // Blog / Learning Resources
import ContactPage from '@/pages/ContactPage';
// import ServicesPage    from '@/pages/ServicesPage';
// import TutorsPage      from '@/pages/TutorsPage';
// import TestimonialsPage from '@/pages/TestimonialsPage';
import NotFoundPage from '@/pages/NotFoundPage';
import BlogArticlePage from '@/pages/BlogArticlePage';
import AdminApp from '@/admin/AdminApp';

/**
 * App — root route configuration for Bloom Buds Academy.
 *
 * HomePage is active for brand identity verification.
 * Other pages will be uncommented as they are built.
 */
function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />

        {/* About Us page */}
        <Route path="/about" element={<AboutPage />} />

        {/* Our Programmes page */}
        <Route path="/programmes" element={<ProgrammesPage />} />

        <Route path="/services" element={<HomePage />} />
        <Route path="/tutors" element={<HomePage />} />
        {/* Enrolment / Get Started page */}
        <Route path="/register" element={<RegistrationPage />} />

        <Route path="/testimonials" element={<HomePage />} />
        {/* Blog / Learning Resources page */}
        <Route path="/blog" element={<ResourcesPage />} />
        <Route path="/resources" element={<ResourcesPage />} />

        {/* Individual published article (/blog/:slug) */}
        <Route path="/blog/:slug" element={<BlogArticlePage />} />

        {/* Contact Us page */}
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Private administration area — standalone layout, session-gated */}
      <Route path="/admin/*" element={<AdminApp />} />

      {/* ── 404 — always last ─────────────────────────────────────────────── */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
