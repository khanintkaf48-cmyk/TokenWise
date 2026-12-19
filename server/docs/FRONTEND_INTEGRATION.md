# Frontend integration checklist

1. Set `VITE_API_URL=http://localhost:5000` in the frontend `.env` (do not put server secrets here).
2. Send intake requests to `${VITE_API_URL}/api/intake` with JSON `{ description }`.
3. When a user chooses to save/share a result, POST `currentMonthlyCost`, `optimizedMonthlyCost`, `workloads`, and optional `breakdown` to `/api/reports`.
4. Use the returned `shareUrl` as the share target. The report ID is the final URL segment.
5. On the report route, GET `/api/reports/:id` and render only returned public fields.
6. For lead capture, POST `{ email, companyName?, role?, monthlySpendBand?, reportId? }` to `/api/leads`.
7. For social cards, set page metadata to `${VITE_API_URL}/api/reports/:id/og.svg` (for production crawlers, ensure this endpoint is publicly reachable).

The frontend should not expose `SUPABASE_SERVICE_ROLE_KEY` or `RESEND_API_KEY`.
