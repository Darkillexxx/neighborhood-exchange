import Chip from './Chip.jsx'
import { isSelected, toggleInList } from '../data/selection.js'
import './ChipGroup.css'

/**
 * A row of chips. Single-select: `value` is an id and a tap selects it.
 * Multi-select (`multiple`): `value` is a list of ids and a tap toggles one.
 * `wrap` lets the chips flow onto more lines instead of scrolling sideways.
 */
export default function ChipGroup({ label, options, value, onChange, multiple = false, variant, wrap = false, className = '' }) {
  const choose = (id) => onChange(multiple ? toggleInList(value, id) : id)

  return (
    <div className={`chip-group ${wrap ? 'chip-group--wrap' : ''} ${className}`.trim()} role="group" aria-label={label}>
      {options.map((option) => (
        <Chip
          key={option.id}
          variant={variant}
          selected={isSelected(value, option.id)}
          onClick={() => choose(option.id)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  )
}
