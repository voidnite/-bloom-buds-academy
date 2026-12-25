import { Link } from 'react-router-dom';
import { BRAND } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import styles from './Logo.module.css';

/**
 * Logo — Bloom Buds Academy official brand logo component.
 *
 * Default (header) variant renders the brand lockup as two separate image
 * assets placed horizontally: the flower/book symbol, immediately followed
 * by the designed BLOOM BUDS ACADEMY name image. Neither image is recreated
 * with CSS text, resized disproportionately, or distorted — both keep their
 * natural aspect ratio and are height-capped responsively by the navbar.
 *
 * Footer variant keeps the single complete light-on-dark logo image.
 *
 * Props:
 *   size       — 'lg' (header) | 'xl' (footer)  (default: 'lg')
 *   linkToHome — boolean (default: true)
 *   variant    — 'default' | 'footer' (default: 'default')
 */
function Logo({ size = 'lg', linkToHome = true, variant = 'default' }) {
  const logoSrc = variant === 'footer' ? BRAND.LOGO_FOOTER : BRAND.LOGO;
  const useLockup = variant !== 'footer' && Boolean(BRAND.LOGO_SYMBOL && BRAND.LOGO_NAME);

  const logoContent = (
    <div className={`${styles.logo} ${styles[size]}`}>
      {useLockup ? (
        <>
          <img
            src={BRAND.LOGO_SYMBOL}
            alt=""
            aria-hidden="true"
            className={styles.logoImage}
          />
          <img
            src={BRAND.LOGO_NAME}
            alt={BRAND.LOGO_ALT}
            className={styles.logoImage}
          />
        </>
      ) : (
        <img
          src={logoSrc}
          alt={BRAND.LOGO_ALT}
          className={styles.logoImage}
        />
      )}
    </div>
  );

  return linkToHome ? (
    <Link to={ROUTES.HOME} className={styles.link} aria-label="Go to homepage">
      {logoContent}
    </Link>
  ) : (
    logoContent
  );
}

export default Logo;
