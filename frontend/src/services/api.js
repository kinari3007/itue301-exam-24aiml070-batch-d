// services/api.js
// Central place for all API calls.
// Every request uses VITE_API_URL so the base URL is never hardcoded
// in individual components.

const BASE_URL = import.meta.env.VITE_API_URL;

/**
 * Thin wrapper around fetch that:
 *  - prepends the base URL
 *  - sets Content-Type: application/json
 *  - attaches the Bearer token when provided
 *  - throws an Error whose message is the HTTP status text on non-2xx responses
 *
 * @param {string} path       e.g. "/api/v1/parcels"
 * @param {object} options    standard fetch options (method, body, etc.)
 * @param {string} [token]    JWT token from AuthContext
 */
async function request(path, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Attach the status code so callers can check for 401
    const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export function loginUser(email, password) {
  return request('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// ── Parcels ───────────────────────────────────────────────────────────────────

export function fetchMyParcels(token) {
  return request('/api/v1/parcels/my', {}, token);
}

export function bookParcel(data, token) {
  return request('/api/v1/parcels', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token);
}

export function cancelParcel(parcelId, token) {
  return request(`/api/v1/parcels/${parcelId}/cancel`, {
    method: 'PATCH',
  }, token);
}

export function fetchAllParcels(token) {
  return request('/api/v1/parcels/all', {}, token);
}

export function updateParcelStatus(parcelId, status, token) {
  return request(`/api/v1/parcels/${parcelId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, token);
}
