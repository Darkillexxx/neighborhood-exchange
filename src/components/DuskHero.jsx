import './DuskHero.css'

/**
 * The dusk artwork of the design: gradient sky, sun glow, the TV tower and the
 * Berlin roofline. `variant` places the pieces as on each frame:
 * "screen" (Welcome), "card" (Home) or "header" (All set).
 * Children sit on top of the artwork; headline lines are `<span>`s inside
 * `.dusk-hero__headline`, each with its own `--indent`.
 */
export default function DuskHero({ variant = 'screen', className = '', children }) {
  return (
    <div className={`dusk-hero dusk-hero--${variant} ${className}`.trim()}>
      <span className="dusk-hero__sun" aria-hidden="true" />
      <svg className="dusk-hero__tower" viewBox="299 140 38 420" aria-hidden="true">
        <path d="M315.9 140h4.2v84h-4.2zM314.22 224.2h7.56V560h-7.56z" />
        <rect x="312.12" y="190.6" width="11.76" height="16.8" rx="2.52" />
        <circle cx="318" cy="224.2" r="18.48" />
      </svg>
      <svg className="dusk-hero__skyline" viewBox="0 415 393 145" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 560V438.4h18.9v-12.6h5.9v12.6H63v25.2h11.3V451h5.9v12.6h20.6v-25.2l27.3-23.1 27.3 23.1h37.8v25.2h54.6l23.1-29.4 23.1 29.4v8.4h54.6l18.9-29.4 18.9 29.4v-16.8h6.6V560z" />
      </svg>
      <div className="dusk-hero__content">{children}</div>
    </div>
  )
}
