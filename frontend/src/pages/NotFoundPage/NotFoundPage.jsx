import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

/**
 * NotFoundPage — displayed for any URL that does not match a defined route.
 */
function NotFoundPage() {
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
