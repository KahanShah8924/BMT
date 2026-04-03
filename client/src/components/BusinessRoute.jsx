import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// Route guard: requires an active business context in localStorage.
export default function BusinessRoute() {
  const activeBusiness = typeof window !== 'undefined' ? localStorage.getItem('activeBusiness') : null;

  if (!activeBusiness) {
    return <Navigate to="/business-select" replace />;
  }

  return <Outlet />;
}

