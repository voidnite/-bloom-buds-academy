/**
 * JsonLD — injects a JSON-LD <script> into <head> and removes it on unmount.
 *
 * React Router SPA navigation means <script> tags injected by one page must
 * be cleaned up when navigating away; otherwise stale structured data from
 * the previous page contaminates the next page's representation in Google.
 *
 * Usage:
 *   <JsonLD schema={{
 *     "@context": "https://schema.org",
 *     "@type": "WebPage",
 *     "name": "About Us",
 *     "url": "https://bloom-buds-academy.vercel.app/about"
 *   }} />
 *
 * Multiple schemas on one page: pass an array and they are wrapped in a
 * single @graph node.
 *
 * Returns null — renders nothing into the React tree.
 */

import { useEffect } from 'react';

export default function JsonLD({ schema }) {
  useEffect(() => {
    if (!schema) return undefined;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id   = `jsonld-${Math.random().toString(36).slice(2)}`;

    const payload = Array.isArray(schema)
      ? { '@context': 'https://schema.org', '@graph': schema }
      : schema;

    script.textContent = JSON.stringify(payload);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(script.id);
      if (el) el.remove();
    };
  }, [schema]);

  return null;
}
