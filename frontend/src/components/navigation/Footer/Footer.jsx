import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/constants/brand';
import Logo from '@/components/ui/Logo';
import styles from './Footer.module.css';

/**
 * Footer — site-wide footer with approved brand content, navigation,
 * contact details and social icon placeholders.
 *
 * Approved content (exact):
 *   - Brand statement and supporting line beneath the logo.
 *   - Email / WhatsApp contact details (clickable).
 *   - Copyright line.
 *
 * Navigation:
 *   - Section links (How It Works, Our Tutors, FAQ) use homepage hash targets
 *     (/#how-it-works, /#our-tutors, /#faq); the Home page smooth-scrolls to
 *     any hash after navigation, clearing the fixed navbar via scroll-margin.
 *
 * Social: Facebook/Instagram icons remain visible; until BRAND.SOCIAL carries
 * the official URLs they render as styled, non-navigating placeholders — no
 * invented links or '#' destinations.
 */
function Footer() {
  const footerLinks = {
    company: [
      { label: 'Home', path: ROUTES.HOME },
      { label: 'About Us', path: ROUTES.ABOUT },
      { label: 'Our Programmes', path: ROUTES.PROGRAMMES },
      { label: 'How It Works', path: '/', hash: '#how-it-works' },
      { label: 'Our Tutors', path: '/', hash: '#our-tutors' },
      { label: 'FAQ', path: '/', hash: '#faq' },
    ],
    resources: [
      { label: 'Blog / Learning Resources', path: ROUTES.BLOG },
      { label: 'Contact Us', path: ROUTES.CONTACT },
      { label: 'Enquire Now', path: ROUTES.REGISTER },
    ],
  };

  const socials = [
    { key: 'facebook', label: 'Facebook', Icon: Facebook, url: BRAND.SOCIAL.facebook },
    { key: 'instagram', label: 'Instagram', Icon: Instagram, url: BRAND.SOCIAL.instagram },
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Top section — 4 columns */}
        <div className={styles.topSection}>
          {/* Column 1: Brand */}
          <div className={styles.brandColumn}>
            <Logo size="xl" linkToHome={true} variant="footer" />
            <p className={styles.brandStatement}>
              Bloom Buds Academy — Helping every child grow into a confident learner.
            </p>
            <p className={styles.brandSupporting}>
              Personalised online learning | One-to-one lessons | Learner-centred support
            </p>
          </div>

          {/* Column 2: Company Links */}
          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Company</h3>
            <ul className={styles.linksList}>
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  {link.hash ? (
                    <Link
                      to={{ pathname: link.path, hash: link.hash }}
                      className={styles.footerLink}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <Link to={link.path} className={styles.footerLink}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Resources Links */}
          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Resources</h3>
            <ul className={styles.linksList}>
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className={styles.footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className={styles.contactColumn}>
            <h3 className={styles.columnTitle}>Get in Touch</h3>
            <ul className={styles.contactList}>
              <li>
                <a href={`mailto:${BRAND.CONTACT.email}`} className={styles.contactLink}>
                  <Mail size={18} aria-hidden="true" />
                  <span>{BRAND.CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/234${BRAND.CONTACT.whatsapp}`}
                  className={styles.contactLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>{BRAND.CONTACT.whatsapp}</span>
                </a>
              </li>
            </ul>

            {/* Social icons — visible; official URLs pending client supply */}
            <div className={styles.socialLinks}>
              {socials.map(({ key, label, Icon, url }) =>
                url ? (
                  <a
                    key={key}
                    href={url}
                    className={styles.socialIcon}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={20} />
                  </a>
                ) : (
                  <span
                    key={key}
                    className={`${styles.socialIcon} ${styles.socialPending}`}
                    aria-label={`${label} — link coming soon`}
                    title={`${label} — official link to be supplied`}
                  >
                    <Icon size={20} />
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        {/* Bottom section — exact approved copyright */}
        <div className={styles.bottomSection}>
          <p className={styles.copyright}>
            © Bloom Buds Academy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
