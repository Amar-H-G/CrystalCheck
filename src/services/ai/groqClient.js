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
 * and automatic non-strict retry when JSON mode rejects a prompt/output.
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

  const executeRequest = async (useJsonFormat) => {
    const body = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    };

    if (useJsonFormat) {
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
      apiErr.code =
        response.status === 400 && /json/i.test(detail) ? 'JSON_GENERATION_FAILED' : 'API_ERROR';
      throw apiErr;
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      const emptyErr = new Error('Groq returned an empty response.');
      emptyErr.code = 'EMPTY_RESPONSE';
      throw emptyErr;
    }
    return content.trim();
  };

  try {
    return await executeRequest(jsonMode);
  } catch (err) {
    // If Groq's strict json_object validator fails, retry once without response_format
    // so safeParseJson can extract JSON cleanly from standard text output.
    if (jsonMode && err.code === 'JSON_GENERATION_FAILED') {
      return executeRequest(false);
    }
    throw err;
  }
}

export function safeParseJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('JSON_PARSE_FAILED');
  }

  const stripped = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(stripped);
  } catch {
    const match = stripped.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // Fall through to typed error
      }
    }
    const parseErr = new Error('Could not parse structured AI response.');
    parseErr.code = 'JSON_PARSE_FAILED';
    throw parseErr;
  }
}
