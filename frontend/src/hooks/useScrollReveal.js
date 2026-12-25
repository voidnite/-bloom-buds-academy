import { useEffect } from 'react';

/**
 * useScrollReveal — progressive section reveal on scroll.
 *
 * Any element carrying a `data-reveal` attribute fades in and rises slightly
 * into view the first time it enters the viewport (IntersectionObserver).
 * Styling lives in styles/index.css ([data-reveal] rules), so the animation
 * never affects layout: it animates opacity/transform only.
 *
 * Accessibility: when the user prefers reduced motion (or IntersectionObserver
 * is unavailable), every element is shown immediately with no animation.
 */
export default function useScrollReveal() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof window.IntersectionObserver !== 'function') {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}
