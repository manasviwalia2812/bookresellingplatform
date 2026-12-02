import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSignup = async (event) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    try {
      setLoading(true);
      await signup(email, password);
      navigate('/home');
    } catch (err) {
      console.error('Signup failed:', err);
      setError('Failed to create an account.');
    }
    setLoading(false);
  };

  const handleGoogleSignup = async () => {
    setError('');
    try {
      setLoading(true);
      await loginWithGoogle();
      navigate('/home');
    } catch (err) {
      console.error('Google sign-up failed:', err);
      setError(
        err?.code === 'auth/operation-not-allowed'
          ? 'Google sign-in is not enabled on this project. Please sign up with email and password.'
          : 'Google sign-up failed or was cancelled.'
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
        <h2>Create Account</h2>
      </div>

      <form className="auth-form" onSubmit={handleSignup}>
        {error && <div className="error-msg" style={{ marginBottom: '16px' }}>{error}</div>}

        <div className="form-group">
          <input type="text" id="name" placeholder="Full Name" required />
        </div>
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
        <div className="form-group">
          <input
            type="password"
            placeholder="Confirm Password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <div className="auth-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleGoogleSignup}
            disabled={loading}
          >
            <i className="fab fa-google"></i>
            Sign up with Google
          </button>
        </div>

        <p className="auth-toggle-link">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </form>
    </div>
  );
}

export default SignupPage;
