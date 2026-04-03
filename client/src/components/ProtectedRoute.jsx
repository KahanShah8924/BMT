import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// Route guard: allows access only when a JWT token exists in localStorage.
export default function ProtectedRoute() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  if (!token) {
    // Keep the state consistent in case user cleared storage partially.
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('activeBusiness');
    }
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

