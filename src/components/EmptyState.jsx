import './EmptyState.css'

// The dot-cluster illustration: pastel dots around one blue dot, as in the design
const DOTS = [
  { x: 50, y: 50, r: 7, tint: 'blue' },
  { x: 28, y: 34, r: 5, tint: 'pink' },
  { x: 70, y: 28, r: 6, tint: 'yellow' },
  { x: 78, y: 60, r: 5, tint: 'sky' },
  { x: 34, y: 70, r: 6, tint: 'green' },
  { x: 58, y: 78, r: 4, tint: 'lilac' },
  { x: 18, y: 54, r: 3.5, tint: 'orange' },
  { x: 86, y: 42, r: 3, tint: 'pink' },
  { x: 46, y: 18, r: 3.5, tint: 'green' },
]

/**
 * What a screen shows when there is nothing to list: dot cluster, title, text,
 * then optional extra content (`children`, e.g. a card) and a primary `action`.
 */
export default function EmptyState({ title, text, action, children }) {
  return (
    <section className="empty-state">
      <svg className="empty-state__dots" viewBox="0 0 100 100" aria-hidden="true">
        {DOTS.map((dot) => (
          <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={dot.r} fill={`var(--${dot.tint})`} />
        ))}
      </svg>
      <h2 className="empty-state__title">{title}</h2>
      {text && <p className="empty-state__text">{text}</p>}
      {children}
      {action}
    </section>
  )
}
