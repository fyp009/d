import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage, fieldErrors } from '../api/client.js';

export default function Auth() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/';

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [regForm, setRegForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [regErrors, setRegErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) navigate(from, { replace: true }); }, [user]);

  const submitLogin = async (e) => {
    e.preventDefault();
    setBusy(true); setLoginError('');
    try { await login(loginForm.username, loginForm.password); }
    catch (err) { setLoginError(errorMessage(err)); }
    finally { setBusy(false); }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    if (regForm.password !== regForm.confirmPassword) {
      setRegErrors({ confirmPassword: "Passwords don't match" });
      return;
    }
    setBusy(true); setRegErrors({});
    try { await register(regForm.username, regForm.email, regForm.password); }
    catch (err) { setRegErrors({ ...fieldErrors(err), _form: errorMessage(err) }); }
    finally { setBusy(false); }
  };

  const field = (name, label, type, placeholder) => (
    <label>{label}
      <input type={type} value={regForm[name]} placeholder={placeholder}
             className={regErrors[name] ? 'invalid' : ''}
             onChange={(e) => setRegForm({ ...regForm, [name]: e.target.value })} />
      {regErrors[name] && <span className="err">{regErrors[name]}</span>}
    </label>
  );

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-intro">
          <span className="eyebrow">A world of stories, one place to belong</span>
          <h1>Good stories bring us together.</h1>
          <p className="muted">Sign in to your world, or start a new one.</p>
        </div>

        <div className="auth-grid">
          <section className="panel" id="login">
            <div className="tabs"><a className="tab on" href="#login">Login</a><a className="tab" href="#register">Register</a></div>
            <h2>Welcome back.</h2>
            <p className="muted small">Pick up where your last story left off.</p>
            {loginError && <div className="alert alert-err">{loginError}</div>}
            <form className="form" onSubmit={submitLogin}>
              <label>Username or email
                <input type="text" value={loginForm.username} placeholder="hello@example.com" required autoFocus
                       onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} /></label>
              <label>Password
                <input type="password" value={loginForm.password} placeholder="••••••••" required
                       onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} /></label>
              <button className="btn btn-primary btn-block" disabled={busy}>Login</button>
            </form>
            <p className="muted small center">New to DoramaStream? <a className="link" href="#register">Create a free account</a></p>
          </section>

          <section className="panel" id="register">
            <div className="tabs"><a className="tab" href="#login">Login</a><a className="tab on" href="#register">Register</a></div>
            <h2>Create your account.</h2>
            <p className="muted small">A world of stories. A watchlist of your own.</p>
            {regErrors._form && !Object.keys(regErrors).some((k) => k !== '_form') && <div className="alert alert-err">{regErrors._form}</div>}
            <form className="form" onSubmit={submitRegister}>
              {field('username', 'Username', 'text', 'seoulstory')}
              {field('email', 'Email address', 'email', 'hello@example.com')}
              {field('password', 'Password', 'password', '••••••••')}
              {field('confirmPassword', 'Confirm password', 'password', '••••••••')}
              <button className="btn btn-primary btn-block" disabled={busy}>Create account</button>
            </form>
            <p className="muted small center">By creating an account, you agree to our Terms of Service and Privacy Policy.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
