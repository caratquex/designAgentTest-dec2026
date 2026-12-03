import type { ReactNode } from 'react';
import { FOOTER_COLUMNS, NAV_LINKS } from '../data/brikContent';

export const CONTAINER_CLASS = 'mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-16';

export type WireframeVersion = 'a' | 'b' | 'c';

export function WireframeHeader() {
  return (
    <header className="w-full bg-neutral-100 border-b border-neutral-200">
      <div className={`${CONTAINER_CLASS} flex h-[72px] items-center justify-between gap-4`}>
        <span className="text-lg font-semibold tracking-tight text-neutral-900">Brik</span>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <span key={item.label} className="text-sm text-neutral-700 whitespace-nowrap">
              {item.label}
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex h-9 items-center rounded-full border border-neutral-300 bg-white px-4 text-[13px] font-medium text-neutral-800 whitespace-nowrap">
            Sign in
          </span>
          <span className="inline-flex h-9 items-center rounded-full bg-neutral-900 px-4 text-[13px] font-medium text-neutral-50 whitespace-nowrap">
            Build a Tool
          </span>
        </div>
      </div>
    </header>
  );
}

interface PlaceholderBoxProps {
  label: string;
  className?: string;
  dark?: boolean;
  children?: ReactNode;
}

export function PlaceholderBox({
  label,
  className = '',
  dark = false,
  children,
}: PlaceholderBoxProps) {
  const toneClass = dark
    ? 'bg-neutral-800 text-neutral-200 border border-neutral-700'
    : 'bg-neutral-200 text-neutral-700 border border-neutral-300';

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-md p-6 text-center ${toneClass} ${className}`}
    >
      <span className="text-sm font-medium">[{label}]</span>
      {children}
    </div>
  );
}

export function WireframeFooter() {
  return (
    <footer className="pt-12 md:pt-16 border-t border-neutral-300">
      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.heading} className="space-y-3">
            <h3 className="text-sm font-semibold text-neutral-900">{col.heading}</h3>
            <ul className="space-y-2">
              {col.links.map((link) => (
                <li key={link.label} className="text-[13px] text-neutral-600">
                  {link.label}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-col gap-2 border-t border-neutral-200 pt-6 text-[13px] text-neutral-600 sm:flex-row sm:items-center sm:justify-between">
        <span>Brik Wireframe Spec</span>
        <span>60/30/10 Grayscale Structure Review</span>
      </div>
    </footer>
  );
}

interface WireframeSwitcherProps {
  version: WireframeVersion;
  onChangeVersion: (next: WireframeVersion) => void;
  showRhythm: boolean;
  onToggleRhythm: () => void;
}

const VERSION_LABELS: { id: WireframeVersion; label: string }[] = [
  { id: 'a', label: 'Version A: Centered' },
  { id: 'b', label: 'Version B: Split-Screen' },
  { id: 'c', label: 'Version C: F-Shape' },
];

export function WireframeSwitcher({
  version,
  onChangeVersion,
  showRhythm,
  onToggleRhythm,
}: WireframeSwitcherProps) {
  return (
    <aside
      aria-label="Wireframe layout switcher"
      className="fixed bottom-16 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-neutral-300 bg-white/95 px-2.5 py-1.5 backdrop-blur-sm max-w-[95vw]"
    >
      {VERSION_LABELS.map((item) => {
        const active = item.id === version;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeVersion(item.id)}
            aria-pressed={active}
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-neutral-900 text-neutral-50'
                : 'bg-transparent text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {item.label}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onToggleRhythm}
        aria-pressed={showRhythm}
        className={`rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap ${
          showRhythm
            ? 'border-neutral-900 bg-neutral-200 text-neutral-900'
            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
        }`}
      >
        Rhythm tags
      </button>
    </aside>
  );
}
