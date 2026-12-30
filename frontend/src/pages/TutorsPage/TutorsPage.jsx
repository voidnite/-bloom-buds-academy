import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Sparkles, Star } from 'lucide-react';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import { TUTORS, tutorInitials } from '@/constants/tutors';
import styles from './TutorsPage.module.css';

/**
 * TutorsPage — Our Tutors.
 *
 * Ms Thonia (Founder and Lead Tutor) is featured alone in a premium
 * section at the top. The remaining six tutors appear below in a 3 / 2 / 1
 * responsive grid. Each entry carries the tutor's photograph (or branded
 * placeholder), name, role, specialisations and a "View Profile" link.
 */

function TutorCard({ tutor, featured = false }) {
  return (
    <article className={`${styles.tutorCard} ${featured ? styles.tutorCardFeatured : ''}`}>
      <div className={featured ? styles.photoWrapFeatured : styles.photoWrap}>
        {tutor.image ? (
          <img
            className={styles.photo}
            src={tutor.image}
            alt={`${tutor.name}, ${tutor.role} at Bloom Buds Academy`}
            loading="lazy"
          />
        ) : (
          <div className={styles.photoPlaceholder} aria-hidden="true">
            <span className={styles.placeholderInitials}>{tutorInitials(tutor.name)}</span>
            <Sparkles size={featured ? 28 : 22} className={styles.placeholderIcon} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className={`${styles.cardBody} ${featured ? styles.cardBodyFeatured : ''}`}>
        {featured && (
          <span className={styles.founderBanner}>
            <Star size={15} aria-hidden="true" /> Founder
          </span>
        )}
        <span className={`${styles.roleBadge} ${tutor.founder ? styles.roleFounder : ''}`}>
          {tutor.role}
        </span>
        <h2 className={`${styles.tutorName} ${featured ? styles.tutorNameFeatured : ''}`}>
          {tutor.name}
        </h2>

        <ul className={styles.specialList}>
          {tutor.specializations.map((specialization) => (
            <li key={specialization} className={styles.specialization}>
              {specialization}
            </li>
          ))}
        </ul>

        <div className={styles.cardAction}>
          <Button
            as={Link}
            to={`/tutors/${tutor.slug}`}
            variant="secondary"
            size={featured ? 'lg' : 'md'}
            className={styles.viewProfile}
          >
            View Profile
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}

function TutorsPage() {
  useScrollReveal();

  useSEO({
    title:       'Our Tutors — Bloom Buds Academy',
    description: 'Meet the dedicated tutors at Bloom Buds Academy. Subject specialists committed to helping every child make real progress through personalised online learning.',
    canonical:   `${BASE_URL}/tutors`,
    og: {
      title:       'Our Tutors — Bloom Buds Academy',
      description: 'Meet the dedicated tutors at Bloom Buds Academy — subject specialists committed to helping every child succeed.',
      url:         `${BASE_URL}/tutors`,
    },
  });

  const founder = TUTORS.find((t) => t.founder);
  const rest = TUTORS.filter((t) => !t.founder);

  return (
    <div className={styles.page}>
      {/* Page heading */}
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.headerBadge}>
              <GraduationCap size={30} aria-hidden="true" />
            </div>
            <h1 className={styles.pageTitle}>Our Tutors</h1>
            <p className={styles.pageIntro}>
              Meet the dedicated educators who guide every Bloom Buds Academy learner.
              Each tutor brings subject knowledge, teaching ability and a genuine
              commitment to supporting children&apos;s learning.
            </p>
          </div>
        </div>
      </section>

      {/* ── Ms Thonia — Founder featured section ───────────────────────────── */}
      {founder && (
        <section className={styles.founderSection} data-reveal>
          <div className="container">
            <p className={styles.founderKicker}>
              <Star size={16} aria-hidden="true" /> Meet Our Founder
            </p>
            <div className={styles.founderWrap}>
              <TutorCard tutor={founder} featured={true} />
            </div>
          </div>
        </section>
      )}

      {/* ── Six remaining tutors ────────────────────────────────────────────── */}
      <section className={styles.listing} data-reveal>
        <div className="container">
          <h2 className={styles.listingHeading}>Our Teaching Team</h2>
          <div className={styles.grid}>
            {rest.map((tutor) => (
              <TutorCard key={tutor.slug} tutor={tutor} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default TutorsPage;
