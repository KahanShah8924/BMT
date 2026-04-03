import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const RequireBusiness = () => {
  const activeBusiness = typeof window !== 'undefined' ? localStorage.getItem('activeBusiness') : null;

  if (!activeBusiness) {
    // If authenticated but no active business context exists, force them to select a business securely.
    return <Navigate to="/business-select" replace />;
  }

  // Allow access to the nested Dashboard routes
  return <Outlet />;
};

export default RequireBusiness;
