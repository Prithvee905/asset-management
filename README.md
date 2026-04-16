# Military Asset Management System

A secure, scalable web application tailored designed for tracking military assets, purchases, transfers, assignments across various bases. Built using a robust MERN-inspired stack.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS (v4), Axios, React Router v6, Vite
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Mongoose)
- **Security**: JWT Authentication, bcrypt hashing, Role-Based Access Control (RBAC) middleware

## RBAC Explanation
The system enforces strict route and view restrictions using three default roles:
- `Admin`: Full access to all endpoints (Assets, Purchases, Transfers, Assignments).
- `Logistics Officer`: Focuses on logistics. Can access Assets, register Purchases, and execute Transfers. Cannot manage final assignments.
- `Base Commander`: Operational authority. Can update asset status, execute inter-base Transfers, and handle Personnel Assignments. Cannot record raw base Purchases.

## Setup Instructions

### 1. Backend Setup
1. Open a terminal to the `backend/` directory.
2. Run `npm install`.
3. Verify the `.env` file exists with:
   - `PORT=5000`
   - `MONGO_URI=mongodb://127.0.0.1:27017/military_assets`
   - `JWT_SECRET=supersecretjwtkey_military_asset_management`
4. Run `node index.js` to start the backend server.
*(You'll need MongoDB running locally or replace the `MONGO_URI` with an Atlas URI).*

### 2. Frontend Setup
1. Open a terminal to the `frontend/` directory.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the application in your browser (usually `http://localhost:5173`).

## Generating Sample Data & Login Credentials
To quickly spawn sample accounts via API:
POST `http://localhost:5000/api/auth/register`
```json
{
  "name": "General Admin",
  "email": "admin@military.gov",
  "password": "password123",
  "role": "Admin"
}
```

Use those credentials to log into the application frontend.

## API Endpoints Overview

**Auth**
- `POST /api/auth/register`
- `POST /api/auth/login`

**Assets**
- `GET /api/assets` (Query params: `base`, `type` supported)
- `POST /api/assets` (Requires Admin/Logistics)
- `PUT /api/assets/:id` (Requires Admin/Logistics/Base Commander)
- `DELETE /api/assets/:id` (Requires Admin)

**Purchases**
- `GET /api/purchases`
- `POST /api/purchases` increments quantity of related asset

**Transfers**
- `GET /api/transfers`
- `POST /api/transfers` decrements original base asset quantity, increments toBase equivalent asset.

**Assignments**
- `GET /api/assignments`
- `POST /api/assignments` decrements active asset availability reflecting field deployment.

## Deployment Guidelines
- **Backend**: Deploy on platforms like Render or Railway. Make sure to bind environment variables for MongoDB connection and JWT secret key safely.
- **Frontend**: Deploy on platforms like Vercel or Netlify. The BaseAPI string inside `api.js` must be updated to match the production backend URL before deployment build. All subsequent builds will efficiently connect to this environment.
