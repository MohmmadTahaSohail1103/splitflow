import React from 'react';
import { Navigate } from 'react-router-dom';

export const PrivateRoute = ({ children, user, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0F172A]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted text-sm font-medium animate-pulse">Initializing SplitFlow...</p>
        </div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
};
