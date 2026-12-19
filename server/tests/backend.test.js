const test = require('node:test');
const assert = require('node:assert/strict');
const { parseIntake } = require('../src/intake');
const { intakeOutputSchema, leadSchema, reportSchema } = require('../src/validation');
const { publicReport, ogSvg } = require('../src/app');

test('parses Anthropic model/provider from plain English', () => {
  const result = parseIntake('Claude Sonnet 4.5, 50k monthly requests, 2000 input tokens, 500 output tokens, cheapest');
  assert.equal(result.provider, 'Anthropic');
  assert.match(result.model, /Claude/i);
  assert.equal(result.monthlyRequests, 50000);
  assert.equal(result.requests, 50000);
  assert.equal(result.input, 2000);
  assert.equal(result.output, 500);
});
test('parses k-suffixed input and output token counts', () => {
  const result = parseIntake('OpenAI GPT-4.1 with 12k input tokens and 2k output tokens');
  assert.equal(result.inputTokens, 12000);
  assert.equal(result.outputTokens, 2000);
});
test('uses safe defaults when optional usage values are absent', () => {
  const result = parseIntake('Need a customer support assistant');
  assert.equal(result.monthlyRequests, 50000);
  assert.equal(result.provider, 'OpenAI');
});
test('classifies task and quality intent', () => {
  const result = parseIntake('Build a customer support bot; choose high quality');
  assert.equal(result.task, 'Customer support');
  assert.equal(result.quality, 'High quality');
});
test('validates parser output schema', () => {
  const result = intakeOutputSchema.safeParse(parseIntake('Claude, 20k monthly requests'));
  assert.equal(result.success, true);
});
test('rejects invalid parser output', () => {
  const result = intakeOutputSchema.safeParse({ provider: 'Unknown', monthlyRequests: -5 });
  assert.equal(result.success, false);
});
test('validates lead email and optional fields', () => {
  assert.equal(leadSchema.safeParse({ email: 'person@example.com', role: 'Founder' }).success, true);
  assert.equal(leadSchema.safeParse({ email: 'not-an-email' }).success, false);
});
test('validates report values and rejects negative costs', () => {
  const valid = { currentMonthlyCost: 100, optimizedMonthlyCost: 40, workloads: [] };
  assert.equal(reportSchema.safeParse(valid).success, true);
  assert.equal(reportSchema.safeParse({ ...valid, currentMonthlyCost: -1 }).success, false);
});
test('public report projection excludes lead email and company fields', () => {
  const result = publicReport({ id: 'abc', current_monthly_cost: 10, optimized_monthly_cost: 5, annual_savings: 60, currency: 'USD', workloads: [], breakdown: {}, created_at: 'now', email: 'private@example.com', company_name: 'Private Co' });
  assert.equal('email' in result, false);
  assert.equal('company_name' in result, false);
});
test('OG image safely renders a savings amount', () => {
  const svg = ogSvg({ current_monthly_cost: 100, optimized_monthly_cost: 75 });
  assert.match(svg, /\$25\.00/);
  assert.match(svg, /<svg/);
});
