import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');

    try {
      setLoading(true);
      await login(email, password);
      navigate('/home');
    } catch (err) {
      console.error('Login failed:', err);
      setError('Failed to log in. Please check your email and password.');
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      setLoading(true);
      await loginWithGoogle();
      navigate('/home');
    } catch (err) {
      console.error('Google login failed:', err);
      setError(
        err?.code === 'auth/operation-not-allowed'
          ? 'Google sign-in is not enabled on this project. Please use email and password.'
          : 'Google sign-in failed or was cancelled.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-content">
      <div className="auth-header">
        <div className="logo-icon"></div>
        <span className="logo-text">BookLoop</span>
        <h2>Welcome Back</h2>
      </div>

      <form className="auth-form" onSubmit={handleLogin}>
        {error && <div className="error-msg" style={{ marginBottom: '16px' }}>{error}</div>}

        <div className="form-group">
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="auth-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Continue'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <i className="fab fa-google"></i>
            Continue with Google
          </button>
        </div>

        <p className="auth-toggle-link">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;
