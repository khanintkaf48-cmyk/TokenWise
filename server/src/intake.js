
const PROVIDERS = [
  { name: 'Anthropic', pattern: /anthropic|claude/i },
  { name: 'OpenAI', pattern: /openai|gpt|chatgpt/i },
  { name: 'Google', pattern: /google|gemini/i },
  { name: 'Mistral', pattern: /mistral/i },
  { name: 'DeepSeek', pattern: /deepseek/i },
  { name: 'Groq', pattern: /groq/i }
];

function numberFrom(text, patterns, fallback) {
  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (!match) continue;

    const raw = match[1].trim().replace(/,/g, '').toLowerCase();
    const suffix = raw.endsWith('k') ? 1000 : raw.endsWith('m') ? 1000000 : 1;
    const value = Number(raw.replace(/[km]$/, '').trim()) * suffix;

    if (Number.isFinite(value) && value >= 0) {
      return Math.floor(value);
    }
  }

  return fallback;
}

function parseIntake(description) {
  const text = String(description || '').trim();

  const provider =
    PROVIDERS.find((item) => item.pattern.test(text))?.name || 'OpenAI';

  // Extract only the model name, not the remaining sentence.
  const modelPatterns = [
    /\bClaude\s+(?:Opus|Sonnet|Haiku)\s+\d+(?:\.\d+)?\b/i,
    /\bGPT-?\d+(?:\.\d+)?(?:\s+(?:mini|nano|turbo))?\b/i,
    /\bGemini\s+(?:Pro|Flash)\s+\d+(?:\.\d+)?\b/i,
    /\bMistral\s+(?:Large|Small)\s+\d+(?:\.\d+)?\b/i,
    /\bDeepSeek\s+(?:V\d+(?:\.\d+)?|R\d+|Coder)\b/i
  ];

  let modelMatch = null;

  for (const pattern of modelPatterns) {
    modelMatch = text.match(pattern);
    if (modelMatch) break;
  }

  const model = modelMatch
    ? modelMatch[0].trim()
    : provider === 'Anthropic'
      ? 'Claude'
      : provider === 'Google'
        ? 'Gemini'
        : provider;

  
  const requests = numberFrom(
    text,
    [
      /([\d,.]+\s*[km]?)\s*(?:monthly|per\s*month)\s*requests?/i,
      /([\d,.]+\s*[km]?)\s+requests?\s*(?:per\s*month|monthly)/i,
      /(?:processes?|handles?|receives?|serves?)\s+(?:approximately\s+|around\s+|about\s+)?([\d,.]+\s*[km]?)\s+requests?/i,
      /(?:monthly|per\s*month)\s+requests?\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)/i,
      /requests?\s*(?:per\s*month|monthly)\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)?/i
    ],
    50000
  );


  
  const inputTokens = numberFrom(
    text,
    [
      /([\d,.]+\s*[km]?)\s*input\s*tokens?/i,
      /(?:input|prompt)\s*tokens?\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)/i
    ],
    1000
  );

  const outputTokens = numberFrom(
    text,
    [
      /([\d,.]+\s*[km]?)\s*output\s*tokens?/i,
      /(?:output|completion)\s*tokens?\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)/i
    ],
    300
  );


  const quality = /cheapest|lowest cost|budget/i.test(text)
    ? 'Cheapest that works'
    : /high|best|premium|accuracy/i.test(text)
      ? 'High quality'
      : 'Good enough';

  const task =
    /support|customer service/i.test(text)
      ? 'Customer support'
      : /classif|categor/i.test(text)
        ? 'Classification'
        : /code|coding|developer/i.test(text)
          ? 'Coding'
          : /summari/i.test(text)
            ? 'Summarization'
            : 'General';

  return {
    name: `${model} Workload`,
    provider,
    model,
    requests,
    input: inputTokens,
    output: outputTokens,
    monthlyRequests: requests,
    inputTokens,
    outputTokens,
    quality,
    task,
    repeatedPrefix: /cache|repeated prefix/i.test(text) ? 30 : 0,
    batchShare: /batch|can wait|asynchronous/i.test(text) ? 20 : 0
  };
}

module.exports = { parseIntake };
