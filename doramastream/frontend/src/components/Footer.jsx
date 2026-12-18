import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Link className="logo" to="/"><span className="logo-mark">▶</span>DoramaStream</Link>
          <p className="muted small">Stories worth staying in for.</p>
        </div>
        <nav className="footer-links"><Link to="/about">About</Link><Link to="/help">Help center</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></nav>
        <p className="muted small">© 2026 DoramaStream</p>
      </div>
    </footer>
  );
}
