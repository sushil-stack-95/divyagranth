import React, { useEffect, useRef, useState } from 'react';
import { getWebToken, webApi } from '../api';

type AspectRatio = '1:1' | '9:16' | '16:9';

const DEVOTIONAL_THEMES = [
  { id: 'saffron', name: 'Saffron Sunrise', bg1: '#E58A24', bg2: '#722C32', text: '#FFF9EF', accent: '#FFD68A' },
  { id: 'lotus', name: 'Sacred Lotus', bg1: '#FFF3DF', bg2: '#F5D0A9', text: '#30251F', accent: '#722C32' },
  { id: 'temple', name: 'Temple Gold', bg1: '#722C32', bg2: '#30251F', text: '#FFF9EF', accent: '#C79A42' },
  { id: 'night', name: 'Night Meditation', bg1: '#1C1613', bg2: '#3B261D', text: '#F5EADC', accent: '#E58A24' },
];

const DIMENSIONS: Record<AspectRatio, { w: number; h: number }> = {
  '1:1': { w: 1080, h: 1080 },
  '9:16': { w: 1080, h: 1920 },
  '16:9': { w: 1920, h: 1080 },
};

import type { AppLanguage } from '../i18n';
import { getPageCopy } from '../pageI18n';

interface QuoteStudioProps {
  initialQuote?: string;
  imageCredits?: number | null;
  onCreditsUpdated: () => void;
  onRequireAuth: () => void;
  onShareQuote?: (quoteText: string, source?: string) => void;
  appLang?: AppLanguage;
}

export function QuoteStudio({
  initialQuote,
  imageCredits,
  onCreditsUpdated,
  onRequireAuth,
  onShareQuote,
  appLang = 'en',
}: QuoteStudioProps) {
  const copy = getPageCopy(appLang).quoteStudio;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [quote, setQuote] = useState(
    initialQuote || 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
  );
  const [source, setSource] = useState('Shrimad Bhagavad Gita 2.47');
  const [themeId, setThemeId] = useState('saffron');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [fontFamily, setFontFamily] = useState<'Noto Sans Devanagari' | 'Inter' | 'Georgia'>(
    'Noto Sans Devanagari',
  );
  const [fontSize, setFontSize] = useState(52);
  const [aiPrompt, setAiPrompt] = useState('Golden temple lamps and serene lotus petals at sunrise');
  const [generatedImages, setGeneratedImages] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bhakti_quote_ai_bgs');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [aiImageUrl, setAiImageUrl] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuote) setQuote(initialQuote);
  }, [initialQuote]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = DIMENSIONS[aspectRatio];
    canvas.width = w;
    canvas.height = h;
    const theme = DEVOTIONAL_THEMES.find((t) => t.id === themeId) ?? DEVOTIONAL_THEMES[0];

    const drawOverlayText = () => {
      // Subtle devotional frame
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(44, 44, w - 88, h - 88);

      // Om symbol
      ctx.fillStyle = theme.accent;
      ctx.font = `700 ${Math.round(fontSize * 1.1)}px "Noto Sans Devanagari", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ॐ', w / 2, h * 0.17);

      // Wrap and draw quote text natively on canvas
      ctx.fillStyle = aiImageUrl ? '#FFFFFF' : theme.text;
      ctx.font = `600 ${fontSize}px "${fontFamily}", "Noto Sans Devanagari", sans-serif`;
      const maxWidth = w * 0.78;
      const rawLines = quote.split('\n');
      const wrapped: string[] = [];

      for (const raw of rawLines) {
        const words = raw.split(' ');
        let line = '';
        for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > maxWidth && line) {
            wrapped.push(line);
            line = word;
          } else {
            line = test;
          }
        }
        if (line) wrapped.push(line);
      }

      const lineHeight = fontSize * 1.45;
      const startY = h / 2 - ((wrapped.length - 1) * lineHeight) / 2;
      wrapped.forEach((line, idx) => {
        ctx.fillText(line, w / 2, startY + idx * lineHeight);
      });

      if (source.trim()) {
        ctx.fillStyle = theme.accent;
        ctx.font = `600 ${Math.round(fontSize * 0.52)}px "Inter", sans-serif`;
        ctx.fillText(`— ${source.trim()}`, w / 2, h * 0.83);
      }

      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = aiImageUrl ? '#FFF9EF' : theme.accent;
      ctx.font = `500 ${Math.max(20, Math.round(fontSize * 0.42))}px "Inter", sans-serif`;
      ctx.fillText('divyagranth.vibears.in', w / 2, h * 0.905);
      ctx.restore();
    };

    if (aiImageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 0, 0, w, h);
        ctx.fillStyle = 'rgba(28, 22, 19, 0.48)';
        ctx.fillRect(0, 0, w, h);
        drawOverlayText();
      };
      img.onerror = () => {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, theme.bg1);
        grad.addColorStop(1, theme.bg2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        drawOverlayText();
      };
      img.src = aiImageUrl;
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, theme.bg1);
      grad.addColorStop(1, theme.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      drawOverlayText();
    }
  }, [quote, source, themeId, aspectRatio, fontFamily, fontSize, aiImageUrl]);

  async function handleGenerateAiBackground() {
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const res = await webApi.generateBackground({
        theme: aiPrompt.trim() || 'Serene golden temple lotus',
        aspectRatio,
      });
      setAiImageUrl(res.imageUrl);
      setGeneratedImages((prev) => {
        const next = [res.imageUrl, ...prev.filter((u) => u !== res.imageUrl)].slice(0, 8);
        try {
          localStorage.setItem('bhakti_quote_ai_bgs', JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
      onCreditsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI background');
    } finally {
      setAiLoading(false);
    }
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `bhakti-quote-${aspectRatio.replace(':', 'x')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return (
    <div className="reader-layout">
      <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <canvas
          ref={canvasRef}
          style={{
            maxWidth: '100%',
            maxHeight: '70vh',
            borderRadius: 12,
            border: '1px solid var(--border)',
          }}
        />
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <button className="btn" onClick={handleDownload}>
            {copy.downloadPng}
          </button>
          {onShareQuote && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onShareQuote(quote, source || 'DivyaGranth Quote Studio')}
            >
              🔗 {copy.shareQuoteLink}
            </button>
          )}
          {aiImageUrl ? (
            <button className="btn btn-secondary" onClick={() => setAiImageUrl(null)}>
              Use Gradient Theme
            </button>
          ) : generatedImages.length > 0 ? (
            <button className="btn btn-secondary" onClick={() => setAiImageUrl(generatedImages[0])}>
              Use AI Background
            </button>
          ) : null}
        </div>

        {generatedImages.length > 0 && (
          <div style={{ width: '100%', marginTop: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>
              Generated AI Backgrounds (click to apply):
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {generatedImages.map((imgUrl, idx) => {
                const active = aiImageUrl === imgUrl;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAiImageUrl(imgUrl)}
                    style={{
                      padding: 0,
                      border: active ? '3px solid var(--saffron)' : '1px solid var(--border)',
                      borderRadius: 8,
                      overflow: 'hidden',
                      width: 60,
                      height: 60,
                      cursor: 'pointer',
                      background: 'transparent',
                    }}
                    title="Select generated background"
                  >
                    <img
                      src={imgUrl}
                      alt={`AI background ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ margin: 0, color: 'var(--maroon)' }}>{copy.title}</h3>
        {error && <div className="error">{error}</div>}

        <label style={{ fontSize: 13, fontWeight: 600 }}>
          Shloka / Quote (Hindi, Sanskrit, or English)
          <textarea rows={4} value={quote} onChange={(e) => setQuote(e.target.value)} />
        </label>

        <label style={{ fontSize: 13, fontWeight: 600 }}>
          Source / Author
          <input value={source} onChange={(e) => setSource(e.target.value)} />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>
            {copy.formatLabel}
            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}>
              <option value="1:1">1:1 (Square)</option>
              <option value="9:16">9:16 (Story / Status)</option>
              <option value="16:9">16:9 (Wide)</option>
            </select>
          </label>
          <label style={{ fontSize: 13, fontWeight: 600 }}>
            Theme
            <select value={themeId} onChange={(e) => setThemeId(e.target.value)}>
              {DEVOTIONAL_THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>
            Typography
            <select
              value={fontFamily}
              onChange={(e) =>
                setFontFamily(e.target.value as 'Noto Sans Devanagari' | 'Inter' | 'Georgia')
              }
            >
              <option value="Noto Sans Devanagari">Noto Sans Devanagari</option>
              <option value="Inter">Inter</option>
              <option value="Georgia">Classic Serif</option>
            </select>
          </label>
          <label style={{ fontSize: 13, fontWeight: 600 }}>
            Text Size ({fontSize}px)
            <input
              type="range"
              min={32}
              max={84}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
          </label>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
            AI Background Generator{' '}
            {imageCredits !== undefined && imageCredits !== null ? `(${imageCredits} credits left)` : ''}
          </div>
          <input
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Describe devotional background..."
          />
          <button
            className="btn"
            style={{ marginTop: 8, width: '100%' }}
            disabled={aiLoading}
            onClick={handleGenerateAiBackground}
          >
            {aiLoading ? 'Generating AI Background...' : 'Generate AI Background'}
          </button>
        </div>
      </div>
    </div>
  );
}
