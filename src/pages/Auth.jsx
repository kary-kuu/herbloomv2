
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

function Auth() {
  const navigate = useNavigate();
  const { login } = useApp();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    login({
      name: mode === 'signup' ? name : email.split('@')[0],
      email,
    });

    navigate('/dashboard');
  }

  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="auth-brand-content">
          <div className="brand-mark">H</div>
          <h1>HerBloom</h1>
          <p>
            Grow your business.
            <br />
            Build your future.
          </p>
          <span className="auth-brand-note">
            A better way to manage your small business.
          </span>
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-wrapper">
          <div className="auth-mobile-brand">
            <div className="brand-mark">H</div>
            <span>HerBloom</span>
          </div>

          <div className="auth-heading">
            <span className="eyebrow">YOUR BUSINESS, YOUR GROWTH</span>
            <h2>
              {mode === 'login'
                ? 'Welcome back'
                : 'Start your journey'}
            </h2>
            <p>
              {mode === 'login'
                ? 'Sign in to continue managing your business.'
                : 'Create your account and grow with confidence.'}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Log in
            </button>

            <button
              type="button"
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => {
                setMode('signup');
                setError('');
              }}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'signup' && (
              <div className="form-field">
                <label htmlFor="name">Your name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
            )}

            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit">
              {mode === 'login' ? 'Log in to HerBloom' : 'Create account'}
            </button>
          </form>

          <p className="auth-footer">
            By continuing, you agree to use HerBloom responsibly.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Auth;
