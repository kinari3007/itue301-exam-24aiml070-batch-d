// pages/AgentPanel.jsx
// Lazy-loaded agent dashboard.
// Fetches all parcels from GET /api/v1/parcels/all (agent-only endpoint).
// Allows updating each parcel's status via PATCH /api/v1/parcels/:id/status.
// Only valid forward transitions are offered in the dropdown.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchAllParcels, updateParcelStatus } from '../services/api';
import './AgentPanel.css';

// Valid forward transitions – same order enforced by the backend
const STATUS_ORDER = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Colour map for status pills (matches ParcelCard)
const STATUS_COLOURS = {
  'booked':           'status-blue',
  'in-transit':       'status-orange',
  'out-for-delivery': 'status-purple',
  'delivered':        'status-green',
  'cancelled':        'status-grey',
};

// Returns the single valid next status, or null if none exists
function nextStatus(current) {
  const idx = STATUS_ORDER.indexOf(current);
  return idx !== -1 && idx < STATUS_ORDER.length - 1
    ? STATUS_ORDER[idx + 1]
    : null;
}

export default function AgentPanel() {
  const [parcels, setParcels]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // Per-parcel UI state: { [parcelId]: { updating, error, success } }
  const [parcelState, setParcelState] = useState({});

  const { token, logout } = useAuth();
  const navigate          = useNavigate();

  // ── Fetch all parcels on mount ──────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await fetchAllParcels(token);
        setParcels(data);
      } catch (err) {
        if (err.status === 401) { logout(); navigate('/'); return; }
        setFetchError('Unable to load parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  // ── Status update handler ───────────────────────────────────────────────────
  async function handleStatusUpdate(parcelId, newStatus) {
    // Mark this parcel as updating
    setParcelState(prev => ({ ...prev, [parcelId]: { updating: true, error: null, success: null } }));

    try {
      const updated = await updateParcelStatus(parcelId, newStatus, token);
      // Replace just the updated parcel in state – no full re-fetch
      setParcels(prev => prev.map(p => (p._id === updated._id ? updated : p)));
      setParcelState(prev => ({
        ...prev,
        [parcelId]: { updating: false, error: null, success: `Status updated to "${newStatus}"` },
      }));
    } catch (err) {
      setParcelState(prev => ({
        ...prev,
        [parcelId]: { updating: false, error: 'Update failed. Please try again.', success: null },
      }));
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="agent-panel">
      <h1>Agent Panel</h1>
      <p className="agent-subtitle">
        Welcome, Agent. Update parcel statuses below.
      </p>

      {loading && (
        <div className="agent-loading">⏳ Loading parcels…</div>
      )}

      {!loading && fetchError && (
        <p className="agent-fetch-error">{fetchError}</p>
      )}

      {!loading && !fetchError && parcels.length === 0 && (
        <p className="agent-empty">No parcels in the system yet.</p>
      )}

      {!loading && !fetchError && parcels.length > 0 && (
        <div className="agent-parcel-list">
          {parcels.map(parcel => {
            const ps      = parcelState[parcel._id] || {};
            const next    = nextStatus(parcel.status);
            const colour  = STATUS_COLOURS[parcel.status] || 'status-grey';

            return (
              <div key={parcel._id} className="agent-parcel-card">
                {/* ── Header ── */}
                <div className="apc-header">
                  <span className="apc-tracking">{parcel.trackingId}</span>
                  <span className={`status-pill ${colour}`}>{parcel.status}</span>
                  {parcel.serviceType === 'express' && (
                    <span className="badge-express">EXPRESS</span>
                  )}
                </div>

                {/* ── Details ── */}
                <div className="apc-details">
                  <div>
                    <span className="apc-label">Destination</span>
                    <span className="apc-value">{parcel.destinationCity}</span>
                  </div>
                  <div>
                    <span className="apc-label">Weight</span>
                    <span className="apc-value">{parcel.weightKg} kg</span>
                  </div>
                  <div>
                    <span className="apc-label">Origin Hub</span>
                    <span className="apc-value">
                      {parcel.originHubId?.name || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="apc-label">Customer</span>
                    <span className="apc-value">
                      {parcel.customerId?.name || '—'}
                    </span>
                  </div>
                </div>

                {/* ── Status update control ── */}
                {next && parcel.status !== 'cancelled' ? (
                  <div className="apc-action">
                    <button
                      className="btn-advance"
                      disabled={ps.updating}
                      onClick={() => handleStatusUpdate(parcel._id, next)}
                    >
                      {ps.updating ? 'Updating…' : `Advance to "${next}"`}
                    </button>
                    {ps.success && <span className="apc-success">{ps.success}</span>}
                    {ps.error   && <span className="apc-error">{ps.error}</span>}
                  </div>
                ) : (
                  <div className="apc-terminal">
                    {parcel.status === 'delivered'  && '✅ Delivered'}
                    {parcel.status === 'cancelled'  && '❌ Cancelled'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
