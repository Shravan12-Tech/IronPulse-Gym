# IronPulse Gym — MERN + Socket.IO upgrade

This package adds the Express/MongoDB backend, bcrypt password hashing, JWT login, QR gate validation, and Socket.IO broadcast layer to the existing React/Vite frontend.

## Run
1. Install Node.js 18+ and create a MongoDB Atlas database.
2. In PowerShell, run `Copy-Item server\.env.example server\.env`. Edit `server/.env` and replace the example `MONGODB_URI` with your MongoDB Atlas connection string (or a local MongoDB URI), then set a long random `JWT_SECRET`. Do not commit `server/.env`.
3. `npm install`
4. Terminal A: `npm run server:dev`
5. Terminal B: `npm run dev`
6. API health: `http://localhost:5000/api/health`

Admin demo credentials (change before deployment): `admin@ironpulse.com` / value of `ADMIN_PASSWORD` (defaults to `admin123`).
Members register through the UI after its API integration, or call `POST /api/auth/register`.

## API
- `POST /api/auth/register` — create member, bcrypt-hash password, generate member ID and QR token.
- `POST /api/auth/login` — admin email or member ID + password; returns JWT.
- `GET /api/auth/me` — current authenticated user.
- `GET /api/state` — retrieve shared gym data.
- `PUT /api/state` — authenticated admin updates shared state; broadcasts `state:updated`.
- `POST /api/gate/scan` — server validates QR/member token and membership, toggles gate event, broadcasts.
- `GET /api/health` — service and database status.

## Real-time behavior
Socket.IO broadcasts saved state changes to all connected browsers, including different devices, provided they use the same deployed API and MongoDB database. The event is `state:updated`.

## Important
The existing React UI is connected to the API for login, registration, QR gate validation, admin state writes and Socket.IO state refreshes. Some member-specific write flows still need dedicated ownership-checked endpoints before public production launch. The admin state endpoint is admin-only; member class booking, progress and other member-specific writes should be implemented as dedicated ownership-checked endpoints before launch. This is not yet a production-secure public deployment. Use HTTPS, rotate demo secrets, add rate limits/audit logging and secure QR replay handling. WhatsApp dispatch remains simulated and payments are ledger-only.

## Brevo member welcome email
- Add `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and optionally `BREVO_SENDER_NAME` to `server/.env` (or your Render backend environment variables). Never expose the API key in React/Vite variables or commit it to Git.
- In Brevo, generate an API key under SMTP & API settings and verify/register the sender email address before sending. Brevo requires the sender to be registered/verified.
- Set `PUBLIC_API_URL` to the public backend URL, for example `https://your-api.onrender.com` (locally `http://localhost:5000`). The email embeds and links to the member QR image endpoint.
- On successful registration, IronPulse sends a transactional welcome email containing the Member ID, membership tier, expiry date and QR pass. If email delivery fails or Brevo is not configured, member creation is retained and the API response includes an `email` status. Check backend logs and Brevo transactional email logs.
- Brevo Free plan currently includes 300 email sends per day; the free plan adds Brevo branding. Verify current limits in your account.
- Public QR endpoint: `GET /api/member/qr/:token` returns a PNG for an active, unexpired member. Treat this link as a bearer credential: do not share it publicly. Consider adding QR rotation/revocation and rate limiting before production.
