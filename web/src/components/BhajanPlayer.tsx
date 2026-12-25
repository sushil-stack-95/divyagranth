import React, { useEffect, useRef, useState } from 'react';
import { AudioTrack, getWebToken, webApi } from '../api';
import type { AppLanguage } from '../i18n';
import { getPageCopy } from '../pageI18n';

export function BhajanPlayer({
  onRequireAuth,
  appLang = 'en',
}: {
  onRequireAuth: () => void;
  appLang?: AppLanguage;
}) {
  const copy = getPageCopy(appLang).bhajan;
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [activeTrack, setActiveTrack] = useState<AudioTrack | null>(null);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const listenStartRef = useRef<number | null>(null);

  useEffect(() => {
    webApi
      .getAudioTracks({ category: category || undefined, q: search.trim() || undefined })
      .then(setTracks)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load audio'));
  }, [category, search]);

  useEffect(() => {
    if (getWebToken()) {
      webApi
        .getFavorites()
        .then((favs) => setFavorites(new Set(favs.map((f) => f.id))))
        .catch(() => {});
    }
  }, []);

  async function flushListening() {
    if (!activeTrack || !listenStartRef.current || !getWebToken()) return;
    const elapsedSec = Math.round((Date.now() - listenStartRef.current) / 1000);
    const startIso = new Date(listenStartRef.current).toISOString();
    listenStartRef.current = null;
    if (elapsedSec >= 5) {
      await webApi
        .recordListeningSession({
          bhajanId: activeTrack.id,
          durationSeconds: elapsedSec,
          startedAt: startIso,
          endedAt: new Date().toISOString(),
        })
        .catch(() => {});
    }
  }

  async function handlePlay(track: AudioTrack) {
    setError(null);
    await flushListening();
    try {
      const { streamUrl: url } = await webApi.getAudioStreamUrl(track.id);
      setActiveTrack(track);
      setStreamUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to stream audio');
    }
  }

  async function handleToggleFavorite(id: string) {
    if (!getWebToken()) {
      onRequireAuth();
      return;
    }
    try {
      const { favorited } = await webApi.toggleFavorite(id);
      setFavorites((prev) => {
        const next = new Set(prev);
        if (favorited) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update favorite');
    }
  }

  return (
    <>
      <h1 style={{ marginTop: 0 }}>{copy.title}</h1>
      {error && <div className="error">{error}</div>}

      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <input
          style={{ flex: 1, minWidth: 220 }}
          placeholder={copy.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {['', 'Aarti', 'Bhajan', 'Mantra'].map((cat) => {
          const catLabel =
            cat === ''
              ? copy.all
              : cat === 'Aarti'
                ? copy.aarti
                : cat === 'Bhajan'
                  ? copy.bhajan
                  : copy.mantra;
          return (
            <button
              key={cat || 'all'}
              className={`chip ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {catLabel}
            </button>
          );
        })}
      </div>

      {activeTrack && streamUrl && (
        <div className="card" style={{ borderColor: 'var(--saffron)', borderWidth: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <strong style={{ color: 'var(--maroon)' }}>Now Playing: {activeTrack.title}</strong>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {activeTrack.category} • {activeTrack.artist || 'Satsang'}
              </div>
            </div>
            <a className="btn btn-secondary" href={streamUrl} download={`${activeTrack.title}.mp3`}>
              Download MP3
            </a>
          </div>
          <audio
            controls
            autoPlay
            src={streamUrl}
            style={{ width: '100%' }}
            onPlay={() => {
              listenStartRef.current = Date.now();
            }}
            onPause={() => {
              flushListening();
            }}
            onEnded={() => {
              flushListening();
            }}
          />
        </div>
      )}

      <div className="grid">
        {tracks.map((tr) => {
          const isFav = favorites.has(tr.id);
          return (
            <div className="card" key={tr.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ color: 'var(--maroon)' }}>{tr.title}</strong>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '4px 9px' }}
                  onClick={() => handleToggleFavorite(tr.id)}
                >
                  {isFav ? '♥' : '♡'}
                </button>
              </div>
              <div style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 600, marginTop: 4 }}>
                {tr.category} • {tr.language}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{tr.artist}</div>
              <button className="btn" style={{ marginTop: 10 }} onClick={() => handlePlay(tr)}>
                {copy.playAudio}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
