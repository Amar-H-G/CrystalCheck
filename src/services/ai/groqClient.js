const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';

export function getGroqConfig() {
  const apiKey = (import.meta.env.VITE_GROQ_API_KEY || '').trim();
  const model = (import.meta.env.VITE_GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();
  const isConfigured =
    Boolean(apiKey) &&
    apiKey.length > 12 &&
    !apiKey.includes('your_groq_api_key');

  return { apiKey, model, isConfigured };
}

export function isGroqConfigured() {
  return getGroqConfig().isConfigured;
}

/**
 * Shared Groq Chat Completions client with normalized error codes
 * for missing keys, rate limits, auth issues, and offline states.
 */
export async function callGroqChat({
  messages,
  temperature = 0.4,
  maxTokens = 700,
  jsonMode = false,
}) {
  const { apiKey, model, isConfigured } = getGroqConfig();
  if (!isConfigured) {
    const err = new Error('GROQ_NOT_CONFIGURED');
    err.code = 'GROQ_NOT_CONFIGURED';
    throw err;
  }

  const body = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
  };

  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  let response;
  try {
    response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    const netErr = new Error('Network error reaching Groq API. Check your connection.');
    netErr.code = 'NETWORK_ERROR';
    throw netErr;
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || '';
    } catch {
      detail = response.statusText;
    }

    if (response.status === 401) {
      const authErr = new Error('Invalid Groq API key. Verify VITE_GROQ_API_KEY in .env.');
      authErr.code = 'INVALID_KEY';
      throw authErr;
    }
    if (response.status === 429) {
      const rateErr = new Error('Groq rate limit reached. Please wait a moment and retry.');
      rateErr.code = 'RATE_LIMIT';
      throw rateErr;
    }
    const apiErr = new Error(detail || `Groq API request failed (${response.status}).`);
    apiErr.code = 'API_ERROR';
    throw apiErr;
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned an empty response.');
  }
  return content.trim();
}

export function safeParseJson(rawText) {
  try {
    return JSON.parse(rawText);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Could not parse structured AI response.');
  }
}
