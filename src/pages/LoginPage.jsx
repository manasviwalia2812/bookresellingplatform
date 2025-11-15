import { useState } from 'react'; // 1. Import useState
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // 2. Import our auth hook

function LoginPage() {
  // 3. Create state for the form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 4. Get the login function from our context
  const { login } = useAuth();
  const navigate = useNavigate();

  // 5. Create the submit handler
  const handleLogin = async (event) => {
    event.preventDefault(); // Stop the form from reloading the page
    setError(''); // Clear old errors

    try {
      setLoading(true);
      // This will call our "mockLogin" function on your computer
      await login(email, password);
      navigate('/home'); // <-- This is how you change pages
    } catch (err) {
      console.error("Login failed:", err);
      setError('Failed to log in. Please check your email and password.');
    }
    setLoading(false);
  };

  return (
    // Note: No .app-container. AuthLayout provides it.
    <div className="screen-content">
      <div className="auth-header">
        <div className="logo-icon"></div>
        <span className="logo-text">BookLoop</span>
        <h2>Welcome Back</h2>
      </div>

      {/* 6. Hook up the form */}
      <form className="auth-form" onSubmit={handleLogin}>
        
        {/* Show an error message if one exists */}
        {error && <div className="error-msg" style={{marginBottom: '16px'}}>{error}</div>}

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
          {/* 7. Change to a <button> and disable it while loading */}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Continue'}
          </button>
          <Link to="/home" className="btn btn-secondary">
            <i className="fab fa-google"></i>
            Continue with Google
          </Link>
        </div>

        <p className="auth-toggle-link">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;