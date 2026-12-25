import { AIRequestType } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { callOpenRouterText } from '../../services/ai/openrouter.service';
import { AppError } from '../../utils/errors';
import { assertDailyQuotaAndCredits, CREDIT_COSTS, deductCreditsAndLogUsage } from '../ai/credits.helper';
import { INDIAN_CITIES, RASHIS } from './vedic.calculator';

const geocodeCache = new Map<string, { lat: number; lon: number }>();

export async function resolvePlaceCoordinates(
  place?: string,
  lat?: number,
  lon?: number,
): Promise<{ lat: number; lon: number } | undefined> {
  if (typeof lat === 'number' && typeof lon === 'number') {
    return { lat, lon };
  }
  if (!place || !place.trim()) return undefined;

  const key = place.trim().toLowerCase();
  if (INDIAN_CITIES[key]) return INDIAN_CITIES[key];
  const partial = Object.keys(INDIAN_CITIES).find((k) => key.includes(k));
  if (partial) return INDIAN_CITIES[partial];

  const cached = geocodeCache.get(key);
  if (cached) return cached;

  if (env.NODE_ENV === 'test') return undefined;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(place.trim())}`,
      {
        headers: { 'User-Agent': 'DivyaGranth/1.0 (https://divyagranth.vibears.in)' },
        signal: controller.signal,
      },
    );
    clearTimeout(timer);
    if (!res.ok) return undefined;
    const rows = (await res.json()) as Array<{ lat?: string; lon?: string }>;
    const first = rows[0];
    if (first?.lat && first?.lon) {
      const coords = { lat: Number(first.lat), lon: Number(first.lon) };
      if (Number.isFinite(coords.lat) && Number.isFinite(coords.lon)) {
        if (geocodeCache.size > 300) geocodeCache.clear();
        geocodeCache.set(key, coords);
        return coords;
      }
    }
  } catch {
    // Graceful fallback to default India coordinates
  }
  return undefined;
}

const DAILY_GUIDANCE_SNIPPETS = [
  { hi: 'नए कार्यों की शुरुआत और सकारात्मक संवाद के लिए उत्तम दिन।', en: 'Favorable day for new initiatives and calm communication.', color: 'Saffron', number: 3 },
  { hi: 'आर्थिक निर्णयों में धैर्य रखें; परिवार का सहयोग मिलेगा।', en: 'Exercise patience in financial matters; family support brings peace.', color: 'White', number: 6 },
  { hi: 'रचनात्मक सोच और अध्ययन में सफलता के योग हैं।', en: 'Creative thinking and learning efforts bring strong results.', color: 'Green', number: 5 },
  { hi: 'मन शांत रखें और ध्यान-प्राणायाम को समय दें।', en: 'Keep your mind calm and dedicate time to meditation.', color: 'Silver', number: 2 },
  { hi: 'नेतृत्व और आत्मविश्वास से कार्यक्षेत्र में सम्मान मिलेगा।', en: 'Confidence and leadership bring recognition at work.', color: 'Gold', number: 1 },
  { hi: 'स्वास्थ्य व दिनचर्या पर ध्यान दें; पुराने मित्र से भेंट संभव।', en: 'Focus on routine and wellness; reconnecting with an old friend helps.', color: 'Emerald', number: 5 },
  { hi: 'रिश्तों में मधुरता बढ़ेगी; कला और संगीत से मन प्रसन्न रहेगा।', en: 'Harmony in relationships grows; creative pursuits uplift your mood.', color: 'Cream', number: 6 },
  { hi: 'परिश्रम का शुभ फल मिलेगा; अनावश्यक विवाद से बचें।', en: 'Consistent effort pays off; avoid unnecessary arguments.', color: 'Maroon', number: 9 },
  { hi: 'गुरुजन व बड़ों के आशीर्वाद से रुके कार्य पूरे होंगे।', en: 'Guidance from elders and mentors clears pending tasks.', color: 'Yellow', number: 3 },
  { hi: 'योजनाबद्ध कार्य करने से दीर्घकालिक लाभ होगा।', en: 'Disciplined planning leads to steady long-term progress.', color: 'Navy', number: 8 },
  { hi: 'नए अवसर और मित्रों से लाभ; मन में उत्साह रहेगा।', en: 'New opportunities and supportive friendships lift your spirit.', color: 'Sky Blue', number: 4 },
  { hi: 'आध्यात्मिक चिंतन और भक्ति से मानसिक शांति प्राप्त होगी।', en: 'Spiritual reflection and prayer bring deep inner clarity.', color: 'Saffron', number: 7 },
];

export function getDailyRashifal() {
  const today = new Date();
  const daySeed = today.getFullYear() * 1000 + today.getMonth() * 32 + today.getDate();

  return {
    date: today.toISOString().slice(0, 10),
    items: RASHIS.map((r, idx) => {
      const snippet = DAILY_GUIDANCE_SNIPPETS[(daySeed + idx) % DAILY_GUIDANCE_SNIPPETS.length];
      return {
        slug: r.en.toLowerCase(),
        rashiEn: r.en,
        rashiHi: r.hi,
        lord: r.lord,
        guidanceHi: snippet.hi,
        guidanceEn: snippet.en,
        luckyColor: snippet.color,
        luckyNumber: snippet.number,
      };
    }),
  };
}

export interface DetailedRashifalResult {
  slug: string;
  rashiEn: string;
  rashiHi: string;
  lord: string;
  date: string;
  language: 'hi' | 'en' | 'hinglish';
  today: {
    overview: string;
    careerFinance: string;
    loveFamily: string;
    healthEnergy: string;
    luckyColor: string;
    luckyNumber: number;
    remedyMantra: string;
  };
  weekly: {
    summary: string;
    bestDays: string;
    cautionDays: string;
    days: Array<{ day: string; focus: string; guidance: string }>;
  };
  source: 'ai' | 'deterministic';
}

const detailedRashifalCache = new Map<string, DetailedRashifalResult>();

function buildFallbackDetailedRashifal(
  rashi: (typeof RASHIS)[number],
  dateStr: string,
  language: 'hi' | 'en' | 'hinglish',
  daySeed: number,
): DetailedRashifalResult {
  const snippet = DAILY_GUIDANCE_SNIPPETS[(daySeed + rashi.index) % DAILY_GUIDANCE_SNIPPETS.length];
  const isHi = language === 'hi';
  const dayNames = ['Day 1 (Today)', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
  const dayDates = dayNames.map((_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  });

  return {
    slug: rashi.en.toLowerCase(),
    rashiEn: rashi.en,
    rashiHi: rashi.hi,
    lord: rashi.lord,
    date: dateStr,
    language,
    today: {
      overview: isHi
        ? `${rashi.hi} राशि के जातकों के लिए आज का दिन ${snippet.hi} ग्रह स्वामी ${rashi.lord} की ऊर्जा सकारात्मक निर्णय लेने में सहायक रहेगी।`
        : `Today brings steady clarity for ${rashi.en} (${rashi.hi}). ${snippet.en} Your ruling planet ${rashi.lord} supports calm, purposeful action.`,
      careerFinance: isHi
        ? 'कार्यक्षेत्र में धैर्य और अनुशासन से प्रगति होगी। अनावश्यक खर्च से बचें और महत्वपूर्ण दस्तावेज ध्यान से पढ़ें।'
        : 'Steady progress at work through disciplined planning. Avoid impulsive spending and review important commitments carefully.',
      loveFamily: isHi
        ? 'परिवार और जीवनसाथी के साथ संवाद मधुर रखें। बड़ों के मार्गदर्शन से मन को शांति मिलेगी।'
        : 'Warm, patient communication strengthens family and partner bonds. Elders offer helpful perspective.',
      healthEnergy: isHi
        ? 'हल्का योग, प्राणायाम और पर्याप्त जल सेवन से ऊर्जा बनी रहेगी। समय पर विश्राम करें।'
        : 'Light stretching, pranayama, and hydration keep your energy balanced. Prioritize restful sleep.',
      luckyColor: snippet.color,
      luckyNumber: snippet.number,
      remedyMantra: isHi
        ? `प्रातः स्नान के बाद ${rashi.lord} ग्रह का स्मरण करें और गायत्री मंत्र का ११ बार जप करें।`
        : `Remember your ruling planet ${rashi.lord} in the morning and chant Gayatri Mantra 11 times for clarity.`,
    },
    weekly: {
      summary: isHi
        ? `आगामी ७ दिन ${rashi.hi} राशि वालों के लिए संतुलित प्रगति, नए संपर्क और आत्मविश्वास बढ़ाने वाले रहेंगे।`
        : `The next 7 days favor steady growth, meaningful conversations, and mindful decision-making for ${rashi.en}.`,
      bestDays: `${dayDates[1]}, ${dayDates[4]}`,
      cautionDays: `${dayDates[2]}`,
      days: dayDates.map((dt, idx) => {
        const s = DAILY_GUIDANCE_SNIPPETS[(daySeed + rashi.index + idx) % DAILY_GUIDANCE_SNIPPETS.length];
        return {
          day: dt,
          focus: idx % 3 === 0 ? 'Career & Focus' : idx % 3 === 1 ? 'Family & Harmony' : 'Health & Peace',
          guidance: isHi ? s.hi : s.en,
        };
      }),
    },
    source: 'deterministic',
  };
}

export async function getDetailedRashiRashifal(
  signSlug: string,
  language: 'hi' | 'en' | 'hinglish' = 'hi',
): Promise<DetailedRashifalResult> {
  const normalized = signSlug.trim().toLowerCase();
  const rashi = RASHIS.find((r) => r.en.toLowerCase() === normalized);
  if (!rashi) {
    throw new AppError(404, 'Rashi not found', 'NOT_FOUND');
  }

  const istNow = new Date(Date.now() + 5.5 * 3600 * 1000);
  const dateStr = istNow.toISOString().slice(0, 10);
  const daySeed = istNow.getUTCFullYear() * 1000 + istNow.getUTCMonth() * 32 + istNow.getUTCDate();
  const cacheKey = `${dateStr}_${rashi.en.toLowerCase()}_${language}`;

  const cached = detailedRashifalCache.get(cacheKey);
  if (cached) return cached;

  const fallback = buildFallbackDetailedRashifal(rashi, dateStr, language, daySeed);
  if (!env.OPENROUTER_API_KEY || env.NODE_ENV === 'test') {
    detailedRashifalCache.set(cacheKey, fallback);
    return fallback;
  }

  try {
    const config = await prisma.aIModelConfig.findUnique({ where: { requestType: AIRequestType.EXPLAIN } });
    const modelId = config?.modelId || 'openai/gpt-4.1-mini';
    const langLabel =
      language === 'hi' ? 'Hindi (Devanagari)' : language === 'hinglish' ? 'Hinglish' : 'English';

    const dayLabels = fallback.weekly.days.map((d) => d.day).join(', ');
    const aiRes = await callOpenRouterText({
      modelId,
      systemPrompt: `You are a Vedic Astrologer writing SEO-friendly, warm, practical Daily & 7-Day Rashifal in ${langLabel}. Return ONLY valid JSON (no markdown fences) matching:
{
  "today": {
    "overview": "3-4 lines",
    "careerFinance": "2-3 lines",
    "loveFamily": "2-3 lines",
    "healthEnergy": "2 lines (non-medical)",
    "luckyColor": "Color name",
    "luckyNumber": 5,
    "remedyMantra": "1 short mantra/upay"
  },
  "weekly": {
    "summary": "3 lines for next 7 days",
    "bestDays": "e.g. Mon, Thu",
    "cautionDays": "e.g. Wed",
    "days": [{"day": "...", "focus": "Career/Love/Health", "guidance": "1-2 lines"}]
  }
}`,
      userPrompt: `Write Today (${dateStr}) & Next 7 Days (${dayLabels}) Rashifal for ${rashi.hi} (${rashi.en}, Lord: ${rashi.lord}) in ${langLabel}. Include all 7 days in weekly.days.`,
      maxTokens: 1300,
    });

    const cleaned = aiRes.content.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned) as Partial<DetailedRashifalResult>;
    if (parsed.today && parsed.weekly && Array.isArray(parsed.weekly.days)) {
      const result: DetailedRashifalResult = {
        slug: rashi.en.toLowerCase(),
        rashiEn: rashi.en,
        rashiHi: rashi.hi,
        lord: rashi.lord,
        date: dateStr,
        language,
        today: { ...fallback.today, ...parsed.today },
        weekly: { ...fallback.weekly, ...parsed.weekly },
        source: 'ai',
      };
      if (detailedRashifalCache.size > 100) detailedRashifalCache.clear();
      detailedRashifalCache.set(cacheKey, result);
      return result;
    }
  } catch {
    // Fallback gracefully
  }

  detailedRashifalCache.set(cacheKey, fallback);
  return fallback;
}

export async function analyzePalmReading(
  userId: string,
  params: {
    imageDataUrl: string;
    hand: 'left' | 'right';
    language: 'hi' | 'en' | 'hinglish';
  },
) {
  await assertDailyQuotaAndCredits(userId, CREDIT_COSTS.PALM_READING);

  if (!env.OPENROUTER_API_KEY) {
    throw new AppError(503, 'OPENROUTER_API_KEY is not configured on the server', 'AI_NOT_CONFIGURED');
  }

  const config = await prisma.aIModelConfig.findUnique({ where: { requestType: AIRequestType.EXPLAIN } });
  const modelId = config?.modelId || 'openai/gpt-4.1-mini';

  const langLabel =
    params.language === 'hi'
      ? 'Hindi (Devanagari)'
      : params.language === 'hinglish'
        ? 'Hinglish (warm conversational Hindi in Roman script)'
        : 'English';

  const systemPrompt = `You are an expert Vedic Palmistry (Hast Rekha) interpreter.
Analyze the provided image of a human ${params.hand} palm.

First, verify whether the image clearly shows an open human palm with visible lines.
- If NOT clear or NOT a palm, return ONLY JSON:
  {"valid": false, "message": "Please retake the photo in bright light with your palm flat and open."}

If valid, inspect the major lines (Life Line, Heart Line, Head Line, Fate Line) and return ONLY valid JSON in ${langLabel} with this exact structure (no markdown code fences):
{
  "valid": true,
  "lines": {
    "life_line": "Short observation of length/depth/curve",
    "heart_line": "Short observation",
    "head_line": "Short observation",
    "fate_line": "Short observation or note if faint/absent"
  },
  "reading": {
    "personality": "2-3 lines on core traits",
    "career_wealth": "2-3 lines on career direction and financial growth",
    "love_marriage": "2-3 lines on relationship style and marriage indications",
    "health_energy": "2-3 lines on general vitality (non-medical guidance)"
  },
  "strengths": ["Trait 1", "Trait 2", "Trait 3"],
  "guidance": "1 short positive suggestion"
}

Keep the tone warm, respectful, and realistic. Never make medical diagnoses, death predictions, or absolute guarantees.`;

  const res = await fetch(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://divyagranth.vibears.in',
      'X-Title': 'DivyaGranth',
    },
    body: JSON.stringify({
      model: modelId,
      max_tokens: 900,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: params.imageDataUrl } },
            { type: 'text', text: `Analyze this ${params.hand} palm and respond ONLY with valid JSON in ${langLabel}.` },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new AppError(502, `OpenRouter palm analysis failed (${res.status}): ${errText}`, 'AI_GATEWAY_ERROR');
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawContent = data.choices?.[0]?.message?.content?.trim();
  if (!rawContent) {
    throw new AppError(502, 'Empty response from AI palm analyzer', 'AI_EMPTY_RESPONSE');
  }

  const jsonText = rawContent.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  let parsed: { valid?: boolean; [k: string]: unknown };
  try {
    parsed = JSON.parse(jsonText) as { valid?: boolean; [k: string]: unknown };
  } catch {
    parsed = {
      valid: true,
      reading: {
        personality: jsonText,
        career_wealth: '',
        love_marriage: '',
        health_energy: '',
      },
      strengths: [],
      guidance: 'For self-reflection and guidance.',
    };
  }

  if (parsed.valid !== false) {
    const remainingCredits = await deductCreditsAndLogUsage({
      userId,
      cost: CREDIT_COSTS.PALM_READING,
      reason: 'AI Palm Reading (Hast Rekha)',
      requestType: AIRequestType.EXPLAIN,
      modelId,
    });
    return { ...parsed, remainingCredits };
  }

  return parsed;
}

export async function askAstrologerAI(
  userId: string,
  params: {
    question: string;
    language: 'hi' | 'en' | 'hinglish';
    chartSummary: string;
    palmSummary?: string;
  },
) {
  await assertDailyQuotaAndCredits(userId, CREDIT_COSTS.ASTRO_CHAT);

  const config = await prisma.aIModelConfig.findUnique({ where: { requestType: AIRequestType.EXPLAIN } });
  const modelId = config?.modelId || 'openai/gpt-4.1-mini';

  const langLabel =
    params.language === 'hi' ? 'Hindi' : params.language === 'hinglish' ? 'Hinglish' : 'English';

  const result = await callOpenRouterText({
    modelId,
    systemPrompt: `You are a warm, wise Vedic Jyotish & Hast Rekha guide on DivyaGranth. Answer in ${langLabel}. Ground your answer strictly in the user's provided birth chart data and palm summary (never invent planetary positions). Keep advice practical, hopeful, and non-fatalistic. Include a brief note that this is for spiritual guidance and self-reflection.`,
    userPrompt: `Birth Chart:\n${params.chartSummary}\n${params.palmSummary ? `\nPalm Reading:\n${params.palmSummary}` : ''}\n\nUser Question: ${params.question}`,
    maxTokens: 900,
  });

  const remainingCredits = await deductCreditsAndLogUsage({
    userId,
    cost: CREDIT_COSTS.ASTRO_CHAT,
    reason: 'AI Astrologer Chat',
    requestType: AIRequestType.EXPLAIN,
    modelId: result.modelId,
  });

  return {
    answer: result.content,
    remainingCredits,
  };
}

export async function generateCombinedReport(
  userId: string,
  params: {
    language: 'hi' | 'en' | 'hinglish';
    chartSummary: string;
    palmSummary?: string;
  },
) {
  await assertDailyQuotaAndCredits(userId, CREDIT_COSTS.COMBINED_REPORT);

  const config = await prisma.aIModelConfig.findUnique({ where: { requestType: AIRequestType.EXPLAIN } });
  const modelId = config?.modelId || 'openai/gpt-4.1-mini';

  const langLabel =
    params.language === 'hi' ? 'Hindi' : params.language === 'hinglish' ? 'Hinglish' : 'English';

  const result = await callOpenRouterText({
    modelId,
    systemPrompt: `You are an expert Vedic Astrologer & Palmist creating a combined "Present + 5-Year Future Guidance Report" in ${langLabel}. Structure clearly with headings: 1) Present Life & Personality, 2) Career & Financial Growth, 3) Love, Family & Marriage, 4) Health & Inner Energy (non-medical), 5) Next 1–5 Year Outlook & Positive Remedies (Mantra/Daan/Mindfulness).`,
    userPrompt: `Birth Chart Data:\n${params.chartSummary}\n${params.palmSummary ? `\nPalm Reading Data:\n${params.palmSummary}` : ''}\n\nGenerate a structured Present + 5-Year Future Guidance Report.`,
    maxTokens: 1500,
  });

  const remainingCredits = await deductCreditsAndLogUsage({
    userId,
    cost: CREDIT_COSTS.COMBINED_REPORT,
    reason: 'Combined DOB + Palm 5-Year Report',
    requestType: AIRequestType.EXPLAIN,
    modelId: result.modelId,
  });

  return {
    report: result.content,
    remainingCredits,
  };
}
