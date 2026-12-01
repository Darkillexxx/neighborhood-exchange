import { useNavigate } from 'react-router-dom'

/**
 * A "Back" that returns to where the user came from, or to `fallback` when the
 * page was opened directly (a shared link, a new tab).
 */
export default function useBack(fallback) {
  const navigate = useNavigate()
  // React Router keeps the position in the session history in history.state.idx.
  // location.key cannot tell: a replace on the first entry gives it a new key.
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback))
}
