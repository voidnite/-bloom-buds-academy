/**
 * vite-plugin-sitemap.js
 *
 * Bloom Buds Academy — build-time sitemap generator.
 *
 * Runs as a Vite plugin during `npm run build`. After Vite has written all
 * output files to dist/, this plugin:
 *
 *   1. Queries the Supabase `blog_posts` table for every published article
 *      using paginated Range requests (500 rows per page) so the 1,000-row
 *      PostgREST default cap never silently truncates the result set.
 *
 *   2. Combines the fetched article slugs / dates with the fixed static URLs
 *      (homepage, about, programmes, tutors, tutors/:slug, blog, register,
 *      contact) to build a complete <urlset>.
 *
 *   3. Writes the final XML to dist/sitemap.xml.
 *
 * Credentials:
 *   The plugin reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from
 *   process.env (Vite injects VITE_* vars during the build; Vercel exposes
 *   them from Project Settings → Environment Variables).
 *
 *   Behaviour when credentials are absent or Supabase fails:
 *     • CI / Vercel build (process.env.CI is set): throws an error so the
 *       deployment fails loudly rather than silently publishing an incomplete
 *       sitemap. The error message names exactly what must be fixed.
 *     • Local development (no CI env var): falls back gracefully to a
 *       static-only sitemap and logs a prominent warning. The build succeeds
 *       so local work is not disrupted.
 *
 * Security:
 *   Only the publishable anon key is used. No service-role key is read,
 *   referenced, or required. The existing RLS policy `blog_posts_public_read`
 *   (migration 0006) independently enforces status = 'published' at the
 *   database level.
 *
 * No new npm dependencies are introduced.
 */

import { writeFileSync } from 'fs';
import { resolve }       from 'path';

// ─── Constants ────────────────────────────────────────────────────────────────

const BASE_URL   = 'https://bloom-buds-academy.vercel.app';
const PAGE_SIZE  = 500;   // rows per paginated Range request
const LOG_PREFIX = '[vite-plugin-sitemap]';

// ─── Static URLs ─────────────────────────────────────────────────────────────
// These never change between builds. Update lastmod when page content changes.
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

/** Returns a YYYY-MM-DD string; falls back to today on falsy / unparseable input. */
function isoDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) throw new Error('invalid date');
    return d.toISOString().slice(0, 10);
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

/** Escapes the five XML special characters. Purely defensive — slugs are [a-z0-9-]. */
function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Assembles the final sitemap XML from an array of URL entry objects. */
function buildXml(urls) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '',
    '  <!-- Generated at build time by vite-plugin-sitemap.js -->',
    '',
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

/** Basic XML structure sanity check — catches malformed output before writing. */
function validateXml(xml) {
  if (!xml.startsWith('<?xml')) throw new Error('XML declaration missing.');
  if (!xml.includes('<urlset')) throw new Error('<urlset> element missing.');
  if (!xml.includes('</urlset>')) throw new Error('</urlset> closing tag missing.');
  if (!xml.includes(`${BASE_URL}/`)) throw new Error('No homepage URL found in sitemap.');
}

// ─── Paginated Supabase fetch ─────────────────────────────────────────────────

/**
 * fetchAllPublishedSlugs — retrieves every published post using Range-header
 * pagination so the PostgREST 1,000-row default cap is never the limiting
 * factor, regardless of how many articles are published.
 *
 * PostgREST pagination via Range header:
 *   Request:  Range: 0-499        → first 500 rows
 *   Request:  Range: 500-999      → next 500 rows
 *   …and so on until a page returns fewer rows than PAGE_SIZE (last page).
 *
 * HTTP status codes:
 *   206 Partial Content — more rows exist beyond this page (loop continues).
 *   200 OK              — this is the last page (loop ends after this page).
 *   416 Range Not Satisfiable — offset is past the end; no more rows.
 *
 * The `Prefer: count=none` header stops PostgREST from running a COUNT(*)
 * on every page, keeping requests fast.
 *
 * Returns an array of { slug, updated_at, published_at } objects.
 * Throws on any HTTP error (non-2xx / non-416) so callers can decide whether
 * to fail the build or fall back.
 *
 * @param {string} supabaseUrl
 * @param {string} anonKey
 * @returns {Promise<Array<{slug:string, updated_at:string, published_at:string}>>}
 */
async function fetchAllPublishedSlugs(supabaseUrl, anonKey) {
  const baseUrl =
    `${supabaseUrl}/rest/v1/blog_posts` +
    `?select=slug,published_at,updated_at` +
    `&status=eq.published` +
    `&order=published_at.desc`;

  const headers = {
    apikey:        anonKey,
    Authorization: `Bearer ${anonKey}`,
    Accept:        'application/json',
    Prefer:        'count=none',  // skip COUNT(*) for speed
  };

  const allRows = [];
  let offset = 0;
  let page   = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const rangeStart = offset;
    const rangeEnd   = offset + PAGE_SIZE - 1;

    console.log(
      `${LOG_PREFIX} Fetching page ${page} ` +
      `(rows ${rangeStart}–${rangeEnd})…`
    );

    const res = await fetch(baseUrl, {
      headers: { ...headers, Range: `${rangeStart}-${rangeEnd}` },
    });

    // 416 means the Range start is past the end of the result set — done.
    if (res.status === 416) {
      console.log(`${LOG_PREFIX} Page ${page}: range past end — all pages fetched.`);
      break;
    }

    if (!res.ok) {
      // Any other non-2xx is a genuine error.
      const body = await res.text().catch(() => '');
      throw new Error(
        `Supabase returned HTTP ${res.status} on page ${page}. ` +
        `Response: ${body.slice(0, 200)}`
      );
    }

    const rows = await res.json();

    if (!Array.isArray(rows)) {
      throw new Error(
        `Supabase returned an unexpected response format on page ${page} ` +
        `(expected JSON array).`
      );
    }

    console.log(`${LOG_PREFIX} Page ${page}: received ${rows.length} row(s).`);
    allRows.push(...rows);

    // If this page is shorter than PAGE_SIZE, it's the last page.
    if (rows.length < PAGE_SIZE) break;

    offset += PAGE_SIZE;
    page   += 1;
  }

  return allRows;
}

// ─── Plugin export ────────────────────────────────────────────────────────────

export default function sitemapPlugin() {
  return {
    name: 'bloom-buds-sitemap',

    // closeBundle runs after Vite has written all output files to dist/.
    async closeBundle() {

      // Detect CI / production build context.
      // Vercel sets CI=1; GitHub Actions sets CI=true.
      // Locally, CI is typically unset.
      const isCI = Boolean(process.env.CI);

      const supabaseUrl = (process.env.VITE_SUPABASE_URL   || '').trim();
      const anonKey     = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();

      let articleEntries = [];
      let fetchSucceeded = false;

      // ── Credentials check ────────────────────────────────────────────────
      if (!supabaseUrl || !anonKey) {
        const missingVars = [
          !supabaseUrl  && 'VITE_SUPABASE_URL',
          !anonKey      && 'VITE_SUPABASE_ANON_KEY',
        ].filter(Boolean).join(', ');

        const msg =
          `${LOG_PREFIX} ══════════════════════════════════════════════════\n` +
          `${LOG_PREFIX} MISSING ENVIRONMENT VARIABLE(S): ${missingVars}\n` +
          `${LOG_PREFIX} The sitemap cannot include published blog articles.\n` +
          `${LOG_PREFIX} Fix: set ${missingVars} in\n` +
          `${LOG_PREFIX}   Vercel → Project Settings → Environment Variables\n` +
          `${LOG_PREFIX} ══════════════════════════════════════════════════`;

        if (isCI) {
          // Production / Vercel: fail the build so the incomplete sitemap is
          // never silently published. The error message tells exactly what
          // to fix and where.
          throw new Error(
            `\n${msg}\n` +
            `Build aborted: sitemap generation requires Supabase credentials ` +
            `in CI/production builds. Set the missing variable(s) in ` +
            `Vercel Project Settings → Environment Variables and redeploy.`
          );
        } else {
          // Local development: warn prominently and fall back to static-only.
          console.warn(msg);
          console.warn(
            `${LOG_PREFIX} Falling back to static-only sitemap (14 URLs). ` +
            `This is acceptable locally but would fail in a CI build.`
          );
        }
      } else {
        // ── Fetch with pagination ───────────────────────────────────────────
        console.log(
          `${LOG_PREFIX} ══════════════════════════════════════════════════`
        );
        console.log(`${LOG_PREFIX} Fetching published blog articles from Supabase…`);
        console.log(`${LOG_PREFIX} Supabase project: ${supabaseUrl}`);
        console.log(`${LOG_PREFIX} Page size: ${PAGE_SIZE} rows`);

        try {
          const rows = await fetchAllPublishedSlugs(supabaseUrl, anonKey);

          // Filter out any rows with a missing or invalid slug before mapping.
          const validRows = rows.filter(
            (row) => typeof row.slug === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug)
          );

          if (validRows.length !== rows.length) {
            console.warn(
              `${LOG_PREFIX} WARNING: ${rows.length - validRows.length} row(s) had ` +
              `invalid or missing slugs and were excluded from the sitemap.`
            );
          }

          articleEntries = validRows.map((row) => ({
            loc:        `/blog/${row.slug}`,
            // Prefer updated_at over published_at so edits are reflected.
            lastmod:    isoDate(row.updated_at || row.published_at),
            changefreq: 'monthly',
            priority:   '0.6',
          }));

          fetchSucceeded = true;

          console.log(
            `${LOG_PREFIX} ✓ Retrieved ${rows.length} published article(s) ` +
            `(${articleEntries.length} valid, included in sitemap).`
          );
        } catch (err) {
          const msg =
            `${LOG_PREFIX} ══════════════════════════════════════════════════\n` +
            `${LOG_PREFIX} SUPABASE FETCH FAILED: ${err.message}\n` +
            `${LOG_PREFIX} ══════════════════════════════════════════════════`;

          if (isCI) {
            // Production: fail loudly — do not silently publish an incomplete sitemap.
            throw new Error(
              `\n${msg}\n` +
              `Build aborted: could not fetch published articles from Supabase. ` +
              `Check the Vercel build log for the HTTP status and response above. ` +
              `Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are correct ` +
              `in Vercel Project Settings → Environment Variables.`
            );
          } else {
            // Local: warn and fall back.
            console.warn(msg);
            console.warn(
              `${LOG_PREFIX} Falling back to static-only sitemap. ` +
              `This would fail a CI build.`
            );
          }
        }
      }

      // ── Assemble final URL list ─────────────────────────────────────────
      // Article entries are inserted immediately after the /blog listing URL.
      const blogIdx = STATIC_URLS.findIndex((u) => u.loc === '/blog');
      const allUrls = [
        ...STATIC_URLS.slice(0, blogIdx + 1),
        ...articleEntries,
        ...STATIC_URLS.slice(blogIdx + 1),
      ];

      // ── Build and validate XML ──────────────────────────────────────────
      const xml = buildXml(allUrls);

      try {
        validateXml(xml);
      } catch (validationErr) {
        throw new Error(
          `${LOG_PREFIX} Generated XML failed validation: ${validationErr.message}`
        );
      }

      // ── Write output ────────────────────────────────────────────────────
      const outPath = resolve('dist', 'sitemap.xml');
      writeFileSync(outPath, xml, 'utf8');

      const totalUrls    = allUrls.length;
      const staticCount  = STATIC_URLS.length;
      const articleCount = articleEntries.length;

      console.log(
        `${LOG_PREFIX} ══════════════════════════════════════════════════`
      );
      console.log(`${LOG_PREFIX} sitemap.xml written to: ${outPath}`);
      console.log(`${LOG_PREFIX} Total URLs in sitemap : ${totalUrls}`);
      console.log(`${LOG_PREFIX}   Static pages        : ${staticCount}`);
      console.log(
        `${LOG_PREFIX}   Blog articles       : ${articleCount}` +
        (!fetchSucceeded && supabaseUrl ? ' (fetch failed — static only)' : '')
      );
      console.log(
        `${LOG_PREFIX} ══════════════════════════════════════════════════`
      );
    },
  };
}
