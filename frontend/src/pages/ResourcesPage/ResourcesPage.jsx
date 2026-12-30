import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Home, Calculator, Sprout, Newspaper, Sparkles } from 'lucide-react';
import Card from '@/components/ui/Card';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import { fetchPublishedPosts } from '@/services/blogService';
import styles from './ResourcesPage.module.css';

/**
 * ResourcesPage — Blog / Learning Resources.
 *
 * The approved header and category cards are preserved exactly as delivered.
 * Below them, published articles now load dynamically from Supabase: the
 * listing queries published rows only — the database policy itself hides
 * drafts from public visitors, and this page additionally renders an
 * explicit friendly empty state (the original "coming soon" copy) whenever
 * no articles are published yet.
 */

const CATEGORIES = [
  { key: 'reading-literacy', icon: BookOpen,  title: 'Reading and Literacy' },
  { key: 'learning-at-home', icon: Home,       title: 'Supporting Learning at Home' },
  { key: 'mathematics',      icon: Calculator, title: 'Mathematics' },
  { key: 'development',     icon: Sprout,     title: 'Learning and Child Development' },
  { key: 'academy-news',     icon: Newspaper,  title: 'Academy News' },
];

const CATEGORY_LABELS = CATEGORIES.reduce((acc, c) => ({ ...acc, [c.key]: c.title }), {});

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

function ResourcesPage() {
  useScrollReveal();

  useSEO({
    title:       'Learning Resources — Bloom Buds Academy Blog',
    description: 'Helpful articles, learning tips and educational resources from Bloom Buds Academy to support your child\'s development at home and at school.',
    canonical:   `${BASE_URL}/blog`,
    og: {
      title:       'Learning Resources — Bloom Buds Academy',
      description: 'Helpful articles and educational resources from Bloom Buds Academy to support your child\'s learning journey.',
      url:         `${BASE_URL}/blog`,
    },
  });

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchPublishedPosts()
      .then((rows) => { if (mounted) setPosts(Array.isArray(rows) ? rows : []); })
      .catch(() => { if (mounted) setFailed(true); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <div className={styles.page}>
      {/* ─── Page header ─────────────────────────────────────────────────── */}
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.headerBadge}>
              <Sparkles size={28} aria-hidden="true" />
            </div>
            <h1 className={styles.pageTitle}>Learning Resources</h1>
            <p className={styles.pageIntro}>
              Explore helpful ideas, practical learning tips and educational resources to support your
              child&apos;s development at home and in school.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Category cards ──────────────────────────────────────────────── */}
      <section className={styles.categories} data-reveal>
        <div className="container">
          <div className={styles.grid}>
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <Card key={category.key} shadow="lg" padding="lg" className={styles.categoryCard}>
                  <div className={styles.categoryIcon}>
                    <Icon size={30} aria-hidden="true" />
                  </div>
                  <h2 className={styles.categoryTitle}>{category.title}</h2>
                  <p className={styles.categoryMeta}>
                    Articles for this category will be published here once available.
                  </p>
                </Card>
              );
            })}
          </div>

          {/* ─── Published articles (dynamic) ───────────────────────────── */}
          <div className={styles.articlesSection} data-reveal>
            {loading && (
              <div className={styles.comingSoon} role="status">
                <h2 className={styles.comingSoonTitle}>Loading articles…</h2>
                <p className={styles.comingSoonText}>
                  Please wait a moment while the latest learning resources load.
                </p>
              </div>
            )}

            {!loading && failed && (
              <div className={styles.comingSoon} role="status">
                <h2 className={styles.comingSoonTitle}>Articles are temporarily unavailable</h2>
                <p className={styles.comingSoonText}>
                  We could not load the learning resources just now. Please refresh the page or check
                  back a little later.
                </p>
              </div>
            )}

            {!loading && !failed && posts.length === 0 && (
              <div className={styles.comingSoon} role="status">
                <h2 className={styles.comingSoonTitle}>Learning resources coming soon</h2>
                <p className={styles.comingSoonText}>
                  We are preparing helpful articles and learning materials. Please check back later — real
                  posts will appear on this page as soon as they are published.
                </p>
              </div>
            )}

            {!loading && !failed && posts.length > 0 && (
              <div className={styles.articlesGrid}>
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className={styles.articleCard}
                  >
                    <div className={styles.articleImageWrap}>
                      {post.featured_image_url
                        ? <img className={styles.articleImage} src={post.featured_image_url} alt={post.title} loading="lazy" />
                        : <div className={styles.articleImageFallback}><BookOpen size={28} aria-hidden="true" /></div>}
                    </div>
                    <div className={styles.articleBody}>
                      {post.category && (
                        <p className={styles.articleCategory}>{CATEGORY_LABELS[post.category] || 'Academy article'}</p>
                      )}
                      <h2 className={styles.articleTitle}>{post.title}</h2>
                      {post.excerpt && <p className={styles.articleExcerpt}>{post.excerpt}</p>}
                      {post.published_at && (
                        <p className={styles.articleMeta}>Published {formatPublishedDate(post.published_at)}</p>
                      )}
                      <span className={styles.articleLink}>Read the article →</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ResourcesPage;
