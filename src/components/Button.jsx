import { Link } from 'react-router-dom'
import './Button.css'

/**
 * Pill button of the design.
 * variant: "primary" (black), "secondary" (outline) or "on-colour" (white, on blue or dusk backgrounds).
 * size: "large" (full width, 54 px) or "small" (40 px, as wide as its text).
 * With `to` it renders a router link that looks like a button.
 */
export default function Button({ variant = 'primary', size = 'large', to, className = '', children, ...props }) {
  const classes = ['button', `button--${variant}`, `button--${size}`, className].filter(Boolean).join(' ')

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
