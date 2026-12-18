import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { dramaApi, watchApi } from '../api/index.js';
import { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Poster from '../components/Poster.jsx';
import DramaCard from '../components/DramaCard.jsx';
import { LIST_KEYS, LIST_LABELS, date, hue, initial, rating } from '../utils.js';

export default function DramaDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [drama, setDrama] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [me, setMe] = useState({ listStatus: null, review: null });
  const [form, setForm] = useState({ rating: 10, title: '', comment: '' });
  const [error, setError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const menu = useRef(null);

  useEffect(() => {
    let off = false;
    setDrama(null); setError(''); setCurrent(0); setPlaying(false); setEpisodes([]);
    Promise.all([dramaApi.get(id), dramaApi.episodes(id), dramaApi.reviews(id), dramaApi.similar(id)])
      .then(([d, e, r, s]) => { if (!off) { setDrama(d); setEpisodes(e); setReviews(r); setSimilar(s); } })
      .catch((e) => !off && setError(e.response?.status === 404 ? 'Title not found.' : errorMessage(e)));
    if (user) {
      dramaApi.me(id).then((m) => {
        if (off) return;
        setMe(m);
        if (m.review) setForm({ rating: m.review.rating, title: m.review.title || '', comment: m.review.comment || '' });
      }).catch(() => {});
    } else {
      setMe({ listStatus: null, review: null });
    }
    window.scrollTo(0, 0);
    return () => { off = true; };
  }, [id, user]);

  useEffect(() => {
    const close = (e) => { if (menu.current && !menu.current.contains(e.target)) menu.current.removeAttribute('open'); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const setList = async (status) => {
    try { await watchApi.set(id, status); setMe((m) => ({ ...m, listStatus: status })); }
    catch (e) { setError(errorMessage(e)); }
    menu.current?.removeAttribute('open');
  };

  const removeFromList = async () => {
    try { await watchApi.remove(id); setMe((m) => ({ ...m, listStatus: null })); }
    catch (e) { setError(errorMessage(e)); }
    menu.current?.removeAttribute('open');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    try {
      const saved = await dramaApi.postReview(id, { rating: Number(form.rating), title: form.title, comment: form.comment });
      const [d, r] = await Promise.all([dramaApi.get(id), dramaApi.reviews(id)]);
      setDrama(d); setReviews(r); setMe((m) => ({ ...m, review: saved }));
    } catch (err) { setReviewError(errorMessage(err)); }
  };

  const episode = episodes[current];
  const video = episode?.videoUrl || '';
  const youtube = video.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];
  const select = (i) => { setCurrent(i); setPlaying(true); };

  if (error && !drama) return <div className="container section"><div className="empty"><h3>{error}</h3><Link className="btn btn-dark" to="/catalog">Back to the catalog</Link></div></div>;
  if (!drama) return <div className="container section muted">Loading…</div>;

  const cast = (drama.castMembers || '').split(',').map((c) => c.trim()).filter(Boolean);

  return (
    <div className="container">
      <nav className="crumbs small muted">
        <Link to="/catalog">Catalog</Link> / {drama.country} / {drama.title}
      </nav>
      {error && <div className="alert alert-err">{error}</div>}

      <section className="detail">
        <Poster drama={drama} large />
        <div className="detail-main">
          <div className="row-gap">
            <span className="eyebrow">DoramaStream spotlight</span>
            <span className="chip chip-status">{drama.status}</span>
          </div>
          <h1>{drama.title}</h1>
          <div className="meta">
            <span>{drama.releaseYear}</span>
            <span>{drama.country}</span>
            <span>{drama.type === 'Movie' ? 'Movie' : `${drama.totalEpisodes} episodes`}</span>
            <span className="score">★ {rating(drama.averageRating)} <span className="muted small">/ 10 · {reviews.length} ratings</span></span>
          </div>
          <div className="chips">{drama.genres.map((g) => <span key={g.id} className="chip">{g.name}</span>)}</div>
          <p className="lead">{drama.synopsis}</p>
          {cast.length > 0 && (
            <div className="cast">
              <span className="muted small">Cast</span>
              {cast.map((c) => (
                <span key={c} className="cast-member"><span className="avatar avatar-sm">{initial(c)}</span>{c}</span>
              ))}
            </div>
          )}
        </div>

        <aside className="detail-actions">
          {user ? (
            <details className="dropdown" ref={menu}>
              <summary className="btn btn-primary btn-block">
                {me.listStatus ? `${LIST_LABELS[me.listStatus]} ▾` : '+ Add to Watchlist'}
              </summary>
              <div className="menu">
                {LIST_KEYS.map((k) => (
                  <button key={k} className={`menu-item${me.listStatus === k ? ' on' : ''}`} onClick={() => setList(k)}>{LIST_LABELS[k]}</button>
                ))}
                {me.listStatus && <button className="menu-item danger" onClick={removeFromList}>Remove from list</button>}
              </div>
            </details>
          ) : (
            <>
              <Link className="btn btn-primary btn-block" to="/login" state={{ from: `/dramas/${id}` }}>+ Add to Watchlist</Link>
              <p className="muted small">Log in to save titles and write reviews.</p>
            </>
          )}
        </aside>
      </section>

      <section className="section">
        <div className="section-head"><div><h2>Watch {drama.title}</h2>
          <p className="muted small">Pick an episode from the list to watch.</p></div></div>
        <div className="watch">
          <div>
            <div className="player" style={{ '--h': hue(drama.id) }}>
              {playing && youtube ? (
                <iframe key={youtube} src={`https://www.youtube.com/embed/${youtube}?autoplay=1`} title={episode.title}
                        allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
              ) : playing && video ? (
                <video key={video} src={video} controls autoPlay
                       onEnded={() => current < episodes.length - 1 && select(current + 1)} />
              ) : (
                <>
                  {drama.coverImage && <img src={drama.coverImage} alt="" />}
                  <div>
                    <button className="play" type="button" aria-label="Play" onClick={() => setPlaying(true)}>▶</button>
                    <p>{!episode ? 'No episodes have been added yet.'
                      : playing ? `No video has been added for episode ${episode.episodeNumber} yet.`
                      : `Start watching episode ${episode.episodeNumber}`}</p>
                  </div>
                </>
              )}
            </div>
            {episode && (
              <div className="player-bar">
                <button type="button" className="btn btn-dark btn-sm" disabled={current === 0} onClick={() => select(current - 1)}>← Previous</button>
                <span className="small"><b>{episode.episodeNumber}. {episode.title}</b></span>
                <button type="button" className="btn btn-dark btn-sm" disabled={current >= episodes.length - 1} onClick={() => select(current + 1)}>Next →</button>
              </div>
            )}
          </div>
          <div className="episodes">
            <div className="episodes-head"><b>Episodes</b><span className="muted small">{episodes.length} / {drama.totalEpisodes} released</span></div>
            {episodes.length > 0 ? (
              <ol>
                {episodes.map((e, i) => (
                  <li key={e.id} className={i === current ? 'on' : ''}>
                    <button type="button" className="ep-btn" aria-current={i === current} onClick={() => select(i)}>
                    <span className="ep-no">{String(e.episodeNumber).padStart(2, '0')}</span>
                    <span className="ep-title">{e.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : <p className="muted small pad">No episodes have been added yet.</p>}
          </div>
        </div>
      </section>

      <section className="section" id="reviews">
        <div className="section-head"><div><h2>Reviews &amp; reactions</h2>
          <p className="muted small">A little perspective from people who pressed play.</p></div>
          <span className="muted small">{reviews.length} reviews</span></div>
        <div className="reviews">
          <div className="panel">
            <h3>What did you think?</h3>
            {user ? (
              <form className="form" onSubmit={submitReview}>
                {reviewError && <div className="alert alert-err">{reviewError}</div>}
                <label>Your rating
                  <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 10</option>)}
                  </select></label>
                <label>Review title
                  <input type="text" maxLength={120} value={form.title} placeholder="Give your review a headline"
                         onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
                <label>Your review
                  <textarea rows={4} maxLength={2000} value={form.comment}
                            placeholder="Share your thoughts on the story, cast, and the moments that stayed with you."
                            onChange={(e) => setForm({ ...form, comment: e.target.value })} /></label>
                <button className="btn btn-primary btn-block">{me.review ? 'Update review' : 'Post review'}</button>
              </form>
            ) : (
              <>
                <p className="muted small">Log in to rate this title and write a review.</p>
                <Link className="btn btn-primary btn-block" to="/login" state={{ from: `/dramas/${id}` }}>Login</Link>
              </>
            )}
          </div>

          <div className="review-list">
            <div className="panel score-card">
              <span className="big-score">{rating(drama.averageRating)}</span>
              <span className="muted small">Loved by {reviews.length} viewers</span>
            </div>
            {reviews.map((r) => (
              <article key={r.id} className="panel review">
                <header>
                  <span className="avatar avatar-sm">{initial(r.username)}</span>
                  <div><b>{r.username}</b><div className="muted small">{date(r.createdAt)}</div></div>
                  <span className="score">★ {r.rating}/10</span>
                </header>
                <h4>{r.title}</h4>
                <p className="muted">{r.comment}</p>
              </article>
            ))}
            {reviews.length === 0 && <p className="muted panel">No reviews yet. Be the first to share what you thought.</p>}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><div><h2>Stay a little longer</h2><p className="muted small">More stories with the same kind of heart.</p></div>
          <Link className="link" to="/catalog">Explore the catalog</Link></div>
        <div className="grid">{similar.map((d) => <DramaCard key={d.id} drama={d} />)}</div>
      </section>
    </div>
  );
}
