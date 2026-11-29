import './Disc.css'

/**
 * Pastel circle with an illustration on it.
 * `tint` is a colour token name ("yellow", "sky", ...), `src` the illustration URL.
 */
export default function Disc({ tint = 'green', src, alt = '', size = 48, className = '' }) {
  return (
    <span className={`disc ${className}`.trim()} style={{ '--disc-size': `${size}px`, '--disc-tint': `var(--${tint})` }}>
      {src && <img className="disc__image" src={src} alt={alt} loading="lazy" />}
    </span>
  )
}
