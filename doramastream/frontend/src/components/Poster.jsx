import { hue } from '../utils.js';

export default function Poster({ drama, large, children }) {
  return (
    <div className={`poster${large ? ' poster-lg' : ''}`} style={{ '--h': hue(drama.id) }}>
      {drama.coverImage
        ? <img src={drama.coverImage} alt={drama.title} />
        : <span className="poster-title">{drama.title}</span>}
      {children}
    </div>
  );
}
