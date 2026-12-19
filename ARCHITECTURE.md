# TokenWise – System Architecture

## 1. Overview

TokenWise is a web-based LLM cost intelligence platform. It accepts workload information, processes usage requirements through a backend API, and presents cost estimates and optimization insights through an interactive dashboard.

The system uses a React + TypeScript frontend and a Node.js + Express backend. Optional integrations support persistent report storage and email delivery.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[User / Developer] --> B[React + TypeScript Frontend]
    B --> C[Smart Workload Intake]
    C --> D[Express REST API]
    D --> E[Input Validation]
    E --> F[Deterministic Workload Parser]
    F --> G[Cost Analysis and Optimization]
    G --> H[API Response]
    H --> B
    B --> I[Dashboard and Reports]
    I --> J[Optional Supabase Storage]
    I --> K[Optional Resend Email]
```

## 3. Technology Stack and Rationale

| Technology | Purpose | Reason |
|---|---|---|
| React | Frontend UI | Component-based interface |
| TypeScript | Frontend language | Type safety and maintainability |
| Vite | Build tool | Fast development and production builds |
| Node.js | Backend runtime | JavaScript ecosystem |
| Express.js | REST API | Lightweight API development |
| Zod | Validation | Structured input validation |
| Supabase | Optional persistence | Managed database capabilities |
| Resend | Optional email | Email delivery integration |
| Vercel | Frontend hosting | Static frontend deployment |
| Render | Backend hosting | Managed Node.js deployment |
| GitHub Actions | CI | Automated build and test workflow |

## 4. Data Flow

1. The user opens the TokenWise frontend.
2. The user enters an AI workload description in Smart Workload Intake.
3. The frontend sends the description to the Express API through an HTTP POST request.
4. The backend validates the incoming request.
5. The deterministic parser extracts supported information such as model, provider, monthly requests, input tokens, output tokens, and optimization preference.
6. The backend returns structured JSON data.
7. The frontend displays the extracted workload information and relevant analysis.
8. The user can explore cost dashboards, provider analytics, and reports.
9. If optional services are configured, report and lead data can be persisted and email delivery can be enabled.

## 5. LLM Cost and Latency Boundaries

The current Smart Workload Intake implementation uses deterministic rule-based parsing rather than an external LLM API.

Therefore:

- No external LLM inference cost is incurred by the intake parser.
- Parsing latency depends mainly on application processing and network conditions.
- Unrecognized or ambiguous descriptions may not be parsed correctly.
- The system should validate extracted values before using them in cost calculations.
- Cost estimates depend on the pricing data and usage assumptions implemented in the application.

The product estimates customer LLM usage costs; it does not currently perform external LLM inference for workload parsing.

## 6. Scaling to 10,000 Reports per Day

A possible scaling approach would include:

1. **Stateless API instances:** Run multiple backend instances behind a load balancer.
2. **Database optimization:** Use indexed database queries and connection pooling for report storage.
3. **Background jobs:** Move email delivery and non-urgent report processing into a job queue.
4. **Caching:** Cache frequently requested pricing and model metadata.
5. **Rate limiting:** Protect API endpoints against abuse and unexpected traffic spikes.
6. **Monitoring:** Track response times, error rates, memory usage, and database performance.
7. **Horizontal scaling:** Increase backend instances according to traffic and resource requirements.

At an average of 10,000 reports per day, the system would process approximately 417 reports per hour on average. Actual peak traffic may be considerably higher, so load testing would be needed before selecting production capacity.

## 7. Security Considerations

- Validate incoming request data.
- Keep API secrets in backend environment variables.
- Never expose Supabase service-role credentials in frontend code.
- Configure CORS to allow approved frontend origins.
- Apply rate limiting to public API endpoints.
- Avoid exposing private lead information in public report responses.

## 8. Deployment Architecture

- Frontend: Vercel
- Backend: Render
- Source control: GitHub
- Continuous integration: GitHub Actions
- Optional database: Supabase
- Optional email service: Resend

Live deployment:

- Frontend: https://tokenwise-app-beta.vercel.app/
- Backend: https://tokenwise-api-hynv.onrender.com/

