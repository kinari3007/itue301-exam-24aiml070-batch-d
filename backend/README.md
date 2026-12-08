# SwiftParcel – Backend API (Task 3)

Express REST API for the SwiftParcel Courier Booking & Tracking System.

## Start the server

```bash
cd backend
npm install
node server.js
```

Default URL: `http://localhost:5000`

## Environment variables

Copy `.env.example` to `.env` and set values:

```
PORT=5000
JWT_SECRET=swiftparcel_jwt_secret_itue301_exam_2024
```

## Default test accounts (seeded at startup)

| Role     | Email                      | Password   |
|----------|----------------------------|------------|
| Agent    | agent@swiftparcel.com      | agent123   |
| Customer | register via POST /api/v1/auth/register | your choice |

## Endpoints

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

## Richardson Maturity Model

This API reaches **Level 2 (HTTP Verbs)**. It uses distinct HTTP methods (GET, POST, PATCH) together with meaningful URI resources (`/parcels`, `/hubs`, `/auth`) and returns standard HTTP status codes (200, 201, 400, 401, 403, 404, 409), but it does not include hypermedia links (HATEOAS) in its responses, which would be required for Level 3.
