import { BookOpen, Home, Calculator, Sprout, Newspaper, Sparkles } from 'lucide-react';
import Card from '@/components/ui/Card';
import useScrollReveal from '@/hooks/useScrollReveal';
import styles from './ResourcesPage.module.css';

/**
 * ResourcesPage — Blog / Learning Resources.
 *
 * Approved content only:
 *   - Introduction line supplied by the client.
 *   - The five documented categories.
 *
 * No articles exist yet: the page shows an explicit "coming soon" state and
 * is structured (data array + card grid) so real articles and individual
 * article routes can be added later without redesign.
 */

// Approved categories — articles will hang off these later.
const CATEGORIES = [
  {
    key: 'reading-literacy',
    icon: BookOpen,
    title: 'Reading and Literacy',
  },
  {
    key: 'learning-at-home',
    icon: Home,
    title: 'Supporting Learning at Home',
  },
  {
    key: 'mathematics',
    icon: Calculator,
    title: 'Mathematics',
  },
  {
    key: 'development',
    icon: Sprout,
    title: 'Learning and Child Development',
  },
  {
    key: 'academy-news',
    icon: Newspaper,
    title: 'Academy News',
  },
];

function ResourcesPage() {
  // Progressive section reveal on scroll (sections marked with data-reveal)
  useScrollReveal();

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

          {/* Explicit coming-soon state — no fictional articles are shown */}
          <div className={styles.comingSoon} role="status">
            <h2 className={styles.comingSoonTitle}>Learning resources coming soon</h2>
            <p className={styles.comingSoonText}>
              We are preparing helpful articles and learning materials. Please check back later — real
              posts will appear on this page as soon as they are published.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ResourcesPage;
