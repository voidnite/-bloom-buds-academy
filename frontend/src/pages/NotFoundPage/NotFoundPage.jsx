import { Link } from 'react-router-dom';
import useSEO from '@/hooks/useSEO';
import styles from './NotFoundPage.module.css';

/**
 * NotFoundPage — displayed for any URL that does not match a defined route.
 * Marked noindex so Google does not index the 404 error page itself.
 */
function NotFoundPage() {
  useSEO({
    title:   'Page Not Found — Bloom Buds Academy',
    noindex: true,
  });
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <span className={styles.code}>404</span>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.message}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className={styles.link}>
          Go back home
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
