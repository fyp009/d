import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi, dramaApi } from '../api/index.js';
import { errorMessage, fieldErrors } from '../api/client.js';
import FileUpload from '../components/FileUpload.jsx';

const EMPTY_EP = { episodeNumber: 1, title: '', description: '', videoUrl: '' };

const EMPTY = {
  title: '', type: 'Drama', synopsis: '', country: '', releaseYear: '', status: 'Published',
  coverImage: '', castMembers: '', totalEpisodes: 1, genreIds: [],
};

export default function Admin() {
  const [stats, setStats] = useState({});
  const [dramas, setDramas] = useState([]);
  const [genres, setGenres] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [epForm, setEpForm] = useState(EMPTY_EP);
  const [epId, setEpId] = useState(null);
  const [genreName, setGenreName] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  const fail = (e) => { setErrors(fieldErrors(e)); setMessage({ type: 'err', text: errorMessage(e) }); };

  const loadAll = useCallback(() =>
    Promise.all([adminApi.stats(), dramaApi.search({}), dramaApi.filters(), adminApi.reviews()])
      .then(([s, d, f, r]) => { setStats(s); setDramas(d); setGenres(f.genres); setReviews(r); })
      .catch(fail), []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const reset = () => { setEditId(null); setForm(EMPTY); setEpisodes([]); setErrors({}); };

  const startEdit = (d) => {
    setEditId(d.id);
    setErrors({}); setMessage({ type: '', text: '' });
    setForm({
      title: d.title, type: d.type, synopsis: d.synopsis || '', country: d.country, releaseYear: d.releaseYear,
      status: d.status, coverImage: d.coverImage || '', castMembers: d.castMembers || '',
      totalEpisodes: d.totalEpisodes, genreIds: d.genres.map((g) => g.id),
    });
    dramaApi.episodes(d.id).then((eps) => { setEpisodes(eps); setEpId(null); setEpForm({ ...EMPTY_EP, episodeNumber: eps.length + 1 }); });
    document.getElementById('form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggleGenre = (id) => setForm({ ...form, genreIds: form.genreIds.includes(id) ? form.genreIds.filter((g) => g !== id) : [...form.genreIds, id] });

  const save = async (e) => {
    e.preventDefault();
    setErrors({}); setMessage({ type: '', text: '' });
    const body = { ...form, releaseYear: Number(form.releaseYear), totalEpisodes: Number(form.totalEpisodes) };
    try {
      const saved = editId ? await adminApi.update(editId, body) : await adminApi.create(body);
      setMessage({ type: 'ok', text: editId ? 'Changes saved.' : 'Drama published.' });
      await loadAll();
      startEdit(saved);
    } catch (err) { fail(err); }
  };

  const removeDrama = async (d) => {
    if (!window.confirm('Delete this title with its episodes and reviews?')) return;
    try { await adminApi.remove(d.id); if (editId === d.id) reset(); loadAll(); } catch (err) { fail(err); }
  };

  const addEpisode = async (e) => {
    e.preventDefault();
    try {
      const body = { ...epForm, episodeNumber: Number(epForm.episodeNumber) };
      const list = epId ? await adminApi.updateEpisode(epId, body) : await adminApi.addEpisode(editId, body);
      setEpisodes(list); setEpId(null); setEpForm({ ...EMPTY_EP, episodeNumber: list.length + 1 }); loadAll();
    } catch (err) { fail(err); }
  };

  const removeEpisode = async (id) => {
    if (!window.confirm('Delete this episode?')) return;
    try { await adminApi.removeEpisode(id); setEpisodes(episodes.filter((x) => x.id !== id)); loadAll(); } catch (err) { fail(err); }
  };

  const addGenre = async (e) => {
    e.preventDefault();
    try { setGenres(await adminApi.addGenre(genreName)); setGenreName(''); } catch (err) { fail(err); }
  };

  const removeGenre = async (g) => {
    if (!window.confirm('Delete this genre?')) return;
    try { await adminApi.removeGenre(g.id); loadAll(); } catch (err) { fail(err); }
  };

  const removeReview = async (id) => {
    if (!window.confirm('Remove this review?')) return;
    try { await adminApi.removeReview(id); loadAll(); } catch (err) { fail(err); }
  };

  const err = (k) => errors[k] && <span className="err">{errors[k]}</span>;

  return (
    <div className="container">
      <section className="admin-head">
        <div><h1>Every story, in good hands.</h1>
          <p className="muted">Manage your catalog, publish new dramas, and keep the community kind.</p></div>
        <button className="btn btn-primary" onClick={() => { reset(); document.getElementById('form')?.scrollIntoView({ behavior: 'smooth' }); }}>+ Add new drama</button>
      </section>

      {message.text && <div className={`alert ${message.type === 'ok' ? 'alert-ok' : 'alert-err'}`}>{message.text}</div>}

      <section className="stat-grid">
        <div className="panel stat"><span className="muted small">Total dramas</span><b>{stats.dramas ?? 0}</b></div>
        <div className="panel stat"><span className="muted small">Published episodes</span><b>{stats.episodes ?? 0}</b></div>
        <div className="panel stat"><span className="muted small">Reviews</span><b>{stats.reviews ?? 0}</b></div>
        <div className="panel stat"><span className="muted small">Registered users</span><b>{stats.users ?? 0}</b></div>
      </section>

      <section className="section">
        <h2>Drama library</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Drama</th><th>Country</th><th>Year</th><th>Status</th><th className="right">Actions</th></tr></thead>
            <tbody>
              {dramas.map((d) => (
                <tr key={d.id}>
                  <td><Link className="row-title" to={`/dramas/${d.id}`}>{d.title}</Link>
                    <div className="muted small">{d.type === 'Movie' ? 'Movie' : `${d.totalEpisodes} episodes`}</div></td>
                  <td>{d.country}</td>
                  <td>{d.releaseYear}</td>
                  <td><span className={`dot ${d.status === 'Published' ? 'ok' : d.status === 'Ongoing' ? 'warn' : 'idle'}`}>{d.status}</span></td>
                  <td className="right actions-cell">
                    <button className="icon-btn" title="Edit" onClick={() => startEdit(d)}>✎</button>
                    <button className="icon-btn danger" title="Delete" onClick={() => removeDrama(d)}>🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" id="form">
        <div className="panel">
          <h2>{editId ? 'Edit drama' : 'Add new drama'}</h2>
          <p className="muted small">A new story for the catalog. Start with the essentials.</p>
          <form className="form form-grid" onSubmit={save}>
            <label className="span-2">Drama title *<input type="text" required value={form.title} onChange={set('title')} placeholder="Letters from Jeju" />{err('title')}</label>
            <label>Type<select value={form.type} onChange={set('type')}><option>Drama</option><option>Movie</option></select></label>
            <label>Country *<input type="text" required value={form.country} onChange={set('country')} placeholder="South Korea" />{err('country')}</label>
            <label>Year *<input type="number" required min="1900" max="2100" value={form.releaseYear} onChange={set('releaseYear')} placeholder="2026" />{err('releaseYear')}</label>
            <label>Status *<select value={form.status} onChange={set('status')}><option>Published</option><option>Ongoing</option><option>Upcoming</option></select></label>
            <label>Episodes<input type="number" min="1" value={form.totalEpisodes} onChange={set('totalEpisodes')} />{err('totalEpisodes')}</label>
            <label className="span-2">Cover image URL<input type="url" value={form.coverImage} onChange={set('coverImage')} placeholder="https://… (optional, a generated poster is used when empty)" /></label>
            <FileUpload key={`cover-${editId}`} label="Or upload a cover image" accept="image/jpeg,image/png,image/webp,image/gif"
              onDone={(url) => setForm((f) => ({ ...f, coverImage: url }))} />
            <label className="span-3">Cast (comma separated)<input type="text" value={form.castMembers} onChange={set('castMembers')} placeholder="Lee Seo-jun, Kim Ha-neul" /></label>
            <label className="span-3">Synopsis *<textarea rows={4} required maxLength={2000} value={form.synopsis} onChange={set('synopsis')} />{err('synopsis')}</label>
            <fieldset className="span-3"><legend className="small muted">Genres</legend>
              {genres.map((g) => (
                <label key={g.id} className="check chip-check">
                  <input type="checkbox" checked={form.genreIds.includes(g.id)} onChange={() => toggleGenre(g.id)} /> <span>{g.name}</span>
                </label>
              ))}
            </fieldset>
            <div className="span-3 row-end">
              {editId && <button type="button" className="btn btn-dark" onClick={reset}>Cancel</button>}
              <button className="btn btn-primary">{editId ? 'Save changes' : 'Publish drama'}</button>
            </div>
          </form>
        </div>
      </section>

      {editId && (
        <section className="section">
          <div className="panel">
            <h2>Episodes · {form.title}</h2>
            {episodes.length > 0 ? (
              <div className="table-wrap"><table className="table">
                <thead><tr><th>#</th><th>Title</th><th className="right">Actions</th></tr></thead>
                <tbody>{episodes.map((e) => (
                  <tr key={e.id}><td>{e.episodeNumber}</td><td>{e.title}</td>
                    <td className="right"><button type="button" className="icon-btn" title="Edit" onClick={() => { setEpId(e.id); setEpForm({ episodeNumber: e.episodeNumber, title: e.title, description: e.description || '', videoUrl: e.videoUrl || '' }); }}>✎</button>
                    <button className="icon-btn danger" title="Delete" onClick={() => removeEpisode(e.id)}>🗑</button></td></tr>
                ))}</tbody>
              </table></div>
            ) : <p className="muted small">No episodes yet. Add the first one below.</p>}
            <form className="form form-grid" onSubmit={addEpisode}>
              <label>Number<input type="number" min="1" required value={epForm.episodeNumber} onChange={(e) => setEpForm({ ...epForm, episodeNumber: e.target.value })} /></label>
              <label className="span-2">Title<input type="text" required value={epForm.title} placeholder="A borrowed umbrella" onChange={(e) => setEpForm({ ...epForm, title: e.target.value })} /></label>
              <label className="span-3">Description<input type="text" maxLength={1000} value={epForm.description} onChange={(e) => setEpForm({ ...epForm, description: e.target.value })} /></label>
              <label className="span-3">Video URL (YouTube or .mp4)<input type="url" maxLength={1000} value={epForm.videoUrl} placeholder="https://…" onChange={(e) => setEpForm({ ...epForm, videoUrl: e.target.value })} /></label>
              <FileUpload key={`video-${editId}-${epId}`} label="Or upload a video file" accept="video/mp4,video/webm"
                onDone={(url) => setEpForm((f) => ({ ...f, videoUrl: url }))} />
              <div className="span-3 row-end">
                {epId && <button type="button" className="btn btn-dark" onClick={() => { setEpId(null); setEpForm({ ...EMPTY_EP, episodeNumber: episodes.length + 1 }); }}>Cancel</button>}
                <button className="btn btn-primary">{epId ? 'Save episode' : 'Add episode'}</button>
              </div>
            </form>
          </div>
        </section>
      )}

      <section className="section">
        <div className="panel">
          <h2>Genres</h2>
          <div className="chips">
            {genres.map((g) => <span key={g.id} className="chip chip-del">{g.name}<button aria-label={`Delete ${g.name}`} onClick={() => removeGenre(g)}>×</button></span>)}
          </div>
          <form className="inline-form" onSubmit={addGenre}>
            <input type="text" required value={genreName} placeholder="New genre" onChange={(e) => setGenreName(e.target.value)} />
            <button className="btn btn-dark">Add genre</button>
          </form>
        </div>
      </section>

      <section className="section" id="reviews">
        <h2>Review moderation</h2>
        <p className="muted small">Make room for thoughtful conversations. Keep spoilers and spam in check.</p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Reviewer</th><th>Review</th><th>Drama</th><th>Rating</th><th className="right">Moderate</th></tr></thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>{r.username}</td>
                  <td><b>{r.title}</b><div className="muted small clamp">{r.comment}</div></td>
                  <td>{r.dramaTitle}</td>
                  <td>{r.rating}/10</td>
                  <td className="right"><button className="icon-btn danger" title="Remove review" onClick={() => removeReview(r.id)}>🗑</button></td>
                </tr>
              ))}
              {reviews.length === 0 && <tr><td colSpan="5" className="muted">No reviews to moderate.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
