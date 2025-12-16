import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RefreshCw } from 'lucide-react';

export const ProtectedRoute = () => {
  const { user, profile, loading, isProfileLoading } = useAuth();
  const location = useLocation();

  // Show loader if:
  // 1. Initial auth check is running (loading)
  // 2. User is logged in but we are still fetching their profile (isProfileLoading)
  //    (This prevents premature redirect to onboarding)
  if (loading || (user && isProfileLoading && !profile)) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <RefreshCw className="animate-spin text-rose-500" size={32} />
      </div>
    );
  }

  // 1. Not logged in -> Go to Login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Logged in but no profile -> Go to Onboarding
  if (!profile && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  // 3. Logged in and has profile (or is on onboarding) -> Show content
  return <Outlet />;
};
