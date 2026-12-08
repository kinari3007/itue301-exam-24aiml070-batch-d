// pages/BookParcelPage.jsx
// Protected page – only logged-in customers can reach this.
//
// Key design decisions (per exam spec):
//  - Estimated charge is DERIVED during rendering from other state values.
//    It is NOT stored in its own useState variable.
//  - After successful booking the server-returned trackingId is displayed.
//  - The server calculates the final charge; the client estimate is for
//    display only.

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookParcel } from '../services/api';
import './BookParcelPage.css';

// Hubs the customer can choose as an origin
const ORIGIN_HUBS = [
  { id: 'hub-mum-01', label: 'Mumbai Central Hub' },
  { id: 'hub-del-01', label: 'Delhi North Hub' },
  { id: 'hub-blr-01', label: 'Bengaluru Tech Hub' },
  { id: 'hub-che-01', label: 'Chennai South Hub' },
  { id: 'hub-kol-01', label: 'Kolkata East Hub' },
];

export default function BookParcelPage() {
  // ── Controlled form state ────────────────────────────────────────────────
  const [originHubId, setOriginHubId]         = useState(ORIGIN_HUBS[0].id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg]               = useState('');
  const [serviceType, setServiceType]         = useState('standard');

  // ── Submit state ─────────────────────────────────────────────────────────
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState(null);
  const [trackingId, setTrackingId] = useState(null); // set after success

  const { token } = useAuth();

  // ── Derived estimated charge ─────────────────────────────────────────────
  // Calculated directly from the current form state on every render.
  // Rule: 50 + (20 × weightKg), ×1.5 for express, rounded to nearest rupee.
  // If weightKg is empty or zero, show 0.
  const weight        = parseFloat(weightKg) || 0;
  const baseCharge    = 50 + 20 * weight;
  const estimatedCharge = serviceType === 'express'
    ? Math.round(baseCharge * 1.5)
    : Math.round(baseCharge);

  // ── Form submit ───────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setTrackingId(null);
    setSubmitting(true);

    try {
      // Send the form data to POST /api/v1/parcels
      const result = await bookParcel(
        {
          originHubId,
          destinationCity,
          weightKg: parseFloat(weightKg),
          serviceType,
        },
        token
      );

      // Server returns the generated trackingId (and the real charge)
      setTrackingId(result.trackingId);

      // Reset form after successful booking
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
      setOriginHubId(ORIGIN_HUBS[0].id);
    } catch (err) {
      setError('Booking failed. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="book-page">
      <div className="book-card">
        <h1>Book a Parcel</h1>
        <p className="book-subtitle">Fill in the details below to send a parcel.</p>

        {/* Success banner */}
        {trackingId && (
          <div className="booking-success">
            <strong>Parcel booked!</strong> Your tracking ID is{' '}
            <span className="tracking-id-display">{trackingId}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="book-form">
          {/* Origin hub */}
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              {ORIGIN_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.label}
                </option>
              ))}
            </select>
          </div>

          {/* Destination city */}
          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Pune"
              required
            />
          </div>

          {/* Weight */}
          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              min="0.1"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="e.g. 2.5"
              required
            />
          </div>

          {/* Service type */}
          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>

          {/* Live estimated charge – derived, NOT from its own state */}
          <div className="estimated-charge">
            Estimated charge: <strong>₹{estimatedCharge}</strong>
            {serviceType === 'express' && (
              <span className="express-note"> (1.5× express rate)</span>
            )}
          </div>

          {/* Error message */}
          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}
