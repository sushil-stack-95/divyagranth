import React, { useState } from 'react';
import { getWebToken, webApi } from '../api';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface FloatingAstroChatProps {
  onRequireAuth: () => void;
  onOpenJyotish: () => void;
  onCreditsUpdated: () => void;
}

const QUICK_QUESTIONS = [
  'Career & job growth in 2027?',
  'Marriage & family harmony guidance?',
  'Which mantra or pooja suits me best?',
];

export function FloatingAstroChat({
  onRequireAuth,
  onOpenJyotish,
  onCreditsUpdated,
}: FloatingAstroChatProps) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<'hi' | 'hinglish' | 'en'>('hi');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'ॐ नमस्ते! मैं आपका AI Jyotish Guide हूँ। आप करियर, विवाह, या जीवन मार्गदर्शन से जुड़ा कोई भी सवाल पूछ सकते हैं (1 Credit / सवाल)।',
    },
  ]);

  function getSavedContext() {
    try {
      const chartSummary = localStorage.getItem('dg_last_chart_summary') || '';
      const palmSummary = localStorage.getItem('dg_last_palm_summary') || '';
      return { chartSummary, palmSummary };
    } catch {
      return { chartSummary: '', palmSummary: '' };
    }
  }

  async function sendQuestion(qText: string) {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }

    setError(null);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    const { chartSummary, palmSummary } = getSavedContext();

    try {
      const res = await webApi.askAstrologer({
        question: trimmed,
        language: lang,
        chartSummary:
          chartSummary ||
          'General Vedic Jyotish & Spiritual Guidance (User has not entered DOB birth chart yet).',
        ...(palmSummary ? { palmSummary } : {}),
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.answer }]);
      onCreditsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get response');
    } finally {
      setLoading(false);
    }
  }

  const { chartSummary } = getSavedContext();

  return (
    <>
      {open && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 84,
            width: 'min(370px, calc(100vw - 28px))',
            maxHeight: '72vh',
            background: '#FFF9EF',
            border: '1.5px solid #C79A42',
            borderRadius: 16,
            boxShadow: '0 18px 44px rgba(48, 37, 31, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 1100,
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #722C32 0%, #5A1E24 100%)',
              color: '#FFF9EF',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>🔮 AI Astrologer Support</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>
                {chartSummary ? '✓ Grounded in your DOB Chart' : '1 Credit / question'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as typeof lang)}
                style={{
                  width: 'auto',
                  padding: '3px 6px',
                  fontSize: 11,
                  borderRadius: 6,
                  background: 'rgba(255,255,255,0.18)',
                  color: '#FFF9EF',
                  border: '1px solid rgba(255,255,255,0.3)',
                }}
              >
                <option value="hi" style={{ color: '#30251F' }}>हिन्दी</option>
                <option value="hinglish" style={{ color: '#30251F' }}>Hinglish</option>
                <option value="en" style={{ color: '#30251F' }}>English</option>
              </select>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFF9EF',
                  fontSize: 16,
                  cursor: 'pointer',
                  padding: '2px 4px',
                }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Chart link banner if no chart yet */}
          {!chartSummary && (
            <div
              style={{
                padding: '6px 12px',
                background: 'rgba(229, 138, 36, 0.14)',
                fontSize: 11.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span>For personalized Kundli answers:</span>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenJyotish();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#722C32',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: 11.5,
                }}
              >
                Add DOB Chart →
              </button>
            </div>
          )}

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '86%',
                  padding: '8px 11px',
                  borderRadius: 12,
                  fontSize: 13,
                  lineHeight: 1.55,
                  whiteSpace: 'pre-wrap',
                  background: m.role === 'user' ? '#E58A24' : '#FFFFFF',
                  color: m.role === 'user' ? '#FFFFFF' : '#30251F',
                  border: m.role === 'user' ? 'none' : '1px solid #E5D8C5',
                }}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ fontSize: 12, color: '#722C32', fontWeight: 600 }}>
                ✨ Consulting Vedic Jyotish...
              </div>
            )}
            {error && (
              <div className="error" style={{ fontSize: 12, padding: '6px 8px', margin: 0 }}>
                {error}
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div style={{ padding: '4px 12px', display: 'flex', gap: 6, overflowX: 'auto' }}>
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="context-pill"
                style={{ whiteSpace: 'nowrap', fontSize: 11 }}
                onClick={() => void sendQuestion(q)}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            style={{
              padding: 10,
              borderTop: '1px solid #E5D8C5',
              display: 'flex',
              gap: 6,
              background: '#FFFFFF',
            }}
          >
            <input
              placeholder="Apna sawal puchhein (1 Credit)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ flex: 1, fontSize: 13 }}
            />
            <button className="btn" type="submit" disabled={loading || !input.trim()} style={{ padding: '8px 12px' }}>
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        title="Ask AI Astrologer (Jyotish Support)"
        style={{
          position: 'fixed',
          right: 20,
          bottom: 20,
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '12px 18px',
          borderRadius: 999,
          border: '2px solid #FFD68A',
          background: 'linear-gradient(135deg, #722C32 0%, #E58A24 100%)',
          color: '#FFF9EF',
          fontWeight: 700,
          fontSize: 14,
          boxShadow: '0 10px 26px rgba(48, 37, 31, 0.35)',
          cursor: 'pointer',
        }}
      >
        <span style={{ fontSize: 18 }}>🔮</span>
        <span>{open ? 'Close Jyotish' : 'Ask AI Jyotish'}</span>
      </button>
    </>
  );
}
