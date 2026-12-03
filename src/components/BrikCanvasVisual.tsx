import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { VisualMode } from '../data/brikContent';

export interface BrikCanvasVisualProps {
  mode: VisualMode;
  density?: number;
  lightAngle?: number;
  speed?: number;
  mouseReactive?: boolean;
  soundReactive?: boolean;
  paused?: boolean;
  promptText?: string;
  fgColor?: string;
  bgColor?: string;
  accentColor?: string;
  monoFont?: string;
  className?: string;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  ariaLabel: string;
}

const RAMP = [' ', '.', ':', ';', '*', '+', 'v', 'x', 'X', '0', '#'] as const;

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

interface FrameParams {
  w: number;
  h: number;
  time: number;
  mode: VisualMode;
  density: number;
  lightAngle: number;
  speed: number;
  pointerX: number;
  pointerY: number;
  mouseReactive: boolean;
  soundReactive: boolean;
  promptText: string;
  fgColor: string;
  bgColor: string;
  accentColor: string;
  monoFont: string;
}

interface GlyphItem {
  x: number;
  y: number;
  ch: string;
  alpha: number;
  size: number;
  accent?: boolean;
}

function computeFrameGlyphs(p: FrameParams): GlyphItem[] {
  const { w, h, time, mode, density, lightAngle, pointerX, pointerY, mouseReactive, soundReactive, promptText } = p;
  const seed = promptSeed(promptText || 'brik');
  const densityNorm = Math.max(0.3, Math.min(1, density / 100));
  const rad = (lightAngle * Math.PI) / 180;
  const mx = mouseReactive ? pointerX * 0.45 : 0;
  const my = mouseReactive ? pointerY * 0.45 : 0;
  const pulse = soundReactive ? 1 + 0.12 * Math.sin(time * 4.5) : 1;
  const items: GlyphItem[] = [];

  if (mode === 'ascii-sphere') {
    const r = Math.min(w, h) * 0.36 * pulse;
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
        const band = 0.06 * Math.sin(lon * 6 + lat * 4 + seed * 0.03);
        const limb = Math.pow(1 - nz, 1.35) * 0.16;
        const shade = Math.max(0.05, Math.min(0.99, 0.76 - dot * 0.62 + limb + band));
        const dither = (hash2d(col + 40, row + 40, seed) - 0.5) * 0.11;
        const tone = Math.max(0.04, Math.min(0.99, shade + dither));
        const idx = Math.min(RAMP.length - 1, Math.max(0, Math.floor(tone * RAMP.length)));
        const ch = RAMP[idx];
        if (ch === ' ') continue;

        items.push({
          x: cx + col * stepX,
          y: cy + row * stepY,
          ch,
          alpha: 0.45 + tone * 0.55,
          size: stepX * 1.18,
          accent: dot > 0.78 && tone > 0.25,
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

          items.push({
            x: px,
            y: py,
            ch,
            alpha: 0.42 + tone * 0.58,
            size: stepX * 1.12,
            accent: b === 5 && Math.abs(r) < 2,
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
        items.push({
          x: px,
          y: py,
          ch: RAMP[idx],
          alpha: 0.48 + wave * 0.52,
          size: stepFont,
          accent: ring === rings && i % 6 === 0,
        });
      }
    }

    // Center mark core
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        items.push({
          x: cx + dx * 8,
          y: cy + dy * 9,
          ch: Math.abs(dx) + Math.abs(dy) <= 1 ? '#' : '+',
          alpha: 0.95,
          size: stepFont,
          accent: dx === 0 && dy === 0,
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
        const intensity = 0.45 + 0.55 * Math.abs(Math.sin(c * 0.4 + r * 0.7 + time));
        items.push({
          x: startX + c * cellW + shiftX,
          y: startY + r * cellH + shiftY,
          ch,
          alpha: intensity,
          size,
          accent: r === Math.floor(rows / 2) && c % 4 === 0,
        });
      }
    }
    return items;
  }

  if (mode === 'scene-3d') {
    // 3D Torus projection rendered as depth-sorted halftone symbols
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * 0.34 * pulse;
    const majorR = 1.05;
    const minorR = 0.42;
    const uSteps = Math.round(18 + densityNorm * 16);
    const vSteps = Math.round(10 + densityNorm * 8);
    const rx = 0.62 + my * 0.8 + time * 0.45;
    const ry = 0.45 + mx * 0.9 + time * 0.65;

    const pts: { x: number; y: number; z: number; light: number; u: number }[] = [];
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
        });
      }
    }
    pts.sort((a, b) => a.z - b.z);
    const fontSz = Math.max(8, 12.5 - densityNorm * 3.5);
    for (const pt of pts) {
      const idx = Math.min(RAMP.length - 1, Math.max(1, Math.floor(pt.light * RAMP.length)));
      items.push({
        x: pt.x,
        y: pt.y,
        ch: RAMP[idx],
        alpha: 0.32 + pt.light * 0.68,
        size: fontSz,
        accent: pt.z > 0.7 && pt.u % 5 === 0,
      });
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
          items.push({
            x: tx + (sc + 0.5) * subStep,
            y: ty + (sr + 0.5) * subStep * 1.15,
            ch,
            alpha: 0.4 + wave * 0.6,
            size: subStep * 1.05,
            accent: r === 1 && c === 2 && sr === 1 && sc === 1,
          });
        }
      }
    }
  }
  return items;
}

export function exportCanvasAsSvg(
  mode: VisualMode,
  opts: {
    density: number;
    lightAngle: number;
    speed: number;
    soundReactive: boolean;
    promptText: string;
    fgColor: string;
    bgColor: string;
    accentColor?: string;
    monoFont?: string;
  }
): string {
  const width = 960;
  const height = 640;
  const bg = opts.bgColor === 'transparent' ? '#F39BBE' : opts.bgColor;
  const glyphs = computeFrameGlyphs({
    w: width,
    h: height,
    time: 0.8,
    mode,
    density: opts.density,
    lightAngle: opts.lightAngle,
    speed: opts.speed,
    pointerX: 0,
    pointerY: 0,
    mouseReactive: false,
    soundReactive: opts.soundReactive,
    promptText: opts.promptText,
    fgColor: opts.fgColor,
    bgColor: bg,
    accentColor: opts.accentColor || opts.fgColor,
    monoFont: opts.monoFont || 'Martian Mono',
  });

  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const body = glyphs
    .map((g) => {
      const color = g.accent && opts.accentColor ? opts.accentColor : opts.fgColor;
      return `<text x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" font-family="${esc(
        opts.monoFont || 'Martian Mono'
      )}, ui-monospace, monospace" font-size="${g.size.toFixed(1)}" font-weight="500" text-anchor="middle" dominant-baseline="central" fill="${esc(
        color
      )}" fill-opacity="${g.alpha.toFixed(2)}">${esc(g.ch)}</text>`;
    })
    .join('\n  ');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n  <rect x="0" y="0" width="${width}" height="${height}" fill="${esc(bg)}"/>\n  ${body}\n</svg>\n`;
}

export function BrikCanvasVisual({
  mode,
  density = 74,
  lightAngle = 132,
  speed = 1.2,
  mouseReactive = true,
  soundReactive = false,
  paused = false,
  promptText = 'BRIK LIVE TOOLS',
  fgColor = '#121316',
  bgColor = 'transparent',
  accentColor,
  monoFont = 'Martian Mono',
  className = '',
  canvasRef: externalRef,
  ariaLabel,
}: BrikCanvasVisualProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const targetPointerRef = useRef({ x: 0, y: 0 });
  const timeRef = useRef(0.8);
  const [settleKey, setSettleKey] = useState(0);
  const prevModeRef = useRef(mode);

  const smoothRef = useRef({
    density,
    lightAngle,
    speed,
    pointerX: 0,
    pointerY: 0,
  });

  const targetRef = useRef({
    mode,
    density,
    lightAngle,
    speed,
    mouseReactive,
    soundReactive,
    paused,
    promptText,
    fgColor,
    bgColor,
    accentColor,
    monoFont,
  });
  targetRef.current = {
    mode,
    density,
    lightAngle,
    speed,
    mouseReactive,
    soundReactive,
    paused,
    promptText,
    fgColor,
    bgColor,
    accentColor,
    monoFont,
  };

  const drawNowRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (prevModeRef.current !== mode) {
      prevModeRef.current = mode;
      setSettleKey((k) => k + 1);
    }
  }, [mode]);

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

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (t.bgColor === 'transparent') {
        ctx.clearRect(0, 0, width, height);
      } else {
        ctx.fillStyle = t.bgColor;
        ctx.fillRect(0, 0, width, height);
      }

      const glyphs = computeFrameGlyphs({
        w: width,
        h: height,
        time: timeRef.current,
        mode: t.mode,
        density: s.density,
        lightAngle: s.lightAngle,
        speed: s.speed,
        pointerX: s.pointerX,
        pointerY: s.pointerY,
        mouseReactive: t.mouseReactive,
        soundReactive: t.soundReactive,
        promptText: t.promptText,
        fgColor: t.fgColor,
        bgColor: t.bgColor,
        accentColor: t.accentColor || t.fgColor,
        monoFont: t.monoFont,
      });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let lastFontSize = -1;
      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];
        const sz = Math.round(g.size * 2) / 2;
        if (sz !== lastFontSize) {
          ctx.font = `500 ${sz}px "${t.monoFont}", ui-monospace, monospace`;
          lastFontSize = sz;
        }
        ctx.globalAlpha = g.alpha;
        ctx.fillStyle = g.accent && t.accentColor ? t.accentColor : t.fgColor;
        ctx.fillText(g.ch, g.x, g.y);
      }
      ctx.globalAlpha = 1;
    };

    drawNowRef.current = drawFrame;

    const shouldRunLoop = () =>
      !isOffscreen && !reducedMotion && !targetRef.current.paused && targetRef.current.speed > 0;

    const tickLoop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = targetRef.current;
      const s = smoothRef.current;
      const lerpFactor = Math.min(1, dt * 10);

      s.density += (t.density - s.density) * lerpFactor;
      s.lightAngle += (t.lightAngle - s.lightAngle) * lerpFactor;
      s.speed += (t.speed - s.speed) * lerpFactor;
      s.pointerX += (targetPointerRef.current.x - s.pointerX) * lerpFactor;
      s.pointerY += (targetPointerRef.current.y - s.pointerY) * lerpFactor;

      timeRef.current += dt * s.speed;
      drawFrame();

      if (shouldRunLoop()) {
        rafId = window.requestAnimationFrame(tickLoop);
      } else {
        rafId = 0;
      }
    };

    const syncLoopState = () => {
      if (shouldRunLoop()) {
        if (!rafId) {
          lastTs = performance.now();
          rafId = window.requestAnimationFrame(tickLoop);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onReduceChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        smoothRef.current = {
          density: targetRef.current.density,
          lightAngle: targetRef.current.lightAngle,
          speed: targetRef.current.speed,
          pointerX: targetPointerRef.current.x,
          pointerY: targetPointerRef.current.y,
        };
        drawFrame();
      }
      syncLoopState();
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
        syncLoopState();
      },
      { threshold: 0.01 }
    );
    visObserver.observe(canvas);

    const onPointerMove = (evt: PointerEvent) => {
      if (!targetRef.current.mouseReactive) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPointerRef.current = {
        x: ((evt.clientX - rect.left) / rect.width) * 2 - 1,
        y: ((evt.clientY - rect.top) / rect.height) * 2 - 1,
      };
      if (!shouldRunLoop()) {
        smoothRef.current.pointerX = targetPointerRef.current.x;
        smoothRef.current.pointerY = targetPointerRef.current.y;
        drawFrame();
      }
    };

    const onPointerLeave = () => {
      targetPointerRef.current = { x: 0, y: 0 };
      if (!shouldRunLoop()) {
        smoothRef.current.pointerX = 0;
        smoothRef.current.pointerY = 0;
        drawFrame();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    mediaQuery.addEventListener('change', onReduceChange);
    syncLoopState();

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
      drawNowRef.current?.();
    } else if (drawNowRef.current) {
      // Ensure loop wakes immediately when unpausing or moving speed above 0
      drawNowRef.current();
    }
  }, [
    mode,
    density,
    lightAngle,
    speed,
    mouseReactive,
    soundReactive,
    paused,
    promptText,
    fgColor,
    bgColor,
    accentColor,
    monoFont,
  ]);

  return (
    <canvas
      key={settleKey > 0 ? `${mode}-${settleKey}` : mode}
      ref={internalRef}
      role="img"
      aria-label={ariaLabel}
      className={`block h-full w-full select-none ${settleKey > 0 ? 'brik-mode-settle' : ''} ${className}`}
    />
  );
}
