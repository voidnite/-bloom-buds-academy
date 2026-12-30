import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import JsonLD from '@/components/SEO/JsonLD';
import { getTutorBySlug, tutorInitials, TUTORS } from '@/constants/tutors';
import styles from './TutorProfilePage.module.css';

/**
 * TutorProfilePage — the individual tutor profile at /tutors/:slug.
 *
 * SEO changes (Stage 6):
 *   - H1 is now the tutor's own name, not the generic "Our Tutors".
 *   - useSEO sets a unique title, description and canonical per tutor.
 *   - JsonLD injects Person schema (derived from tutors.js — no invented data)
 *     and a BreadcrumbList for Home → Our Tutors → Tutor Name.
 *   - Photo <img> gets width/height to prevent Cumulative Layout Shift.
 *   - Unknown slugs render noindex so placeholder URLs are not indexed.
 *
 * Layout, styling and navigation are preserved exactly.
 */

// ─── Structured data builders ────────────────────────────────────────────────

function buildPersonSchema(tutor) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: tutor.name,
    jobTitle: tutor.role,
    worksFor: {
      '@type': 'EducationalOrganization',
      name: 'Bloom Buds Academy',
      url: `${BASE_URL}/`,
    },
    url: `${BASE_URL}/tutors/${tutor.slug}`,
    knowsAbout: tutor.specializations,
    description: tutor.bio,
  };
  if (tutor.image) {
    schema.image = `${BASE_URL}${tutor.image}`;
  }
  return schema;
}

function buildBreadcrumbSchema(tutorName) {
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
        name: 'Our Tutors',
        item: `${BASE_URL}/tutors`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: tutorName,
      },
    ],
  };
}

// ─── Not-found state (noindex — the slug does not correspond to a real tutor) ─

function TutorNotFound() {
  useSEO({
    title:   'Tutor Profile Unavailable — Bloom Buds Academy',
    noindex: true,
  });

  return (
    <div className={styles.page}>
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.headerBadge}>
              <GraduationCap size={26} aria-hidden="true" />
            </div>
            <h1 className={styles.pageTitle}>Tutor profile unavailable</h1>
            <p className={styles.pageIntro}>
              This tutor profile does not exist or is not currently published.
            </p>
            <Button as={Link} to="/tutors" variant="secondary" size="md" className={styles.backTop}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Our Tutors
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

function TutorProfilePage() {
  useScrollReveal();
  const { slug } = useParams();

  const tutor = getTutorBySlug(slug);

  // Build a concise, unique description from the tutor's bio (first sentence)
  // and their specialisations — no invented content.
  const firstSentence = tutor
    ? tutor.bio.split(/\.\s/)[0].replace(/\.$/, '') + '.'
    : '';
  const subjects = tutor
    ? tutor.specializations.slice(0, 3).join(', ')
    : '';
  const metaDescription = tutor
    ? `${tutor.name} teaches ${subjects} at Bloom Buds Academy. ${firstSentence}`
    : '';

  useSEO(
    tutor
      ? {
          title:       `${tutor.name} — Tutor at Bloom Buds Academy`,
          description: metaDescription,
          canonical:   `${BASE_URL}/tutors/${tutor.slug}`,
          og: {
            title:       `${tutor.name} — Bloom Buds Academy`,
            description: metaDescription,
            url:         `${BASE_URL}/tutors/${tutor.slug}`,
            image:       tutor.image ? `${BASE_URL}${tutor.image}` : undefined,
            type:        'profile',
          },
        }
      : { title: 'Tutor Profile Unavailable — Bloom Buds Academy', noindex: true },
  );

  if (!tutor) return <TutorNotFound />;

  return (
    <div className={styles.page}>
      {/* Per-tutor structured data */}
      <JsonLD schema={buildPersonSchema(tutor)} />
      <JsonLD schema={buildBreadcrumbSchema(tutor.name)} />

      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.headerBadge}>
              <GraduationCap size={26} aria-hidden="true" />
            </div>
            {/* H1 is the tutor's name — unique per profile, not "Our Tutors" */}
            <h1 className={styles.pageTitle}>{tutor.name}</h1>
            <p className={styles.pageIntro}>
              {tutor.role} at Bloom Buds Academy — subject knowledge, teaching
              ability and a genuine commitment to every learner.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.profileSection} data-reveal>
        <div className="container">
          <div className={styles.profileCard}>
            {/* Photograph column */}
            <div className={styles.photoColumn}>
              <figure className={styles.photoFrame}>
                {tutor.image ? (
                  <img
                    className={styles.photo}
                    src={tutor.image}
                    alt={`${tutor.name}, ${tutor.role} at Bloom Buds Academy`}
                    width="400"
                    height="480"
                    loading="lazy"
                  />
                ) : (
                  <div className={styles.photoPlaceholder} aria-hidden="true">
                    <span className={styles.placeholderInitials}>
                      {tutorInitials(tutor.name)}
                    </span>
                    <Sparkles size={26} className={styles.placeholderIcon} aria-hidden="true" />
                  </div>
                )}
              </figure>
            </div>

            {/* Information column */}
            <div className={styles.infoColumn}>
              <p className={styles.kicker}>TUTOR PROFILE</p>
              {/* h2 here because h1 above already names the tutor */}
              <h2 className={styles.tutorName}>{tutor.name}</h2>
              <span className={`${styles.roleBadge} ${tutor.founder ? styles.roleFounder : ''}`}>
                {tutor.role}
              </span>

              <div className={styles.specialBlock}>
                <h3 className={styles.blockHeading}>Subject Specialisations</h3>
                <ul className={styles.specialList}>
                  {tutor.specializations.map((specialization) => (
                    <li key={specialization} className={styles.specialization}>
                      {specialization}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.bioBlock}>
                <h3 className={styles.blockHeading}>About {tutor.name.split(' ')[0]}</h3>
                <p className={styles.bio}>{tutor.bio}</p>
              </div>

              <div className={styles.actions}>
                <Button
                  as={Link}
                  to="/tutors"
                  variant="secondary"
                  size="md"
                  className={styles.backButton}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to Our Tutors
                </Button>
                <Button
                  as={Link}
                  to="/register"
                  variant="primary"
                  size="md"
                  className={styles.enquireButton}
                >
                  Enquire Now
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          {/* Remaining tutors — quick navigation back into the listing */}
          <div className={styles.moreTutors} data-reveal>
            <h3 className={styles.moreHeading}>Meet more of our tutors</h3>
            <div className={styles.moreGrid}>
              {TUTORS.filter((entry) => entry.slug !== tutor.slug).slice(0, 3).map((entry) => (
                <Link key={entry.slug} to={`/tutors/${entry.slug}`} className={styles.moreLink}>
                  <span className={styles.moreName}>{entry.name}</span>
                  <span className={styles.moreRole}>{entry.role}</span>
                </Link>
              ))}
            </div>
            <Button as={Link} to="/tutors" variant="outline" size="md" className={styles.viewAll}>
              View all tutors
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TutorProfilePage;
