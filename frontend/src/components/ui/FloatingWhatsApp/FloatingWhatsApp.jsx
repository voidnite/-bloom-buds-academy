import { MessageCircle } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import styles from './FloatingWhatsApp.module.css';

/**
 * FloatingWhatsApp — Floating WhatsApp button that remains visible while scrolling.
 * 
 * Features:
 * - Fixed position at bottom-right
 * - WhatsApp green background
 * - Gentle pulse animation
 * - Hover tooltip
 * - Opens WhatsApp conversation in new tab
 * - Accessibility support
 * - Respects prefers-reduced-motion
 */
function FloatingWhatsApp() {
  const whatsappUrl = `https://wa.me/234${BRAND.CONTACT.whatsapp}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.floatingButton}
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
    >
      <MessageCircle size={28} strokeWidth={2} />
      <span className={styles.tooltip}>Chat with us on WhatsApp</span>
    </a>
  );
}

export default FloatingWhatsApp;
