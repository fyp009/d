import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { watchApi } from '../api/index.js';
import { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import DramaCard from '../components/DramaCard.jsx';
import { LIST_KEYS, LIST_LABELS, initial } from '../utils.js';

export default function Profile() {
  const { user } = useAuth();
  const [sp, setSp] = useSearchParams();
  const active = LIST_KEYS.includes(sp.get('list')) ? sp.get('list') : 'WATCHING';
  const [counts, setCounts] = useState({});
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([watchApi.counts(), watchApi.items(active)])
      .then(([c, i]) => { setCounts(c); setItems(i); })
      .catch((e) => setError(errorMessage(e)));
  }, [active]);

  useEffect(load, [load]);

  const remove = async (dramaId) => {
    try { await watchApi.remove(dramaId); load(); } catch (e) { setError(errorMessage(e)); }
  };

  return (
    <div className="container">
      <section className="profile-head">
        <span className="avatar avatar-lg">{initial(user.username)}</span>
        <div className="grow"><h2>{user.username}</h2><p className="muted small">{user.email}</p></div>
        <div className="stats">
          {LIST_KEYS.map((k) => <div key={k}><b>{counts[k] ?? 0}</b><span className="muted small">{LIST_LABELS[k]}</span></div>)}
        </div>
      </section>

      <section className="section">
        <h2>My Watchlist</h2>
        <p className="muted small">Every story you're in the middle of. Every world waiting for you.</p>
        <nav className="tabs tabs-line">
          {LIST_KEYS.map((k) => (
            <a key={k} href={`?list=${k}`} className={`tab${k === active ? ' on' : ''}`}
               onClick={(e) => { e.preventDefault(); setSp({ list: k }); }}>
              {LIST_LABELS[k]} · {counts[k] ?? 0}
            </a>
          ))}
        </nav>
        {error && <div className="alert alert-err">{error}</div>}
        {items.length > 0 ? (
          <div className="grid grid-5">
            {items.map((it) => (
              <DramaCard key={it.drama.id} drama={it.drama} badge={LIST_LABELS[it.listStatus]}
                         footer={<div className="card-foot"><button className="link-btn" onClick={() => remove(it.drama.id)}>Remove</button></div>} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>Nothing in this list yet</h3>
            <p className="muted">Find a story you like and add it to your watchlist.</p>
            <Link className="btn btn-primary" to="/catalog">Browse the catalog</Link>
          </div>
        )}
      </section>
    </div>
  );
}
