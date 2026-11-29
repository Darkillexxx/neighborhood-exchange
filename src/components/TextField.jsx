import './TextField.css'

/**
 * Text input with a visible label.
 * variant "underline": mono uppercase label above an underlined field (forms, settings).
 * variant "plain": white rounded field for search and chat; the label is only
 * for screen readers there, so it must still be given.
 */
export default function TextField({ id, label, variant = 'underline', hint, error, className = '', ...props }) {
  // an error replaces the hint and is read out with the field
  const note = error || hint
  return (
    <div className={`text-field text-field--${variant} ${className}`.trim()}>
      <label htmlFor={id} className={variant === 'plain' ? 'visually-hidden' : 'text-field__label'}>
        {label}
      </label>
      <input id={id} className="text-field__input" aria-describedby={note ? `${id}-hint` : undefined} aria-invalid={error ? true : undefined} {...props} />
      {note && (
        <p id={`${id}-hint`} className={error ? 'text-field__hint text-field__hint--error' : 'text-field__hint'}>
          {note}
        </p>
      )}
    </div>
  )
}
