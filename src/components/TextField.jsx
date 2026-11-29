import './TextField.css'

/**
 * Text input with a visible label.
 * variant "underline": mono uppercase label above an underlined field (forms, settings).
 * variant "plain": white rounded field for search and chat; the label is only
 * for screen readers there, so it must still be given.
 */
export default function TextField({ id, label, variant = 'underline', hint, className = '', ...props }) {
  return (
    <div className={`text-field text-field--${variant} ${className}`.trim()}>
      <label htmlFor={id} className={variant === 'plain' ? 'visually-hidden' : 'text-field__label'}>
        {label}
      </label>
      <input id={id} className="text-field__input" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && (
        <p id={`${id}-hint`} className="text-field__hint">
          {hint}
        </p>
      )}
    </div>
  )
}
