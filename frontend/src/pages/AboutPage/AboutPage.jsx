import { Link } from 'react-router-dom';
import { Target, Eye, BookOpen, Sparkles, ArrowRight, MessageCircle } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import { ROUTES } from '@/constants/routes';
import styles from './AboutPage.module.css';

/**
 * AboutPage — Bloom Buds Academy About Us page.
 *
 * Content follows the official approved document exactly:
 *   - Who We Are
 *   - Our Mission
 *   - Our Vision
 *   - Our Teaching Philosophy
 *
 * No testimonials, statistics, tutor profiles, awards or company facts are
 * invented here — only the approved wording above appears on the page.
 *
 * The page renders inside MainLayout, so it reuses the existing Navbar,
 * Footer and floating WhatsApp button, and applies the same subtle
 * scroll-reveal animation used across the site.
 */
function AboutPage() {
  // Progressive section reveal on scroll (sections marked with data-reveal)
  useScrollReveal();

  useSEO({
    title:       'About Us — Bloom Buds Academy',
    description: 'Learn about Bloom Buds Academy — our mission to provide personalised online learning, our vision and our learner-centred teaching philosophy.',
    canonical:   `${BASE_URL}/about`,
    og: {
      title:       'About Us — Bloom Buds Academy',
      description: 'Learn about Bloom Buds Academy — our mission, vision and learner-centred teaching philosophy. Personalised online learning for every child.',
      url:         `${BASE_URL}/about`,
    },
  });

  return (
    <div className={styles.page}>
      {/* ─── Who We Are ─────────────────────────────────────────────────── */}
      <section className={styles.whoWeAre} data-reveal>
        <div className="container">
          <div className={styles.whoInner}>
            <div className={styles.whoBadge}>
              <Sparkles size={28} aria-hidden="true" />
            </div>
            <h1 className={styles.pageTitle}>Who We Are</h1>
            <div className={styles.whoText}>
              <p>
                Bloom Buds Academy is an online learning academy committed to helping children
                develop the knowledge, skills and confidence they need to thrive. We provide
                personalised one-to-one online lessons for children, with learning support shaped
                around each learner&apos;s abilities, goals and pace.
              </p>
              <p>
                We believe every child has the potential to make progress when given the right
                guidance, encouragement and learning environment. That is why we look beyond a
                child&apos;s grade or age. We take time to understand what the child can do, where
                support is needed and how best to help them move forward.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Our Mission & Our Vision ───────────────────────────────────── */}
      <section className={styles.missionVision} data-reveal>
        <div className="container">
          <div className={styles.mvGrid}>
            <Card shadow="lg" padding="lg" className={styles.missionCard}>
              <div className={styles.mvIcon}>
                <Target size={30} aria-hidden="true" />
              </div>
              <h2 className={styles.cardHeading}>Our Mission</h2>
              <p className={styles.cardText}>
                To provide engaging, personalised and supportive online learning experiences that
                help children strengthen foundational skills, reach their learning goals and
                become confident learners.
              </p>
            </Card>

            <Card shadow="lg" padding="lg" className={styles.visionCard}>
              <div className={`${styles.mvIcon} ${styles.visionIcon}`}>
                <Eye size={30} aria-hidden="true" />
              </div>
              <h2 className={`${styles.cardHeading} ${styles.visionHeading}`}>Our Vision</h2>
              <p className={`${styles.cardText} ${styles.visionText}`}>
                To make quality, child-centred learning support accessible to families across the
                world and to nurture a generation of curious, capable and confident learners.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* ─── Our Teaching Philosophy ────────────────────────────────────── */}
      <section className={styles.philosophy} data-reveal>
        <div className="container">
          <div className={styles.philosophyCard}>
            <div className={styles.philosophyIcon}>
              <BookOpen size={30} aria-hidden="true" />
            </div>
            <h2 className={styles.philosophyHeading}>Our Teaching Philosophy</h2>
            <p className={styles.philosophyText}>
              We believe meaningful learning begins with understanding the learner. Our approach is
              learner-centred: tutors encourage children to think, ask questions, express ideas,
              practise new skills and apply what they have learned. Lessons are adapted to each
              child&apos;s learning needs, with encouragement and purposeful practice built into the
              process.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Next-step links ────────────────────────────────────────────── */}
      <section className={styles.nextSteps} data-reveal>
        <div className="container">
          <div className={styles.nextStepsInner}>
            <p className={styles.nextStepsLabel}>Ready to find out more?</p>
            <div className={styles.nextStepsActions}>
              <Button as={Link} to={ROUTES.PROGRAMMES} variant="secondary" size="md">
                <ArrowRight size={16} aria-hidden="true" />
                Explore Our Programmes
              </Button>
              <Button as={Link} to={ROUTES.REGISTER} variant="primary" size="md">
                <MessageCircle size={16} aria-hidden="true" />
                Enquire About Lessons
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
