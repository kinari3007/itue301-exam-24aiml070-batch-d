// pages/AgentPanel.jsx
// Lazy-loaded page – only downloaded when the user navigates to /agent.
// React.lazy() in App.jsx handles the code-splitting.
//
// This component is intentionally simple for Task 1 + 2 scope:
// it provides the structure for parcel status updates that Task 3
// (backend) will power.

import './AgentPanel.css';

export default function AgentPanel() {
  return (
    <div className="agent-panel">
      <h1>Agent Panel</h1>
      <p className="agent-subtitle">
        Welcome, Agent. Use the tools below to manage parcel statuses.
      </p>

      {/* Placeholder section for parcel status updates – wired up in Task 3 */}
      <section className="agent-section">
        <h2>Update Parcel Status</h2>
        <p className="placeholder-note">
          Parcel status update functionality will be connected to the Express
          API in Task 3. The backend endpoint{' '}
          <code>PATCH /api/v1/parcels/:id/status</code> will power this section.
        </p>
      </section>
    </div>
  );
}
