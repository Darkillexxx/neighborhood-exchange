import { Link } from 'react-router-dom'
import './ListRow.css'

/**
 * Row of a list: leading disc or avatar, title, mono sub-line, trailing value,
 * and a divider below. With `to` the whole row is a link, with `onClick` a button.
 * Put rows in a <ul> or <ol>; the row renders the <li>.
 */
export default function ListRow({ leading, title, sub, trailing, to, onClick, dimmed = false }) {
  const content = (
    <>
      {leading && <span className="list-row__leading">{leading}</span>}
      <span className="list-row__text">
        <span className="list-row__title">{title}</span>
        {sub && <span className="list-row__sub">{sub}</span>}
      </span>
      {trailing && <span className="list-row__trailing">{trailing}</span>}
    </>
  )

  return (
    <li className={dimmed ? 'list-row list-row--dimmed' : 'list-row'}>
      {to ? (
        <Link to={to} className="list-row__body">
          {content}
        </Link>
      ) : onClick ? (
        <button type="button" className="list-row__body" onClick={onClick}>
          {content}
        </button>
      ) : (
        <div className="list-row__body">{content}</div>
      )}
    </li>
  )
}
