import './Badge.css'

/**
 * Small pill under a row's meta line: "Reserved by you" (yellow), a price drop
 * (orange), "Gone" (grey) or "In Starter Packs" (green).
 */
export default function Badge({ tone = 'grey', children }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}
