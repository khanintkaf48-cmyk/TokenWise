# TokenWise Backend

Express API for TokenWise workload intake, persistent lead capture, shareable optimization reports, report OG images, and optional transactional email.

## Requirements
- Node.js 20+
- A Supabase project for persistent reports and leads
- Optional Resend account and verified sender domain for transactional email

## Setup
1. Extract this folder (or copy its contents into your existing `tokenwise/server` folder after backing up the old folder).
2. Open a terminal in this folder and run `npm install`.
3. Copy `.env.example` to `.env` and fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. Start the API with `npm run dev`.
6. Check `http://localhost:5000/api/health`.

The Supabase service-role key is secret. Never put it in a `VITE_` variable or frontend source code. The SQL enables RLS and intentionally creates no anonymous table policies; the API uses the server-side service role and returns only a public-safe report projection.

## Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API status |
| GET | `/api/health` | Database/email configuration status |
| POST | `/api/intake` | Parse a plain-English workload (no LLM key needed) |
| POST | `/api/reports` | Validate and persist an optimization report |
| GET | `/api/reports/:id` | Fetch public-safe report data |
| GET | `/api/reports/:id/og.svg` | Dynamically generated social preview image |
| POST | `/api/leads` | Store email lead; optionally send report email |

### Intake example
```bash
curl -X POST http://localhost:5000/api/intake \
  -H "Content-Type: application/json" \
  -d '{"description":"Claude Sonnet 4.5, 50k monthly requests, 2000 input tokens, 500 output tokens, cheapest"}'
```

### Save report example
```json
{
  "title": "Customer support workload",
  "currentMonthlyCost": 120,
  "optimizedMonthlyCost": 74,
  "workloads": [{
    "name": "Support Bot",
    "provider": "Anthropic",
    "model": "Claude Sonnet",
    "recommendedModel": "Claude Haiku",
    "monthlyRequests": 50000,
    "currentCost": 120,
    "optimizedCost": 74,
    "savings": 46,
    "reason": "Lower-cost model meets the selected quality tier."
  }],
  "breakdown": { "downgrade": 30, "caching": 8, "batch": 8 }
}
```

### Lead example
```json
{
  "email": "person@example.com",
  "companyName": "Example Inc",
  "role": "Engineering Lead",
  "monthlySpendBand": "$1k-$5k",
  "reportId": "REPORT_UUID"
}
```

## Safety and cost controls
- Global API rate limit: 200 requests per IP per 15 minutes.
- Intake: 30 requests per IP per hour; default maximum description length 5,000 characters.
- Lead capture: 8 submissions per IP per hour.
- JSON body limit: 32 KB; request fields are validated with Zod.
- Current intake uses deterministic local parsing and does not call an LLM. Therefore the current LLM spend is $0 and the $5/day hard cap is not bypassable because there is no LLM-key endpoint. If an LLM provider is added later, implement a shared daily spend ledger and reject calls before provider invocation once `DAILY_LLM_SPEND_CAP_USD` is reached; do not rely on a client-side counter.
- Email is optional. Without Resend configuration the lead is still stored and the API explicitly returns `not_configured`, not a false success claim.
- Public report reads select only report columns. Email and company name are stored separately in `leads` and never returned by the public report API.

## Tests
Run `npm test` (10 automated tests). Run `npm run check` for JavaScript syntax checks.

## Frontend integration notes
- Keep the frontend's existing `/api/intake` request shape: `{ description }`.
- For report sharing, after the frontend computes optimization results, POST the public-safe report payload to `/api/reports`; use the returned `shareUrl`.
- Fetch a shared report from `/api/reports/:id`.
- Submit email capture to `/api/leads`.
- Set `FRONTEND_URL` to the deployed frontend origin. For local development it should be `http://localhost:5173`.

This ZIP contains the API and database setup. Supabase and Resend credentials must be supplied by the project owner in `.env`; no credentials are included.
