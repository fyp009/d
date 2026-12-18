import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { initial } from '../utils.js';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link className="logo" to="/"><span className="logo-mark">▶</span>DoramaStream</Link>
        <nav className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/profile">Watchlist</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-right">
          <Link className="icon-btn" to="/catalog" aria-label="Search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </Link>
          {user ? (
            <>
              <Link className="avatar" to="/profile" title={user.username}>{initial(user.username)}</Link>
              <button className="btn btn-dark btn-sm" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link className="btn btn-dark btn-sm" to="/login">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
