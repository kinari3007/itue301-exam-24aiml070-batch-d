// pages/MyParcelsPage.jsx
// Shows the logged-in customer's parcels fetched from GET /api/v1/parcels/my.
//
// State managed here:
//   parcels  – the full array returned by the server (never mutated for filter)
//   loading  – true while the fetch is in-flight
//   error    – error message string or null
//   filter   – the currently selected status filter (default "all")
//
// The filtered list is derived during render using .filter().
// Cancellation updates the parcels array in-place using the server response
// without triggering a full re-fetch.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchMyParcels, cancelParcel } from '../services/api';
import ParcelCard from '../components/ParcelCard';
import './MyParcelsPage.css';

// All options for the status filter dropdown
const FILTER_OPTIONS = [
  'all',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  // ── Primary data states (required by exam spec) ──────────────────────────
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // ── Filter state (client-side, no extra API calls) ───────────────────────
  const [filter, setFilter] = useState('all');

  // ── Cancel error (separate from fetch error) ─────────────────────────────
  const [cancelError, setCancelError] = useState(null);

  const { token, logout } = useAuth();
  const navigate          = useNavigate();

  // ── Fetch parcels on mount ────────────────────────────────────────────────
  useEffect(() => {
    async function loadParcels() {
      setError(null);
      setLoading(true);

      try {
        const data = await fetchMyParcels(token);
        // The server returns an array of parcel objects
        setParcels(data);
      } catch (err) {
        // 401 Unauthorised → log the user out and redirect to login
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        // Exact error message required by the exam spec
        setError('Unable to load your parcels. Please try again.');
      } finally {
        // Always reset loading – on both success and failure
        setLoading(false);
      }
    }

    loadParcels();
  }, [token]); // re-run only if the token changes

  // ── Cancel handler ────────────────────────────────────────────────────────
  // onCancel receives the trackingId from ParcelCard.
  // We need the parcel's _id (MongoDB) to call the API, so we look it up.
  async function handleCancel(trackingId) {
    setCancelError(null);

    // Find the parcel so we can get its _id
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;

    try {
      // PATCH /api/v1/parcels/:id/cancel
      const updated = await cancelParcel(parcel._id, token);

      // Replace only the cancelled parcel in state – no full re-fetch
      setParcels((prev) =>
        prev.map((p) => (p._id === updated._id ? updated : p))
      );
    } catch (err) {
      setCancelError('Could not cancel the parcel. Please try again.');
    }
  }

  // ── Derived filtered list ─────────────────────────────────────────────────
  // Computed on every render from the parcels array in state.
  // No separate useState for this.
  const filteredParcels =
    filter === 'all'
      ? parcels
      : parcels.filter((p) => p.status === filter);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="my-parcels-page">
      <div className="my-parcels-header">
        <h1>My Parcels</h1>

        {/* Status filter dropdown */}
        <div className="filter-group">
          <label htmlFor="statusFilter">Filter by status</label>
          <select
            id="statusFilter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'all' ? 'All' : opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cancel error banner */}
      {cancelError && (
        <p className="cancel-error">{cancelError}</p>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="loading-indicator">
          <span className="spinner" aria-hidden="true">⏳</span> Loading your parcels…
        </div>
      )}

      {/* Fetch error message – exact wording required by exam spec */}
      {!loading && error && (
        <p className="fetch-error">{error}</p>
      )}

      {/* Parcel grid */}
      {!loading && !error && (
        <>
          {filteredParcels.length === 0 ? (
            <p className="no-parcels">
              {filter === 'all'
                ? 'You have no parcels yet.'
                : `No parcels with status "${filter}".`}
            </p>
          ) : (
            <div className="parcels-grid">
              {filteredParcels.map((parcel) => (
                <ParcelCard
                  key={parcel._id}
                  trackingId={parcel.trackingId}
                  destinationCity={parcel.destinationCity}
                  weightKg={parcel.weightKg}
                  serviceType={parcel.serviceType}
                  status={parcel.status}
                  charge={parcel.charge}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
