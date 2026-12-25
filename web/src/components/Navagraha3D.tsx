import React, { useEffect, useRef, useState } from 'react';

interface GrahaInfo {
  id: string;
  name: string;
  hiName: string;
  color: string;
  accent: string;
  radius: number;
  orbit: number;
  speed: number;
  hasRing?: boolean;
  day: string;
  mantra: string;
  significance: string;
}

const GRAHAS: GrahaInfo[] = [
  {
    id: 'surya',
    name: 'Sun (Surya)',
    hiName: 'सूर्य देव',
    color: '#F59E0B',
    accent: '#FEF08A',
    radius: 26,
    orbit: 0,
    speed: 0,
    day: 'Sunday (रविवार)',
    mantra: 'ॐ घृणि सूर्याय नमः',
    significance: 'Atma, father, authority, vitality, and career leadership.',
  },
  {
    id: 'budha',
    name: 'Mercury (Budha)',
    hiName: 'बुध ग्रह',
    color: '#10B981',
    accent: '#A7F3D0',
    radius: 7,
    orbit: 54,
    speed: 1.9,
    day: 'Wednesday (बुधवार)',
    mantra: 'ॐ बुं बुधाय नमः',
    significance: 'Intelligence, speech, business, mathematics, and communication.',
  },
  {
    id: 'shukra',
    name: 'Venus (Shukra)',
    hiName: 'शुक्र ग्रह',
    color: '#F472B6',
    accent: '#FBCFE8',
    radius: 10,
    orbit: 82,
    speed: 1.4,
    day: 'Friday (शुक्रवार)',
    mantra: 'ॐ शुं शुक्राय नमः',
    significance: 'Love, marriage, luxury, arts, beauty, and harmony.',
  },
  {
    id: 'earth',
    name: 'Earth & Moon (Prithvi / Chandra)',
    hiName: 'पृथ्वी एवं चंद्रमा',
    color: '#2563EB',
    accent: '#93C5FD',
    radius: 11,
    orbit: 114,
    speed: 1.0,
    day: 'Monday (सोमवार - Chandra)',
    mantra: 'ॐ सों सोमाय नमः',
    significance: 'Prithvi (our locus) + Chandra (Mind, emotions, mother, peace).',
  },
  {
    id: 'mangal',
    name: 'Mars (Mangal)',
    hiName: 'मंगल ग्रह',
    color: '#EF4444',
    accent: '#FCA5A5',
    radius: 9,
    orbit: 148,
    speed: 0.78,
    day: 'Tuesday (मंगलवार)',
    mantra: 'ॐ अं अंगारकाय नमः',
    significance: 'Courage, energy, land/property, willpower, and protection.',
  },
  {
    id: 'guru',
    name: 'Jupiter (Guru)',
    hiName: 'बृहस्पति (गुरु)',
    color: '#D97706',
    accent: '#FDE68A',
    radius: 16,
    orbit: 188,
    speed: 0.45,
    day: 'Thursday (गुरुवार)',
    mantra: 'ॐ बृं बृहस्पतये नमः',
    significance: 'Wisdom, dharma, wealth, children, higher knowledge, and grace.',
  },
  {
    id: 'shani',
    name: 'Saturn (Shani)',
    hiName: 'शनि देव',
    color: '#6366F1',
    accent: '#C7D2FE',
    radius: 14,
    orbit: 232,
    speed: 0.28,
    hasRing: true,
    day: 'Saturday (शनिवार)',
    mantra: 'ॐ शं शनैश्चराय नमः',
    significance: 'Karma, discipline, justice, longevity, and steady success.',
  },
  {
    id: 'rahu',
    name: 'Rahu (North Node)',
    hiName: 'राहु (छाया ग्रह)',
    color: '#64748B',
    accent: '#CBD5E1',
    radius: 8,
    orbit: 266,
    speed: -0.35,
    day: 'Shadow Node',
    mantra: 'ॐ रां राहवे नमः',
    significance: 'Ambition, foreign/tech breakthroughs, sudden rise, and desires.',
  },
  {
    id: 'ketu',
    name: 'Ketu (South Node)',
    hiName: 'केतु (छाया ग्रह)',
    color: '#92400E',
    accent: '#FCD34D',
    radius: 8,
    orbit: 266,
    speed: -0.35,
    day: 'Shadow Node',
    mantra: 'ॐ कें केतवे नमः',
    significance: 'Moksha, spirituality, intuition, research, and detachment.',
  },
];

export function Navagraha3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selected, setSelected] = useState<GrahaInfo>(GRAHAS[3]); // Earth & Moon default
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState(1);

  const rotRef = useRef({ rx: 0.42, ry: 0.35 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const timeRef = useRef(0);
  const pausedRef = useRef(paused);
  const zoomRef = useRef(zoom);
  const selectedIdRef = useRef(selected.id);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    selectedIdRef.current = selected.id;
  }, [selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars = Array.from({ length: 130 }, (_, i) => ({
      x: ((i * 73) % 1000) / 1000,
      y: ((i * 137) % 1000) / 1000,
      r: (i % 3 === 0 ? 1.5 : 0.8),
      a: 0.35 + ((i * 19) % 60) / 100,
    }));

    let rafId = 0;

    function project3D(x: number, y: number, z: number, cx: number, cy: number, scale: number) {
      const { rx, ry } = rotRef.current;
      // Rotate around Y
      const x1 = x * Math.cos(ry) - z * Math.sin(ry);
      const z1 = x * Math.sin(ry) + z * Math.cos(ry);
      // Rotate around X
      const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
      const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
      const fov = 720;
      const depth = Math.max(120, fov + z2);
      const factor = (fov / depth) * scale;
      return {
        sx: cx + x1 * factor,
        sy: cy + y2 * factor,
        z: z2,
        factor,
      };
    }

    function draw() {
      if (!canvas || !ctx) return;
      if (!pausedRef.current) {
        timeRef.current += 0.012;
      }

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 620 * zoomRef.current;

      // Deep space cosmic background
      const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.7);
      bg.addColorStop(0, '#221528');
      bg.addColorStop(0.55, '#120D1A');
      bg.addColorStop(1, '#08060E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        ctx.fillStyle = `rgba(255, 249, 239, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw 3D orbit rings
      for (const g of GRAHAS) {
        if (g.orbit === 0 || g.id === 'ketu') continue;
        ctx.strokeStyle =
          g.id === selectedIdRef.current ? 'rgba(229, 138, 36, 0.75)' : 'rgba(199, 154, 66, 0.22)';
        ctx.lineWidth = g.id === selectedIdRef.current ? 1.6 : 1;
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const ang = (i / steps) * Math.PI * 2;
          const p = project3D(Math.cos(ang) * g.orbit, 0, Math.sin(ang) * g.orbit, cx, cy, scale);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Compute planet 3D coordinates & sort back-to-front
      const renderables: Array<{
        g: GrahaInfo;
        sx: number;
        sy: number;
        z: number;
        r: number;
        moon?: { sx: number; sy: number; z: number; r: number };
      }> = [];

      for (let i = 0; i < GRAHAS.length; i++) {
        const g = GRAHAS[i];
        const angle = g.id === 'ketu'
          ? timeRef.current * Math.abs(g.speed) * -1 + Math.PI
          : timeRef.current * g.speed + i * 0.9;
        const px = g.orbit === 0 ? 0 : Math.cos(angle) * g.orbit;
        const pz = g.orbit === 0 ? 0 : Math.sin(angle) * g.orbit;
        const proj = project3D(px, 0, pz, cx, cy, scale);

        let moonProj: { sx: number; sy: number; z: number; r: number } | undefined;
        if (g.id === 'earth') {
          const mAngle = timeRef.current * 4.5;
          const mp = project3D(
            px + Math.cos(mAngle) * 20,
            Math.sin(mAngle) * 4,
            pz + Math.sin(mAngle) * 20,
            cx,
            cy,
            scale,
          );
          moonProj = { sx: mp.sx, sy: mp.sy, z: mp.z, r: Math.max(2.5, 3.8 * mp.factor) };
        }

        renderables.push({
          g,
          sx: proj.sx,
          sy: proj.sy,
          z: proj.z,
          r: Math.max(4, g.radius * proj.factor),
          moon: moonProj,
        });
      }

      renderables.sort((a, b) => b.z - a.z);

      for (const item of renderables) {
        const { g, sx, sy, r } = item;
        const isSel = g.id === selectedIdRef.current;

        if (g.id === 'surya') {
          const glow = ctx.createRadialGradient(sx, sy, r * 0.3, sx, sy, r * 2.1);
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          glow.addColorStop(0.5, 'rgba(245, 158, 11, 0.45)');
          glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        if (g.hasRing) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(-0.35);
          ctx.strokeStyle = 'rgba(199, 210, 254, 0.72)';
          ctx.lineWidth = Math.max(2, r * 0.24);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.9, r * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const sphere = ctx.createRadialGradient(sx - r * 0.35, sy - r * 0.35, r * 0.15, sx, sy, r);
        sphere.addColorStop(0, g.accent);
        sphere.addColorStop(0.7, g.color);
        sphere.addColorStop(1, '#0F172A');

        ctx.fillStyle = sphere;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();

        if (isSel) {
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, r + 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (item.moon) {
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.arc(item.moon.sx, item.moon.sy, item.moon.r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isSel ? '#FEF08A' : 'rgba(255, 249, 239, 0.82)';
        ctx.font = `${isSel ? '700' : '500'} 11px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(g.hiName, sx, sy + r + 13);
      }

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    rotRef.current.ry += dx * 0.008;
    rotRef.current.rx = Math.max(-1.3, Math.min(1.3, rotRef.current.rx + dy * 0.008));
  }

  function onPointerUp() {
    dragRef.current.active = false;
  }

  return (
    <div className="reader-layout">
      <div className="card" style={{ padding: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong style={{ color: 'var(--maroon)' }}>🪐 Interactive 3D Navagraha, Earth &amp; Moon</strong>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Drag anywhere to rotate 360° • Click any Graha on the right to inspect
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.15).toFixed(2)))}>
              −
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setZoom((z) => Math.min(1.7, +(z + 0.15).toFixed(2)))}>
              +
            </button>
            <button type="button" className="btn" onClick={() => setPaused((p) => !p)}>
              {paused ? '▶ Orbit' : '⏸ Pause'}
            </button>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={680}
          height={440}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: 12,
            cursor: 'grab',
            touchAction: 'none',
            border: '1px solid var(--gold)',
          }}
        />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>Select Graha / Planet</h3>
        <div className="chips">
          {GRAHAS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`chip ${selected.id === g.id ? 'active' : ''}`}
              onClick={() => setSelected(g)}
            >
              {g.hiName}
            </button>
          ))}
        </div>

        <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255, 249, 239, 0.85)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--maroon)' }}>
            {selected.hiName} — {selected.name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--saffron)', fontWeight: 700, marginTop: 4 }}>
            {selected.day}
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, margin: '10px 0' }}>{selected.significance}</p>
          <div style={{ padding: 10, borderRadius: 8, background: '#fff', border: '1px solid var(--border)', fontSize: 13 }}>
            <strong>Beej / Shanti Mantra:</strong>
            <div style={{ color: 'var(--maroon)', fontWeight: 700, marginTop: 4 }}>{selected.mantra}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
