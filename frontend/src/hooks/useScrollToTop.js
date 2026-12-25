/**
 * useScrollToTop — scrolls the window to the top whenever the route changes.
 *
 * Place <ScrollToTop /> (or call this hook) inside the router so every
 * page transition starts at the top of the viewport.
 *
 * Usage:
 *   import useScrollToTop from '@/hooks/useScrollToTop';
 *   function ScrollToTop() { useScrollToTop(); return null; }
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function useScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
}

export default useScrollToTop;
