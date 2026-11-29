import './BrandHeader.css'

/**
 * Top line of a tab screen: "kiez" on the left and mono meta or a link on the
 * right ("Neukölln ●", "3 pickups this week").
 */
export default function BrandHeader({ right }) {
  return (
    <header className="brand-header">
      <span>kiez</span>
      {right && <div className="brand-header__right">{right}</div>}
    </header>
  )
}
