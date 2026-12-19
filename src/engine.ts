
export type CostWorkload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  input: number;
  output: number;
  quality: string;
  repeatedPrefix: number;
  batchShare: number;
  task?: string;
};

type ModelPrice = {
  provider: string;
  model: string;
  input: number;
  output: number;
  cachedInput?: number;
  batchInput?: number;
  batchOutput?: number;
  batchDiscount?: number;
  tier: number;
  source: string;
  pricingNote?: string;
};

// USD per 1 million tokens.
// Pricing references checked on 15 December 2026.
// Recheck official provider pages before production use.

const PRICES: ModelPrice[] = [
  {
    provider: "OpenAI",
    model: "GPT-4.1",
    input: 2,
    output: 8,
    cachedInput: 0.5,
    batchInput: 1,
    batchOutput: 4,
    tier: 0,
    source: "https://developers.openai.com/api/docs/models/gpt-4.1",
    pricingNote: "Deprecated model"
  },
  {
    provider: "OpenAI",
    model: "GPT-4.1 mini",
    input: 0.4,
    output: 1.6,
    cachedInput: 0.1,
    batchInput: 0.2,
    batchOutput: 0.8,
    tier: 1,
    source: "https://developers.openai.com/api/docs/pricing",
    pricingNote: "Deprecated model"
  },
  {
    provider: "Anthropic",
    model: "Claude Opus 4.5",
    input: 2.5,
    output: 12.5,
    batchDiscount: 0.5,
    tier: 0,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingNote: "Cache savings excluded because cache-write costs are not modeled"
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 4.5",
    input: 1.5,
    output: 7.5,
    batchDiscount: 0.5,
    tier: 1,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingNote: "Cache savings excluded because cache-write costs are not modeled"
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku 4.5",
    input: 0.5,
    output: 2.5,
    batchDiscount: 0.5,
    tier: 2,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    pricingNote: "Cache savings excluded because cache-write costs are not modeled"
  },
  {
    provider: "Mistral",
    model: "Mistral Large 4",
    input: 0.7,
    output: 2.1,
    cachedInput: 0.07,
    tier: 0,
    source: "https://docs.mistral.ai/inference/pricing"
  },
  {
    provider: "Mistral",
    model: "Mistral Small 4",
    input: 0.15,
    output: 0.6,
    cachedInput: 0.015,
    tier: 2,
    source: "https://docs.mistral.ai/inference/pricing"
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    input: 0.15,
    output: 0.6,
    cachedInput: 0.003,
    tier: 2,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    pricingNote: "Off-peak rate; peak rates can be double"
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    input: 0.66,
    output: 1.98,
    cachedInput: 0.022,
    tier: 0,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    pricingNote: "Off-peak rate; peak rates can be double"
  }
];

const clampPercent = (value: number) =>
  Math.min(100, Math.max(0, Number(value) || 0)) / 100;

const safeNumber = (value: number) =>
  Math.max(0, Number(value) || 0);

function getPrice(provider: string, model: string) {
  return PRICES.find(
    item => item.provider === provider && item.model === model
  );
}

function getTokens(workload: CostWorkload) {
  const requests = safeNumber(workload.requests);

  return {
    inputTokens: requests * safeNumber(workload.input),
    outputTokens: requests * safeNumber(workload.output)
  };
}

function calculateBaseCost(
  price: ModelPrice,
  inputTokens: number,
  outputTokens: number
) {
  return (
    inputTokens * price.input +
    outputTokens * price.output
  ) / 1_000_000;
}

function getAllowedTier(currentTier: number, quality: string) {
  if (quality === "Good enough is fine") {
    return Math.min(currentTier + 1, 2);
  }

  if (quality === "Cheapest that works") {
    return 2;
  }

  return currentTier;
}

// Calculates caching and batch savings.
// OpenAI batch discounts apply only to non-cached input tokens.
// Output batch discounts are calculated separately.

function calculateDetailedCost(
  price: ModelPrice,
  inputTokens: number,
  outputTokens: number,
  repeatedPrefix: number,
  batchShare: number
) {
  const cacheShare = clampPercent(repeatedPrefix);
  const batch = clampPercent(batchShare);

  const cachedTokens = inputTokens * cacheShare;
  const normalTokens = inputTokens - cachedTokens;

  const normalInputCost =
    (normalTokens * price.input) / 1_000_000;

  const cachedInputCost =
    price.cachedInput !== undefined
      ? (cachedTokens * price.cachedInput) / 1_000_000
      : (cachedTokens * price.input) / 1_000_000;

  const outputCost =
    (outputTokens * price.output) / 1_000_000;

  const beforeBatch =
    normalInputCost + cachedInputCost + outputCost;

  let batchSavings = 0;

  if (
    price.batchInput !== undefined &&
    price.batchOutput !== undefined
  ) {
    const inputSaving =
      normalTokens *
      batch *
      (price.input - price.batchInput);

    const outputSaving =
      outputTokens *
      batch *
      (price.output - price.batchOutput);

    batchSavings =
      Math.max(0, inputSaving + outputSaving) / 1_000_000;
  } else if (price.batchDiscount !== undefined) {
    batchSavings = beforeBatch * batch * price.batchDiscount;
  }

  const afterBatch = Math.max(0, beforeBatch - batchSavings);

  const uncachedInputBaseline =
    (inputTokens * price.input) / 1_000_000;

  const cacheSavings = Math.max(
    0,
    uncachedInputBaseline -
      normalInputCost -
      cachedInputCost
  );

  return {
    cost: afterBatch,
    cacheSavings,
    batchSavings
  };
}

function getEligibleModels(
  currentPrice: ModelPrice,
  quality: string
) {
  const allowedTier = getAllowedTier(
    currentPrice.tier,
    quality
  );

  return PRICES.filter(
    item => item.tier <= allowedTier
  );
}

function calculateRecommendationCost(
  price: ModelPrice,
  workload: CostWorkload
) {
  const { inputTokens, outputTokens } = getTokens(workload);

  return calculateDetailedCost(
    price,
    inputTokens,
    outputTokens,
    workload.repeatedPrefix,
    workload.batchShare
  );
}

// Calculates cost for a specific provider and model.
// Useful for testing individual pricing calculations.

export function calculateModelCost(
  workload: CostWorkload,
  provider = workload.provider,
  model = workload.model
) {
  const price = getPrice(provider, model);

  if (!price) {
    return null;
  }

  const { inputTokens, outputTokens } = getTokens(workload);

  return calculateDetailedCost(
    price,
    inputTokens,
    outputTokens,
    workload.repeatedPrefix,
    workload.batchShare
  );
}

// Calculates the best eligible model and total savings.

export function calculateOptimization(workload: CostWorkload) {
  const currentPrice = getPrice(
    workload.provider,
    workload.model
  );

  if (!currentPrice) {
    return null;
  }

  const { inputTokens, outputTokens } = getTokens(workload);

  const currentCost = calculateBaseCost(
    currentPrice,
    inputTokens,
    outputTokens
  );

  const eligibleModels = getEligibleModels(
    currentPrice,
    workload.quality
  );

  const recommendations = eligibleModels
    .map(price => ({
      price,
      result: calculateRecommendationCost(price, workload)
    }))
    .sort((a, b) => a.result.cost - b.result.cost);

  const best = recommendations[0];

  if (!best) {
    return null;
  }

  const modelCost = calculateBaseCost(
    best.price,
    inputTokens,
    outputTokens
  );

  const modelSavings = Math.max(
    0,
    currentCost - modelCost
  );

  const totalSavings = Math.max(
    0,
    currentCost - best.result.cost
  );

  return {
    currentModel: workload.model,
    currentProvider: workload.provider,

    recommendedModel: best.price.model,
    recommendedProvider: best.price.provider,

    currentCost,
    modelCost,
    modelSavings,

    cacheSavings: best.result.cacheSavings,
    batchSavings: best.result.batchSavings,

    optimizedCost: best.result.cost,
    totalSavings,
    annualSavings: totalSavings * 12,

    pricingSource: best.price.source,
    pricingNote: best.price.pricingNote ?? "",
    qualityTierNote:
      "Estimated routing tier; validate quality with real workload evaluations.",

    supported: true
  };
}

// Returns the three cheapest eligible models across providers.

export function getTopRecommendations(workload: CostWorkload) {
  const currentPrice = getPrice(
    workload.provider,
    workload.model
  );

  if (!currentPrice) {
    return [];
  }

  const { inputTokens, outputTokens } = getTokens(workload);

  const currentCost = calculateBaseCost(
    currentPrice,
    inputTokens,
    outputTokens
  );

  return getEligibleModels(currentPrice, workload.quality)
    .map(price => {
      const result = calculateRecommendationCost(price, workload);

      return {
        provider: price.provider,
        model: price.model,
        tier: price.tier,

        monthlyCost: result.cost,
        monthlySavings: currentCost - result.cost,

        isCurrent:
          price.provider === workload.provider &&
          price.model === workload.model,

        pricingSource: price.source,
        pricingNote: price.pricingNote ?? ""
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
}

export function formatUSD(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
}
