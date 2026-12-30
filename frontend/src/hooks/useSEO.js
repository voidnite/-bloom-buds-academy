/**
 * useSEO — sets page-level SEO metadata imperatively via DOM mutation.
 *
 * React Router's SPA architecture means there is only one <head> for the
 * entire application. This hook updates it whenever the calling page mounts
 * or its props change, then restores the previous values on unmount so
 * navigating away leaves the head in a clean state.
 *
 * Usage:
 *   useSEO({
 *     title:       'About Us — Bloom Buds Academy',
 *     description: 'Learn about our mission…',
 *     canonical:   'https://bloom-buds-academy.vercel.app/about',
 *     og: {
 *       title:       'About Us — Bloom Buds Academy',
 *       description: 'Learn about our mission…',
 *       url:         'https://bloom-buds-academy.vercel.app/about',
 *       image:       'https://bloom-buds-academy.vercel.app/images/bloom-buds-logo-transparent.png',
 *       type:        'website',          // default
 *     },
 *     noindex: false,                    // set true for 404 / private pages
 *   });
 *
 * Requirements:
 *   index.html must contain one of each tag already so the hook can find
 *   them by selector. Fallback: the hook creates missing tags automatically.
 */

import { useEffect } from 'react';

const SITE_NAME = 'Bloom Buds Academy';
const BASE_URL  = 'https://bloom-buds-academy.vercel.app';
const OG_IMAGE  = `${BASE_URL}/images/bloom-buds-logo-transparent.png`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getOrCreate(selector, createElement) {
  let el = document.querySelector(selector);
  if (!el) {
    el = createElement();
    document.head.appendChild(el);
  }
  return el;
}

function metaName(name) {
  return getOrCreate(
    `meta[name="${name}"]`,
    () => { const m = document.createElement('meta'); m.name = name; return m; },
  );
}

function metaProp(property) {
  return getOrCreate(
    `meta[property="${property}"]`,
    () => { const m = document.createElement('meta'); m.setAttribute('property', property); return m; },
  );
}

function linkRel(rel) {
  return getOrCreate(
    `link[rel="${rel}"]`,
    () => { const l = document.createElement('link'); l.rel = rel; return l; },
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export default function useSEO({
  title,
  description,
  canonical,
  og = {},
  noindex = false,
} = {}) {
  useEffect(() => {
    // ── Snapshot previous values so we can restore on unmount ──────────────
    const prevTitle       = document.title;
    const descEl          = metaName('description');
    const prevDesc        = descEl.getAttribute('content') || '';
    const canonicalEl     = linkRel('canonical');
    const prevCanonical   = canonicalEl.getAttribute('href') || '';
    const robotsEl        = metaName('robots');
    const prevRobots      = robotsEl.getAttribute('content') || '';

    // Open Graph
    const ogTitleEl       = metaProp('og:title');
    const ogDescEl        = metaProp('og:description');
    const ogUrlEl         = metaProp('og:url');
    const ogImageEl       = metaProp('og:image');
    const ogTypeEl        = metaProp('og:type');
    const ogSiteEl        = metaProp('og:site_name');
    const twCardEl        = metaName('twitter:card');
    const twTitleEl       = metaName('twitter:title');
    const twDescEl        = metaName('twitter:description');

    const prevOgTitle     = ogTitleEl.getAttribute('content') || '';
    const prevOgDesc      = ogDescEl.getAttribute('content') || '';
    const prevOgUrl       = ogUrlEl.getAttribute('content') || '';
    const prevOgImage     = ogImageEl.getAttribute('content') || '';
    const prevOgType      = ogTypeEl.getAttribute('content') || '';
    const prevOgSite      = ogSiteEl.getAttribute('content') || '';
    const prevTwCard      = twCardEl.getAttribute('content') || '';
    const prevTwTitle     = twTitleEl.getAttribute('content') || '';
    const prevTwDesc      = twDescEl.getAttribute('content') || '';

    // ── Apply values ────────────────────────────────────────────────────────
    if (title)       document.title = title;
    if (description) descEl.setAttribute('content', description);
    if (canonical)   canonicalEl.setAttribute('href', canonical);

    robotsEl.setAttribute('content', noindex ? 'noindex, nofollow' : 'index, follow');

    const resolvedTitle = title || SITE_NAME;
    const resolvedDesc  = description || '';
    const resolvedUrl   = canonical || BASE_URL;
    const resolvedImage = og.image || OG_IMAGE;
    const resolvedType  = og.type  || 'website';

    ogTitleEl.setAttribute('content', og.title       || resolvedTitle);
    ogDescEl.setAttribute('content',  og.description || resolvedDesc);
    ogUrlEl.setAttribute('content',   og.url         || resolvedUrl);
    ogImageEl.setAttribute('content', resolvedImage);
    ogTypeEl.setAttribute('content',  resolvedType);
    ogSiteEl.setAttribute('content',  SITE_NAME);

    twCardEl.setAttribute('content',  'summary_large_image');
    twTitleEl.setAttribute('content', og.title       || resolvedTitle);
    twDescEl.setAttribute('content',  og.description || resolvedDesc);

    // ── Restore on unmount ──────────────────────────────────────────────────
    return () => {
      document.title = prevTitle;
      descEl.setAttribute('content',      prevDesc);
      canonicalEl.setAttribute('href',    prevCanonical);
      robotsEl.setAttribute('content',    prevRobots);
      ogTitleEl.setAttribute('content',   prevOgTitle);
      ogDescEl.setAttribute('content',    prevOgDesc);
      ogUrlEl.setAttribute('content',     prevOgUrl);
      ogImageEl.setAttribute('content',   prevOgImage);
      ogTypeEl.setAttribute('content',    prevOgType);
      ogSiteEl.setAttribute('content',    prevOgSite);
      twCardEl.setAttribute('content',    prevTwCard);
      twTitleEl.setAttribute('content',   prevTwTitle);
      twDescEl.setAttribute('content',    prevTwDesc);
    };
  // Re-run when any value changes (stringify is cheap; avoids array deps)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, canonical, noindex, JSON.stringify(og)]);
}

// Re-export constants so page components can build canonical URLs consistently
export { BASE_URL, SITE_NAME, OG_IMAGE };
