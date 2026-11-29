import './Avatar.css'

/** A person's first initial on a pastel circle. `tint` is a colour token name. */
export default function Avatar({ name, tint = 'lilac', size = 40 }) {
  return (
    <span
      className="avatar"
      style={{ '--avatar-size': `${size}px`, '--avatar-tint': `var(--${tint})` }}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
