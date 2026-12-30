import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL, SITE_NAME } from '@/hooks/useSEO';
import JsonLD from '@/components/SEO/JsonLD';
import { fetchPublishedPost } from '@/services/blogService';
import { sanitizeHtml } from '@/utils/sanitizeHtml';
import { ROUTES } from '@/constants/routes';
import styles from './BlogArticlePage.module.css';

/**
 * BlogArticlePage — the public individual article view at /blog/:slug.
 *
 * SEO changes (Stage 7):
 *   - H1 renders the article title once loaded; the loading/error state uses
 *     <p> so Googlebot never indexes "Loading article…" as the page heading.
 *   - useSEO sets title, description and canonical from post data.
 *   - JsonLD injects BlogPosting schema (title, excerpt, dates, author) and
 *     a BreadcrumbList: Home → Learning Resources → Article.
 *   - Unpublished/not-found articles get noindex.
 *   - Featured image uses descriptive alt text from title + excerpt.
 *
 * The slug lookup requests published rows only; drafts are invisible at the
 * database policy level, so an unpublished or unknown slug resolves to the
 * friendly unavailable state rather than leaking content. Stored article
 * HTML passes through the strict allowlist sanitiser again here — defence
 * in depth on top of the save-time cleaning in the admin editor.
 */

function formatPublishedDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  } catch {
    return '';
  }
}

// ─── Structured data builders ─────────────────────────────────────────────────

function buildBlogPostingSchema(post) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    url: `${BASE_URL}/blog/${post.slug}`,
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${BASE_URL}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${BASE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/images/bloom-buds-logo-transparent.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${BASE_URL}/blog/${post.slug}`,
    },
  };

  if (post.excerpt)      schema.description  = post.excerpt;
  if (post.published_at) schema.datePublished = post.published_at;
  if (post.updated_at)   schema.dateModified  = post.updated_at;
  if (post.featured_image_url) {
    schema.image = {
      '@type': 'ImageObject',
      url: post.featured_image_url,
    };
  }

  return schema;
}

function buildBreadcrumbSchema(postTitle) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${BASE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Learning Resources',
        item: `${BASE_URL}/blog`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: postTitle,
      },
    ],
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

function BlogArticlePage() {
  useScrollReveal();
  const { slug } = useParams();

  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed]   = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setFailed(false);
    setPost(null);
    fetchPublishedPost(slug)
      .then((row)  => { if (mounted) setPost(row); })
      .catch(()    => { if (mounted) setFailed(true); })
      .finally(()  => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [slug]);

  // ── SEO metadata — derived from post data once loaded ─────────────────────
  // While loading or on error we use a minimal fallback; the actual values
  // take effect the moment `post` is populated, before the next paint.
  const pageTitle = post
    ? `${post.title} — ${SITE_NAME}`
    : loading
      ? `${SITE_NAME} — Learning Resources`
      : `Article Unavailable — ${SITE_NAME}`;

  const pageDescription = post?.excerpt
    ? post.excerpt.slice(0, 160)
    : `A learning resource article from ${SITE_NAME}.`;

  const pageCanonical = post
    ? `${BASE_URL}/blog/${post.slug}`
    : `${BASE_URL}/blog`;

  useSEO({
    title:       pageTitle,
    description: pageDescription,
    canonical:   pageCanonical,
    // Noindex when: still loading (avoid indexing a transient state),
    // article failed to load, or the post was not found (null after load).
    noindex: loading || failed || (!loading && !post),
    og: post
      ? {
          title:       `${post.title} — ${SITE_NAME}`,
          description: pageDescription,
          url:         `${BASE_URL}/blog/${post.slug}`,
          image:       post.featured_image_url || undefined,
          type:        'article',
        }
      : {},
  });

  return (
    <div className={styles.page}>
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.inner}>

            {/* ── Loading state: use <p> not <h1> so crawlers don't index
                "Loading article…" as the page heading ───────────────────── */}
            {loading && (
              <>
                <div className={styles.badge}><BookOpen size={24} aria-hidden="true" /></div>
                <p className={styles.title} role="status">Loading article…</p>
                <p className={styles.meta}>Please wait a moment while the article loads.</p>
              </>
            )}

            {/* ── Error / not-found state ──────────────────────────────── */}
            {!loading && !post && (
              <>
                <div className={styles.badge}><BookOpen size={24} aria-hidden="true" /></div>
                {/* Use h1 here — it is a real, stable page state */}
                <h1 className={styles.title}>Article unavailable</h1>
                <p className={styles.meta}>
                  {failed
                    ? 'We could not load this article just now. Please refresh the page or check back later.'
                    : 'This article does not exist or is not currently published.'}
                </p>
                <Link className={styles.backLink} to={ROUTES.BLOG}>
                  <ArrowLeft size={16} aria-hidden="true" /> Back to Learning Resources
                </Link>
              </>
            )}

            {/* ── Loaded state: article title becomes the H1 ───────────── */}
            {!loading && post && (
              <>
                {/* Inject structured data once post data is available */}
                <JsonLD schema={buildBlogPostingSchema(post)} />
                <JsonLD schema={buildBreadcrumbSchema(post.title)} />

                {post.category && (
                  <p className={styles.kicker}>{post.category.replace(/-/g, ' ')}</p>
                )}
                {/* H1 is the real article title — unique per article */}
                <h1 className={styles.title}>{post.title}</h1>
                {post.published_at && (
                  <p className={styles.meta}>Published {formatPublishedDate(post.published_at)}</p>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {!loading && post && (
        <section className={styles.articleSection} data-reveal>
          <div className="container">
            <article className={styles.article}>
              {post.featured_image_url && (
                <img
                  className={styles.featured}
                  src={post.featured_image_url}
                  /* Descriptive alt: title + excerpt fragment for image SEO */
                  alt={post.excerpt
                    ? `${post.title} — ${post.excerpt.slice(0, 80)}`
                    : post.title}
                  loading="lazy"
                />
              )}
              {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
              <div
                className={styles.content}
                // Stored HTML is sanitised again immediately before rendering.
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
              />
              <Link className={styles.backLinkArticle} to={ROUTES.BLOG}>
                <ArrowLeft size={16} aria-hidden="true" /> Back to Learning Resources
              </Link>
            </article>
          </div>
        </section>
      )}
    </div>
  );
}

export default BlogArticlePage;
