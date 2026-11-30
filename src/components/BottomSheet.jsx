import { useEffect, useRef } from 'react'
import './BottomSheet.css'

/**
 * Sheet that slides up from the bottom over a dimmed backdrop.
 * It is a native modal <dialog>: the browser keeps focus inside, closes it on
 * Escape and gives focus back to the element that opened it.
 * A tap on the backdrop closes it too. `title` labels it for screen readers.
 */
export default function BottomSheet({ open, onClose, title, children }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  // A click that lands on the <dialog> itself (not its content) is on the backdrop
  const closeOnBackdrop = (event) => {
    if (event.target === dialog.current) onClose()
  }

  return (
    <dialog
      ref={dialog}
      className="bottom-sheet"
      aria-label={title}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={closeOnBackdrop}
    >
      <div className="bottom-sheet__content">
        <span className="bottom-sheet__handle" aria-hidden="true" />
        {children}
      </div>
    </dialog>
  )
}
