# PromptToInvoice

AI-Powered Invoice Generator for the US and Europe markets built with Next.js, Express, MongoDB, JWT authentication, and Google Gemini AI.

## Tech Stack

**Frontend (`frontend/`):**
- Next.js 16 (App Router) + React 19
- Tailwind CSS
- Custom JWT session auth (`AuthContext`)

**Backend (`backend/`):**
- Node.js + Express 5
- MongoDB + Mongoose
- JWT + bcryptjs authentication
- Google Gemini AI (`@google/genai`)

## Local Development

```bash
# Install all dependencies (first time only)
npm run install:all

# Run both backend (port 4000) and frontend (port 5173)
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend
cd backend
npm install
npm start

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
- `JWT_SECRET` — secret used to sign and verify JWTs
- `MONGODB_URI` — MongoDB Atlas or local connection string
- `GEMINI_API_KEY` — Google AI Studio API key
- `JWT_TTL` — token lifetime (default `7d`)
- `CORS_ALLOWED_ORIGINS` — comma-separated frontend origins allowed in production (e.g. `https://your-frontend.vercel.app,https://*.vercel.app`)

### Frontend (`frontend/.env.local`)
Copy `frontend/.env.example` to `frontend/.env.local`:
- `NEXT_PUBLIC_API_BASE_URL` — public URL of your backend (e.g. `http://localhost:4000` locally, or `https://your-backend.vercel.app` in production). Never put private API keys or database secrets in `NEXT_PUBLIC_*` variables.

## Deploying Backend and Frontend Separately

### 1. Deploy Backend (`backend/`)
Create a project for the backend (on Vercel, Render, Railway, or a Node host):
- **Root Directory:** `backend`
- **Build / Start:**
  - On **Vercel**: zero-config Express entrypoint (`server.js`) with `backend/vercel.json`.
  - On **Render / Railway / VPS**: Start Command `npm start` (`node server.js`), Health Check Path `/api/health`.
- **Environment Variables:** set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `JWT_TTL`, and `CORS_ALLOWED_ORIGINS` (set to your deployed frontend URL once created).
- **MongoDB Atlas Network Access:** allow connections from your backend host (or `0.0.0.0/0` for serverless hosts like Vercel).

### 2. Deploy Frontend (`frontend/`)
Create a separate Vercel project for the frontend:
- **Root Directory:** `frontend`
- **Framework Preset:** Next.js
- **Environment Variables:** set `NEXT_PUBLIC_API_BASE_URL` to your deployed backend URL (without a trailing slash), then deploy/redeploy so Next.js bakes the URL into the client bundle.
- Update `CORS_ALLOWED_ORIGINS` on the backend project to include your frontend's live URL (and redeploy the backend if needed).

## External App Integration (e.g. Hisab ↔ PromptToInvoice)

Set these backend environment variables to allow an external app (like `Hisab`) to open PromptToInvoice via SSO handoff, prefill an invoice draft, receive an automatic signed `POST` webhook on save, and redirect the user back:
- `HISAB_INTEGRATION_API_KEY` — shared secret sent server-to-server in `x-api-key`
- `INTEGRATION_ALLOWED_ORIGINS` — comma-separated allowed origins for `returnUrl` and `webhookUrl` (e.g. `https://hisab-rakhbo-nirapod.vercel.app`)
- `FRONTEND_URL` — public PromptToInvoice frontend URL used for `/sso?code=...`
- `INTEGRATION_WEBHOOK_SECRET` — optional HMAC-SHA256 secret for `X-PromptToInvoice-Signature` (defaults to `HISAB_INTEGRATION_API_KEY`)

Flow:
1. `POST /api/integrations/handoff` (header `x-api-key`) → returns `{ redirectUrl, code, handoffId }`.
2. Redirect the browser to `redirectUrl` (`/sso?code=...`) → exchanges the single-use code and opens `/app/create-invoice`.
3. Saving the invoice sends a signed `POST` webhook (`invoice.saved`) to `webhookUrl` and lets the user click **Save & Return** back to `returnUrl`.
4. `GET /api/integrations/invoices/:id` (header `x-api-key`) lets the external server verify or fetch invoice details anytime.

## Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests, lint, and build
cd frontend && npm test && npm run lint && npm run build
```
