import { Link } from 'react-router-dom';
import Poster from './Poster.jsx';
import { rating } from '../utils.js';

export default function DramaCard({ drama, badge, footer }) {
  return (
    <article className="card">
      <Link to={`/dramas/${drama.id}`}>
        <Poster drama={drama}>
          {drama.status === 'Ongoing' && <span className="badge">NEW</span>}
          {drama.type === 'Movie' && <span className="badge badge-film">FILM</span>}
          <span className="rating">★ <b>{rating(drama.averageRating)}</b></span>
          {badge && <span className="badge badge-status">{badge}</span>}
        </Poster>
        <div className="card-body">
          <h4>{drama.title}</h4>
          <p>{drama.releaseYear} · {drama.country}</p>
        </div>
      </Link>
      {footer}
    </article>
  );
}
