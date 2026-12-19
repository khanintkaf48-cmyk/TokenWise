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
    if (match) {
      const raw = match[1].trim().replace(/,/g, '').toLowerCase();
      if (!/\d/.test(raw)) continue;
      const suffix = raw.endsWith('k') ? 1000 : raw.endsWith('m') ? 1000000 : 1;
      const value = Number(raw.replace(/[km]$/, '').trim()) * suffix;
      if (Number.isFinite(value) && value >= 0) return Math.floor(value);
    }
  }
  return fallback;
}

function parseIntake(description) {
  const text = String(description || '').trim();
  const provider = PROVIDERS.find((item) => item.pattern.test(text))?.name || 'OpenAI';
  const modelMatch = text.match(/\b(GPT[-\w. ]*|Claude[-\w. ]*|Gemini[-\w. ]*|Mistral[-\w. ]*|DeepSeek[-\w. ]*)/i);
  const requests = numberFrom(text, [/(?:requests?|req(?:uests)?)\s*(?:per\s*month|monthly)?\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)/i, /([\d,.]+\s*[km]?)\s*(?:monthly|per\s*month)\s*requests?/i], 50000);
  const inputTokens = numberFrom(text, [/(?:input|prompt)\s*tokens?\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)/i, /([\d,.]+\s*[km]?)\s*input\s*tokens?/i], 1000);
  const outputTokens = numberFrom(text, [/(?:output|completion)\s*tokens?\s*(?:of|:|=)?\s*([\d,.]+\s*[km]?)/i, /([\d,.]+\s*[km]?)\s*output\s*tokens?/i], 300);
  const quality = /cheapest|lowest cost|budget/i.test(text) ? 'Cheapest that works' : /high|best|premium|accuracy/i.test(text) ? 'High quality' : 'Good enough';
  const task = /support|customer service/i.test(text) ? 'Customer support' : /classif|categor/i.test(text) ? 'Classification' : /code|coding|developer/i.test(text) ? 'Coding' : /summari/i.test(text) ? 'Summarization' : 'General';
  const data = {
    name: modelMatch ? modelMatch[0].trim() + ' Workload' : 'AI Chat Workload',
    provider,
    model: modelMatch?.[0].trim() || (provider === 'Anthropic' ? 'Claude' : provider === 'Google' ? 'Gemini' : provider),
    // Keep the original frontend contract and expose descriptive aliases for API consumers.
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
  return data;
}

module.exports = { parseIntake };
