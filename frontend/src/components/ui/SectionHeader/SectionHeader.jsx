import styles from './SectionHeader.module.css';

/**
 * SectionHeader — consistent heading block used at the top of each page section.
 *
 * Props:
 *   tag      — heading element: 'h1' | 'h2' | 'h3'  (default: 'h2')
 *   title    — main heading text (required)
 *   subtitle — optional supporting paragraph
 *   align    — 'left' | 'center'                     (default: 'center')
 */
function SectionHeader({ tag: Tag = 'h2', title, subtitle, align = 'center' }) {
  return (
    <div className={`${styles.wrapper} ${styles[align]}`}>
      <Tag className={styles.title}>{title}</Tag>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
}

export default SectionHeader;
