/**
 * vite-plugin-sitemap.js
 *
 * Bloom Buds Academy — build-time sitemap generator.
 *
 * Runs as a Vite plugin during `npm run build`. After Vite has written all
 * output files to dist/, this plugin:
 *
 *   1. Queries the Supabase `blog_posts` table for every published article,
 *      using the public anon key (same key already embedded in the bundle).
 *      No service-role key or secrets are needed — the existing RLS policy
 *      `blog_posts_public_read` already restricts the result set to rows
 *      where status = 'published', so drafts, unpublished and deleted posts
 *      are invisible at the database level regardless of what the query asks.
 *
 *   2. Combines the fetched article slugs / dates with the fixed static URLs
 *      (homepage, about, programmes, tutors, tutors/:slug, blog, register,
 *      contact) to build a complete <urlset>.
 *
 *   3. Writes the final XML to dist/sitemap.xml, overwriting any static copy
 *      that Vite may have copied from public/.
 *
 * Credentials:
 *   The plugin reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from the
 *   Vite config's loadEnv result (identical to what the browser bundle uses).
 *   On Vercel these must be set in Project Settings → Environment Variables.
 *   If either variable is absent (e.g. a fork without .env), the plugin
 *   logs a clear warning and falls back to a static-only sitemap — it never
 *   throws or breaks the build.
 *
 * No new npm dependencies are introduced. The Supabase query uses a plain
 * fetch() call (available in Node 18+, which Vercel provides) so the browser
 * SDK is not imported in the build script.
 */

import { writeFileSync } from 'fs';
import { resolve } from 'path';

const BASE_URL = 'https://bloom-buds-academy.vercel.app';

// ─── Static URLs ─────────────────────────────────────────────────────────────
// These never change between builds. lastmod is the ISO date of the most
// recent meaningful content change — update when page content changes.
const STATIC_URLS = [
  { loc: '/',                               lastmod: '2026-12-25', changefreq: 'weekly',  priority: '1.0' },
  { loc: '/about',                          lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.8' },
  { loc: '/programmes',                     lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.9' },
  { loc: '/tutors',                         lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.8' },
  { loc: '/tutors/ms-thonia',               lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/tutors/mrs-elizabeth-adeoye',    lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/tutors/ms-emilia-obot',          lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/tutors/ms-unwanaobong-udofia',   lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/tutors/mrs-ogunremi',            lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/tutors/mrs-bassey',              lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/tutors/mr-akinwale',             lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
  { loc: '/blog',                           lastmod: '2026-12-25', changefreq: 'weekly',  priority: '0.7' },
  { loc: '/register',                       lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.9' },
  { loc: '/contact',                        lastmod: '2026-12-25', changefreq: 'monthly', priority: '0.7' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * isoDate — returns a YYYY-MM-DD string from any date value.
 * Falls back to today's date if the value is falsy or unparseable.
 */
function isoDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) throw new Error('invalid');
    return d.toISOString().slice(0, 10);
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

/**
 * escapeXml — escapes the five XML special characters in a URL string.
 * In practice Supabase slugs are constrained to [a-z0-9-] by a CHECK
 * constraint, so this is purely defensive.
 */
function escapeXml(str) {
  return String(str || '')
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');
}

/**
 * buildXml — assembles the final sitemap XML from combined URL entries.
 * @param {Array<{loc:string, lastmod:string, changefreq:string, priority:string}>} urls
 */
function buildXml(urls) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '',
    '  <!-- Generated at build time by vite-plugin-sitemap.js -->',
    '',
    '  <!-- ── Static public pages ──────────────────────────────────────── -->',
  ];

  for (const url of urls) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(BASE_URL + url.loc)}</loc>`);
    lines.push(`    <lastmod>${url.lastmod}</lastmod>`);
    lines.push(`    <changefreq>${url.changefreq}</changefreq>`);
    lines.push(`    <priority>${url.priority}</priority>`);
    lines.push('  </url>');
    lines.push('');
  }

  lines.push('</urlset>');
  lines.push('');
  return lines.join('\n');
}

// ─── Supabase query (plain fetch — no browser SDK in build context) ───────────

/**
 * fetchPublishedSlugs — queries Supabase REST API for all published posts,
 * returning an array of { slug, updated_at, published_at } objects.
 *
 * Uses the public anon key; RLS ensures only published rows are returned.
 * Returns [] on any network or parse error (never throws — build continues).
 */
async function fetchPublishedSlugs(supabaseUrl, anonKey) {
  const url =
    `${supabaseUrl}/rest/v1/blog_posts` +
    `?select=slug,published_at,updated_at` +
    `&status=eq.published` +
    `&order=published_at.desc`;

  try {
    const res = await fetch(url, {
      headers: {
        apikey:        anonKey,
        Authorization: `Bearer ${anonKey}`,
        Accept:        'application/json',
      },
    });

    if (!res.ok) {
      console.warn(
        `[vite-plugin-sitemap] Supabase responded ${res.status} — ` +
        `sitemap will contain static URLs only.`
      );
      return [];
    }

    const rows = await res.json();
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    console.warn(
      `[vite-plugin-sitemap] Could not reach Supabase (${err.message}) — ` +
      `sitemap will contain static URLs only.`
    );
    return [];
  }
}

// ─── Plugin export ────────────────────────────────────────────────────────────

export default function sitemapPlugin() {
  return {
    name: 'bloom-buds-sitemap',

    // closeBundle runs after Vite has written all files to dist/, so we can
    // safely overwrite dist/sitemap.xml (which Vite copied from public/).
    async closeBundle() {
      // Read credentials from process.env — Vite injects VITE_* vars here
      // during the build, identical to what it bakes into the browser bundle.
      const supabaseUrl  = process.env.VITE_SUPABASE_URL  || '';
      const anonKey      = process.env.VITE_SUPABASE_ANON_KEY || '';

      let articleEntries = [];

      if (!supabaseUrl || !anonKey) {
        console.warn(
          '[vite-plugin-sitemap] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY ' +
          'is not set — sitemap will contain static URLs only. ' +
          'Set these in Vercel Project Settings → Environment Variables.'
        );
      } else {
        console.log('[vite-plugin-sitemap] Fetching published blog posts from Supabase…');
        const rows = await fetchPublishedSlugs(supabaseUrl, anonKey);

        articleEntries = rows
          .filter((row) => typeof row.slug === 'string' && row.slug.length > 0)
          .map((row) => ({
            loc:        `/blog/${row.slug}`,
            // Prefer updated_at over published_at for lastmod so edits are reflected.
            lastmod:    isoDate(row.updated_at || row.published_at),
            changefreq: 'monthly',
            priority:   '0.6',
          }));

        console.log(
          `[vite-plugin-sitemap] ${articleEntries.length} published article(s) added to sitemap.`
        );
      }

      // Insert article entries right after the /blog listing URL.
      const blogIdx = STATIC_URLS.findIndex((u) => u.loc === '/blog');
      const allUrls = [
        ...STATIC_URLS.slice(0, blogIdx + 1),
        ...articleEntries,
        ...STATIC_URLS.slice(blogIdx + 1),
      ];

      const xml = buildXml(allUrls);
      const outPath = resolve('dist', 'sitemap.xml');
      writeFileSync(outPath, xml, 'utf8');
      console.log(`[vite-plugin-sitemap] sitemap.xml written to ${outPath}`);
    },
  };
}
