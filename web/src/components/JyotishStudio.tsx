import React, { useEffect, useState } from 'react';
import { getWebToken, webApi } from '../api';
import { Navagraha3D } from './Navagraha3D';

interface JyotishStudioProps {
  onRequireAuth: () => void;
  onCreditsUpdated: () => void;
  onOpenRashi?: (slug: string) => void;
}

type BirthChartData = Awaited<ReturnType<typeof webApi.getBirthChart>>;
type PalmData = Awaited<ReturnType<typeof webApi.analyzePalm>>;
type RashifalData = Awaited<ReturnType<typeof webApi.getDailyRashifal>>;

const CITIES = [
  'New Delhi', 'Mumbai', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad',
  'Pune', 'Jaipur', 'Lucknow', 'Varanasi', 'Patna', 'Ahmedabad',
  'Bhopal', 'Indore', 'Chandigarh', 'Surat', 'Nagpur', 'Guwahati', 'Ranchi', 'Kochi',
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1024;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = () => reject(new Error('Unable to read image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to load file'));
    reader.readAsDataURL(file);
  });
}

export function JyotishStudio({ onRequireAuth, onCreditsUpdated, onOpenRashi }: JyotishStudioProps) {
  const [subTab, setSubTab] = useState<'kundli' | 'palm' | 'report' | 'rashifal' | '3d'>('kundli');
  const [lang, setLang] = useState<'hi' | 'hinglish' | 'en'>('hi');
  const [error, setError] = useState<string | null>(null);

  // DOB Birth Chart
  const [name, setName] = useState('');
  const [dob, setDob] = useState('1995-07-05');
  const [tob, setTob] = useState('10:30');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [selectedCity, setSelectedCity] = useState('New Delhi');
  const [place, setPlace] = useState('New Delhi, Delhi, India');
  const [chart, setChart] = useState<BirthChartData | null>(null);
  const [chartLoading, setChartLoading] = useState(false);

  // Palm Reading
  const [hand, setHand] = useState<'right' | 'left'>('right');
  const [palmPreview, setPalmPreview] = useState<string | null>(null);
  const [palmResult, setPalmResult] = useState<PalmData | null>(null);
  const [palmLoading, setPalmLoading] = useState(false);

  // Combined Report & AI Astrologer Chat
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [reportText, setReportText] = useState<string | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  // Daily Rashifal
  const [rashifal, setRashifal] = useState<RashifalData | null>(null);

  useEffect(() => {
    webApi.getDailyRashifal().then(setRashifal).catch(() => {});
  }, []);

  function buildChartSummary(c: BirthChartData): string {
    return [
      `Name: ${c.name}, DOB: ${c.dob}, TOB: ${c.tob}, Place: ${c.place}`,
      `Rashi (Moon Sign): ${c.rashi.hi} (${c.rashi.en})`,
      `Lagna (Ascendant): ${c.lagna.rashiHi} (${c.lagna.rashiEn}) [${c.lagna.note}]`,
      `Sun Sign: ${c.sunSign.hi}, Nakshatra: ${c.nakshatra} (Pada ${c.pada})`,
      `Current Mahadasha: ${c.currentMahadasha}`,
      `Planets: ${c.planets.map((p) => `${p.planet}: ${p.rashiEn} ${p.degree}°`).join(', ')}`,
    ].join('\n');
  }

  function buildPalmSummary(p: PalmData | null): string | undefined {
    if (!p || !p.valid) return undefined;
    return JSON.stringify({ lines: p.lines, reading: p.reading, strengths: p.strengths });
  }

  async function handleGenerateChart(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setChartLoading(true);
    try {
      const res = await webApi.getBirthChart({
        name: name.trim() || 'Devotee',
        dob,
        tob: timeUnknown ? undefined : tob,
        timeUnknown,
        place,
      });
      setChart(res);
      try {
        localStorage.setItem('dg_last_chart_summary', buildChartSummary(res));
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate Birth Chart');
    } finally {
      setChartLoading(false);
    }
  }

  async function handlePalmUpload(file: File) {
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    setError(null);
    setPalmLoading(true);
    setPalmResult(null);
    try {
      const compressed = await compressImageFile(file);
      setPalmPreview(compressed);
      const res = await webApi.analyzePalm({ imageDataUrl: compressed, hand, language: lang });
      setPalmResult(res);
      try {
        const palmSum = buildPalmSummary(res);
        if (palmSum) localStorage.setItem('dg_last_palm_summary', palmSum);
      } catch {
        // ignore storage errors
      }
      onCreditsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Palm analysis failed');
    } finally {
      setPalmLoading(false);
    }
  }

  async function handleAskAstrologer(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    if (!chart) {
      setError('Please calculate your DOB Birth Chart first so the AI Astrologer can ground answers in your chart.');
      setSubTab('kundli');
      return;
    }
    setError(null);
    setChatLoading(true);
    try {
      const res = await webApi.askAstrologer({
        question: question.trim(),
        language: lang,
        chartSummary: buildChartSummary(chart),
        palmSummary: buildPalmSummary(palmResult),
      });
      setAnswer(res.answer);
      onCreditsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get astrology answer');
    } finally {
      setChatLoading(false);
    }
  }

  async function handleGenerateCombinedReport() {
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    if (!chart) {
      setError('Please calculate your DOB Birth Chart first.');
      setSubTab('kundli');
      return;
    }
    setError(null);
    setReportLoading(true);
    try {
      const res = await webApi.generateCombinedAstroReport({
        language: lang,
        chartSummary: buildChartSummary(chart),
        palmSummary: buildPalmSummary(palmResult),
      });
      setReportText(res.report);
      onCreditsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate report');
    } finally {
      setReportLoading(false);
    }
  }

  function downloadReport() {
    if (!reportText) return;
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `divyagranth-jyotish-report-${chart?.name || 'report'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ borderLeft: '4px solid var(--saffron)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--maroon)' }}>🔮 Jyotish &amp; Hast Rekha (Vedic Astrology + AI Palm)</h2>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              Lahiri Ayanamsa Birth Chart • AI Palm Reading • Combined Present &amp; Future Guidance
            </div>
          </div>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as typeof lang)}
            style={{ width: 'auto', fontSize: 13, fontWeight: 600 }}
          >
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="hinglish">Hinglish</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="chips" style={{ marginTop: 14, marginBottom: 0 }}>
          <button className={`chip ${subTab === 'kundli' ? 'active' : ''}`} onClick={() => setSubTab('kundli')}>
            🪐 1. DOB Birth Chart (Free)
          </button>
          <button className={`chip ${subTab === 'palm' ? 'active' : ''}`} onClick={() => setSubTab('palm')}>
            ✋ 2. AI Palm Reading (Hast Rekha)
          </button>
          <button className={`chip ${subTab === 'report' ? 'active' : ''}`} onClick={() => setSubTab('report')}>
            📜 3. Combined Report &amp; AI Chat
          </button>
          <button className={`chip ${subTab === 'rashifal' ? 'active' : ''}`} onClick={() => setSubTab('rashifal')}>
            ✨ Daily Rashifal
          </button>
          <button className={`chip ${subTab === '3d' ? 'active' : ''}`} onClick={() => setSubTab('3d')}>
            🌍 3D Navagraha &amp; Earth
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {subTab === 'kundli' && (
        <div className="reader-layout">
          <form className="card" onSubmit={handleGenerateChart} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>Enter Birth Details</h3>
            <input placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Date of Birth
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required style={{ marginTop: 4 }} />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={timeUnknown}
                onChange={(e) => setTimeUnknown(e.target.checked)}
                style={{ width: 'auto' }}
              />
              Time yaad nahi hai (Use Moon Sign / Chandra Lagna)
            </label>
            {!timeUnknown && (
              <label style={{ fontSize: 12, fontWeight: 600 }}>
                Time of Birth
                <input type="time" value={tob} onChange={(e) => setTob(e.target.value)} style={{ marginTop: 4 }} />
              </label>
            )}
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Quick Select Indian City
              <select
                value={selectedCity}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedCity(val);
                  if (val !== 'CUSTOM') {
                    setPlace(`${val}, India`);
                  } else {
                    setPlace('');
                  }
                }}
                style={{ marginTop: 4 }}
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="CUSTOM">Other / Custom Village or Full Address</option>
              </select>
            </label>
            <label style={{ fontSize: 12, fontWeight: 600 }}>
              Full Birth Place (Village, City, State, Country)
              <input
                value={place}
                onChange={(e) => {
                  setSelectedCity('CUSTOM');
                  setPlace(e.target.value);
                }}
                placeholder="e.g., Village Rampur, Varanasi, Uttar Pradesh, India"
                required
                style={{ marginTop: 4 }}
              />
              <span style={{ display: 'block', fontSize: 11, color: 'var(--muted)', fontWeight: 400, marginTop: 4 }}>
                Hint: Enter Village / Town, City / District, State, Country for accurate Lagna coordinates.
              </span>
            </label>
            <button className="btn" type="submit" disabled={chartLoading}>
              {chartLoading ? 'Calculating...' : 'Calculate Birth Chart (Free)'}
            </button>
          </form>

          <div className="card">
            {!chart ? (
              <div style={{ color: 'var(--muted)', padding: '24px 8px' }}>
                Enter your DOB &amp; Place to compute your deterministic Vedic Rashi, Lagna, Nakshatra, and Current Mahadasha (Lahiri Ayanamsa).
              </div>
            ) : (
              <>
                <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>
                  ॐ Kundli Summary — {chart.name}
                </h3>
                <div className="grid" style={{ marginBottom: 14 }}>
                  <div style={{ padding: 10, borderRadius: 10, background: 'rgba(229, 138, 36, 0.1)' }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>RASHI (MOON SIGN)</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--maroon)' }}>{chart.rashi.hi}</div>
                    <div style={{ fontSize: 12 }}>{chart.rashi.en} • Lord: {chart.rashi.lord}</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 10, background: 'rgba(229, 138, 36, 0.1)' }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>LAGNA (ASCENDANT)</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--maroon)' }}>{chart.lagna.rashiHi}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{chart.lagna.note}</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 10, background: 'rgba(229, 138, 36, 0.1)' }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>NAKSHATRA &amp; DASHA</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--maroon)' }}>
                      {chart.nakshatra} (Pada {chart.pada})
                    </div>
                    <div style={{ fontSize: 12 }}>Mahadasha: <strong>{chart.currentMahadasha}</strong></div>
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  Planetary Positions (Lahiri Ayanamsa {chart.ayanamsa}°)
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                        <th style={{ padding: '6px 4px' }}>Planet</th>
                        <th style={{ padding: '6px 4px' }}>Rashi</th>
                        <th style={{ padding: '6px 4px' }}>Degree</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chart.planets.map((p) => (
                        <tr key={p.planet} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '6px 4px', fontWeight: 600 }}>{p.planet}</td>
                          <td style={{ padding: '6px 4px' }}>{p.rashiHi}</td>
                          <td style={{ padding: '6px 4px' }}>{p.degree}°</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {chart.doshas && (
                  <div style={{ marginTop: 14, padding: 12, borderRadius: 10, background: 'rgba(114, 44, 50, 0.06)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                      <span className="badge">
                        Mangal Dosha: {chart.doshas.mangalDosha ? 'Yes (Check Remedy)' : 'No'}
                      </span>
                      <span className="badge">
                        Shani Sade Sati: {chart.doshas.sadeSatiActive ? 'Active Phase' : 'Not Active'}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--maroon)', marginBottom: 4 }}>
                      🙏 Recommended Pooja &amp; Path Remedy (Available in Granth Library):
                    </div>
                    {chart.doshas.recommendedRemedies.map((rem, idx) => (
                      <div key={idx} style={{ fontSize: 13, color: 'var(--ink)' }}>• {rem}</div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {subTab === 'palm' && (
        <div className="reader-layout">
          <div className="card">
            <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>✋ Upload or Capture Palm Photo (3 Credits)</h3>
            <div style={{ padding: '8px 10px', borderRadius: 8, background: '#dcfce7', color: '#166534', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
              🔒 Privacy Guarantee: Your palm photo is analyzed securely in memory and deleted immediately.
            </div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <button
                type="button"
                className={`chip ${hand === 'right' ? 'active' : ''}`}
                onClick={() => setHand('right')}
              >
                Right Hand (दायां हाथ)
              </button>
              <button
                type="button"
                className={`chip ${hand === 'left' ? 'active' : ''}`}
                onClick={() => setHand('left')}
              >
                Left Hand (बायां हाथ)
              </button>
            </div>

            <div
              style={{
                border: '2px dashed var(--gold)',
                borderRadius: 12,
                padding: 18,
                textAlign: 'center',
                background: 'rgba(255, 249, 239, 0.7)',
                marginBottom: 12,
              }}
            >
              {palmPreview ? (
                <img src={palmPreview} alt="Palm preview" style={{ maxWidth: '100%', maxHeight: 240, borderRadius: 8 }} />
              ) : (
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>
                  <div style={{ fontSize: 44, opacity: 0.55 }}>🖐️</div>
                  Keep your palm flat &amp; open in bright light so Life, Heart, Head &amp; Fate lines are visible.
                </div>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              capture="environment"
              disabled={palmLoading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handlePalmUpload(file);
              }}
            />
            {palmLoading && (
              <div style={{ marginTop: 10, color: 'var(--saffron)', fontWeight: 600, fontSize: 13 }}>
                ✨ Analyzing Hast Rekha lines...
              </div>
            )}
          </div>

          <div className="card">
            {!palmResult ? (
              <div style={{ color: 'var(--muted)', padding: '24px 8px' }}>
                Upload a clear palm photo to get your AI Hast Rekha reading (Life, Heart, Head &amp; Fate lines).
              </div>
            ) : !palmResult.valid ? (
              <div className="error">
                {palmResult.message || 'Please retake the photo in bright light with your palm flat and open.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ margin: 0, color: 'var(--maroon)' }}>Hast Rekha Reading ({hand.toUpperCase()} Hand)</h3>
                {palmResult.lines && (
                  <div style={{ fontSize: 13, lineHeight: 1.6, background: 'rgba(255,249,239,0.8)', padding: 10, borderRadius: 8 }}>
                    {palmResult.lines.life_line && <div><strong>Life Line:</strong> {palmResult.lines.life_line}</div>}
                    {palmResult.lines.heart_line && <div><strong>Heart Line:</strong> {palmResult.lines.heart_line}</div>}
                    {palmResult.lines.head_line && <div><strong>Head Line:</strong> {palmResult.lines.head_line}</div>}
                    {palmResult.lines.fate_line && <div><strong>Fate Line:</strong> {palmResult.lines.fate_line}</div>}
                  </div>
                )}
                {palmResult.reading && (
                  <div style={{ fontSize: 13.5, lineHeight: 1.65 }}>
                    {palmResult.reading.personality && <p><strong>Personality:</strong> {palmResult.reading.personality}</p>}
                    {palmResult.reading.career_wealth && <p><strong>Career &amp; Wealth:</strong> {palmResult.reading.career_wealth}</p>}
                    {palmResult.reading.love_marriage && <p><strong>Love &amp; Marriage:</strong> {palmResult.reading.love_marriage}</p>}
                    {palmResult.reading.health_energy && <p><strong>Vitality:</strong> {palmResult.reading.health_energy}</p>}
                  </div>
                )}
                {palmResult.strengths && palmResult.strengths.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {palmResult.strengths.map((s, idx) => (
                      <span key={idx} className="badge">{s}</span>
                    ))}
                  </div>
                )}
                {palmResult.guidance && (
                  <div style={{ fontSize: 13, color: 'var(--maroon)', fontWeight: 600 }}>
                    ✨ Guidance: {palmResult.guidance}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'report' && (
        <div className="reader-layout">
          <div className="card">
            <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>📜 Combined Present + 5-Year Future Report</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>
              Combines your deterministic DOB Birth Chart {palmResult?.valid ? '+ Hast Rekha Palm Reading' : '(tip: scan palm first for combined reading!)'} using 1 AI credit.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <button className="btn" onClick={handleGenerateCombinedReport} disabled={reportLoading}>
                {reportLoading ? 'Generating Report...' : '✨ Generate Combined Report (5 Credits)'}
              </button>
              {reportText && (
                <button type="button" className="btn btn-secondary" onClick={downloadReport}>
                  ⬇ Download Report (.txt)
                </button>
              )}
            </div>
            {reportText && (
              <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7, padding: 12, borderRadius: 10, background: 'rgba(255,249,239,0.7)', border: '1px solid var(--border)' }}>
                {reportText}
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>💬 Apna Sawal Puchhein (AI Astrologer)</h3>
            {!getWebToken() ? (
              <div style={{ padding: 12, borderRadius: 10, background: 'rgba(229, 138, 36, 0.1)', border: '1px solid var(--border)', fontSize: 13 }}>
                <div style={{ fontWeight: 700, color: 'var(--maroon)', marginBottom: 6 }}>
                  🔐 Step 1: Sign In Required
                </div>
                <p style={{ margin: '0 0 10px 0', color: 'var(--muted)' }}>
                  AI Astrologer chat uses your AI Credits. Please sign in first, then add your DOB Birth Chart.
                </p>
                <button type="button" className="btn" onClick={onRequireAuth}>
                  Sign In / Register
                </button>
              </div>
            ) : !chart ? (
              <div style={{ padding: 12, borderRadius: 10, background: 'rgba(229, 138, 36, 0.1)', border: '1px solid var(--border)', fontSize: 13 }}>
                <div style={{ fontWeight: 700, color: 'var(--maroon)', marginBottom: 6 }}>
                  📋 Step 2: Complete DOB Birth Chart First
                </div>
                <p style={{ margin: '0 0 10px 0', color: 'var(--muted)' }}>
                  ⭕ 1. DOB Birth Chart (Required) • {palmResult?.valid ? '✅' : '⚪'} 2. Palm Reading (Optional)
                </p>
                <button type="button" className="btn" onClick={() => setSubTab('kundli')}>
                  Go to DOB Birth Chart →
                </button>
              </div>
            ) : (
              <form onSubmit={handleAskAstrologer} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 12, color: '#166534', fontWeight: 600 }}>
                  ✓ Kundli Ready ({chart.name}){palmResult?.valid ? ' + ✓ Palm Ready' : ''}
                </div>
                <textarea
                  rows={3}
                  placeholder="Ask about Career, Business, Marriage, or next 1–2 years (1 AI Credit)..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  required
                />
                <button className="btn" type="submit" disabled={chatLoading}>
                  {chatLoading ? 'Consulting Chart...' : 'Ask AI Astrologer (1 Credit)'}
                </button>
              </form>
            )}
            {answer && (
              <div style={{ marginTop: 14, whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7, padding: 12, borderRadius: 10, background: 'rgba(255,249,239,0.7)', border: '1px solid var(--border)' }}>
                {answer}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'rashifal' && rashifal && (
        <div className="grid">
          {rashifal.items.map((item) => {
            const slug = item.slug || item.rashiEn.toLowerCase();
            return (
              <div
                className="card"
                key={item.rashiEn}
                style={{ cursor: 'pointer' }}
                onClick={() => onOpenRashi?.(slug)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: 'var(--maroon)' }}>{item.rashiHi}</strong>
                  <span className="badge">{item.rashiEn}</span>
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '8px 0' }}>
                  {lang === 'en' ? item.guidanceEn : item.guidanceHi}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                  <span>
                    Lucky Color: <strong>{item.luckyColor}</strong> • Number: <strong>{item.luckyNumber}</strong>
                  </span>
                  <a
                    href={`/rashifal/${slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenRashi?.(slug);
                    }}
                    style={{ color: 'var(--maroon)', fontWeight: 700, textDecoration: 'none' }}
                  >
                    Today &amp; 7-Day →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === '3d' && <Navagraha3D />}

      <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', padding: '6px 12px' }}>
        Disclaimer: Vedic Jyotish &amp; Hast Rekha readings are provided for spiritual guidance and self-reflection only.
      </div>
    </div>
  );
}
