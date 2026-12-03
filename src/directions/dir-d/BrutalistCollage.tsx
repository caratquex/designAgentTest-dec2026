import { useEffect, useRef } from 'react';

/**
 * Chunky 1-bit pixel-dithered bitmap canvas (Marathon poster energy):
 * quantizes live interference waves into 8x8px B&W + Cobalt/Mint/Magenta pixels.
 */
export function PixelDitherBackdrop({
  promptText,
  paused,
  drumShift,
  className = '',
}: {
  promptText: string;
  paused: boolean;
  drumShift: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = useRef({ promptText, paused, drumShift });
  targetRef.current = { promptText, paused, drumShift };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;
    let isOffscreen = false;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTs = performance.now();
    let time = 1.2;

    let seed = 0;
    for (let i = 0; i < (targetRef.current.promptText || 'BRIK').length; i++) {
      seed = (seed * 31 + targetRef.current.promptText.charCodeAt(i)) % 997;
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(120, Math.round(rect.height));
      canvas.width = width;
      canvas.height = height;
    };

    const drawFrame = () => {
      if (width === 0 || height === 0) return;
      const ds = targetRef.current.drumShift;
      ctx.clearRect(0, 0, width, height);

      const cell = 9;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const cx = cols * 0.48;
      const cy = rows * 0.42;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dx = (c - cx) / Math.max(1, cols * 0.34);
          const dy = (r - cy) / Math.max(1, rows * 0.36);
          const dist = Math.hypot(dx, dy);

          const wave =
            Math.sin(dist * 7.5 - time * 1.1 + seed * 0.02) * 0.45 +
            Math.cos(dx * 5.2 + dy * 4.8 + time * 0.7) * 0.35 +
            Math.sin((c ^ r) * 0.45) * 0.2;

          // Bayer-like 2x2 threshold
          const bayer = ((c & 1) * 2 + (r & 1)) * 0.22 - 0.33;
          if (wave + bayer > 0.14) {
            ctx.fillStyle =
              wave > 0.62 && (c + r) % 7 === 0
                ? '#2346FF'
                : dist < 0.55
                  ? 'rgba(13, 14, 18, 0.78)'
                  : 'rgba(13, 14, 18, 0.22)';
            ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
          } else if (wave < -0.52 && (c * 3 + r) % 11 === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
            ctx.fillRect(c * cell + (ds > 4 ? 2 : 0), r * cell, cell - 1, cell - 1);
          }
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      if (!targetRef.current.paused && !reducedMotion && !isOffscreen) {
        time += dt;
        drawFrame();
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const syncLoop = () => {
      const active = !targetRef.current.paused && !reducedMotion && !isOffscreen;
      if (active && !rafId) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!active) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        drawFrame();
      }
    };

    const onReduceChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncLoop();
    };

    resize();
    drawFrame();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      drawFrame();
    });
    resizeObserver.observe(canvas);

    const visObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isOffscreen = !entry.isIntersecting;
        }
        syncLoop();
      },
      { threshold: 0.01 }
    );
    visObserver.observe(canvas);

    mediaQuery.addEventListener('change', onReduceChange);
    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObserver.disconnect();
      mediaQuery.removeEventListener('change', onReduceChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full select-none ${className}`}
    />
  );
}

/**
 * Per-character colliding ransom/brutalist typography (spiral zine energy):
 * mixes Silkscreen pixel, italic Bodoni Moda serif, DotGothic16, and Host Grotesk per glyph.
 */
export function RansomCollageWord({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const styles = [
    { font: 'var(--font-dir-d-block)', cls: 'bg-[#0D0E12] text-[#DAFF3E] px-1.5 -translate-y-1' },
    { font: 'var(--font-dir-d-serif)', cls: 'italic font-bold text-[#0D0E12] scale-125 inline-block' },
    { font: 'var(--font-dir-d-pixel)', cls: 'bg-[#DAFF3E] text-[#2346FF] px-1 translate-y-1.5' },
    { font: 'var(--font-dir-d-display)', cls: 'font-black text-[#FAF9F5] bg-[#FF1E7A] px-1.5 -rotate-3 inline-block' },
    { font: 'var(--font-dir-d-mono)', cls: 'text-[#0D0E12] underline decoration-[#2346FF] decoration-4' },
  ] as const;

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-0.5 select-none ${className}`}>
      {Array.from(text).map((ch, idx) => {
        if (ch === ' ') return <span key={idx} className="w-4" />;
        const st = styles[idx % styles.length];
        return (
          <span
            key={idx}
            className={st.cls}
            style={{ fontFamily: st.font }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
}

/**
 * 1-bit pixel wireframe icons (globe & balance scale) inspired by the spiral zine collage.
 */
export function PixelGlobeIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={`shape-rendering-crisp ${className}`}
    >
      <path d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1zm1 1v1H4v1H3v2H2v4h1v2h1v1h2v1h4v-1h2v-1h1v-2h1V6h-1V4h-1V3h-2V2H6z" />
      <rect x="7" y="2" width="2" height="12" />
      <rect x="2" y="7" width="12" height="2" />
      <rect x="4" y="4" width="8" height="1" />
      <rect x="4" y="11" width="8" height="1" />
    </svg>
  );
}

export function PixelScaleIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shape-rendering-crisp ${className}`}
    >
      <rect x="9" y="2" width="2" height="15" />
      <rect x="6" y="17" width="8" height="2" />
      <rect x="3" y="4" width="14" height="2" />
      <rect x="3" y="6" width="1" height="4" />
      <rect x="5" y="6" width="1" height="4" />
      <rect x="2" y="10" width="5" height="2" />
      <rect x="14" y="6" width="1" height="4" />
      <rect x="16" y="6" width="1" height="4" />
      <rect x="13" y="10" width="5" height="2" />
    </svg>
  );
}

export function NumberedZineColumn({
  start,
  count,
  className = '',
}: {
  start: number;
  count: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex flex-col gap-0.5 font-[family-name:var(--font-dir-d-mono)] text-[10px] leading-tight tabular-nums select-none ${className}`}
    >
      {Array.from({ length: count }).map((_, idx) => {
        const num = (start + idx).toString().padStart(2, '0');
        const mode = (start + idx) % 5;
        return (
          <span
            key={num}
            className={
              mode === 0
                ? 'bg-[#0D0E12] px-1 text-[#DAFF3E]'
                : mode === 2
                  ? 'bg-[#FF1E7A] px-1 text-[#FAF9F5]'
                  : mode === 4
                    ? 'bg-[#DAFF3E] px-1 font-bold text-[#0D0E12]'
                    : 'px-1 text-[#0D0E12]/70'
            }
          >
            {num}
          </span>
        );
      })}
    </div>
  );
}

export function TelemetrySymbolStrip({
  code = 'BA000077',
  className = '',
}: {
  code?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-center gap-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] font-bold tracking-[0.12em] uppercase select-none ${className}`}
    >
      <span>· × ◉ × ○ ×</span>
      <span className="dird-barcode inline-block h-3 w-16 bg-current/15" />
      <span>× ○</span>
      <span className="bg-[#0D0E12] px-1.5 py-0.5 text-[#DAFF3E]">{code}</span>
    </div>
  );
}
