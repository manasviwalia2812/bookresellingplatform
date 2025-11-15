import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef(null); // For detecting clicks outside

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : '?';

  // This handles clicking outside the dropdown to close it
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login'); // Redirect to login as requested!
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  return (
    <div className="profile-dropdown-container" ref={dropdownRef}>
      <button className="profile-icon-button" onClick={() => setIsOpen(!isOpen)}>
        {userInitial}
      </button>

      {isOpen && (
        <div className="profile-dropdown-menu">
          <div className="dropdown-header">
            Signed in as
            <strong>{user?.email || '...'}</strong>
          </div>
          <Link to="/profile" className="dropdown-item" onClick={() => setIsOpen(false)}>
            <i className="fas fa-user-circle"></i> View Profile
          </Link>
          <button className="dropdown-item" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Log Out
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileDropdown;