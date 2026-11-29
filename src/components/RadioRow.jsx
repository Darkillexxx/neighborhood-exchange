import './RadioRow.css'

/**
 * A full-width row with a title, an optional sub-line and a radio on the right
 * (neighbourhood, language, van options). Rows with the same `name` form a group;
 * wrap them in an element with role="radiogroup" and a label.
 */
export default function RadioRow({ name, value, checked, onChange, title, sub, trailing }) {
  return (
    <label className="radio-row">
      <span className="radio-row__text">
        <span className="radio-row__title">{title}</span>
        {sub && <span className="radio-row__sub">{sub}</span>}
      </span>
      {trailing && <span className="radio-row__trailing">{trailing}</span>}
      <input
        type="radio"
        className="radio-row__input"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
      />
      <span className="radio-row__radio" aria-hidden="true" />
    </label>
  )
}
