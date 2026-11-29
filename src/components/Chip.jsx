import './Chip.css'

/**
 * Pill that is on or off: outline by default, filled black when selected.
 * variant "white" is the white-filled chip that sits on the map.
 */
export default function Chip({ selected = false, variant = 'outline', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={['chip', `chip--${variant}`, selected && 'chip--selected', className].filter(Boolean).join(' ')}
      aria-pressed={selected}
      {...props}
    >
      {children}
    </button>
  )
}
