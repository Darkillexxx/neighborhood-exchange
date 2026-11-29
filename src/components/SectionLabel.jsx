import './SectionLabel.css'

/** Mono uppercase label above a group of rows ("ACCOUNT", "THIS WEEK"). */
export default function SectionLabel({ as: Tag = 'h2', className = '', children }) {
  return <Tag className={`section-label ${className}`.trim()}>{children}</Tag>
}
