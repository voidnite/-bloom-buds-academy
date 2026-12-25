/**
 * routes.js — single source of truth for all client-side route paths.
 *
 * Import this file instead of hard-coding strings in <Link> and
 * navigate() calls, so renaming a route only requires one change here.
 * 
 * Routes match the official Bloom Buds Academy content structure.
 */

export const ROUTES = {
  HOME:          '/',
  ABOUT:         '/about',
  PROGRAMMES:    '/programmes',      // Our Programmes (Literacy, Maths, Science, Curriculum Support)
  HOW_IT_WORKS:  '/how-it-works',   // How It Works (5-step process)
  TUTORS:        '/tutors',          // Our Tutors
  REGISTER:      '/register',        // Enrolment / Get Started
  BLOG:          '/blog',            // Blog / Learning Resources
  CONTACT:       '/contact',         // Contact Us
  NOT_FOUND:     '*',
  
  // Deprecated - kept for backwards compatibility, redirects to PROGRAMMES
  SERVICES:      '/programmes',
  TESTIMONIALS:  '/testimonials',    // May be a section on homepage instead of separate page
  RESOURCES:     '/blog',            // Redirect to blog
};
