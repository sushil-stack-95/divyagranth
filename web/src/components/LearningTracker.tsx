import React, { useEffect, useState } from 'react';
import { getWebToken, TrackerSummary, webApi } from '../api';
import type { AppLanguage } from '../i18n';
import { getPageCopy } from '../pageI18n';

export function LearningTracker({
  onRequireAuth,
  appLang = 'en',
}: {
  onRequireAuth: () => void;
  appLang?: AppLanguage;
}) {
  const copy = getPageCopy(appLang).tracker;
  const [summary, setSummary] = useState<TrackerSummary | null>(null);
  const [goalInput, setGoalInput] = useState(15);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getWebToken()) return;
    webApi
      .getTrackerSummary()
      .then((s) => {
        setSummary(s);
        setGoalInput(s.today.targetMinutes);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load tracker'));
  }, []);

  if (!getWebToken()) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0, color: 'var(--maroon)' }}>{copy.title}</h2>
        <p style={{ color: 'var(--muted)' }}>
          {copy.signInDesc}
        </p>
        <button className="btn" onClick={onRequireAuth}>
          {copy.signInBtn}
        </button>
      </div>
    );
  }

  if (!summary) {
    return <div className="card">{error ? <div className="error">{error}</div> : 'Loading progress...'}</div>;
  }

  const pct = Math.min(
    100,
    Math.round((summary.today.achievedMinutes / Math.max(1, summary.today.targetMinutes)) * 100),
  );

  async function handleSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await webApi.updateDailyGoal(goalInput);
      const updated = await webApi.getTrackerSummary();
      setSummary(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1 style={{ marginTop: 0 }}>Learning & Sadhana Tracker</h1>
      {error && <div className="error">{error}</div>}

      <div className="grid">
        <div className="card">
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>TODAY&apos;S GOAL</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--maroon)', margin: '6px 0' }}>
            {summary.today.achievedMinutes} / {summary.today.targetMinutes} min
          </div>
          <div style={{ height: 8, background: '#eadcc8', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--saffron)' }} />
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
            Reading: {summary.today.readingMinutes}m • Listening: {summary.today.listeningMinutes}m
          </p>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>LEARNING STREAK</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--maroon)', margin: '6px 0' }}>
            🔥 {summary.streak.currentStreak} Days
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
            Longest Streak: <strong>{summary.streak.longestStreak} days</strong>
          </p>
        </div>

        <div className="card">
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>30-DAY SUMMARY</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--maroon)', margin: '6px 0' }}>
            {summary.monthly.readingMinutes + summary.monthly.listeningMinutes} min
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
            Pages Read: <strong>{summary.monthly.pagesRead}</strong> • Sessions:{' '}
            <strong>{summary.monthly.sessionsCount}</strong>
          </p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Weekly Activity (Last 7 Days)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10, alignItems: 'end', height: 150, paddingTop: 12 }}>
          {summary.weekly.map((day) => {
            const total = day.readingMinutes + day.listeningMinutes;
            const barHeight = Math.min(100, Math.max(8, total * 4));
            return (
              <div key={day.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--maroon)' }}>{total}m</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 36,
                    height: `${barHeight}px`,
                    background: 'linear-gradient(180deg, var(--saffron), var(--maroon))',
                    borderRadius: 6,
                  }}
                />
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{day.date.slice(5)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <form className="card" onSubmit={handleSaveGoal} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 14 }}>Daily Goal (minutes):</strong>
        <input
          type="number"
          min={5}
          max={300}
          style={{ width: 90 }}
          value={goalInput}
          onChange={(e) => setGoalInput(Number(e.target.value))}
        />
        <button className="btn" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Update Goal'}
        </button>
      </form>
    </>
  );
}
