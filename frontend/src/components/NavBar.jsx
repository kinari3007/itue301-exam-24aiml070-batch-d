// components/NavBar.jsx
// Reusable navigation bar shown on every page.
// Uses React Router <Link> so navigation never causes a full page reload.

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NavBar.css';

export default function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">🚚 SwiftParcel</Link>
      </div>

      <ul className="navbar-links">
        <li>
          <Link to="/">Home</Link>
        </li>

        {/* Only show authenticated links when the user is logged in */}
        {token && (
          <>
            <li>
              <Link to="/book">Book Parcel</Link>
            </li>
            <li>
              <Link to="/my-parcels">My Parcels</Link>
            </li>
            {/* Agent Panel link is only visible to agents */}
            {role === 'agent' && (
              <li>
                <Link to="/agent">Agent Panel</Link>
              </li>
            )}
          </>
        )}
      </ul>

      <div className="navbar-auth">
        {token ? (
          <button className="btn-logout" onClick={logout}>
            Logout
          </button>
        ) : (
          <Link to="/" className="btn-login">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
