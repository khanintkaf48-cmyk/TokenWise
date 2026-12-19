# TokenWise – AI Cost Intelligence Platform

TokenWise is an AI workload cost intelligence platform that helps developers and engineering teams estimate LLM expenses, compare model costs, and identify potential savings. It provides workload analysis, provider comparisons, cost optimization insights, and reporting through a React frontend and Express API.

## Live Demo

- **Frontend:** https://tokenwise-app-beta.vercel.app/
- **Backend API:** https://tokenwise-api-hynv.onrender.com/
- **GitHub Repository:** https://github.com/khanintkaf48-cmyk/TokenWise

## Screenshots

Add at least 3 screenshots of the actual application here.

1. Dashboard Overview
2. Smart Workload Intake
3. Cost Optimization Results

## Demo Video

Add your recorded product demonstration video link here.

## Features

- AI workload intake and analysis.
- LLM provider and model cost comparisons.
- Cost optimization recommendations.
- Monthly and annual savings estimates.
- Provider analytics and reporting dashboards.
- Optional report persistence and lead capture.
- Responsive dashboard interface.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- Zod
- Supabase (optional persistence)
- Resend (optional email delivery)

**Deployment**
- Vercel – Frontend
- Render – Backend
- GitHub Actions – CI

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/khanintkaf48-cmyk/TokenWise.git
cd TokenWise
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Start frontend

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 4. Start backend

Open another terminal:

```bash
cd server
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

### 5. Environment Variables

Configure backend environment variables in `server/.env` when required:

```env
PORT=5000
NODE_ENV=development
CORS_ORIGINS=http://localhost:5173
FRONTEND_URL=http://localhost:5173
```

Optional integrations:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
EMAIL_FROM=
```

Never expose server secrets in frontend code or commit `.env` files.

## Backend Checks

```bash
cd server
npm test
npm run check
```

## Engineering Decisions and Trade-offs

1. **React + TypeScript:** Chosen for component-based development and stronger type safety. This adds some setup complexity compared with plain JavaScript.
2. **Express API:** Keeps backend responsibilities separate from the frontend. It requires maintaining and deploying a separate service.
3. **Deterministic workload parsing:** Current Smart Workload Intake uses rule-based parsing rather than an external LLM. This avoids API costs and external model latency, but has limitations with unusual natural-language inputs.
4. **Optional Supabase persistence:** Allows reports and lead records to be stored when configured. The application can run without enabling this integration.
5. **Separate frontend and backend deployment:** Vercel and Render provide independent deployment workflows, but require correct CORS and environment configuration.

## Current Implementation Notes

The Smart Workload Intake endpoint currently uses deterministic parsing and does not require an AI API key. Cost calculations and recommendations should be interpreted according to the pricing and model data implemented in the project.

## Project Structure

```text
TokenWise/
├── .github/
│   └── workflows/
├── public/
├── server/
│   ├── src/
│   ├── tests/
│   └── supabase/
├── src/
├── README.md
└── package.json
```

## License

Add your chosen license information before distributing the project.
