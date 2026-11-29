import './CheckToggle.css'

/**
 * Circle with a "+" that becomes a black circle with a check when added.
 * size "row" (24 px, list rows) or "hotspot" (28 px, room illustrations).
 * The touch target is 44 px even though the drawn circle is smaller.
 */
export default function CheckToggle({ checked, onChange, label, size = 'row', className = '', ...props }) {
  return (
    <button
      type="button"
      className={['check-toggle', `check-toggle--${size}`, checked && 'check-toggle--checked', className]
        .filter(Boolean)
        .join(' ')}
      aria-pressed={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      {...props}
    >
      <svg className="check-toggle__circle" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11.25" />
        {checked ? <path d="M7.5 12.3l3 3 6-6.3" /> : <path d="M12 7.5v9M7.5 12h9" />}
      </svg>
    </button>
  )
}
