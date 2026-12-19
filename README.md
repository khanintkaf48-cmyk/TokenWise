# TokenWise

TokenWise is a React + TypeScript + Vite AI cost intelligence dashboard with an Express API backend.

## Frontend setup

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Backend setup

Open a second terminal:

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

The current Smart Workload Intake endpoint works with deterministic parsing and does not need an AI API key. It preserves the existing frontend response fields (`requests`, `input`, and `output`) and also returns descriptive aliases (`monthlyRequests`, `inputTokens`, and `outputTokens`).

### Optional persistent reports and lead capture

To enable saving shareable reports and lead records, create a Supabase project, run `server/supabase/schema.sql` in its SQL Editor, and add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `server/.env`. Keep the service-role key on the server only; never add it to a `VITE_` variable or frontend source. Email delivery is optional and requires a verified Resend sender plus `RESEND_API_KEY` and `EMAIL_FROM`.

### Backend checks

```bash
cd server
npm test
npm run check
```

See `server/README.md` and `server/docs/FRONTEND_INTEGRATION.md` for API details.
