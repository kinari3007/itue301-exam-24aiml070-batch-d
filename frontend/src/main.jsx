// main.jsx
// Application entry point.
// AuthProvider wraps the entire app so AuthContext is available
// to every component – NavBar, ProtectedRoute, pages, etc.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
