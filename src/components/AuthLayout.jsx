import { Outlet } from 'react-router-dom';

function AuthLayout() {
  return (
    <div className="app-container auth-page">
      <Outlet /> {/* This renders LoginPage or SignupPage */}
      <div className="auth-footer-decoration"></div>
    </div>
  );
}

export default AuthLayout;