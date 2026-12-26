import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../storeContext';
import { getSafeRedirect, needsEmailVerification } from '../utils/validation';

function RouteSpinner() {
  return (
    <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }} role="status" aria-label="Loading">
      <div className="ff-spinner" />
    </div>
  );
}

export function RequireAuth({ children }) {
  const { currentUser, emailVerified, authLoading } = useContext(StoreContext);
  const location = useLocation();

  if (authLoading) return <RouteSpinner />;
  if (!currentUser || needsEmailVerification(currentUser, emailVerified)) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/Auth" state={{ from }} replace />;
  }
  return children;
}

export function RequireAdmin({ children }) {
  const { currentUser, isAdmin, authLoading } = useContext(StoreContext);
  const location = useLocation();

  if (authLoading) return <RouteSpinner />;
  if (!currentUser) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/Auth" state={{ from }} replace />;
  }
  if (!isAdmin) return <Navigate to="/Home" replace />;
  return children;
}

export function GuestOnly({ children }) {
  const { currentUser, emailVerified, isAdmin, authLoading } = useContext(StoreContext);
  const location = useLocation();

  if (authLoading) return <RouteSpinner />;
  if (currentUser && !needsEmailVerification(currentUser, emailVerified)) {
    const target = getSafeRedirect(location.state?.from, isAdmin ? '/Admin' : '/Home');
    return <Navigate to={target} replace />;
  }
  return children;
}
