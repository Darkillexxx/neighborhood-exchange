import './PageFooter.css'

/**
 * The bottom of a sub-screen: its main button(s) stay in view at the bottom
 * of the phone while the content scrolls behind.
 */
export default function PageFooter({ children }) {
  return <div className="page-footer">{children}</div>
}
