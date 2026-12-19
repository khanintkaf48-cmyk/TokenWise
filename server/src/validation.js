const { z } = require('zod');

const intakeOutputSchema = z.object({
  name: z.string().min(1).max(120),
  provider: z.enum(['OpenAI', 'Anthropic', 'Google', 'Mistral', 'DeepSeek', 'Groq']),
  model: z.string().min(1).max(120),
  requests: z.number().int().nonnegative(),
  input: z.number().int().nonnegative(),
  output: z.number().int().nonnegative(),
  monthlyRequests: z.number().int().nonnegative(),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  quality: z.string().min(1),
  task: z.string().min(1),
  repeatedPrefix: z.number().min(0).max(100),
  batchShare: z.number().min(0).max(100)
});

const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  companyName: z.string().trim().max(120).optional().or(z.literal('')),
  role: z.string().trim().max(120).optional().or(z.literal('')),
  monthlySpendBand: z.string().trim().max(50).optional().or(z.literal('')),
  reportId: z.string().uuid().optional()
});

const reportSchema = z.object({
  title: z.string().trim().max(120).optional(),
  currentMonthlyCost: z.number().finite().nonnegative(),
  optimizedMonthlyCost: z.number().finite().nonnegative(),
  annualSavings: z.number().finite().nonnegative().optional(),
  currency: z.string().length(3).default('USD'),
  workloads: z.array(z.object({
    name: z.string().max(120),
    provider: z.string().max(80),
    model: z.string().max(120),
    recommendedModel: z.string().max(120).optional(),
    monthlyRequests: z.number().nonnegative().optional(),
    currentCost: z.number().nonnegative().optional(),
    optimizedCost: z.number().nonnegative().optional(),
    savings: z.number().nonnegative().optional(),
    reason: z.string().max(500).optional()
  })).max(100).default([]),
  breakdown: z.record(z.number().finite().nonnegative()).optional()
});

module.exports = { intakeOutputSchema, leadSchema, reportSchema };
