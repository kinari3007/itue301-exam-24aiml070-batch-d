// App.jsx
// Root component – sets up React Router and all four routes.
//
// Route map:
//   /            → LoginPage          (public)
//   /book        → BookParcelPage     (protected – any logged-in user)
//   /my-parcels  → MyParcelsPage      (protected – any logged-in user)
//   /agent       → AgentPanel         (protected – agent role only, lazy-loaded)
//
// AgentPanel is loaded with React.lazy() so Vite emits it as a separate
// JavaScript chunk.  It is wrapped in <Suspense> with the required fallback.

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import NavBar            from './components/NavBar';
import ProtectedRoute    from './components/ProtectedRoute';
import LoginPage         from './pages/LoginPage';
import BookParcelPage    from './pages/BookParcelPage';
import MyParcelsPage     from './pages/MyParcelsPage';

// AgentPanel is lazy-loaded – it will be split into its own chunk by Vite.
// The browser only downloads this chunk when the user navigates to /agent.
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <BrowserRouter>
      {/* NavBar is rendered on every page */}
      <NavBar />

      <Routes>
        {/* Public route */}
        <Route path="/" element={<LoginPage />} />

        {/* Protected – any authenticated user */}
        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <BookParcelPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-parcels"
          element={
            <ProtectedRoute>
              <MyParcelsPage />
            </ProtectedRoute>
          }
        />

        {/* Protected – agent role only, lazy-loaded */}
        <Route
          path="/agent"
          element={
            <ProtectedRoute role="agent">
              {/*
                Suspense shows "Loading agent tools…" while the
                AgentPanel chunk is being downloaded.
              */}
              <Suspense fallback={<p style={{ padding: '32px', textAlign: 'center' }}>Loading agent tools…</p>}>
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
