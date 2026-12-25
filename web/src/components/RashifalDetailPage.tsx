import React, { useEffect, useState } from 'react';
import { webApi } from '../api';

type DetailedRashifal = Awaited<ReturnType<typeof webApi.getDetailedRashifal>>;

const ALL_SIGNS = [
  { slug: 'aries', hi: 'मेष', hinglish: 'Mesh', en: 'Aries' },
  { slug: 'taurus', hi: 'वृषभ', hinglish: 'Vrishabh', en: 'Taurus' },
  { slug: 'gemini', hi: 'मिथुन', hinglish: 'Mithun', en: 'Gemini' },
  { slug: 'cancer', hi: 'कर्क', hinglish: 'Kark', en: 'Cancer' },
  { slug: 'leo', hi: 'सिंह', hinglish: 'Singh', en: 'Leo' },
  { slug: 'virgo', hi: 'कन्या', hinglish: 'Kanya', en: 'Virgo' },
  { slug: 'libra', hi: 'तुला', hinglish: 'Tula', en: 'Libra' },
  { slug: 'scorpio', hi: 'वृश्चिक', hinglish: 'Vrishchik', en: 'Scorpio' },
  { slug: 'sagittarius', hi: 'धनु', hinglish: 'Dhanu', en: 'Sagittarius' },
  { slug: 'capricorn', hi: 'मकर', hinglish: 'Makar', en: 'Capricorn' },
  { slug: 'aquarius', hi: 'कुंभ', hinglish: 'Kumbh', en: 'Aquarius' },
  { slug: 'pisces', hi: 'मीन', hinglish: 'Meen', en: 'Pisces' },
];

import type { AppLanguage } from '../i18n';
import { getPageCopy } from '../pageI18n';

interface RashifalDetailPageProps {
  signSlug: string;
  onSelectSign: (slug: string) => void;
  onBackToJyotish: () => void;
  onShareRashifal: (quote: string, source: string) => void;
  appLang?: AppLanguage;
}

export function RashifalDetailPage({
  signSlug,
  onSelectSign,
  onBackToJyotish,
  onShareRashifal,
  appLang = 'en',
}: RashifalDetailPageProps) {
  const copy = getPageCopy(appLang).rashifal;
  const [lang, setLang] = useState<'hi' | 'hinglish' | 'en'>(() => {
    const p = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    return p === 'en' || p === 'hinglish' ? p : 'hi';
  });
  const [data, setData] = useState<DetailedRashifal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const signMeta = ALL_SIGNS.find((s) => s.slug === signSlug.toLowerCase()) ?? ALL_SIGNS[0];

  useEffect(() => {
    const title = `${signMeta.hi} राशिफल (${signMeta.hinglish} Rashifal) | ${signMeta.en} Horoscope Today & 7 Days | DivyaGranth`;
    const desc = `Aaj ka ${signMeta.hi} राशिफल (${signMeta.hinglish} Rashifal / ${signMeta.en} Horoscope Today) aur Next 7 Days Saptahik Rashifal in Hindi, Hinglish & English — Career, Love, Health, Lucky Color & Mantra.`;
    const kw = `${signMeta.hi} राशिफल, आज का ${signMeta.hi} राशिफल, ${signMeta.hinglish} Rashifal, Aaj ka ${signMeta.hinglish} Rashifal, ${signMeta.en} Horoscope Today, ${signMeta.en} Weekly Horoscope, DivyaGranth`;

    document.title = title;
    const setMeta = (selector: string, attr: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[name="keywords"]', 'content', kw);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', `https://divyagranth.vibears.in/rashifal/${signMeta.slug}`);
  }, [signMeta, lang]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    webApi
      .getDetailedRashifal(signSlug, lang)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load Rashifal');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [signSlug, lang]);

  return (
    <article style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* SEO Breadcrumb & Switcher */}
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToJyotish();
            }}
            style={{ color: 'var(--maroon)', fontWeight: 600, textDecoration: 'none' }}
          >
            {copy.backBtn}
          </a>{' '}
          › <span>{data ? `${data.rashiHi} (${data.rashiEn})` : signSlug.toUpperCase()}</span>
        </div>
        <select
          aria-label="Rashifal language"
          value={lang}
          onChange={(e) => {
            const next = e.target.value as typeof lang;
            setLang(next);
            const url = new URL(window.location.href);
            url.searchParams.set('lang', next);
            window.history.replaceState({}, '', url.pathname + url.search);
          }}
          style={{ width: 'auto', padding: '4px 10px', fontSize: 12, fontWeight: 600 }}
        >
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="hinglish">Hinglish</option>
          <option value="en">English</option>
        </select>
      </nav>

      {/* 12-Rashi Internal SEO Navigation */}
      <div className="chips" style={{ marginBottom: 0 }}>
        {ALL_SIGNS.map((s) => (
          <a
            key={s.slug}
            href={`/rashifal/${s.slug}`}
            className={`chip ${s.slug === signSlug.toLowerCase() ? 'active' : ''}`}
            style={{ textDecoration: 'none' }}
            onClick={(e) => {
              e.preventDefault();
              onSelectSign(s.slug);
            }}
          >
            {s.hi} ({s.en})
          </a>
        ))}
      </div>

      {loading && <div className="card">✨ Generating detailed Today &amp; 7-Day Rashifal...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && data && (
        <>
          {/* H1 Hero Summary */}
          <header className="card" style={{ borderLeft: '4px solid var(--saffron)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>
                  VEDIC RASHIFAL • {data.date} • LORD: {data.lord.toUpperCase()}
                </div>
                <h1 style={{ margin: '6px 0', color: 'var(--maroon)', fontSize: 25 }}>
                  {signMeta.hi} राशिफल ({signMeta.hinglish} Rashifal) — {signMeta.en} Today &amp; 7-Day Horoscope
                </h1>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    onShareRashifal(
                      data.today.overview,
                      `${data.rashiHi} (${data.rashiEn}) Rashifal - ${data.date}`,
                    )
                  }
                >
                  🔗 Share Rashifal
                </button>
                <button type="button" className="btn" onClick={onBackToJyotish}>
                  🪐 Check Your DOB Kundli →
                </button>
              </div>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.7, marginTop: 10, marginBottom: 0 }}>
              {data.today.overview}
            </p>
          </header>

          {/* Today's Detailed Sections */}
          <section aria-labelledby="today-heading">
            <h2 id="today-heading" style={{ color: 'var(--maroon)', marginBottom: 10 }}>
              ☀️ Today&apos;s Detailed Rashifal ({data.rashiHi})
            </h2>
            <div className="grid">
              <div className="card">
                <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>💼 Career &amp; Finance</h3>
                <p style={{ fontSize: 14, lineHeight: 1.65, marginBottom: 0 }}>{data.today.careerFinance}</p>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>❤️ Love &amp; Family</h3>
                <p style={{ fontSize: 14, lineHeight: 1.65, marginBottom: 0 }}>{data.today.loveFamily}</p>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>🧘 Health &amp; Energy</h3>
                <p style={{ fontSize: 14, lineHeight: 1.65, marginBottom: 0 }}>{data.today.healthEnergy}</p>
              </div>
              <div className="card" style={{ background: 'rgba(255, 249, 239, 0.9)' }}>
                <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>🕉️ Lucky Elements &amp; Remedy</h3>
                <div style={{ fontSize: 14, lineHeight: 1.7 }}>
                  <div>Lucky Color: <strong>{data.today.luckyColor}</strong></div>
                  <div>Lucky Number: <strong>{data.today.luckyNumber}</strong></div>
                  <div style={{ marginTop: 6 }}>
                    <strong>Mantra / Upay:</strong> {data.today.remedyMantra}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Next 7 Days (Weekly) Rashifal */}
          <section aria-labelledby="weekly-heading" className="card">
            <h2 id="weekly-heading" style={{ marginTop: 0, color: 'var(--maroon)' }}>
              📅 Next 1 Week (Saptahik) Rashifal — {data.rashiHi}
            </h2>
            <p style={{ fontSize: 14.5, lineHeight: 1.65 }}>{data.weekly.summary}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14, fontSize: 13 }}>
              <span className="badge" style={{ background: '#dcfce7', color: '#166534' }}>
                ✓ Best Days: {data.weekly.bestDays}
              </span>
              <span className="badge" style={{ background: '#fef3c7', color: '#92400E' }}>
                ⚠ Caution Days: {data.weekly.cautionDays}
              </span>
            </div>

            <div className="grid">
              {data.weekly.days.map((d, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'rgba(255, 249, 239, 0.65)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ color: 'var(--maroon)', fontSize: 13.5 }}>{d.day}</strong>
                    <span className="badge">{d.focus}</span>
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.55 }}>{d.guidance}</div>
                </div>
              ))}
            </div>
          </section>

          {/* SEO FAQ Section */}
          <section aria-labelledby="faq-heading" className="card">
            <h2 id="faq-heading" style={{ marginTop: 0, color: 'var(--maroon)', fontSize: 18 }}>
              Frequently Asked Questions — {data.rashiEn} ({data.rashiHi})
            </h2>
            <div style={{ fontSize: 13.5, lineHeight: 1.65 }}>
              <p>
                <strong>Who is the ruling planet of {data.rashiEn} ({data.rashiHi})?</strong><br />
                The ruling planet (Graha Swami) of {data.rashiEn} is <strong>{data.lord}</strong>.
              </p>
              <p style={{ marginBottom: 0 }}>
                <strong>What is the lucky color and number for {data.rashiEn} today?</strong><br />
                Today&apos;s lucky color is <strong>{data.today.luckyColor}</strong> and lucky number is{' '}
                <strong>{data.today.luckyNumber}</strong>.
              </p>
            </div>
          </section>
        </>
      )}
    </article>
  );
}
