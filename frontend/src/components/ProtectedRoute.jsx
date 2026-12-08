// components/ProtectedRoute.jsx
// A wrapper component that guards routes requiring authentication.
//
// Usage in App.jsx:
//   <ProtectedRoute>          – requires any logged-in user
//   <ProtectedRoute role="agent"> – requires the user to have the agent role

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute checks the auth state from AuthContext.
 *
 * Rules:
 *  1. No token → redirect to / (LoginPage)
 *  2. role prop given but user's role doesn't match → redirect to /my-parcels
 *  3. All checks pass → render the children (the actual page)
 */
export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();

  // Not logged in at all – send to login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Logged in but wrong role (e.g. customer trying to reach /agent)
  if (role && userRole !== role) {
    return <Navigate to="/my-parcels" replace />;
  }

  // All good – render the protected page
  return children;
}
