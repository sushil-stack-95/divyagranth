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
  askLabel?: string;
  closeLabel?: string;
}

const QUICK_QUESTIONS = [
  'Career & job growth in 2027?',
  'Marriage & family harmony?',
  'Best mantra or pooja for me?',
];

export function FloatingAstroChat({
  onRequireAuth,
  onOpenJyotish,
  onCreditsUpdated,
  askLabel = 'Ask AI Jyotish',
  closeLabel = 'Close Jyotish',
}: FloatingAstroChatProps) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<'hi' | 'hinglish' | 'en'>('hi');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'ॐ नमस्ते! मैं आपका AI Jyotish Guide हूँ। सही भविष्यवाणी और मार्गदर्शन के लिए कृपया पहले अपना DOB Birth Chart (और चाहें तो Palm Reading) पूरा करें।',
    },
  ]);

  const isLoggedIn = Boolean(getWebToken());

  function getSavedContext() {
    try {
      const chartSummary = localStorage.getItem('dg_last_chart_summary') || '';
      const palmSummary = localStorage.getItem('dg_last_palm_summary') || '';
      return { chartSummary, palmSummary };
    } catch {
      return { chartSummary: '', palmSummary: '' };
    }
  }

  const { chartSummary, palmSummary } = getSavedContext();
  const hasChart = Boolean(chartSummary.trim());
  const hasPalm = Boolean(palmSummary.trim());
  const canProceedChat = isLoggedIn && hasChart;

  async function sendQuestion(qText: string) {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;

    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    if (!hasChart) {
      setError('Please complete your DOB Birth Chart first before starting AI Astrologer chat.');
      return;
    }

    setError(null);
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await webApi.askAstrologer({
        question: trimmed,
        language: lang,
        chartSummary,
        ...(hasPalm ? { palmSummary } : {}),
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.answer }]);
      onCreditsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get response');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 84,
            width: 'min(380px, calc(100vw - 28px))',
            maxHeight: '75vh',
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
              <div style={{ fontSize: 11, opacity: 0.9 }}>
                {!isLoggedIn
                  ? 'Step 1: Sign in required'
                  : !hasChart
                    ? 'Step 2: Add DOB Chart to chat'
                    : hasPalm
                      ? '✓ Kundli + Palm Ready • 1 Credit/msg'
                      : '✓ Kundli Ready • 1 Credit/msg'}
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

          {/* Step 1: Login Gate */}
          {!isLoggedIn ? (
            <div style={{ padding: 18, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 28 }}>🔐</div>
              <div style={{ fontWeight: 700, color: '#722C32', fontSize: 15 }}>
                Sign In Required to Start AI Chat
              </div>
              <div style={{ fontSize: 13, color: '#6B5B51', lineHeight: 1.5 }}>
                AI Astrologer chat uses your AI Credits. Please sign in first, then add your DOB Birth Chart (and optional Palm Reading) to continue.
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setOpen(false);
                  onRequireAuth();
                }}
              >
                Sign In / Register
              </button>
            </div>
          ) : !hasChart ? (
            /* Step 2: DOB & Palm Validation Gate */
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, color: '#722C32', fontSize: 14 }}>
                📋 Complete Required Details to Proceed
              </div>
              <div style={{ fontSize: 12.5, color: '#6B5B51', lineHeight: 1.5 }}>
                Bina sahi Kundli (DOB) ke AI Astrologer accurate jawab nahi de sakta. Chat aage badhane ke liye pehle ye complete karein:
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #E5D8C5', fontSize: 13 }}>
                <div>
                  {hasChart ? '✅' : '⭕'} <strong>1. DOB Birth Chart (Kundli)</strong> — <em>Required</em>
                </div>
                <div style={{ marginTop: 6 }}>
                  {hasPalm ? '✅' : '⚪'} <strong>2. AI Palm Reading (Hast Rekha)</strong> — <em>Optional (Recommended)</em>
                </div>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setOpen(false);
                  onOpenJyotish();
                }}
              >
                🔮 Add DOB Birth Chart &amp; Palm →
              </button>
            </div>
          ) : (
            /* Step 3: Active Grounded Conversation */
            <>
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
                    ✨ Consulting your Kundli &amp; Hast Rekha...
                  </div>
                )}
                {error && (
                  <div className="error" style={{ fontSize: 12, padding: '6px 8px', margin: 0 }}>
                    {error}
                  </div>
                )}
              </div>

              {/* Quick prompts wrapped cleanly without scrollbar */}
              <div style={{ padding: '6px 12px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="context-pill"
                    style={{ fontSize: 11 }}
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
                  disabled={!canProceedChat}
                  style={{ flex: 1, fontSize: 13 }}
                />
                <button
                  className="btn"
                  type="submit"
                  disabled={!canProceedChat || loading || !input.trim()}
                  style={{ padding: '8px 12px' }}
                >
                  Send
                </button>
              </form>
            </>
          )}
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
        <span>{open ? closeLabel : askLabel}</span>
      </button>
    </>
  );
}
