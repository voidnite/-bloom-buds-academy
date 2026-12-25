import styles from './Card.module.css';

/**
 * Card — generic surface container.
 *
 * Props:
 *   shadow   — 'sm' | 'md' | 'lg'  (default: 'md')
 *   padding  — 'sm' | 'md' | 'lg'  (default: 'md')
 *   children
 *   className — additional class names
 */
function Card({ shadow = 'md', padding = 'md', className = '', children, ...rest }) {
  const classes = [
    styles.card,
    styles[`shadow-${shadow}`],
    styles[`padding-${padding}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

export default Card;
