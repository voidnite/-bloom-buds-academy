import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import useScrollReveal from '@/hooks/useScrollReveal';
import { fetchPublishedPost } from '@/services/blogService';
import { sanitizeHtml } from '@/utils/sanitizeHtml';
import { ROUTES } from '@/constants/routes';
import styles from './BlogArticlePage.module.css';

/**
 * BlogArticlePage — the public individual article view at /blog/:slug.
 *
 * The slug lookup requests published rows only; drafts are invisible at the
 * database policy level, so an unpublished or unknown slug resolves to the
 * friendly unavailable state below rather than leaking content. Stored
 * article HTML passes through the strict allowlist sanitiser again here —
 * defence in depth on top of the save-time cleaning in the admin editor.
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

function BlogArticlePage() {
  useScrollReveal();
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setFailed(false);
    setPost(null);
    fetchPublishedPost(slug)
      .then((row) => { if (mounted) setPost(row); })
      .catch(() => { if (mounted) setFailed(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [slug]);

  return (
    <div className={styles.page}>
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.inner}>
            {loading && (
              <>
                <div className={styles.badge}><BookOpen size={24} aria-hidden="true" /></div>
                <h1 className={styles.title}>Loading article…</h1>
                <p className={styles.meta}>Please wait a moment while the article loads.</p>
              </>
            )}
            {!loading && !post && (
              <>
                <div className={styles.badge}><BookOpen size={24} aria-hidden="true" /></div>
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
            {!loading && post && (
              <>
                {post.category && <p className={styles.kicker}>{post.category.replace(/-/g, ' ')}</p>}
                <h1 className={styles.title}>{post.title}</h1>
                {post.published_at && <p className={styles.meta}>Published {formatPublishedDate(post.published_at)}</p>}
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
                <img className={styles.featured} src={post.featured_image_url} alt={post.title} />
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
