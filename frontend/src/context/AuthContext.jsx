// context/AuthContext.jsx
// Global authentication state shared across the whole application.
// Wrap the app with <AuthProvider> in main.jsx so every component
// can call useAuth() to read or update auth state.

import { createContext, useContext, useState } from 'react';

// Create the context object
const AuthContext = createContext(null);

/**
 * AuthProvider wraps the entire app and holds:
 *   customer – the logged-in user object returned by the server
 *   token    – JWT string used in Authorization headers
 *   role     – "customer" or "agent" (comes from the login response)
 */
export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  /**
   * Call login() with the data object returned by the login API.
   * Expected shape: { customer, token, role }
   */
  function login(data) {
    setCustomer(data.customer);
    setToken(data.token);
    setRole(data.role);
  }

  /**
   * Call logout() to clear all auth state and send the user back to /.
   * The redirect itself is handled by the component (e.g. MyParcelsPage)
   * that calls logout(), using React Router's useNavigate.
   */
  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  const value = { customer, token, role, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth() – convenience hook so components don't need to import
 * AuthContext directly.
 *
 * Usage:
 *   const { token, role, login, logout } = useAuth();
 */
export function useAuth() {
  return useContext(AuthContext);
}
