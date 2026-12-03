import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { VisualMode } from '../../data/brikContent';

export type DirDVisualMode = VisualMode | 'moire-torus';

export interface OverprintPalette {
  bg: string;
  plateA: string;
  plateB: string;
  plateC: string;
  dark?: boolean;
}

const RAMP = [' ', '.', ':', ';', '*', '+', 'v', 'x', 'X', '0', '#'] as const;
const FIELD_CHARS = [' ', '.', ':', '-', '+', '*', 'x', '#', '@', '░', '▒'] as const;

function hash2d(ix: number, iy: number, seed: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function promptSeed(text: string): number {
  let s = 0;
  for (let i = 0; i < text.length; i++) {
    s = (s * 31 + text.charCodeAt(i)) % 997;
  }
  return s;
}

interface GlyphItem {
  x: number;
  y: number;
  ch: string;
  alpha: number;
  size: number;
  plate: 0 | 1 | 2;
}

interface FrameParams {
  w: number;
  h: number;
  time: number;
  mode: DirDVisualMode;
  density: number;
  lightAngle: number;
  pointerX: number;
  pointerY: number;
  mouseReactive: boolean;
  soundReactive: boolean;
  promptText: string;
}

function computeOverprintGlyphs(p: FrameParams): GlyphItem[] {
  const { w, h, time, mode, density, lightAngle, pointerX, pointerY, mouseReactive, soundReactive, promptText } = p;
  const seed = promptSeed(promptText || 'brik');
  const densityNorm = Math.max(0.3, Math.min(1, density / 100));
  const rad = (lightAngle * Math.PI) / 180;
  const mx = mouseReactive ? pointerX * 0.45 : 0;
  const my = mouseReactive ? pointerY * 0.45 : 0;
  const pulse = soundReactive ? 1 + 0.13 * Math.sin(time * 4.8) : 1;
  const items: GlyphItem[] = [];

  if (mode === 'ascii-sphere') {
    const r = Math.min(w, h) * 0.37 * pulse;
    const stepX = Math.max(6, 13 - densityNorm * 6.2);
    const stepY = stepX * 1.24;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const lx = Math.cos(rad) * 0.72 + mx;
    const ly = Math.sin(rad) * 0.62 + my;
    const lz = 0.74;
    const lLen = Math.hypot(lx, ly, lz) || 1;
    const nlx = lx / lLen;
    const nly = ly / lLen;
    const nlz = lz / lLen;

    const cols = Math.floor(r / stepX);
    const rows = Math.floor(r / stepY);
    const rot = time * 0.55;

    for (let row = -rows; row <= rows; row++) {
      const ny = (row * stepY) / r;
      for (let col = -cols; col <= cols; col++) {
        const nx = (col * stepX) / r;
        const d2 = nx * nx + ny * ny;
        if (d2 > 0.985) continue;

        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const dot = nx * nlx + ny * nly + nz * nlz;
        const lon = Math.atan2(nx, nz) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const band = 0.07 * Math.sin(lon * 6 + lat * 4 + seed * 0.03);
        const limb = Math.pow(1 - nz, 1.35) * 0.16;
        const shade = Math.max(0.05, Math.min(0.99, 0.76 - dot * 0.62 + limb + band));
        const dither = (hash2d(col + 40, row + 40, seed) - 0.5) * 0.11;
        const tone = Math.max(0.04, Math.min(0.99, shade + dither));
        const idx = Math.min(RAMP.length - 1, Math.max(0, Math.floor(tone * RAMP.length)));
        const ch = RAMP[idx];
        if (ch === ' ') continue;

        const plate: 0 | 1 | 2 = dot > 0.72 && tone > 0.24 ? 2 : band > 0.025 || tone < 0.42 ? 1 : 0;
        items.push({
          x: cx + col * stepX,
          y: cy + row * stepY,
          ch,
          alpha: 0.48 + tone * 0.52,
          size: stepX * 1.18,
          plate,
        });
      }
    }
    return items;
  }

  if (mode === 'column-relief') {
    const bandDefs = [
      { pos: 0.07, w: 3, h: 0.36, yShift: 0.06 },
      { pos: 0.15, w: 4, h: 0.64, yShift: -0.05 },
      { pos: 0.23, w: 3, h: 0.52, yShift: 0.11 },
      { pos: 0.32, w: 5, h: 0.88, yShift: -0.04 },
      { pos: 0.41, w: 4, h: 0.72, yShift: 0.08 },
      { pos: 0.50, w: 6, h: 0.94, yShift: -0.02 },
      { pos: 0.59, w: 4, h: 0.68, yShift: -0.09 },
      { pos: 0.68, w: 5, h: 0.84, yShift: 0.05 },
      { pos: 0.77, w: 3, h: 0.56, yShift: -0.06 },
      { pos: 0.85, w: 4, h: 0.76, yShift: 0.04 },
      { pos: 0.93, w: 3, h: 0.42, yShift: -0.03 },
    ];
    const stepX = Math.max(6, 12.2 - densityNorm * 5.6);
    const stepY = stepX * 1.18;
    const areaW = w * 0.86;
    const startX = w * 0.07;
    const maxH = h * 0.76;

    for (let b = 0; b < bandDefs.length; b++) {
      const colDef = bandDefs[b];
      const waveH = 1 + 0.14 * Math.sin(time * 1.8 + b * 0.7 + mx * 3);
      const bh = colDef.h * maxH * waveH * pulse;
      const rows = Math.max(4, Math.floor(bh / stepY));
      const bx = startX + colDef.pos * areaW;
      const byCenter = h * 0.5 + (colDef.yShift + my * 0.12) * maxH;

      for (let r = -Math.floor(rows / 2); r <= Math.floor(rows / 2); r++) {
        const vNorm = Math.abs(r) / Math.max(1, rows / 2);
        const py = byCenter + r * stepY;
        for (let c = 0; c < colDef.w; c++) {
          const px = bx + (c - colDef.w * 0.5) * stepX;
          const hNorm = colDef.w > 1 ? Math.abs(c / (colDef.w - 1) - 0.5) * 2 : 0;
          const env = (1 - vNorm * 0.72) * (1 - hNorm * 0.32);
          const harmonic = 0.52 + 0.22 * Math.sin(r * 0.45 + b * 1.1 + time * 1.4 + rad);
          const dither = (hash2d(c + b * 19, r + 90, seed) - 0.5) * 0.14;
          const tone = Math.max(0.05, Math.min(0.98, env * harmonic + 0.2 + dither));
          const idx = Math.min(RAMP.length - 1, Math.max(0, Math.floor(tone * RAMP.length)));
          const ch = RAMP[idx];
          if (ch === ' ') continue;

          const plate: 0 | 1 | 2 =
            b === 5 || (Math.abs(r) <= 1 && b % 2 === 1) ? 2 : b % 3 === 1 ? 1 : 0;
          items.push({
            x: px,
            y: py,
            ch,
            alpha: 0.45 + tone * 0.55,
            size: stepX * 1.12,
            plate,
          });
        }
      }
    }
    return items;
  }

  if (mode === 'logo-motion') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.39 * pulse;
    const rings = 4;
    const stepFont = Math.max(9, 13 - densityNorm * 3);

    for (let ring = 1; ring <= rings; ring++) {
      const r = (ring / rings) * maxR;
      const count = Math.round((10 + ring * 9) * (0.65 + densityNorm * 0.55));
      const dir = ring % 2 === 0 ? 1 : -1;
      const phase = time * (0.45 + ring * 0.14) * dir + rad + mx * ring * 0.4;

      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + phase;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        const wave = 0.5 + 0.5 * Math.cos(a * 2 - rad + time * 1.2);
        const idx = Math.min(RAMP.length - 1, Math.max(2, Math.floor(wave * (RAMP.length - 2)) + 2));
        const plate: 0 | 1 | 2 = ring === rings && i % 4 === 0 ? 2 : ring % 2 === 0 ? 1 : 0;
        items.push({
          x: px,
          y: py,
          ch: RAMP[idx],
          alpha: 0.5 + wave * 0.5,
          size: stepFont,
          plate,
        });
      }
    }

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        items.push({
          x: cx + dx * 8,
          y: cy + dy * 9,
          ch: Math.abs(dx) + Math.abs(dy) <= 1 ? '#' : '+',
          alpha: 0.95,
          size: stepFont,
          plate: dx === 0 && dy === 0 ? 2 : 1,
        });
      }
    }
    return items;
  }

  if (mode === 'kinetic-type') {
    const raw = (promptText || 'BRIK LIVE TOOLS').trim().toUpperCase();
    const core = raw.length > 0 ? raw.slice(0, 18) : 'BRIK LIVE TOOLS';
    const label = `${core}   `;
    const rows = Math.max(4, Math.min(8, Math.round(4 + densityNorm * 4)));
    const cols = Math.max(10, Math.min(20, label.length + 2));
    const cellW = (w * 0.84) / cols;
    const cellH = (h * 0.72) / rows;
    const startX = w * 0.08 + cellW * 0.5;
    const startY = h * 0.14 + cellH * 0.5;
    const size = Math.max(10, Math.min(cellW * 0.85, cellH * 0.78));

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = label[(c + r * 2) % label.length];
        if (ch === ' ') continue;
        const shiftX = Math.sin(time * 1.8 + r * 0.7 + mx * 4) * cellW * 0.35;
        const shiftY = Math.cos(time * 1.4 + c * 0.45 + rad + my * 4) * cellH * 0.25 * pulse;
        const intensity = 0.48 + 0.52 * Math.abs(Math.sin(c * 0.4 + r * 0.7 + time));
        const plate: 0 | 1 | 2 = (r + c) % 7 === 0 ? 2 : r % 2 === 1 ? 1 : 0;
        items.push({
          x: startX + c * cellW + shiftX,
          y: startY + r * cellH + shiftY,
          ch,
          alpha: intensity,
          size,
          plate,
        });
      }
    }
    return items;
  }

  if (mode === 'scene-3d') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * 0.34 * pulse;
    const majorR = 1.05;
    const minorR = 0.42;
    const uSteps = Math.round(18 + densityNorm * 16);
    const vSteps = Math.round(10 + densityNorm * 8);
    const rx = 0.62 + my * 0.8 + time * 0.45;
    const ry = 0.45 + mx * 0.9 + time * 0.65;

    const pts: { x: number; y: number; z: number; light: number; u: number; v: number }[] = [];
    for (let iu = 0; iu < uSteps; iu++) {
      const u = (iu / uSteps) * Math.PI * 2;
      for (let iv = 0; iv < vSteps; iv++) {
        const v = (iv / vSteps) * Math.PI * 2;
        const x0 = (majorR + minorR * Math.cos(v)) * Math.cos(u);
        const y0 = (majorR + minorR * Math.cos(v)) * Math.sin(u);
        const z0 = minorR * Math.sin(v);

        const y1 = y0 * Math.cos(rx) - z0 * Math.sin(rx);
        const z1 = y0 * Math.sin(rx) + z0 * Math.cos(rx);
        const x2 = x0 * Math.cos(ry) + z1 * Math.sin(ry);
        const z2 = -x0 * Math.sin(ry) + z1 * Math.cos(ry);

        const depth = 3.2 / (3.2 - z2);
        const light = Math.max(0.1, Math.min(1, 0.55 + (z2 + Math.cos(rad) * x2 * 0.4) * 0.45));
        pts.push({
          x: cx + x2 * scale * depth * 0.88,
          y: cy + y1 * scale * depth * 0.88,
          z: z2,
          light,
          u: iu,
          v: iv,
        });
      }
    }
    pts.sort((a, b) => a.z - b.z);
    const fontSz = Math.max(8, 12.5 - densityNorm * 3.5);
    for (const pt of pts) {
      const idx = Math.min(RAMP.length - 1, Math.max(1, Math.floor(pt.light * RAMP.length)));
      const plate: 0 | 1 | 2 = pt.z > 0.68 && pt.u % 4 === 0 ? 2 : pt.v % 2 === 0 ? 1 : 0;
      items.push({
        x: pt.x,
        y: pt.y,
        ch: RAMP[idx],
        alpha: 0.36 + pt.light * 0.64,
        size: fontSz,
        plate,
      });
    }
    return items;
  }

  if (mode === 'moire-torus') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const baseR = Math.min(w, h) * 0.41 * pulse;
    const ringCount = Math.round(5 + densityNorm * 4);
    const fontSz = Math.max(8, 11.5 - densityNorm * 2.5);

    for (let ring = 1; ring <= ringCount; ring++) {
      const norm = ring / ringCount;
      const rx = baseR * (0.32 + norm * 0.68);
      const ry = rx * (0.62 + 0.25 * Math.sin(time * 0.7 + ring * 0.45 + rad));
      const tilt = time * 0.24 * (ring % 2 === 0 ? 1 : -1) + mx * 0.5;
      const pts = Math.round(24 + ring * 10);

      for (let i = 0; i < pts; i++) {
        const a = (i / pts) * Math.PI * 2 + time * (0.35 + norm * 0.5) * (ring % 2 === 0 ? -1 : 1);
        const lx = Math.cos(a) * rx;
        const ly = Math.sin(a) * ry;
        const px = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const py = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const wave = 0.5 + 0.5 * Math.sin(a * 3 + ring * 1.4 - time * 1.6 + my * 3);
        const idx = Math.min(RAMP.length - 1, Math.max(2, Math.floor(wave * RAMP.length)));
        const plate: 0 | 1 | 2 = ring % 3 === 0 ? 2 : ring % 2 === 0 ? 1 : 0;
        items.push({
          x: px,
          y: py,
          ch: RAMP[idx],
          alpha: 0.45 + wave * 0.55,
          size: fontSz,
          plate,
        });
      }
    }
    return items;
  }

  // 'animated-gallery' — staggered rhythmic multi-tile matrix
  const cols = 5;
  const rows = 3;
  const padX = w * 0.08;
  const padY = h * 0.14;
  const cellW = (w - padX * 2) / cols;
  const cellH = (h - padY * 2) / rows;
  const subStep = Math.max(6.5, 11.5 - densityNorm * 4.2);

  for (let r = 0; r < rows; r++) {
    const rowShift = Math.sin(time * 1.1 + r * 1.4 + mx * 2) * cellW * 0.22;
    for (let c = 0; c < cols; c++) {
      const tx = padX + c * cellW + cellW * 0.12 + rowShift;
      const ty = padY + r * cellH + cellH * 0.12;
      const tw = cellW * 0.76;
      const th = cellH * 0.76;
      const subCols = Math.max(3, Math.floor(tw / subStep));
      const subRows = Math.max(3, Math.floor(th / (subStep * 1.15)));
      const phase = time * 1.6 + c * 0.8 + r * 1.1 + rad;

      for (let sr = 0; sr < subRows; sr++) {
        for (let sc = 0; sc < subCols; sc++) {
          const wave = 0.5 + 0.5 * Math.sin(sc * 0.55 + sr * 0.55 + phase + my * 2);
          const idx = Math.min(RAMP.length - 1, Math.max(1, Math.floor(wave * (RAMP.length - 1))));
          const ch = RAMP[idx];
          if (ch === ' ') continue;
          const plate: 0 | 1 | 2 = (c + r) % 4 === 0 ? 2 : (sr + sc) % 2 === 0 ? 1 : 0;
          items.push({
            x: tx + (sc + 0.5) * subStep,
            y: ty + (sr + 0.5) * subStep * 1.15,
            ch,
            alpha: 0.42 + wave * 0.58,
            size: subStep * 1.05,
            plate,
          });
        }
      }
    }
  }
  return items;
}

export function CobaltFieldCanvas({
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
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastTs = performance.now();
    let time = 0.5;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(120, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawFrame = () => {
      if (width === 0 || height === 0) return;
      const { promptText: pt, drumShift: ds } = targetRef.current;
      const seed = promptSeed(pt || 'brik');
      const scrollPhase = (typeof window !== 'undefined' ? window.scrollY : 0) * 0.0022;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const stepX = 16;
      const stepY = 18;
      const cols = Math.ceil(width / stepX);
      const rows = Math.ceil(height / stepY);
      const cx = width * 0.52;
      const cy = height * 0.5;
      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;

      ctx.font = '500 12px "Martian Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < rows; r++) {
        const y = r * stepY + stepY * 0.5;
        for (let c = 0; c < cols; c++) {
          const x = c * stepX + stepX * 0.5;
          const dist = Math.hypot(x - cx, y - cy);
          const ring = Math.sin(dist * 0.028 - time * 1.4 + scrollPhase + seed * 0.01);
          const gridWave = Math.cos(c * 0.24 + time * 0.8) * Math.sin(r * 0.22 - time * 0.7 + scrollPhase);

          let ripple = 0;
          if (pointerRef.current.active) {
            const pDist = Math.hypot(x - px, y - py);
            if (pDist < 190) {
              ripple = Math.sin(pDist * 0.08 - time * 5.2) * (1 - pDist / 190) * 0.9;
            }
          }

          const val = 0.5 + 0.34 * ring + 0.26 * gridWave + ripple * 0.35;
          if (val < 0.34) continue;

          const idx = Math.min(FIELD_CHARS.length - 1, Math.max(1, Math.floor(val * FIELD_CHARS.length)));
          const ch = FIELD_CHARS[idx];
          if (ch === ' ') continue;

          if (ripple > 0.32 && (c + r) % 3 === 0) {
            ctx.fillStyle = '#1AE66B';
            ctx.globalAlpha = Math.min(0.85, 0.35 + ripple * 0.5);
          } else {
            ctx.fillStyle = '#2346FF';
            ctx.globalAlpha = Math.min(0.42, (val - 0.3) * 0.54);
          }
          ctx.fillText(ch, x + (ds > 8 ? Math.sin(r + time) * 1.5 : 0), y);
        }
      }
      ctx.globalAlpha = 1;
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

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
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

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    mediaQuery.addEventListener('change', onReduceChange);
    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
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

export interface OverprintStageCanvasProps {
  mode: DirDVisualMode;
  density: number;
  lightAngle: number;
  speed: number;
  drumShift: number;
  mouseReactive?: boolean;
  soundReactive?: boolean;
  paused?: boolean;
  promptText?: string;
  palette: OverprintPalette;
  xrayLoupe?: boolean;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  ariaLabel: string;
  className?: string;
}

export function OverprintStageCanvas({
  mode,
  density,
  lightAngle,
  speed,
  drumShift,
  mouseReactive = true,
  soundReactive = false,
  paused = false,
  promptText = 'BRIK OVERPRINT',
  palette,
  xrayLoupe = false,
  canvasRef: externalRef,
  ariaLabel,
  className = '',
}: OverprintStageCanvasProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const pointerNormRef = useRef({ x: 0, y: 0 });
  const pointerPxRef = useRef({ x: 0, y: 0, inside: false });
  const timeRef = useRef(0.9);
  const drawNowRef = useRef<(() => void) | null>(null);

  const smoothRef = useRef({
    density,
    lightAngle,
    speed,
    drumShift,
    pointerX: 0,
    pointerY: 0,
  });

  const targetRef = useRef({
    mode,
    density,
    lightAngle,
    speed,
    drumShift,
    mouseReactive,
    soundReactive,
    paused,
    promptText,
    palette,
    xrayLoupe,
  });
  targetRef.current = {
    mode,
    density,
    lightAngle,
    speed,
    drumShift,
    mouseReactive,
    soundReactive,
    paused,
    promptText,
    palette,
    xrayLoupe,
  };

  useEffect(() => {
    const canvas = internalRef.current;
    if (!canvas) return;
    if (externalRef) externalRef.current = canvas;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;
    let isOffscreen = false;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(100, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawFrame = () => {
      if (width === 0 || height === 0) return;
      const t = targetRef.current;
      const s = smoothRef.current;

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (t.palette.bg === 'transparent') {
        ctx.clearRect(0, 0, width, height);
      } else {
        ctx.fillStyle = t.palette.bg;
        ctx.fillRect(0, 0, width, height);
      }

      const glyphs = computeOverprintGlyphs({
        w: width,
        h: height,
        time: timeRef.current,
        mode: t.mode,
        density: s.density,
        lightAngle: s.lightAngle,
        pointerX: s.pointerX,
        pointerY: s.pointerY,
        mouseReactive: t.mouseReactive,
        soundReactive: t.soundReactive,
        promptText: t.promptText,
      });

      const ds = s.drumShift;
      const offsets: readonly [number, number][] = [
        [0, 0],
        [ds * 0.7, ds * 0.45],
        [-ds * 0.9, -ds * 0.5],
      ];
      const colors = [t.palette.plateA, t.palette.plateB, t.palette.plateC];

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalCompositeOperation = t.palette.dark ? 'screen' : 'multiply';

      let lastSize = -1;
      for (let plateIdx = 0; plateIdx < 3; plateIdx++) {
        const [ox, oy] = offsets[plateIdx];
        ctx.fillStyle = colors[plateIdx];

        for (let i = 0; i < glyphs.length; i++) {
          const g = glyphs[i];
          if (g.plate !== plateIdx && !(ds > 2.2 && plateIdx === 1 && i % 5 === 0)) continue;

          const size = Math.round(g.size * 10) / 10;
          if (size !== lastSize) {
            ctx.font = `500 ${size}px "Martian Mono", ui-monospace, monospace`;
            lastSize = size;
          }
          ctx.globalAlpha = g.plate === plateIdx ? g.alpha : g.alpha * 0.32;
          ctx.fillText(g.ch, g.x + ox, g.y + oy);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      if (t.xrayLoupe && pointerPxRef.current.inside) {
        const lx = Math.max(82, Math.min(width - 82, pointerPxRef.current.x));
        const ly = Math.max(82, Math.min(height - 82, pointerPxRef.current.y));
        const box = 156;
        const half = box * 0.5;
        const left = lx - half;
        const top = ly - half;

        ctx.save();
        ctx.fillStyle = '#0D0E12';
        ctx.fillRect(left, top, box, box);

        ctx.beginPath();
        ctx.rect(left, top, box, box);
        ctx.clip();

        // Subtle scan grid inside loupe
        ctx.strokeStyle = 'rgba(218, 255, 62, 0.14)';
        ctx.lineWidth = 1;
        for (let gx = left + 13; gx < left + box; gx += 13) {
          ctx.beginPath();
          ctx.moveTo(gx, top);
          ctx.lineTo(gx, top + box);
          ctx.stroke();
        }
        for (let gy = top + 13; gy < top + box; gy += 13) {
          ctx.beginPath();
          ctx.moveTo(left, gy);
          ctx.lineTo(left + box, gy);
          ctx.stroke();
        }

        // 2.2x magnified glyph & pixel readout
        let nearestGlyph = '.';
        let nearestAlpha = 0.2;
        let bestDist = 9999;

        for (let i = 0; i < glyphs.length; i++) {
          const g = glyphs[i];
          const dx = g.x - pointerPxRef.current.x;
          const dy = g.y - pointerPxRef.current.y;
          const d = Math.hypot(dx, dy);
          if (d < bestDist) {
            bestDist = d;
            nearestGlyph = g.ch;
            nearestAlpha = g.alpha;
          }
          if (Math.abs(dx) > 48 || Math.abs(dy) > 48) continue;

          const mxPos = lx + dx * 2.2;
          const myPos = ly + dy * 2.2;
          const magSize = Math.max(12, g.size * 2.05);
          ctx.font = `700 ${magSize.toFixed(0)}px "DotGothic16", "Martian Mono", monospace`;
          ctx.fillStyle = g.plate === 2 ? '#1AE66B' : g.plate === 1 ? '#F68EC0' : '#DAFF3E';
          ctx.globalAlpha = Math.min(1, g.alpha + 0.15);
          ctx.fillText(g.ch, mxPos, myPos);
        }

        // Crosshair
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = '#DAFF3E';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lx - 14, ly);
        ctx.lineTo(lx + 14, ly);
        ctx.moveTo(lx, ly - 14);
        ctx.lineTo(lx, ly + 14);
        ctx.stroke();

        // Top & bottom telemetry bar inside reticle
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = '#0D0E12';
        ctx.fillRect(left, top, box, 18);
        ctx.fillRect(left, top + box - 20, box, 20);

        const uNorm = Math.max(0, Math.min(1, pointerPxRef.current.x / width));
        const vNorm = Math.max(0, Math.min(1, pointerPxRef.current.y / height));
        const lumHex = Math.round(nearestAlpha * 255)
          .toString(16)
          .toUpperCase()
          .padStart(2, '0');

        ctx.font = '600 9px "Martian Mono", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1AE66B';
        ctx.fillText(`XRAY // UV ${uNorm.toFixed(2)}/${vNorm.toFixed(2)}`, left + 6, top + 9);
        ctx.fillStyle = '#DAFF3E';
        ctx.fillText(`LUM 0x${lumHex}  GLYPH '${nearestGlyph}'`, left + 6, top + box - 10);

        ctx.restore();

        // Crisp chartreuse corner brackets around loupe
        ctx.strokeStyle = '#DAFF3E';
        ctx.lineWidth = 2;
        const b = 12;
        ctx.beginPath();
        ctx.moveTo(left, top + b);
        ctx.lineTo(left, top);
        ctx.lineTo(left + b, top);
        ctx.moveTo(left + box - b, top);
        ctx.lineTo(left + box, top);
        ctx.lineTo(left + box, top + b);
        ctx.moveTo(left, top + box - b);
        ctx.lineTo(left, top + box);
        ctx.lineTo(left + b, top + box);
        ctx.moveTo(left + box - b, top + box);
        ctx.lineTo(left + box, top + box);
        ctx.lineTo(left + box, top + box - b);
        ctx.stroke();
      }
    };

    drawNowRef.current = drawFrame;

    const shouldRun = () => !targetRef.current.paused && !reducedMotion && !isOffscreen;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const t = targetRef.current;
      const s = smoothRef.current;
      const lerp = 1 - Math.exp(-10 * dt);

      s.density += (t.density - s.density) * lerp;
      s.lightAngle += (t.lightAngle - s.lightAngle) * lerp;
      s.speed += (t.speed - s.speed) * lerp;
      s.drumShift += (t.drumShift - s.drumShift) * lerp;
      s.pointerX += (pointerNormRef.current.x - s.pointerX) * lerp;
      s.pointerY += (pointerNormRef.current.y - s.pointerY) * lerp;

      if (!t.paused && !reducedMotion) {
        timeRef.current += dt * Math.max(0.05, s.speed);
      }

      drawFrame();

      if (shouldRun()) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const syncLoop = () => {
      if (shouldRun() && !rafId) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun()) {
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

    const onPointerMove = (evt: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = evt.clientX - rect.left;
      const py = evt.clientY - rect.top;
      pointerPxRef.current = { x: px, y: py, inside: true };
      if (targetRef.current.mouseReactive) {
        pointerNormRef.current = {
          x: (px / rect.width) * 2 - 1,
          y: (py / rect.height) * 2 - 1,
        };
      }
      if (!shouldRun()) {
        smoothRef.current.pointerX = pointerNormRef.current.x;
        smoothRef.current.pointerY = pointerNormRef.current.y;
        drawFrame();
      }
    };

    const onPointerLeave = () => {
      pointerPxRef.current.inside = false;
      pointerNormRef.current = { x: 0, y: 0 };
      if (!shouldRun()) {
        smoothRef.current.pointerX = 0;
        smoothRef.current.pointerY = 0;
        drawFrame();
      }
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

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    mediaQuery.addEventListener('change', onReduceChange);
    syncLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      drawNowRef.current = null;
      mediaQuery.removeEventListener('change', onReduceChange);
      resizeObserver.disconnect();
      visObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [externalRef]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduced || speed <= 0) {
      smoothRef.current.density = density;
      smoothRef.current.lightAngle = lightAngle;
      smoothRef.current.speed = speed;
      smoothRef.current.drumShift = drumShift;
      drawNowRef.current?.();
    } else if (drawNowRef.current) {
      drawNowRef.current();
    }
  }, [mode, density, lightAngle, speed, drumShift, mouseReactive, soundReactive, paused, promptText, palette, xrayLoupe]);

  return (
    <canvas
      ref={internalRef}
      role="img"
      aria-label={ariaLabel}
      className={`block h-full w-full select-none ${className}`}
    />
  );
}

export function exportOverprintSvg(
  mode: DirDVisualMode,
  opts: {
    density: number;
    lightAngle: number;
    drumShift: number;
    soundReactive: boolean;
    promptText: string;
    palette: OverprintPalette;
  }
): string {
  const width = 960;
  const height = 640;
  const bg = opts.palette.bg === 'transparent' ? '#F6F2E7' : opts.palette.bg;
  const glyphs = computeOverprintGlyphs({
    w: width,
    h: height,
    time: 0.9,
    mode,
    density: opts.density,
    lightAngle: opts.lightAngle,
    pointerX: 0,
    pointerY: 0,
    mouseReactive: false,
    soundReactive: opts.soundReactive,
    promptText: opts.promptText,
  });

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const ds = opts.drumShift;
  const offsets: readonly [number, number][] = [
    [0, 0],
    [ds * 0.7, ds * 0.45],
    [-ds * 0.9, -ds * 0.5],
  ];
  const colors = [opts.palette.plateA, opts.palette.plateB, opts.palette.plateC];
  const blend = opts.palette.dark ? 'screen' : 'multiply';

  const groups = ([0, 1, 2] as const).map((plateIdx) => {
    const [ox, oy] = offsets[plateIdx];
    const items = glyphs
      .filter((g) => g.plate === plateIdx)
      .map(
        (g) =>
          `<text x="${(g.x + ox).toFixed(1)}" y="${(g.y + oy).toFixed(1)}" font-family="Martian Mono, ui-monospace, monospace" font-size="${g.size.toFixed(1)}" font-weight="500" text-anchor="middle" dominant-baseline="central" fill="${esc(colors[plateIdx])}" fill-opacity="${g.alpha.toFixed(2)}">${esc(g.ch)}</text>`
      )
      .join('\n    ');
    return `  <g style="mix-blend-mode:${blend}">\n    ${items}\n  </g>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n  <rect x="0" y="0" width="${width}" height="${height}" fill="${esc(bg)}"/>\n${groups.join('\n')}\n</svg>\n`;
}

const ASPECT_RATIO_MAP: Record<string, number> = {
  '16-9': 16 / 9,
  '1-1': 1,
  '4-3': 4 / 3,
  '9-16': 9 / 14,
};

export function AspectMorphCanvas({
  activeAspectId,
  paused,
  drumShift,
}: {
  activeAspectId: string;
  paused: boolean;
  drumShift: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawNowRef = useRef<(() => void) | null>(null);
  const targetRef = useRef({ activeAspectId, paused, drumShift });
  targetRef.current = { activeAspectId, paused, drumShift };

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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastTs = performance.now();
    let time = 0;
    let currentRatio = ASPECT_RATIO_MAP[targetRef.current.activeAspectId] ?? 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(100, Math.round(rect.width));
      height = Math.max(100, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawFrame = () => {
      if (width === 0 || height === 0) return;
      const { drumShift: ds } = targetRef.current;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const maxW = width * 0.84;
      const maxH = height * 0.82;
      let fw = maxW;
      let fh = fw / currentRatio;
      if (fh > maxH) {
        fh = maxH;
        fw = fh * currentRatio;
      }

      const x0 = (width - fw) * 0.5;
      const y0 = (height - fh) * 0.5;

      // Misregistered cobalt under-frame
      ctx.strokeStyle = 'rgba(35, 70, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x0 - ds * 0.65, y0 - ds * 0.45, fw, fh);

      // Misregistered fluoro-pink under-frame
      ctx.strokeStyle = 'rgba(246, 142, 192, 0.85)';
      ctx.strokeRect(x0 + ds * 0.55, y0 + ds * 0.4, fw, fh);

      // Main ink frame
      ctx.strokeStyle = '#0D0E12';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0, fw, fh);

      // Diagonal construction hairlines
      ctx.strokeStyle = 'rgba(13, 14, 18, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + fw, y0 + fh);
      ctx.moveTo(x0 + fw, y0);
      ctx.lineTo(x0, y0 + fh);
      ctx.stroke();

      // Corner crop marks
      const mk = 8;
      ctx.strokeStyle = '#0D0E12';
      ctx.beginPath();
      ctx.moveTo(x0 - mk, y0);
      ctx.lineTo(x0 - 2, y0);
      ctx.moveTo(x0, y0 - mk);
      ctx.lineTo(x0, y0 - 2);
      ctx.moveTo(x0 + fw + 2, y0 + fh);
      ctx.lineTo(x0 + fw + mk, y0 + fh);
      ctx.moveTo(x0 + fw, y0 + fh + 2);
      ctx.lineTo(x0 + fw, y0 + fh + mk);
      ctx.stroke();

      // Shimmering ASCII fill inside active ratio box
      const stepX = 11;
      const stepY = 13;
      const cols = Math.max(3, Math.floor((fw - 16) / stepX));
      const rows = Math.max(3, Math.floor((fh - 16) / stepY));
      const ox = x0 + (fw - cols * stepX) * 0.5 + stepX * 0.5;
      const oy = y0 + (fh - rows * stepY) * 0.5 + stepY * 0.5;

      ctx.font = '600 10px "Martian Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wave = 0.5 + 0.5 * Math.sin(c * 0.48 + r * 0.42 - time * 2.2);
          const idx = Math.min(RAMP.length - 1, Math.max(1, Math.floor(wave * RAMP.length)));
          const ch = RAMP[idx];
          if (ch === ' ') continue;
          ctx.fillStyle = (c + r) % 7 === 0 ? '#2346FF' : '#0D0E12';
          ctx.globalAlpha = 0.35 + wave * 0.65;
          ctx.fillText(ch, ox + c * stepX, oy + r * stepY);
        }
      }
      ctx.globalAlpha = 1;
    };

    drawNowRef.current = drawFrame;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const targetRatio = ASPECT_RATIO_MAP[targetRef.current.activeAspectId] ?? 1;
      currentRatio += (targetRatio - currentRatio) * (1 - Math.exp(-10 * dt));

      if (!targetRef.current.paused && !reducedMotion && !isOffscreen) {
        time += dt;
        drawFrame();
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRatio = targetRatio;
        drawFrame();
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
        currentRatio = ASPECT_RATIO_MAP[targetRef.current.activeAspectId] ?? 1;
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
      drawNowRef.current = null;
      resizeObserver.disconnect();
      visObserver.disconnect();
      mediaQuery.removeEventListener('change', onReduceChange);
    };
  }, []);

  useEffect(() => {
    drawNowRef.current?.();
  }, [activeAspectId, paused, drumShift]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Live morphing composition frame previewing ${activeAspectId}`}
      className="block h-full w-full select-none"
    />
  );
}
