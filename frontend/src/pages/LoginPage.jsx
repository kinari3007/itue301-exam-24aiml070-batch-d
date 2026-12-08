// pages/LoginPage.jsx
// Email + password login form.
// On submit it calls the real POST /api/v1/auth/login endpoint (Task 3).
// Auth state is stored via AuthContext.login().

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import './LoginPage.css';

export default function LoginPage() {
  // Controlled form state
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  // Loading and error states for the submit action
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const { login } = useAuth();
  const navigate  = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // loginUser() calls POST /api/v1/auth/login
      // The server returns { customer, token, role }
      const data = await loginUser(email, password);
      login(data); // Store in AuthContext

      // Redirect based on role
      if (data.role === 'agent') {
        navigate('/agent');
      } else {
        navigate('/my-parcels');
      }
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>🚚 SwiftParcel</h1>
        <h2>Sign in to your account</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>

          {/* Error message */}
          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
