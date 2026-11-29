import './Switch.css'

/**
 * On/off switch: a native checkbox with role="switch", so Space toggles it and
 * screen readers announce "on" / "off". The visible `label` sits on the left.
 */
export default function Switch({ id, label, checked, onChange, hideLabel = false }) {
  return (
    <label className="switch" htmlFor={id}>
      <span className={hideLabel ? 'visually-hidden' : 'switch__label'}>{label}</span>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="switch__input"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="switch__track" aria-hidden="true" />
    </label>
  )
}
