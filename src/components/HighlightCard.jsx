import './HighlightCard.css'

/**
 * Yellow card with a mono caption and a large figure ("Your Starter Pack" / "€170").
 * `tone` "green" is the "Kept in use" variant. Children go under the figure.
 */
export default function HighlightCard({ caption, figure, tone = 'yellow', children }) {
  return (
    <section className={`highlight-card highlight-card--${tone}`}>
      {caption && <p className="highlight-card__caption">{caption}</p>}
      {figure && <p className="highlight-card__figure">{figure}</p>}
      {children}
    </section>
  )
}
