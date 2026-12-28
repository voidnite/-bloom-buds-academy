import { Routes, Route } from 'react-router-dom';

// ─── Layouts ──────────────────────────────────────────────────────────────────
import MainLayout from '@/layouts/MainLayout';

// ─── Public pages ─────────────────────────────────────────────────────────────
import HomePage from '@/pages/HomePage';
import AboutPage from '@/pages/AboutPage';
import ProgrammesPage from '@/pages/ProgrammesPage';
import RegistrationPage from '@/pages/RegistrationPage';
import ResourcesPage from '@/pages/ResourcesPage';
import BlogArticlePage from '@/pages/BlogArticlePage';
import ContactPage from '@/pages/ContactPage';
import NotFoundPage from '@/pages/NotFoundPage';
import TutorsPage from '@/pages/TutorsPage';
import TutorProfilePage from '@/pages/TutorProfilePage';

// ─── Private admin area ───────────────────────────────────────────────────────
import AdminApp from '@/admin/AdminApp';

/**
 * App — root route configuration for Bloom Buds Academy.
 * Backend: Supabase (PostgreSQL, Auth, Storage).
 */
function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/programmes" element={<ProgrammesPage />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/blog" element={<ResourcesPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/blog/:slug" element={<BlogArticlePage />} />
        <Route path="/tutors" element={<TutorsPage />} />
        <Route path="/tutors/:slug" element={<TutorProfilePage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Legacy slugs that remain live — served by HomePage */}
        <Route path="/services" element={<HomePage />} />
        <Route path="/testimonials" element={<HomePage />} />
      </Route>

      {/* Private administration area — Supabase Auth gated */}
      <Route path="/admin/*" element={<AdminApp />} />

      {/* 404 — always last */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
