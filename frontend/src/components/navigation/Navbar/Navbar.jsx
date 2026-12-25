import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, MessageCircle } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import Logo from '@/components/ui/Logo';
import Button from '@/components/ui/Button';
import styles from './Navbar.module.css';

/**
 * Navbar — top navigation bar with logo, links, and mobile menu.
 *
 * Features:
 *  - Displays official Bloom Buds Academy logo with brand name
 *  - Desktop: horizontal nav links
 *  - Mobile: hamburger menu with slide-in drawer
 *  - CTA button for registration
 *  - Sticky header on scroll
 */
function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Home', path: ROUTES.HOME },
    { label: 'About Us', path: ROUTES.ABOUT },
    { label: 'Our Programmes', path: ROUTES.PROGRAMMES },
    { label: 'How It Works', path: '/', hash: '#how-it-works' }, // scrolls to the homepage section
    { label: 'Our Tutors', path: ROUTES.TUTORS },
    { label: 'Blog', path: ROUTES.BLOG },
    { label: 'Contact', path: ROUTES.CONTACT },
    { label: 'FAQ', path: '/', hash: '#faq' }, // scrolls to the homepage FAQ section
  ];

  return (
    <>
      <header className={styles.header}>
        <nav className={styles.nav}>
        <div className={styles.container}>
          {/* Logo - Priority Element */}
          <div className={styles.logoWrapper}>
          <Logo size="lg" />
          </div>

          {/* Desktop Navigation */}
          <ul className={styles.desktopMenu}>
            {navLinks.map((link) => (
              <li key={link.label}>
                {link.hash ? (
                  /* Section anchor: navigate home (if needed) and scroll to the section */
                  <Link
                    className={styles.navLink}
                    to={{ pathname: link.path, hash: link.hash }}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <NavLink
                    to={link.path}
                    className={({ isActive }) =>
                      isActive ? `${styles.navLink} ${styles.active}` : styles.navLink
                    }
                  >
                    {link.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>

          {/* CTA Button (Desktop) */}
          <div className={styles.ctaDesktop}>
            <Button as={Link} to={ROUTES.REGISTER} variant="primary" size="md">
              <MessageCircle size={16} aria-hidden="true" />
              Enquire Now
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className={styles.mobileMenuToggle}
            onClick={toggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X size={24} aria-hidden="true" />
            ) : (
              <Menu size={24} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <>
            {/* Overlay */}
            <div
              className={styles.overlay}
              onClick={closeMobileMenu}
              aria-hidden="true"
            />

            {/* Menu */}
            <div className={styles.mobileMenu}>
              <ul className={styles.mobileMenuList}>
                {navLinks.map((link) => (
                  <li key={link.label}>
                    {link.hash ? (
                      <Link
                        className={styles.mobileNavLink}
                        to={{ pathname: link.path, hash: link.hash }}
                        onClick={closeMobileMenu}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <NavLink
                        to={link.path}
                        className={({ isActive }) =>
                          isActive
                            ? `${styles.mobileNavLink} ${styles.active}`
                            : styles.mobileNavLink
                        }
                        onClick={closeMobileMenu}
                      >
                        {link.label}
                      </NavLink>
                    )}
                  </li>
                ))}
              </ul>

              <div className={styles.mobileMenuCta}>
                <Button
                  as={Link}
                  to={ROUTES.REGISTER}
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={closeMobileMenu}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Enquire Now
                </Button>
              </div>
            </div>
          </>
        )}
      </nav>
      </header>
      {/* Reserves the fixed header's height in the page flow so content is never covered */}
      <div className={styles.headerSpacer} aria-hidden="true" />
    </>
  );
}

export default Navbar;
