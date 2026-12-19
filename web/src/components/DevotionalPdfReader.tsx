import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.v2.mjs';

export type ReaderTheme = 'cream' | 'sepia' | 'dark';
export type TtsPreset = 'satsang_male' | 'satsang_female' | 'english_calm';

interface DevotionalPdfReaderProps {
  pdfUrl: string;
  currentPage: number;
  onPageChange: (page: number) => void;
  onTotalPages?: (total: number) => void;
  theme: ReaderTheme;
  onThemeChange: (theme: ReaderTheme) => void;
  onBookmarkPage: () => void;
  onSelectTextAction: (text: string, action: 'explain' | 'translate' | 'highlight' | 'copy') => void;
}

export function DevotionalPdfReader({
  pdfUrl,
  currentPage,
  onPageChange,
  onTotalPages,
  theme,
  onThemeChange,
  onBookmarkPage,
  onSelectTextAction,
}: DevotionalPdfReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [zoom, setZoom] = useState(1.2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageText, setPageText] = useState('');
  const [selectedSnippet, setSelectedSnippet] = useState('');
  const [showTextView, setShowTextView] = useState(false);
  const [voicePreset, setVoicePreset] = useState<TtsPreset>('satsang_male');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);

  // Stop audio on page change or unmount
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [currentPage, pdfUrl]);

  function handleStopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }

  function handleTogglePlayPause() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  async function handleListenPage() {
    const textToSpeak = (selectedSnippet || pageText).trim();
    if (!textToSpeak) return;
    setAudioLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSpeak.slice(0, 3800), preset: voicePreset }),
      });
      if (!res.ok) throw new Error('Audio synthesis failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to play satsang voice');
    } finally {
      setAudioLoading(false);
    }
  }

  // Load PDF document
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPdfDoc(null);

    const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
    loadingTask.promise
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        onTotalPages?.(doc.numPages);
        if (currentPage > doc.numPages) {
          onPageChange(1);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load PDF');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      loadingTask.destroy().catch(() => {});
    };
  }, [pdfUrl]);

  // Render current page to high-DPI canvas & extract selectable text
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    pdfDoc.getPage(safePage).then(async (page) => {
      if (cancelled || !canvasRef.current) return;
      const dpr = window.devicePixelRatio || 1;
      const viewport = page.getViewport({ scale: zoom });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderTask = page.render({ canvasContext: ctx, viewport, canvas });
      await renderTask.promise;

      const textContent = await page.getTextContent();
      if (cancelled) return;
      const items = (textContent.items as Array<{
        str?: string;
        transform?: number[];
        width?: number;
        hasEOL?: boolean;
      }>).filter(
        (it): it is { str: string; transform: number[]; width: number; hasEOL: boolean } =>
          typeof it.str === 'string' && Array.isArray(it.transform),
      );
      let extracted = '';
      let prevX = 0;
      let prevY = 0;
      let prevW = 0;
      let hasPrev = false;

      for (const item of items) {
        const x = item.transform[4] ?? 0;
        const y = item.transform[5] ?? 0;
        const fontSize = Math.abs(item.transform[0] || item.transform[3] || 12);

        if (hasPrev) {
          if (Math.abs(y - prevY) > fontSize * 0.45) {
            extracted += '\n';
          } else {
            const gap = x - (prevX + prevW);
            if (gap > fontSize * 0.18 && !extracted.endsWith(' ') && !item.str.startsWith(' ')) {
              extracted += ' ';
            }
          }
        }

        extracted += item.str;
        if (item.hasEOL) {
          extracted += '\n';
          hasPrev = false;
        } else {
          prevX = x;
          prevY = y;
          prevW = item.width ?? 0;
          hasPrev = true;
        }
      }

      setPageText(
        extracted
          .replace(/\u25CC/g, '')
          .replace(/\s+([\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963])/g, '$1')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{3,}/g, '\n\n')
          .trim(),
      );
    }).catch(() => {});

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, currentPage, totalPages, zoom]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') onPageChange(Math.max(1, currentPage - 1));
      if (e.key === 'ArrowRight') onPageChange(Math.min(totalPages, currentPage + 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentPage, totalPages, onPageChange]);

  const progressPct = Math.round((currentPage / Math.max(1, totalPages)) * 100);

  function captureSelection() {
    const sel = window.getSelection()?.toString().trim();
    if (sel) {
      setSelectedSnippet(sel);
    }
  }

  return (
    <div className={`devotional-reader theme-${theme}`}>
      {/* Progress Bar */}
      <div className="reader-progress-track">
        <div className="reader-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Creative Book Toolbar */}
      <div className="reader-toolbar">
        <div className="reader-toolbar-group">
          <button
            className="btn btn-secondary"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          >
            ◀ Prev
          </button>
          <span className="reader-page-pill">
            Page {currentPage} / {totalPages}
          </span>
          <button
            className="btn btn-secondary"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          >
            Next ▶
          </button>
        </div>

        <div className="reader-toolbar-group">
          <button className="btn btn-secondary" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}>
            A-
          </button>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{Math.round(zoom * 100)}%</span>
          <button className="btn btn-secondary" onClick={() => setZoom((z) => Math.min(2.0, +(z + 0.15).toFixed(2)))}>
            A+
          </button>
        </div>

        <div className="reader-toolbar-group">
          <button
            className={`theme-dot dot-cream ${theme === 'cream' ? 'active' : ''}`}
            title="Cream Paper"
            onClick={() => onThemeChange('cream')}
          />
          <button
            className={`theme-dot dot-sepia ${theme === 'sepia' ? 'active' : ''}`}
            title="Warm Sepia"
            onClick={() => onThemeChange('sepia')}
          />
          <button
            className={`theme-dot dot-dark ${theme === 'dark' ? 'active' : ''}`}
            title="Night Mode"
            onClick={() => onThemeChange('dark')}
          />
          <button className="btn btn-secondary" onClick={() => setShowTextView((v) => !v)}>
            {showTextView ? 'Book View' : 'Text Mode'}
          </button>
          <button className="btn" onClick={onBookmarkPage}>
            🔖 Bookmark
          </button>
        </div>
      </div>

      {/* Contextual Action Bar */}
      <div className="reader-context-bar">
        <span style={{ fontSize: 12, opacity: 0.8 }}>
          {selectedSnippet ? `Selected: "${selectedSnippet.slice(0, 48)}..."` : 'Quick Actions for this page:'}
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            className="context-pill"
            onClick={() => onSelectTextAction(selectedSnippet || pageText, 'explain')}
          >
            ✨ Explain Simply
          </button>
          <button
            className="context-pill"
            onClick={() => onSelectTextAction(selectedSnippet || pageText, 'translate')}
          >
            🌐 Translate
          </button>
          <button
            className="context-pill"
            onClick={() => onSelectTextAction(selectedSnippet || pageText, 'highlight')}
          >
            🖍 Highlight
          </button>
          <button
            className="context-pill"
            onClick={() => onSelectTextAction(selectedSnippet || pageText, 'copy')}
          >
            📋 Copy
          </button>
          <select
            value={voicePreset}
            onChange={(e) => setVoicePreset(e.target.value as TtsPreset)}
            style={{
              width: 'auto',
              padding: '4px 10px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              border: '1px solid var(--border)',
            }}
          >
            <option value="satsang_male">🎙 मधुर (Satsang Male)</option>
            <option value="satsang_female">🎙 स्वरा (Satsang Female)</option>
            <option value="english_calm">🎙 Neerja (English)</option>
          </select>
          {!audioUrl ? (
            <button
              className="context-pill"
              disabled={audioLoading || (!selectedSnippet && !pageText)}
              onClick={handleListenPage}
            >
              {audioLoading ? '⏳ Preparing...' : '▶ Start Voice'}
            </button>
          ) : (
            <>
              <button className="context-pill" onClick={handleTogglePlayPause}>
                {isPlaying ? '⏸ Pause' : '▶ Start'}
              </button>
              <button className="context-pill" onClick={handleStopAudio}>
                ⏹ Stop
              </button>
            </>
          )}
        </div>
      </div>

      {audioUrl && (
        <div
          style={{
            padding: '8px 14px',
            background: 'rgba(229, 138, 36, 0.14)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--maroon)' }}>
            ॐ Satsang Audio (Page {currentPage}):
          </span>
          <audio
            ref={audioRef}
            controls
            autoPlay
            src={audioUrl}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            style={{ flex: 1, minWidth: 200, height: 34 }}
          />
          <button type="button" className="btn btn-secondary" onClick={handleTogglePlayPause}>
            {isPlaying ? '⏸ Pause' : '▶ Start'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleStopAudio}>
            ⏹ Stop
          </button>
        </div>
      )}

      {/* Sacred Book Stage */}
      <div className="reader-stage" onMouseUp={captureSelection}>
        {loading && <div className="reader-status">Opening sacred text...</div>}
        {error && <div className="error">{error}</div>}
        {!loading && !error && showTextView && (
          <div className="reader-text-card">
            <div className="reader-ornament">ॐ</div>
            <p className="reader-extracted-text">{pageText || 'No selectable text on this page.'}</p>
          </div>
        )}
        <div
          className="reader-page-frame"
          style={{ display: !loading && !error && !showTextView ? 'block' : 'none' }}
        >
          <canvas ref={canvasRef} className="reader-canvas" />
        </div>
      </div>
    </div>
  );
}
