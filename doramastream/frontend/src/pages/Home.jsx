import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { dramaApi, watchApi } from '../api/index.js';
import { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import DramaCard from '../components/DramaCard.jsx';
import { hue, rating } from '../utils.js';

export default function Home() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const params = Object.fromEntries(sp);              // q, genre, country, year, status
  const filtering = pathname === '/catalog' || Object.keys(params).length > 0;

  const [filters, setFilters] = useState({ genres: [], countries: [], years: [], statuses: [] });
  const [trending, setTrending] = useState([]);
  const [latest, setLatest] = useState([]);
  const [results, setResults] = useState([]);
  const [q, setQ] = useState(params.q || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(null);

  const addToList = async (id) => {
    if (!user) return navigate('/login', { state: { from: '/' } });
    try {
      const { listStatus } = await dramaApi.me(id);      // не перезаписываем уже выбранный список
      if (!listStatus) await watchApi.set(id, 'PLAN_TO_WATCH');
      setAdded(id);
    } catch (e) { setError(errorMessage(e)); }
  };

  useEffect(() => { dramaApi.filters().then(setFilters).catch(() => {}); }, []);
  useEffect(() => { setQ(params.q || ''); }, [params.q]);

  useEffect(() => {
    let off = false;
    setLoading(true);
    setError('');
    const load = filtering
      ? dramaApi.search(params).then((r) => !off && setResults(r))
      : Promise.all([dramaApi.trending(), dramaApi.latest()]).then(([t, l]) => {
          if (!off) { setTrending(t); setLatest(l); }
        });
    load.catch((e) => !off && setError(errorMessage(e))).finally(() => !off && setLoading(false));
    return () => { off = true; };
  }, [filtering, sp.toString()]);

  const go = (next) => {
    const qs = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => { if (v !== undefined && v !== null && String(v).trim() !== '') qs.set(k, v); });
    navigate(`/catalog${qs.toString() ? `?${qs}` : ''}`);
  };

  const hero = !filtering ? trending[0] : null;

  return (
    <>
      {hero && (
        <section className="hero" style={{ '--h': hue(hero.id) }}>
          <div className="hero-bg">{hero.coverImage && <img src={hero.coverImage} alt="" />}</div>
          <div className="container hero-content">
            <span className="eyebrow">The story everyone is watching</span>
            <h1>{hero.title}</h1>
            <div className="meta">
              <span className="score">★ {rating(hero.averageRating)}</span>
              <span>{hero.releaseYear}</span>
              <span>{hero.country}</span>
              <span>{hero.type === 'Movie' ? 'Movie' : `${hero.totalEpisodes} episodes`}</span>
              {hero.genres.map((g) => <span key={g.id} className="chip chip-solid">{g.name}</span>)}
            </div>
            <p className="lead">{hero.synopsis}</p>
            <div className="actions">
              <Link className="btn btn-primary" to={`/dramas/${hero.id}`}>▶ Watch Now</Link>
              <button type="button" className="btn btn-dark" onClick={() => addToList(hero.id)}>
                {added === hero.id ? '✓ In your list' : '+ Add to List'}</button>
            </div>
          </div>
        </section>
      )}

      <section className="container filters">
        <form onSubmit={(e) => { e.preventDefault(); go({ ...params, q }); }}>
          <label className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find your next favorite drama, movie, or actor…" />
            <button className="btn btn-primary btn-sm">Search</button>
          </label>
          <div className="filter-row">
            <span className="muted small">Explore by</span>
            <select value={params.genre || ''} onChange={(e) => go({ ...params, genre: e.target.value })}>
              <option value="">Genre</option>
              {filters.genres.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
            </select>
            <select value={params.country || ''} onChange={(e) => go({ ...params, country: e.target.value })}>
              <option value="">Country</option>
              {filters.countries.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={params.year || ''} onChange={(e) => go({ ...params, year: e.target.value })}>
              <option value="">Year</option>
              {filters.years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select value={params.status || ''} onChange={(e) => go({ ...params, status: e.target.value })}>
              <option value="">Status</option>
              {filters.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {filtering && Object.keys(params).length > 0 && <Link className="muted small" to="/catalog">Clear filters</Link>}
          </div>
        </form>
      </section>

      {error && <div className="container section"><div className="alert alert-err">{error}</div></div>}
      {loading && !error && <div className="container section muted">Loading…</div>}

      {!loading && !error && filtering && (
        <section className="container section">
          <div className="section-head">
            <div><h2>Catalog</h2><p className="muted small">{results.length} titles found</p></div>
          </div>
          {results.length > 0 ? (
            <div className="grid">{results.map((d) => <DramaCard key={d.id} drama={d} />)}</div>
          ) : (
            <div className="empty">
              <h3>No titles match your search</h3>
              <p className="muted">Try a different title or remove a filter.</p>
              <Link className="btn btn-dark" to="/catalog">Show the whole catalog</Link>
            </div>
          )}
        </section>
      )}

      {!loading && !error && !filtering && (
        <>
          <section className="container section">
            <div className="section-head">
              <div><h2>Trending Dramas</h2><p className="muted small">The stories everyone is talking about right now.</p></div>
              <Link className="link" to="/catalog">View all dramas</Link>
            </div>
            <div className="grid">{trending.map((d) => <DramaCard key={d.id} drama={d} />)}</div>
          </section>
          <section className="container section">
            <div className="section-head">
              <div><h2>Latest Releases</h2><p className="muted small">Fresh episodes, new beginnings, and your next obsession.</p></div>
              <Link className="link" to="/catalog?status=Ongoing">Explore new releases</Link>
            </div>
            <div className="grid">{latest.map((d) => <DramaCard key={d.id} drama={d} />)}</div>
          </section>
          {!user && (
            <section className="container">
              <div className="cta">
                <div><h3>Your next great story deserves a place.</h3>
                  <p className="muted small">Keep your favorites close. Create a watchlist that is unmistakably yours.</p></div>
                <Link className="btn btn-primary" to="/register">Create your free account</Link>
              </div>
            </section>
          )}
        </>
      )}
    </>
  );
}
