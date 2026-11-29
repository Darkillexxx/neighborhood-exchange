import './SegmentedControl.css'

/**
 * Two or three options of which exactly one is chosen ("Sell / Give away free",
 * "Live / Reserved / Handed over"). Native radio buttons: arrow keys move the choice.
 */
export default function SegmentedControl({ name, label, options, value, onChange }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.id} className="segmented__option">
          <input
            type="radio"
            className="segmented__input"
            name={name}
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
          />
          <span className="segmented__label">{option.label}</span>
        </label>
      ))}
    </div>
  )
}
