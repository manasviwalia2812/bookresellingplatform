import { useState } from 'react'; // 1. Import useState
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // 2. Import our auth hook

function SignupPage() {
  // 3. Create state for the form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 4. Get the signup function from our context
  const { signup } = useAuth();
  const navigate = useNavigate();

  // 5. Create the submit handler
  const handleSignup = async (event) => {
    event.preventDefault();
    setError('');

    // Check if passwords match
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    try {
      setLoading(true);
      // This will call our "mockSignup" function on your computer
      await signup(email, password);
      navigate('/home'); // Redirect to home after signup
    } catch (err) {
      console.error("Signup failed:", err);
      setError('Failed to create an account.');
    }
    setLoading(false);
  };

  return (
    // No .app-container needed, AuthLayout provides it
    <div className="screen-content">
      <div className="auth-header">
        <div className="logo-icon"></div>
        <span className="logo-text">BookLoop</span>
        <h2>Create Account</h2>
      </div>

      {/* 6. Hook up the form */}
      <form className="auth-form" onSubmit={handleSignup}>
        
        {error && <div className="error-msg" style={{marginBottom: '16px'}}>{error}</div>}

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
          {/* 7. Change to a <button> and disable it while loading */}
          <button types="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
          <Link to="/home" className="btn btn-secondary">
            <i className="fab fa-google"></i>
            Sign up with Google
          </Link>
        </div>

        <p className="auth-toggle-link">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </form>
    </div>
  );
}

export default SignupPage;