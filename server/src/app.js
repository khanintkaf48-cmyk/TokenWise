const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { randomUUID } = require('node:crypto');
const { parseIntake } = require('./intake');
const { intakeOutputSchema, leadSchema, reportSchema } = require('./validation');
const { getSupabase } = require('./db');
const { sendReportEmail } = require('./email');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(s => s.trim());
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); return callback(new Error('Origin not allowed by CORS')); } }));
app.use(express.json({ limit: '32kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: 'draft-7', legacyHeaders: false }));
const intakeLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, message: 'Too many intake requests. Try again later.' } });
const leadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, message: 'Too many lead submissions. Try again later.' } });

function requireDb(res) {
  const db = getSupabase();
  if (!db) { res.status(503).json({ success: false, message: 'Database is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' }); return null; }
  return db;
}
function publicReport(row) {
  return { id: row.id, title: row.title, currentMonthlyCost: row.current_monthly_cost, optimizedMonthlyCost: row.optimized_monthly_cost, annualSavings: row.annual_savings, currency: row.currency, workloads: row.workloads || [], breakdown: row.breakdown || {}, createdAt: row.created_at };
}
function escapeXml(value) { return String(value).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c])); }
function ogSvg(report) {
  const savings = Math.max(0, Number(report.current_monthly_cost) - Number(report.optimized_monthly_cost));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17102f"/><stop offset="1" stop-color="#39206b"/></linearGradient></defs><rect width="1200" height="630" rx="32" fill="url(#g)"/><text x="80" y="115" fill="#c4b5fd" font-family="Arial" font-size="34">TOKENWISE · AI COST INTELLIGENCE</text><text x="80" y="245" fill="#fff" font-family="Arial" font-size="52">Estimated monthly savings</text><text x="80" y="405" fill="#a7f3d0" font-family="Arial" font-size="112" font-weight="700">$${savings.toFixed(2)}</text><text x="80" y="510" fill="#ddd6fe" font-family="Arial" font-size="30">A shareable LLM cost optimization report</text></svg>`;
}

app.get('/', (_req, res) => res.json({ success: true, message: 'TokenWise API is running!', version: '1.0.0' }));
app.get('/api/health', (_req, res) => res.json({ success: true, databaseConfigured: Boolean(getSupabase()), emailConfigured: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM) }));

app.post('/api/intake', intakeLimiter, (req, res) => {
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const max = Number(process.env.MAX_INTAKE_CHARS || 5000);
  if (!description) return res.status(400).json({ success: false, message: 'Description is required.' });
  if (description.length > max) return res.status(413).json({ success: false, message: `Description must be ${max} characters or fewer.` });
  const parsed = intakeOutputSchema.safeParse(parseIntake(description));
  if (!parsed.success) return res.status(422).json({ success: false, message: 'Could not validate the parsed workload.', errors: parsed.error.flatten() });
  return res.json({ success: true, message: 'Workload parsed successfully.', data: parsed.data, parser: 'smart-rules', note: 'Deterministic parsing; no external LLM call or API key is used.' });
});

app.post('/api/reports', async (req, res, next) => {
  try {
    const parsed = reportSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid report payload.', errors: parsed.error.flatten() });
    const db = requireDb(res); if (!db) return;
    const data = parsed.data;
    const id = randomUUID();
    const annualSavings = data.annualSavings ?? Math.max(0, (data.currentMonthlyCost - data.optimizedMonthlyCost) * 12);
    const row = { id, title: data.title || 'TokenWise Optimization Report', current_monthly_cost: data.currentMonthlyCost, optimized_monthly_cost: data.optimizedMonthlyCost, annual_savings: annualSavings, currency: data.currency, workloads: data.workloads, breakdown: data.breakdown || {} };
    const { data: saved, error } = await db.from('reports').insert(row).select('*').single();
    if (error) throw error;
    return res.status(201).json({ success: true, report: publicReport(saved), shareUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/report/${id}` });
  } catch (error) { next(error); }
});

app.get('/api/reports/:id', async (req, res, next) => {
  try {
    const db = requireDb(res); if (!db) return;
    const { data, error } = await db.from('reports').select('id,title,current_monthly_cost,optimized_monthly_cost,annual_savings,currency,workloads,breakdown,created_at').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, message: 'Report not found.' });
    return res.json({ success: true, report: publicReport(data) });
  } catch (error) { next(error); }
});

app.get('/api/reports/:id/og.svg', async (req, res, next) => {
  try {
    const db = requireDb(res); if (!db) return;
    const { data, error } = await db.from('reports').select('id,current_monthly_cost,optimized_monthly_cost').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).send('Report not found');
    res.type('image/svg+xml').set('Cache-Control', 'public, max-age=300').send(ogSvg(data));
  } catch (error) { next(error); }
});

app.post('/api/leads', leadLimiter, async (req, res, next) => {
  try {
    const parsed = leadSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Please provide a valid email and optional lead details.', errors: parsed.error.flatten() });
    const db = requireDb(res); if (!db) return;
    const lead = parsed.data;
    const { error } = await db.from('leads').insert({ email: lead.email, company_name: lead.companyName || null, role: lead.role || null, monthly_spend_band: lead.monthlySpendBand || null, report_id: lead.reportId || null });
    if (error) throw error;
    let emailResult = { status: 'not_requested' };
    if (lead.reportId) {
      const reportUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/report/${lead.reportId}`;
      try { emailResult = await sendReportEmail({ to: lead.email, reportUrl }); }
      catch (emailError) { emailResult = { status: 'failed', message: emailError.message }; }
    }
    return res.status(201).json({ success: true, message: 'Lead saved successfully.', email: emailResult });
  } catch (error) { next(error); }
});

app.use((req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` }));
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ success: false, message: status >= 500 ? 'Server error. Please try again.' : err.message });
});

module.exports = { app, publicReport, ogSvg };
