import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Video, Headset, Facebook, Instagram } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import useScrollReveal from '@/hooks/useScrollReveal';
import useSEO, { BASE_URL } from '@/hooks/useSEO';
import { BRAND } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import styles from './ContactPage.module.css';

/**
 * ContactPage — Contact Us.
 *
 * Approved content only:
 *   - Heading and introduction supplied by the client.
 *   - Email and WhatsApp contact details (clickable).
 *   - Zoom delivery note and the additional enquiry guidance line.
 *
 * Social media: Facebook and Instagram open the client-confirmed official
 * URLs from BRAND.SOCIAL in a new tab (noopener/noreferrer), with accessible
 * labels and brand-consistent hover effects.
 */
function ContactPage() {
  // Progressive section reveal on scroll (sections marked with data-reveal)
  useScrollReveal();

  useSEO({
    title:       'Contact Us — Bloom Buds Academy',
    description: 'Get in touch with Bloom Buds Academy. Email us or message on WhatsApp. We would love to help your child begin their personalised online learning journey.',
    canonical:   `${BASE_URL}/contact`,
    og: {
      title:       'Contact Us — Bloom Buds Academy',
      description: 'Get in touch with Bloom Buds Academy. Email us or message on WhatsApp.',
      url:         `${BASE_URL}/contact`,
    },
  });

  const whatsappUrl = `https://wa.me/234${BRAND.CONTACT.whatsapp}`;

  return (
    <div className={styles.page}>
      {/* ─── Page header ─────────────────────────────────────────────────── */}
      <section className={styles.header} data-reveal>
        <div className="container">
          <div className={styles.headerInner}>
            <h1 className={styles.pageTitle}>Contact Us</h1>
            <p className={styles.pageIntro}>
              Have a question or want to find out how Bloom Buds Academy can support your child? We would
              be happy to hear from you.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Contact cards ────────────────────────────────────────────────── */}
      <section className={styles.details} data-reveal>
        <div className="container">
          <div className={styles.grid}>
            <Card shadow="lg" padding="lg" className={styles.contactCard}>
              <div className={styles.contactIcon}>
                <Mail size={30} aria-hidden="true" />
              </div>
              <h2 className={styles.contactTitle}>Email Us</h2>
              <p className={styles.contactText}>
                Write to us and our team will reply using the details you provide.
              </p>
              <div className={styles.contactAction}>
                <Button
                  as="a"
                  href={`mailto:${BRAND.CONTACT.email}`}
                  size="md"
                  variant="secondary"
                  className={styles.emailButton}
                >
                  <Mail size={16} aria-hidden="true" />
                  {BRAND.CONTACT.email}
                </Button>
              </div>
            </Card>

            <Card shadow="lg" padding="lg" className={styles.contactCard}>
              <div className={styles.contactIcon}>
                <MessageCircle size={30} aria-hidden="true" />
              </div>
              <h2 className={styles.contactTitle}>WhatsApp</h2>
              <p className={styles.contactText}>
                Message us on WhatsApp for quick questions about our programmes.
              </p>
              <div className={styles.contactAction}>
                <a
                  className={styles.whatsappButton}
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  {BRAND.CONTACT.whatsapp}
                </a>
              </div>
            </Card>

            <Card shadow="lg" padding="lg" className={styles.contactCard}>
              <div className={styles.contactIcon}>
                <Video size={30} aria-hidden="true" />
              </div>
              <h2 className={styles.contactTitle}>Online Lessons</h2>
              <p className={styles.contactText}>
                Online lessons are delivered through Zoom.
              </p>
            </Card>

            {/* Social Media — client-confirmed official links */}
            <Card shadow="lg" padding="lg" className={`${styles.contactCard} ${styles.socialCard}`}>
              <div className={styles.contactIcon}>
                <Headset size={30} aria-hidden="true" />
              </div>
              <h2 className={styles.contactTitle}>Social Media</h2>
              <p className={styles.contactText}>
                Follow Bloom Buds Academy on our official channels.
              </p>
              <div className={styles.socialLinks}>
                <a
                  className={styles.socialLink}
                  href={BRAND.SOCIAL.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bloom Buds Academy on Facebook"
                >
                  <Facebook size={22} aria-hidden="true" />
                  <span>Facebook</span>
                </a>
                <a
                  className={styles.socialLink}
                  href={BRAND.SOCIAL.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bloom Buds Academy on Instagram"
                >
                  <Instagram size={22} aria-hidden="true" />
                  <span>Instagram</span>
                </a>
              </div>
            </Card>
          </div>

          {/* Approved additional guidance line */}
          <div className={styles.guidance} data-reveal>
            <div className={styles.guidanceIcon}>
              <Headset size={26} aria-hidden="true" />
            </div>
            <p className={styles.guidanceText}>
              Please contact us to enquire about available subjects, tutor matching and lesson arrangements.
            </p>
          </div>

          {/* Internal link — direct path to the enquiry form ──────────── */}
          <div className={styles.enquiryCta} data-reveal>
            <Button as={Link} to={ROUTES.REGISTER} variant="primary" size="lg">
              <MessageCircle size={18} aria-hidden="true" />
              Submit an Enquiry
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
