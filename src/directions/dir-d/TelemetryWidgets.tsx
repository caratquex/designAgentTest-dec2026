import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { pressSynth } from './PressSynth';

export function PhosphorMeter({
  label,
  value,
  max = 100,
  segments = 14,
  accent = 'green',
  compact = false,
}: {
  label: string;
  value: number;
  max?: number;
  segments?: number;
  accent?: 'green' | 'lime' | 'pink' | 'cobalt';
  compact?: boolean;
}) {
  const clamped = Math.max(0, Math.min(1, value / max));
  const lit = Math.round(clamped * segments);

  const colorMap: Record<string, { on: string; peak: string }> = {
    green: { on: '#1AE66B', peak: '#DAFF3E' },
    lime: { on: '#DAFF3E', peak: '#F68EC0' },
    pink: { on: '#F68EC0', peak: '#DAFF3E' },
    cobalt: { on: '#2346FF', peak: '#1AE66B' },
  };
  const pal = colorMap[accent] || colorMap.green;

  return (
    <div className={compact ? 'flex items-center gap-2' : 'space-y-1'}>
      <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] tracking-[0.06em] uppercase">
        <span className="opacity-75">{label}</span>
        <span className="tabular-nums font-semibold">
          {Math.round(value).toString().padStart(2, '0')}
        </span>
      </div>
      <div className="flex items-center gap-[2px]" role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        {Array.from({ length: segments }).map((_, idx) => {
          const active = idx < lit;
          const isPeak = idx >= segments - 2;
          return (
            <span
              key={idx}
              className={`block ${compact ? 'h-2.5 w-1.5' : 'h-3 flex-1'} transition-colors duration-75`}
              style={{
                backgroundColor: active ? (isPeak ? pal.peak : pal.on) : 'rgba(13, 14, 18, 0.14)',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function RotaryDial({
  label,
  value,
  min = 0,
  max = 360,
  unit = '°',
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const dialRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    const next = Math.round(min + (deg / 360) * (max - min));
    const clamped = Math.max(min, Math.min(max, next));
    onChange(clamped);
    pressSynth.playTick((clamped - min) / Math.max(1, max - min));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 15 : 5;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (value + step) % (max + 1);
      onChange(next);
      pressSynth.playTick(next / Math.max(1, max));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = value - step < min ? max : value - step;
      onChange(next);
      pressSynth.playTick(next / Math.max(1, max));
    }
  };

  const angleDeg = ((value - min) / Math.max(1, max - min)) * 360;

  return (
    <div className="flex items-center justify-between gap-3 border border-[#0D0E12]/20 bg-[#0D0E12] px-3 py-2.5 text-[#F6F2E7]">
      <div>
        <div className="font-[family-name:var(--font-dir-d-mono)] text-[10px] tracking-[0.08em] uppercase text-[#F6F2E7]/65">
          {label}
        </div>
        <div className="mt-0.5 font-[family-name:var(--font-dir-d-pixel)] text-xl leading-none text-[#DAFF3E] tabular-nums">
          {Math.round(value)}
          {unit}
        </div>
        <div className="mt-1 font-[family-name:var(--font-dir-d-mono)] text-[9px] text-[#1AE66B]">
          ROTATE // DRAG
        </div>
      </div>

      <div
        ref={dialRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative h-16 w-16 shrink-0 cursor-grab select-none rounded-full border-2 border-[#DAFF3E]/70 bg-[#14161D] active:cursor-grabbing"
      >
        {/* 12 radial tick marks */}
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute left-1/2 top-0.5 h-1.5 w-[1.5px] -translate-x-1/2 bg-[#F6F2E7]/40"
            style={{
              transformOrigin: '50% 30px',
              transform: `translateX(-50%) rotate(${i * 30}deg)`,
            }}
          />
        ))}
        {/* Rotating needle */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ transform: `rotate(${angleDeg}deg)` }}
        >
          <span className="absolute left-1/2 top-1.5 h-5 w-[3px] -translate-x-1/2 bg-[#DAFF3E]" />
          <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F68EC0]" />
        </div>
      </div>
    </div>
  );
}

export function TactileFader({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  dark = false,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  dark?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-1">
      <div className="flex items-center justify-between font-[family-name:var(--font-dir-d-mono)] text-[10px] tracking-[0.06em] uppercase">
        <span className={dark ? 'text-[#F6F2E7]/75' : 'text-[#0D0E12]/75'}>{label}</span>
        <span className={`tabular-nums font-semibold ${dark ? 'text-[#DAFF3E]' : 'text-[#2346FF]'}`}>
          {step < 1 ? value.toFixed(1) : Math.round(value)}
          {unit}
        </span>
      </div>
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-1/2 flex -translate-y-1/2 justify-between opacity-35"
        >
          {Array.from({ length: 11 }).map((_, idx) => (
            <span
              key={idx}
              className={`block w-px ${idx % 5 === 0 ? 'h-2.5' : 'h-1.5'} ${
                dark ? 'bg-[#F6F2E7]' : 'bg-[#0D0E12]'
              }`}
            />
          ))}
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const next = Number(e.target.value);
            onChange(next);
            pressSynth.playTick((next - min) / Math.max(0.0001, max - min));
          }}
          className={`dird-fader relative z-10 ${dark ? 'dird-fader-dark' : ''}`}
        />
      </div>
    </label>
  );
}

export function InkCalibrationStrip({ className = '' }: { className?: string }) {
  const swatches = [
    { code: 'P-01', hex: '#F68EC0', name: 'FLUORO ROSE' },
    { code: 'L-94', hex: '#DAFF3E', name: 'ACID LIME' },
    { code: 'C-47', hex: '#2346FF', name: 'COBALT TONER' },
    { code: 'K-100', hex: '#0D0E12', name: 'DARK INK' },
  ];
  return (
    <div className={`space-y-1.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] tracking-[0.06em] uppercase ${className}`}>
      <div className="flex items-center gap-1">
        <span aria-hidden="true" className="text-xs leading-none">⊕</span>
        {swatches.map((s) => (
          <div key={s.code} className="flex items-center gap-1 border border-[#0D0E12]/20 bg-white/75 px-1.5 py-0.5">
            <span className="h-2.5 w-2.5 border border-[#0D0E12]/30" style={{ backgroundColor: s.hex }} />
            <span className="text-[#0D0E12]">{s.code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface PressDeckProps {
  drumShift: number;
  onDrumShift: (v: number) => void;
  inkBurn: boolean;
  onToggleBurn: () => void;
  phaseInverted: boolean;
  onTogglePhase: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  droneActive: boolean;
  onToggleDrone: () => void;
  frozen: boolean;
  onToggleFreeze: () => void;
}

export function PressDeck({
  drumShift,
  onDrumShift,
  inkBurn,
  onToggleBurn,
  phaseInverted,
  onTogglePhase,
  soundEnabled,
  onToggleSound,
  droneActive,
  onToggleDrone,
  frozen,
  onToggleFreeze,
}: PressDeckProps) {
  const [expanded, setExpanded] = useState(true);

  if (!expanded) {
    return (
      <div className="fixed bottom-16 left-4 z-40">
        <button
          type="button"
          onClick={() => {
            pressSynth.playShutter(2);
            setExpanded(true);
          }}
          className="bg-[#DAFF3E] px-2.5 py-1.5 font-[family-name:var(--font-dir-d-mono)] text-[10px] font-semibold tracking-[0.08em] uppercase text-[#0D0E12] transition-transform hover:-translate-y-0.5"
        >
          PRESS DECK ⊕
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Global Risograph Press Deck"
      className="fixed bottom-16 left-4 z-40 w-[236px] border border-[#DAFF3E]/30 bg-[#0D0E12]/95 p-2.5 text-[#F6F2E7] backdrop-blur-sm"
    >
      <div className="mb-2 flex items-center justify-between border-b border-[#F6F2E7]/15 pb-1.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] tracking-[0.08em] uppercase">
        <span className="flex items-center gap-1.5 text-[#DAFF3E]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#1AE66B]" />
          DECK
        </span>
        <button
          type="button"
          onClick={() => {
            pressSynth.playShutter(1);
            setExpanded(false);
          }}
          aria-label="Collapse Press Deck"
          className="px-1 text-[#F6F2E7]/70 hover:text-[#DAFF3E]"
        >
          [−]
        </button>
      </div>

      <TactileFader
        label="DRUM SHIFT"
        value={drumShift}
        min={0}
        max={18}
        step={0.5}
        unit="PX"
        dark
        onChange={onDrumShift}
      />

      <div className="mt-2 grid grid-cols-3 gap-1 font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase">
        <button
          type="button"
          aria-pressed={inkBurn}
          onClick={onToggleBurn}
          className={`border px-1.5 py-1 text-center transition-colors ${
            inkBurn
              ? 'border-[#F68EC0] bg-[#F68EC0] font-semibold text-[#0D0E12]'
              : 'border-[#F6F2E7]/25 bg-transparent text-[#F6F2E7]/80 hover:border-[#F68EC0]'
          }`}
        >
          BURN
        </button>
        <button
          type="button"
          aria-pressed={phaseInverted}
          onClick={onTogglePhase}
          className={`border px-1.5 py-1 text-center transition-colors ${
            phaseInverted
              ? 'border-[#DAFF3E] bg-[#DAFF3E] font-semibold text-[#0D0E12]'
              : 'border-[#F6F2E7]/25 bg-transparent text-[#F6F2E7]/80 hover:border-[#DAFF3E]'
          }`}
        >
          INVERT
        </button>
        <button
          type="button"
          aria-pressed={frozen}
          onClick={onToggleFreeze}
          className={`border px-1.5 py-1 text-center transition-colors ${
            frozen
              ? 'border-[#2346FF] bg-[#2346FF] font-semibold text-[#DAFF3E]'
              : 'border-[#F6F2E7]/25 bg-transparent text-[#F6F2E7]/80 hover:border-[#2346FF]'
          }`}
        >
          {frozen ? 'FROZEN' : 'FREEZE'}
        </button>
      </div>

      <div className="mt-1 grid grid-cols-2 gap-1 font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase">
        <button
          type="button"
          aria-pressed={soundEnabled}
          onClick={onToggleSound}
          className={`border px-1.5 py-1 text-center transition-colors ${
            soundEnabled
              ? 'border-[#1AE66B] bg-[#1AE66B]/15 text-[#1AE66B]'
              : 'border-[#F6F2E7]/20 text-[#F6F2E7]/50 hover:text-[#F6F2E7]'
          }`}
        >
          SND: {soundEnabled ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          aria-pressed={droneActive}
          onClick={onToggleDrone}
          className={`border px-1.5 py-1 text-center transition-colors ${
            droneActive
              ? 'border-[#DAFF3E] bg-[#DAFF3E]/20 text-[#DAFF3E]'
              : 'border-[#F6F2E7]/20 text-[#F6F2E7]/50 hover:text-[#F6F2E7]'
          }`}
        >
          DRONE: {droneActive ? 'HUM' : 'OFF'}
        </button>
      </div>
    </aside>
  );
}
