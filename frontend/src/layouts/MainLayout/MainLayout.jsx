import { Outlet } from 'react-router-dom';
import useScrollToTop from '@/hooks/useScrollToTop';
import Navbar from '@/components/navigation/Navbar';
import Footer from '@/components/navigation/Footer';
import FloatingWhatsApp from '@/components/ui/FloatingWhatsApp';
import styles from './MainLayout.module.css';

/**
 * MainLayout — wraps every public page with the shared Navbar and Footer.
 *
 * React Router renders the matched child page into <Outlet />.
 * Includes floating WhatsApp button for easy contact.
 */
function MainLayout() {
  useScrollToTop();

  return (
    <div className={styles.wrapper}>
      <Navbar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

export default MainLayout;
