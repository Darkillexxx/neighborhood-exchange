import './ScreenTitle.css'

/** Large screen title; the design ends every title with a period ("Saved."). */
export default function ScreenTitle({ as: Tag = 'h1', className = '', children }) {
  return <Tag className={`screen-title ${className}`.trim()}>{children}</Tag>
}
