import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import { getTutorBySlug, tutorInitials, TUTORS } from '@/constants/tutors';
import styles from './TutorProfilePage.module.css';

/**
 * TutorProfilePage — the individual tutor profile at /tutors/:slug.
 *
 * Layout: a large, rounded deep-purple container holds the tutor's prominent
 * photograph on one side and their details on the other — name, role,
 * subject specialisations and the full approved biography — with white text
 * for readability and yellow accents for highlights. Desktop places the
 * photograph left and information right; mobile stacks them vertically.
 * A "Back to Our Tutors" button returns to the listing page, and unknown
 * slugs render a friendly unavailable state rather than leaking anything.
 */
function TutorProfilePage() {
  useScrollReveal();
  const { slug } = useParams();

  const tutor = getTutorBySlug(slug);

  if (!tutor) {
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

  return (
    <div className={styles.page}>
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.headerBadge}>
              <GraduationCap size={26} aria-hidden="true" />
            </div>
            <h1 className={styles.pageTitle}>Our Tutors</h1>
            <p className={styles.pageIntro}>
              Meet the educator behind the profile — subject knowledge, teaching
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
