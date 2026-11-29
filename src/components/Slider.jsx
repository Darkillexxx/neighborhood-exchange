import './Slider.css'

/**
 * Thin track with a black thumb and mono min/max labels (budget, radius).
 * `format` turns a value into text ("€350", "2 km") for the labels and for
 * screen readers (aria-valuetext).
 */
export default function Slider({ id, label, min, max, step = 1, value, onChange, format = String, hideLabel = false }) {
  const fill = ((value - min) / (max - min)) * 100

  return (
    <div className="slider">
      <label htmlFor={id} className={hideLabel ? 'visually-hidden' : 'slider__label'}>
        {label}
      </label>
      <input
        id={id}
        type="range"
        className="slider__input"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={format(value)}
        style={{ '--slider-fill': `${fill}%` }}
      />
      <div className="slider__scale" aria-hidden="true">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  )
}
