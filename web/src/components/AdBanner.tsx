import React, { useEffect, useRef } from 'react';

interface AdBannerProps {
  isPremium?: boolean;
  slot?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export function AdBanner({ isPremium, slot }: AdBannerProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (isPremium || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore ad-blocker or script-not-ready errors
    }
  }, [isPremium]);

  if (isPremium) return null;

  return (
    <div
      style={{
        margin: '18px 0',
        padding: '10px 12px',
        borderRadius: 12,
        border: '1px solid var(--border)',
        background: 'rgba(255, 249, 239, 0.6)',
        textAlign: 'center',
        overflow: 'hidden',
      }}
    >
      <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: 0.6, marginBottom: 4 }}>
        SPONSORED
      </div>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: 60 }}
        data-ad-client="ca-pub-4092338212854824"
        {...(slot ? { 'data-ad-slot': slot } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
