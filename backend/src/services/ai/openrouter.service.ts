import { env } from '../../config/env';
import { AppError } from '../../utils/errors';

export interface OpenRouterTextResult {
  content: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
  modelId: string;
}

export interface OpenRouterImageResult {
  imageUrl: string;
  estimatedCostUsd: number;
  modelId: string;
}

async function fetchWithRetry(url: string, init: RequestInit, retries = 2): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.status === 429 || res.status >= 500) {
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

export async function callOpenRouterText(params: {
  modelId: string;
  systemPrompt: string;
  userPrompt: string;
  maxTokens: number;
}): Promise<OpenRouterTextResult> {
  if (!env.OPENROUTER_API_KEY) {
    throw new AppError(
      503,
      'OPENROUTER_API_KEY is not configured on the server',
      'AI_NOT_CONFIGURED',
    );
  }

  const res = await fetchWithRetry(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://divyagranth.vibears.in',
      'X-Title': 'DivyaGranth',
    },
    body: JSON.stringify({
      model: params.modelId,
      max_tokens: params.maxTokens,
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new AppError(502, `OpenRouter request failed (${res.status}): ${errText}`, 'AI_GATEWAY_ERROR');
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
    model?: string;
  };

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new AppError(502, 'Empty response from OpenRouter', 'AI_EMPTY_RESPONSE');
  }

  const promptTokens = data.usage?.prompt_tokens ?? 0;
  const completionTokens = data.usage?.completion_tokens ?? 0;
  // Conservative estimate when provider doesn't return exact cost header
  const estimatedCostUsd = (promptTokens * 0.00000015) + (completionTokens * 0.0000006);

  return {
    content,
    promptTokens,
    completionTokens,
    estimatedCostUsd,
    modelId: data.model ?? params.modelId,
  };
}

export async function callOpenRouterImage(params: {
  modelId: string;
  prompt: string;
  aspectRatio: '1:1' | '9:16' | '16:9';
}): Promise<OpenRouterImageResult> {
  if (!env.OPENROUTER_API_KEY) {
    throw new AppError(
      503,
      'OPENROUTER_API_KEY is not configured on the server',
      'AI_NOT_CONFIGURED',
    );
  }

  const res = await fetchWithRetry(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://divyagranth.vibears.in',
      'X-Title': 'DivyaGranth',
    },
    body: JSON.stringify({
      model: params.modelId,
      modalities: ['image', 'text'],
      messages: [
        {
          role: 'user',
          content: `${params.prompt}. Aspect ratio ${params.aspectRatio}. Do not render any text or letters in the image.`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new AppError(502, `OpenRouter image request failed (${res.status}): ${errText}`, 'AI_GATEWAY_ERROR');
  }

  const data = (await res.json()) as {
    choices?: Array<{
      message?: {
        images?: Array<{ image_url?: { url?: string } }>;
      };
    }>;
  };

  const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!imageUrl) {
    throw new AppError(502, 'OpenRouter did not return an image URL', 'AI_EMPTY_RESPONSE');
  }

  return {
    imageUrl,
    estimatedCostUsd: 0.003,
    modelId: params.modelId,
  };
}

const restoredPageCache = new Map<string, string>();
const MAX_RESTORE_CACHE = 200;

export async function callOpenRouterRestorePageText(params: {
  modelId: string;
  rawText: string;
  imageDataUrl?: string;
  cacheKey: string;
}): Promise<string> {
  const cached = restoredPageCache.get(params.cacheKey);
  if (cached) {
    return cached;
  }

  if (!env.OPENROUTER_API_KEY) {
    throw new AppError(
      503,
      'OPENROUTER_API_KEY is not configured on the server',
      'AI_NOT_CONFIGURED',
    );
  }

  const systemPrompt =
    'You are a precise Devanagari (Hindi/Sanskrit) and English devotional book transcriber. ' +
    'Output ONLY the exact, complete, clean text from the page (preserving headings, shloka/verse line breaks, ' +
    'numbers, and danda punctuation । and ॥). Fix any missing Devanagari matras or conjuncts using the page image. ' +
    'Do not add commentary, notes, or markdown code fences.';

  const userContent: Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }> = [];
  if (params.imageDataUrl) {
    userContent.push({
      type: 'image_url',
      image_url: { url: params.imageDataUrl },
    });
  }
  userContent.push({
    type: 'text',
    text: params.rawText
      ? `Transcribe this devotional page accurately. Reference PDF text (has missing Devanagari glyphs):\n${params.rawText.slice(0, 3500)}`
      : 'Transcribe all text from this devotional book page accurately.',
  });

  const res = await fetchWithRetry(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://divyagranth.vibears.in',
      'X-Title': 'DivyaGranth',
    },
    body: JSON.stringify({
      model: params.modelId,
      max_tokens: 2200,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: params.imageDataUrl ? userContent : userContent[0].type === 'text' ? userContent[0].text : '' },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new AppError(502, `OpenRouter request failed (${res.status}): ${errText}`, 'AI_GATEWAY_ERROR');
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new AppError(502, 'Empty response from OpenRouter', 'AI_EMPTY_RESPONSE');
  }

  if (restoredPageCache.size >= MAX_RESTORE_CACHE) {
    const oldestKey = restoredPageCache.keys().next().value;
    if (oldestKey) restoredPageCache.delete(oldestKey);
  }
  restoredPageCache.set(params.cacheKey, content);
  return content;
}
