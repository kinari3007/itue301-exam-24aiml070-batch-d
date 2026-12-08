// components/ParcelCard.jsx
// Purely presentational component – it displays one parcel's details.
// It never makes any API calls; the parent page handles all data fetching.

import './ParcelCard.css';

// Maps each status value to a CSS class name defined in ParcelCard.css.
// Using an object here is cleaner than a chain of if/else statements.
const STATUS_COLOURS = {
  'booked':            'status-blue',
  'in-transit':        'status-orange',
  'out-for-delivery':  'status-purple',
  'delivered':         'status-green',
  'cancelled':         'status-grey',
};

/**
 * ParcelCard props:
 *   trackingId       – unique parcel identifier shown to the user
 *   destinationCity  – where the parcel is going
 *   weightKg         – parcel weight in kilograms
 *   serviceType      – "standard" or "express"
 *   status           – one of the five statuses above
 *   charge           – amount in rupees calculated by the server
 *   onCancel         – callback function: onCancel(trackingId)
 *                      Only called when the user clicks Cancel.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  // Look up the colour class; fall back to grey if status is unexpected
  const colourClass = STATUS_COLOURS[status] || 'status-grey';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>

        {/* EXPRESS badge – only rendered when serviceType is "express" */}
        {serviceType === 'express' && (
          <span className="badge-express">EXPRESS</span>
        )}

        {/* Coloured status pill */}
        <span className={`status-pill ${colourClass}`}>
          {status}
        </span>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>
      </div>

      {/* Cancel button – only shown when the parcel is still in "booked" state */}
      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </div>
  );
}
