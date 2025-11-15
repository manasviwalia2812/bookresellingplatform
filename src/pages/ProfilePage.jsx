import React from 'react';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../contexts/AuthContext';
// 1. Import Link
import { Link } from 'react-router-dom';

function ProfilePage() {
  const { user } = useAuth();

  return (
    <>
      <AppHeader title="My Profile" />
      <div className="screen-content">
        <div className="vendor-card">
          <h3 style={{marginBottom: '8px'}}>My Account Details</h3>
          {user ? (
            <div>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>User ID:</strong> {user.uid}</p>
            </div>
          ) : (
            <p>Not logged in.</p>
          )}
        </div>

        <Link to="/vendor-dashboard" className="btn btn-primary" style={{marginTop: '24px'}}>
          (DEV) Go to Vendor Dashboard
        </Link>
        {/* ------------------------- */}
        
      </div>
    </>
  );
}

export default ProfilePage;