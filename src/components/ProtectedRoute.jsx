import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProtectedRoute() {
  const { user } = useAuth();

  // If the user is logged in, show the page they asked for
  if (user) {
    return <Outlet />;
  }

  // If the user is NOT logged in, redirect them to the /login page
  return <Navigate to="/login" replace />;
}

export default ProtectedRoute;