import styles from './Button.module.css';

/**
 * Button — reusable button primitive.
 *
 * Props:
 *   as        — element or component to render as (default: 'button')
 *   variant   — 'primary' | 'secondary' | 'outline' | 'ghost'  (default: 'primary')
 *   size      — 'sm' | 'md' | 'lg'                              (default: 'md')
 *   fullWidth — boolean                                         (default: false)
 *   onDark    — boolean - for outline variant on dark backgrounds (default: false)
 *   disabled  — boolean
 *   type      — 'button' | 'submit' | 'reset'                  (default: 'button')
 *   onClick   — click handler
 *   children  — button label / content
 */
function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  onDark = false,
  disabled = false,
  type = 'button',
  onClick,
  className,
  children,
  ...rest
}) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.fullWidth : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  const props = {
    className: classes,
    onClick,
    ...rest,
  };

  // Add data attribute for outline buttons on dark backgrounds
  if (variant === 'outline' && onDark) {
    props['data-on-dark'] = 'true';
  }

  // Only add type and disabled for actual button elements
  if (Component === 'button') {
    props.type = type;
    props.disabled = disabled;
  }

  return <Component {...props}>{children}</Component>;
}

export default Button;
