# SwiftParcel – Courier Booking & Tracking System

**ITUE301 Advanced Web Development Frameworks – Practical Examination**
**Student:** 24AIML070 | **Batch:** D

---

## Technology Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| UI       | React 19 + Vite 6                   |
| Routing  | React Router DOM 7                  |
| State    | React Context API + useState        |
| API      | Express REST API (Task 3 – pending) |
| Language | JavaScript (ES Modules)             |

---

## Project Structure

```
frontend/src/
├── context/
│   └── AuthContext.jsx        # Global auth state (customer, token, role)
├── components/
│   ├── NavBar.jsx             # Sticky navigation bar
│   ├── NavBar.css
│   ├── ParcelCard.jsx         # Presentational parcel display card
│   ├── ParcelCard.css
│   ├── ProtectedRoute.jsx     # Auth + role guard for routes
├── pages/
│   ├── LoginPage.jsx          # Email / password login form
│   ├── LoginPage.css
│   ├── BookParcelPage.jsx     # Controlled booking form with live charge
│   ├── BookParcelPage.css
│   ├── MyParcelsPage.jsx      # Parcel list with filter + cancel
│   ├── MyParcelsPage.css
│   ├── AgentPanel.jsx         # Lazy-loaded agent tools page
│   └── AgentPanel.css
├── services/
│   └── api.js                 # All fetch calls – uses VITE_API_URL
├── App.jsx                    # Router + route definitions
├── main.jsx                   # Entry point – wraps app in AuthProvider
└── index.css
```

---

## Routes

| Path          | Component       | Protection              |
|---------------|-----------------|-------------------------|
| `/`           | LoginPage       | Public                  |
| `/book`       | BookParcelPage  | Logged-in users         |
| `/my-parcels` | MyParcelsPage   | Logged-in users         |
| `/agent`      | AgentPanel      | Agent role only (lazy)  |

---

## Environment Configuration

Create `frontend/.env` (already committed for development):

```
VITE_API_URL=http://localhost:5000
```

All API requests in `services/api.js` use `import.meta.env.VITE_API_URL` as the base URL. The URL is never hardcoded in any component.

---

## Task 2 – Lazy Loading Performance Measurement

AgentPanel is loaded with `React.lazy()` in `App.jsx`. Vite emits it as a separate chunk. The browser only downloads that chunk when the user navigates to `/agent`.

### Actual Build Measurements

| Scenario              | Main JS bundle (raw) | Main JS bundle (gzip) | AgentPanel chunk        |
|-----------------------|---------------------|-----------------------|-------------------------|
| **Before lazy loading** | 226.64 kB         | 70.25 kB              | *(not split)*           |
| **After lazy loading**  | 274.27 kB         | 86.92 kB              | 0.64 kB (gzip: 0.37 kB) |

> **Note on main bundle size:** The main bundle grew after lazy loading because the full application code (all pages, components, React Router, context) was added in the same step. The key exam result is the **separate AgentPanel chunk** – confirmed as `AgentPanel-BtVNpOs-.js` in the build output. Without lazy loading, AgentPanel's code would be merged into the main bundle. With lazy loading, it is deferred and downloaded only on demand.

---

## How to Run

```bash
# Install dependencies (already done)
cd frontend
npm install

# Start development server
npm run dev

# Production build
npm run build
```

---

## API Endpoints (implemented in Task 3)

| Method | Path                          | Used by              |
|--------|-------------------------------|----------------------|
| POST   | `/api/v1/auth/login`          | LoginPage            |
| GET    | `/api/v1/parcels/my`          | MyParcelsPage        |
| POST   | `/api/v1/parcels`             | BookParcelPage       |
| PATCH  | `/api/v1/parcels/:id/cancel`  | MyParcelsPage        |

---

## Screenshot Instructions (Practical Examination File)

### A – Build output showing the AgentPanel chunk

1. Open a terminal in `frontend/`.
2. Run `npm run build`.
3. Screenshot the terminal output. You should see two JS chunks:
   - `dist/assets/index-XXXX.js` – the main bundle
   - `dist/assets/AgentPanel-XXXX.js` – the lazy-loaded chunk

### B – Browser DevTools Network tab (lazy loading evidence)

1. Run `npm run dev` and open `http://localhost:5173` in Chrome.
2. Open DevTools → **Network** tab.
3. Click the throttle dropdown → select **Slow 3G**.
4. Hard-refresh the page (`Ctrl + Shift + R`).
5. **Observe:** Only the main JS chunk loads. No `AgentPanel` chunk appears.
6. Screenshot the Network tab at this point (label: *Initial load – no AgentPanel chunk*).
7. Log in as an agent and navigate to `/agent`.
8. **Observe:** The `AgentPanel-XXXX.js` chunk now appears in the Network tab being downloaded.
9. Screenshot the Network tab at this point (label: *Navigated to /agent – AgentPanel chunk downloaded*).

---

## Incomplete Requirements (require Task 3 backend)

The following behaviours are fully implemented on the frontend but cannot be tested end-to-end until Task 3 provides the Express API:

- **Login** – `POST /api/v1/auth/login` does not exist yet; the login form will show an error.
- **Book Parcel** – `POST /api/v1/parcels` does not exist yet; the booking form will show an error.
- **My Parcels** – `GET /api/v1/parcels/my` does not exist yet; the page will show the error message *"Unable to load your parcels. Please try again."*
- **Cancel Parcel** – `PATCH /api/v1/parcels/:id/cancel` does not exist yet.
- **401 auto-logout** – logic is in place; activates once real tokens are issued.
