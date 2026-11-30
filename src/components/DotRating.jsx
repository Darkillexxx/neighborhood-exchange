import './DotRating.css'

/**
 * Five dots to rate from 1 to 5, with "4 of 5" next to them.
 * Native radio buttons, so arrow keys and screen readers work as usual.
 */
export default function DotRating({ name, label, value, onChange }) {
  return (
    <div className="dot-rating">
      <div className="dot-rating__dots" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="dot-rating__option">
            <input
              type="radio"
              className="dot-rating__input"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
            />
            <span className={n <= value ? 'dot-rating__dot dot-rating__dot--on' : 'dot-rating__dot'} aria-hidden="true" />
            <span className="visually-hidden">{n} of 5</span>
          </label>
        ))}
      </div>
      <span className="dot-rating__count" aria-hidden="true">
        {value ? `${value} of 5` : 'Tap to rate'}
      </span>
    </div>
  )
}
