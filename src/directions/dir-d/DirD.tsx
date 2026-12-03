import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  IconArrowUpRight,
  IconBookmark,
  IconCheck,
  IconChevronDown,
  IconCopy,
  IconDownload,
  IconHeart,
  IconPause,
  IconPlay,
  IconRefresh,
} from '../../components/BrikIcons';
import { AccordionPanel } from '../../components/MotionPrimitives';
import {
  CLOSER_COPY,
  COMPOSITION_PRESETS,
  FAQS,
  FOOTER_COLUMNS,
  GALLERY_ITEMS,
  HERO_PRESET_MAP,
  PLANS,
  VIEWER_PRESETS,
  WORKFLOW_PILLARS,
  type GalleryItem,
} from '../../data/brikContent';
import { CollisionText } from './CollisionType';
import {
  NumberedZineColumn,
  PixelDitherBackdrop,
  PixelGlobeIcon,
  PixelScaleIcon,
  RansomCollageWord,
  TelemetrySymbolStrip,
} from './BrutalistCollage';
import {
  AspectMorphCanvas,
  CobaltFieldCanvas,
  exportOverprintSvg,
  OverprintStageCanvas,
  type DirDVisualMode,
  type OverprintPalette,
} from './OverprintCanvas';
import { pressSynth } from './PressSynth';
import {
  InkCalibrationStrip,
  PhosphorMeter,
  PressDeck,
  RotaryDial,
  TactileFader,
} from './TelemetryWidgets';

interface InkPlateCombo {
  id: string;
  label: string;
  palette: OverprintPalette;
}

const INK_PLATES: readonly InkPlateCombo[] = [
  {
    id: 'cobalt-paper',
    label: 'COBALT / PAPER',
    palette: { bg: '#FAF9F5', plateA: '#0D0E12', plateB: '#2346FF', plateC: '#F68EC0', dark: false },
  },
  {
    id: 'ink-acid',
    label: 'NOIR / ACID',
    palette: { bg: '#0D0E12', plateA: '#F6F2E7', plateB: '#DAFF3E', plateC: '#1AE66B', dark: true },
  },
  {
    id: 'pink-noir',
    label: 'FLUORO / INK',
    palette: { bg: '#F68EC0', plateA: '#0D0E12', plateB: '#2346FF', plateC: '#DAFF3E', dark: false },
  },
  {
    id: 'thermal-rose',
    label: 'VOID / THERMAL',
    palette: { bg: '#151228', plateA: '#F68EC0', plateB: '#2346FF', plateC: '#DAFF3E', dark: true },
  },
];

const HERO_PRESETS: readonly { label: string; mode: DirDVisualMode; promptHint: string }[] = [
  ...HERO_PRESET_MAP,
  { label: 'Moire Torus', mode: 'moire-torus', promptHint: 'MOIRE TORUS' },
];

const BEHAVIORS = ['All', 'Ascii', 'Typography', '3D', 'Sound reactive', 'Motion'] as const;

const BLEND_MODES = ['normal', 'difference', 'multiply', 'exclusion'] as const;
type HeroBlendMode = (typeof BLEND_MODES)[number];

interface SheetStamp {
  id: number;
  xPct: number;
  yPct: number;
  kind: 0 | 1 | 2 | 3;
  rot: number;
  code: string;
}

const RAIL_SECTIONS = [
  { id: 'dird-manifest', code: '01' },
  { id: 'dird-patchbay', code: '02' },
  { id: 'dird-sheet', code: '03' },
  { id: 'dird-pinboard', code: '04' },
  { id: 'dird-ledger', code: '05' },
  { id: 'dird-colophon', code: '06' },
] as const;

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}

export function DirD() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hudReadoutRef = useRef<HTMLSpanElement | null>(null);
  const railBarRef = useRef<HTMLSpanElement | null>(null);
  const promptInputRef = useRef<HTMLInputElement | null>(null);
  const patchCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Global Press Deck physics & audio state
  const [drumShift, setDrumShift] = useState(5);
  const [inkBurn, setInkBurn] = useState(false);
  const [phaseInverted, setPhaseInverted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [droneActive, setDroneActive] = useState(false);
  const [frozen, setFrozen] = useState(false);

  const drumShiftRef = useRef(drumShift);
  drumShiftRef.current = drumShift;

  // Act 1 Hero state + Draggable Plate
  const [promptInput, setPromptInput] = useState('');
  const [appliedPrompt, setAppliedPrompt] = useState('OVERPRINT PRESS 04');
  const [heroMode, setHeroMode] = useState<DirDVisualMode>('ascii-sphere');
  const [heroNotice, setHeroNotice] = useState('');
  const [plateOffset, setPlateOffset] = useState({ x: 0, y: 0 });
  const [plateBlendIdx, setPlateBlendIdx] = useState(0);
  const plateDragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Act 2 Patchbay state
  const [viewerTitle, setViewerTitle] = useState('ASCII Column Relief');
  const [viewerCreator, setViewerCreator] = useState('by @mira_chen');
  const [viewerViews, setViewerViews] = useState('1.4k');
  const [viewerLikes, setViewerLikes] = useState(218);
  const [viewerRemixes, setViewerRemixes] = useState(46);
  const [viewerMode, setViewerMode] = useState<DirDVisualMode>('column-relief');
  const [viewerTab, setViewerTab] = useState<'controllers' | 'presets'>('controllers');
  const [density, setDensity] = useState(76);
  const [lightAngle, setLightAngle] = useState(132);
  const [speed, setSpeed] = useState(1.2);
  const [mouseReactive, setMouseReactive] = useState(true);
  const [soundReactive, setSoundReactive] = useState(false);
  const [inkPlateId, setInkPlateId] = useState<string>('ink-acid');
  const [savedFlag, setSavedFlag] = useState(false);
  const [likedFlag, setLikedFlag] = useState(false);
  const [patchStatus, setPatchStatus] = useState('');

  // Act 3 Press Sheet & Aspect state
  const [stamps, setStamps] = useState<SheetStamp[]>([
    { id: 1, xPct: 18, yPct: 32, kind: 0, rot: -8, code: 'BRK-0401' },
    { id: 2, xPct: 39, yPct: 71, kind: 2, rot: 14, code: 'BRK-0402' },
  ]);
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [aspectId, setAspectId] = useState<string>('16-9');

  // Act 4 Pinboard state
  const [behaviorFilter, setBehaviorFilter] = useState<(typeof BEHAVIORS)[number]>('All');
  const [searchFilter, setSearchFilter] = useState('');
  const [galleryLikes, setGalleryLikes] = useState<Record<string, boolean>>({});

  // Act 5 Ledger & FAQ state
  const [billingMode, setBillingMode] = useState<'yearly' | 'monthly'>('yearly');
  const [mcpCopied, setMcpCopied] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  // Stop synth drone on unmount (e.g. route change back to Dir A/B/C)
  useEffect(() => {
    return () => {
      pressSynth.dispose();
    };
  }, []);

  // High-frequency Scroll Velocity + Pointer Inertia Engine (zero React state churn)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mediaQuery.matches;
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let smoothSkew = 0;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let rafId = 0;
    let settling = false;

    const updateHud = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.round((window.scrollY / maxScroll) * 100);
      if (hudReadoutRef.current) {
        hudReadoutRef.current.textContent = `${Math.round(lastMouseX)
          .toString()
          .padStart(4, '0')} · ${Math.round(lastMouseY)
          .toString()
          .padStart(4, '0')}`;
      }
      if (railBarRef.current) {
        railBarRef.current.style.height = `${Math.max(8, pct)}%`;
      }
    };

    const applyVars = () => {
      const ds = drumShiftRef.current;
      const skew = reduced ? 0 : smoothSkew;
      const dx = reduced ? 0 : smoothPtrX;
      const dy = reduced ? 0 : smoothPtrY;

      root.style.setProperty('--drum-x', `${(ds + dx * 0.45).toFixed(2)}px`);
      root.style.setProperty('--drum-y', `${(ds * 0.72 + dy * 0.45).toFixed(2)}px`);
      root.style.setProperty('--scroll-skew', `${skew.toFixed(2)}deg`);
      root.style.setProperty('--scroll-tilt', `${(skew * 0.55).toFixed(2)}deg`);
      root.style.setProperty('--cursor-dx', `${dx.toFixed(2)}px`);
      root.style.setProperty('--cursor-dy', `${dy.toFixed(2)}px`);
    };

    const tick = () => {
      scrollVel *= 0.84;
      const targetSkew = Math.max(-9, Math.min(9, scrollVel * 0.16));
      smoothSkew += (targetSkew - smoothSkew) * 0.22;
      smoothPtrX += (targetPtrX - smoothPtrX) * 0.18;
      smoothPtrY += (targetPtrY - smoothPtrY) * 0.18;

      applyVars();

      const stillMoving =
        Math.abs(scrollVel) > 0.08 ||
        Math.abs(smoothSkew) > 0.04 ||
        Math.abs(targetPtrX - smoothPtrX) > 0.1 ||
        Math.abs(targetPtrY - smoothPtrY) > 0.1;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        smoothSkew = 0;
        applyVars();
        settling = false;
        rafId = 0;
      }
    };

    const kickLoop = () => {
      if (!settling) {
        settling = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      scrollVel = Math.max(-65, Math.min(65, y - lastScrollY));
      lastScrollY = y;
      updateHud();
      if (!reduced) kickLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetPtrX = nx * 8;
      targetPtrY = ny * 7;
      updateHud();
      if (!reduced) kickLoop();
    };

    const onReduceChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      applyVars();
    };

    applyVars();
    updateHud();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    mediaQuery.addEventListener('change', onReduceChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      mediaQuery.removeEventListener('change', onReduceChange);
    };
  }, []);

  // Re-sync CSS vars immediately when drumShift slider changes
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.style.setProperty('--drum-x', `${drumShift.toFixed(2)}px`);
    root.style.setProperty('--drum-y', `${(drumShift * 0.72).toFixed(2)}px`);
  }, [drumShift]);

  const activePlateCombo = useMemo(
    () => INK_PLATES.find((p) => p.id === inkPlateId) ?? INK_PLATES[1],
    [inkPlateId]
  );

  const filteredGallery = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      if (behaviorFilter !== 'All' && item.behavior !== behaviorFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.creator.toLowerCase().includes(q) ||
        item.behavior.toLowerCase().includes(q)
      );
    });
  }, [behaviorFilter, searchFilter]);

  const handlePromptSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = promptInput.trim();
    const nextPrompt = cleaned.length > 0 ? cleaned.toUpperCase() : 'OVERPRINT PRESS 04';
    setAppliedPrompt(nextPrompt);

    const lower = cleaned.toLowerCase();
    if (lower.includes('type') || lower.includes('font')) setHeroMode('kinetic-type');
    else if (lower.includes('3d') || lower.includes('torus')) setHeroMode('scene-3d');
    else if (lower.includes('moire') || lower.includes('ring')) setHeroMode('moire-torus');
    else if (lower.includes('logo')) setHeroMode('logo-motion');
    else if (lower.includes('wall') || lower.includes('gallery')) setHeroMode('animated-gallery');

    pressSynth.playPatchLoad();
    setHeroNotice(`OVERPRINTED // "${nextPrompt}"`);
    window.setTimeout(() => setHeroNotice(''), 2400);
  };

  const handleHeroPreset = (preset: (typeof HERO_PRESETS)[number]) => {
    setHeroMode(preset.mode);
    setAppliedPrompt(preset.promptHint);
    pressSynth.playPatchLoad();
    setHeroNotice(`PLATE SYNCED // ${preset.label.toUpperCase()}`);
    window.setTimeout(() => setHeroNotice(''), 2000);
  };

  // Draggable hero plate handlers
  const handlePlatePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    plateDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: plateOffset.x,
      origY: plateOffset.y,
    };
    pressSynth.playShutter(3);
  };

  const handlePlatePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!plateDragRef.current.active) return;
    const dx = e.clientX - plateDragRef.current.startX;
    const dy = e.clientY - plateDragRef.current.startY;
    setPlateOffset({
      x: Math.max(-520, Math.min(280, plateDragRef.current.origX + dx)),
      y: Math.max(-120, Math.min(440, plateDragRef.current.origY + dy)),
    });
  };

  const handlePlatePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!plateDragRef.current.active) return;
    plateDragRef.current.active = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    pressSynth.playShutter(1);
  };

  const loadGalleryIntoPatchbay = (item: GalleryItem) => {
    setViewerTitle(item.title);
    setViewerCreator(item.creator);
    setViewerViews(item.views);
    setViewerLikes(item.likes);
    setViewerRemixes(item.remixes);
    setViewerMode(item.mode);
    setDensity(item.defaultDensity);
    setLightAngle(item.defaultAngle);
    setSpeed(item.defaultSpeed);
    setSoundReactive(item.behavior === 'Sound reactive');
    setViewerTab('controllers');
    pressSynth.playPatchLoad();
    setPatchStatus(`PATCHED // ${item.title.toUpperCase()}`);
    window.setTimeout(() => setPatchStatus(''), 2400);
    scrollToSection('dird-patchbay');
  };

  const handleExportPng = () => {
    const canvas = patchCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${viewerTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-overprint.png`;
    link.href = url;
    link.click();
    pressSynth.playStamp();
    setPatchStatus('PNG EXPORTED');
    window.setTimeout(() => setPatchStatus(''), 2000);
  };

  const handleExportSvg = () => {
    const svg = exportOverprintSvg(viewerMode, {
      density,
      lightAngle,
      drumShift,
      soundReactive,
      promptText: appliedPrompt,
      palette: activePlateCombo.palette,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${viewerTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-3plate.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    pressSynth.playStamp();
    setPatchStatus('3-PLATE SVG EXPORTED');
    window.setTimeout(() => setPatchStatus(''), 2000);
  };

  const handleCopyEmbed = async () => {
    const snippet = `<iframe src="https://brik.space/embed/${viewerMode}?density=${density}&angle=${lightAngle}&drum=${drumShift}" width="960" height="640" style="border:0"></iframe>`;
    try {
      await navigator.clipboard.writeText(snippet);
      pressSynth.playPatchLoad();
      setPatchStatus('EMBED COPIED');
    } catch {
      setPatchStatus('EMBED READY');
    }
    window.setTimeout(() => setPatchStatus(''), 2000);
  };

  const handleVoidStamp = (e: ReactMouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[data-no-stamp="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(4, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(6, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    pressSynth.playStamp();
    setStamps((prev) => {
      const nextId = (prev[prev.length - 1]?.id ?? 0) + 1;
      const stamped: SheetStamp = {
        id: nextId,
        xPct,
        yPct,
        kind: (nextId % 4) as 0 | 1 | 2 | 3,
        rot: ((nextId * 37) % 44) - 22,
        code: `BRK-${(400 + nextId).toString().padStart(4, '0')}`,
      };
      return [...prev.slice(-39), stamped];
    });
  };

  const handleCopyMcp = async () => {
    try {
      await navigator.clipboard.writeText('https://brik.space/connect/mcp');
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
    pressSynth.playPatchLoad();
    setMcpCopied(true);
    window.setTimeout(() => setMcpCopied(false), 2000);
  };

  const activeBlend: HeroBlendMode = BLEND_MODES[plateBlendIdx];
  const currentPillar = WORKFLOW_PILLARS[activePillarIdx];

  return (
    <div
      ref={rootRef}
      className={`theme-dir-d relative min-h-screen overflow-x-clip bg-[#F6F2E7] text-[#0D0E12] ${
        frozen ? 'dird-frozen' : ''
      }`}
    >
      {/* Inline SVG Ink-Bleed Displacement Filter */}
      <svg className="pointer-events-none fixed h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="dird-ink-bleed">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={inkBurn ? 3.2 : 0} />
          </filter>
        </defs>
      </svg>

      {/* Darkroom Phase Invert Difference Layer */}
      {phaseInverted && (
        <div
          aria-hidden="true"
          className="dird-phase-inverted pointer-events-none fixed inset-0 z-[45] bg-white"
        />
      )}

      {/* Top-Left Pinned Anti-Nav Telemetry Stamp */}
      <header className="fixed top-4 left-4 z-[46] flex flex-wrap items-center gap-2 border border-[#0D0E12]/15 bg-[#FAF9F5]/92 px-3 py-1.5 font-[family-name:var(--font-dir-d-mono)] text-[10px] tracking-[0.06em] uppercase backdrop-blur-xs">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#1AE66B]" />
        <span className="font-bold text-[#0D0E12]">/brik</span>
        <span className="text-[#0D0E12]/35">|</span>
        <span ref={hudReadoutRef} className="tabular-nums text-[#2346FF]">
          0000 · 0000
        </span>
      </header>

      {/* Extreme Right-Edge Vertical Navigation Rail */}
      <nav
        aria-label="Dir D vertical section rail"
        className="fixed top-0 right-0 bottom-0 z-[46] hidden w-10 flex-col items-center justify-between border-l border-[#0D0E12]/15 bg-[#F6F2E7]/90 py-5 backdrop-blur-xs md:flex"
      >
        <div className="font-[family-name:var(--font-dir-d-mono)] text-[10px] font-bold text-[#2346FF]">
          ⊕
        </div>

        <ul className="flex flex-col items-center gap-4">
          {RAIL_SECTIONS.map((sec) => (
            <li key={sec.id}>
              <button
                type="button"
                onClick={() => {
                  pressSynth.playShutter(4);
                  scrollToSection(sec.id);
                }}
                className="writing-vertical-rl cursor-pointer py-1 font-[family-name:var(--font-dir-d-mono)] text-[9px] tracking-[0.1em] text-[#0D0E12]/75 transition-colors hover:text-[#2346FF]"
              >
                {sec.code}
              </button>
            </li>
          ))}
        </ul>

        <div className="relative h-16 w-2 border border-[#0D0E12] bg-white">
          <span
            ref={railBarRef}
            className="absolute bottom-0 left-0 right-0 bg-[#1AE66B]"
            style={{ height: '12%' }}
          />
        </div>
      </nav>

      {/* Floating Hardware Press Deck */}
      <PressDeck
        drumShift={drumShift}
        onDrumShift={(v) => setDrumShift(v)}
        inkBurn={inkBurn}
        onToggleBurn={() => {
          pressSynth.playShutter(5);
          setInkBurn((v) => !v);
        }}
        phaseInverted={phaseInverted}
        onTogglePhase={() => {
          setPhaseInverted((prev) => {
            const next = !prev;
            pressSynth.playPhaseFlip(next);
            return next;
          });
        }}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          setSoundEnabled((prev) => {
            const next = !prev;
            pressSynth.setEnabled(next);
            if (next) pressSynth.playPatchLoad();
            else setDroneActive(false);
            return next;
          });
        }}
        droneActive={droneActive}
        onToggleDrone={() => {
          setDroneActive((prev) => {
            const next = !prev;
            if (next && !soundEnabled) {
              setSoundEnabled(true);
              pressSynth.setEnabled(true);
            }
            pressSynth.setDrone(next, drumShift);
            return next;
          });
        }}
        frozen={frozen}
        onToggleFreeze={() => {
          pressSynth.playShutter(2);
          setFrozen((v) => !v);
        }}
      />

      {/* =========================================================
          ACT 1 — FRACTURED OVERPRINT HERO
         ========================================================= */}
      <section
        id="dird-manifest"
        className="relative min-h-[106vh] w-full overflow-hidden pr-0 md:pr-10"
      >
        {/* Uneven 68% Fluoro-Pink + Pixel Dither Wash / 32% Bone-Cream Margin */}
        <div
          aria-hidden="true"
          className="riso-halftone-heavy absolute inset-y-0 left-0 w-full md:w-[68%]"
          style={{
            background:
              'linear-gradient(176deg, #D8D4DC 0%, #E9B8CE 44%, #F68EC0 100%)',
          }}
        >
          <PixelDitherBackdrop promptText={appliedPrompt} paused={frozen} drumShift={drumShift} />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 hidden border-l border-dashed border-[#0D0E12]/30 bg-[#F6F2E7] md:block md:w-[32%]"
        />

        {/* Kyoichi Tsuzuki / Apartamento Overprint Layer-Crash (Giant Mix-Blend Fluoro-Pink + Upside-Down Echo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[20vh] z-10 overflow-hidden select-none"
          style={{ mixBlendMode: 'multiply' }}
        >
          <div className="font-[family-name:var(--font-dir-d-display)] text-[18vw] font-black leading-[0.82] tracking-[-0.06em] text-[#FF2A8F]/85">
            HAPPY TOOLS
          </div>
          <div className="rotate-180 font-[family-name:var(--font-dir-d-display)] text-[14vw] font-black leading-[0.8] tracking-[-0.05em] text-[#FF2A8F]/45">
            VICTIMS // 04
          </div>
        </div>

        {/* Dense Vertical Japanese Editorial Overprint Column (Image 3) */}
        <div
          aria-hidden="true"
          className="writing-vertical-rl pointer-events-none absolute bottom-12 left-[52%] z-15 hidden h-56 font-[family-name:var(--font-dir-d-mono)] text-[11px] font-bold leading-snug tracking-[0.18em] text-[#FF2A8F] md:block"
        >
          改訂版 // 誰も見たことのない道具を今ここで組み上げる // 非対称印刷実験室
        </div>

        {/* Upper-left Brutalist Collage Cluster (Checkerboard + Mint + Hot Magenta + Scattered Glyphs) */}
        <div className="pointer-events-none relative z-10 hidden pl-[6%] pt-16 md:block">
          <div className="relative h-[30vh] w-[42vw]">
            <div className="dird-checkerboard-bold absolute top-0 left-0 h-16 w-40 opacity-90" />
            <div className="absolute top-6 left-24 h-24 w-28 bg-[#00FF9D] mix-blend-multiply" />
            <div className="absolute top-14 left-10 h-14 w-36 bg-[#FF1E7A]" />
            <div className="absolute top-28 left-2 bg-[#0D0E12] px-2 py-0.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] tracking-[0.16em] text-[#DAFF3E]">
              + 28 42 +
            </div>

            {/* Scattered Coordinate Glyphs */}
            <div className="absolute top-4 left-64 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold tracking-[0.55em] text-[#FF1E7A]">
              + × ○ ++
            </div>
            <div className="absolute top-10 left-72 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold tracking-[0.65em] text-[#2346FF]">
              B R I K
            </div>
            <div className="absolute top-16 left-80 font-[family-name:var(--font-dir-d-pixel)] text-sm tracking-[0.55em] text-[#0D0E12]">
              0 4 □ 0 1
            </div>
          </div>
        </div>

        {/* Marathon-style Solid Acid-Chartreuse Vertical Side Banner */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-10 bottom-0 z-15 hidden w-[68px] flex-col items-center justify-between bg-[#DAFF3E] py-6 lg:flex"
        >
          <div className="font-[family-name:var(--font-dir-d-mono)] text-[9px] font-bold tracking-[0.14em] text-[#0D0E12]">
            +28.42
          </div>
          <div className="writing-vertical-rl font-[family-name:var(--font-dir-d-display)] text-5xl font-black tracking-[-0.04em] text-[#0D0E12]">
            BRIK—04
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="dird-checkerboard-bold h-12 w-12 rounded-full" />
            <div className="dird-barcode h-6 w-12" />
            <span className="font-[family-name:var(--font-dir-d-mono)] text-[8px] font-bold text-[#0D0E12]">
              BA000077
            </span>
          </div>
        </div>

        {/* Right-Margin Calibration */}
        <div className="pointer-events-none absolute top-16 right-28 z-10 hidden flex-col items-end gap-8 md:flex">
          <InkCalibrationStrip />
        </div>

        {/* Floating Containerless Background Generative Sculpture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18vh] left-[4%] z-12 hidden h-[420px] w-[420px] opacity-75 md:block"
        >
          <OverprintStageCanvas
            mode="moire-torus"
            density={68}
            lightAngle={118}
            speed={0.95}
            drumShift={drumShift}
            paused={frozen}
            promptText={appliedPrompt}
            palette={{
              bg: 'transparent',
              plateA: '#0D0E12',
              plateB: '#2346FF',
              plateC: '#FF1E7A',
              dark: false,
            }}
            ariaLabel="Floating background moire torus"
          />
        </div>

        {/* Draggable Acid-Chartreuse Live Instrument Slab (no outer frame/header chrome) */}
        <div
          className="relative z-25 mx-4 mt-20 md:absolute md:top-[10vh] md:left-[43%] md:m-0 md:w-[min(51vw,690px)]"
          style={{
            transform: `translate3d(${plateOffset.x}px, ${plateOffset.y}px, 0)`,
            mixBlendMode: activeBlend,
          }}
        >
          <div
            onPointerDown={handlePlatePointerDown}
            onPointerMove={handlePlatePointerMove}
            onPointerUp={handlePlatePointerUp}
            className="relative cursor-grab bg-[#DAFF3E] p-3 select-none active:cursor-grabbing"
          >
            <div className="mb-1 flex items-center justify-between font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase text-[#0D0E12]">
              <span>⋮⋮ 01</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    pressSynth.playShutter(plateBlendIdx + 1);
                    setPlateBlendIdx((i) => (i + 1) % BLEND_MODES.length);
                  }}
                  className="bg-[#0D0E12] px-1.5 py-0.5 text-[#DAFF3E] hover:bg-[#2346FF]"
                >
                  {activeBlend.toUpperCase()}
                </button>
                {(plateOffset.x !== 0 || plateOffset.y !== 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      pressSynth.playShutter(0);
                      setPlateOffset({ x: 0, y: 0 });
                    }}
                    className="bg-[#FF1E7A] px-1.5 py-0.5 text-[#FAF9F5]"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            <div className="relative h-[280px] w-full overflow-hidden sm:h-[340px] lg:h-[380px]">
              <OverprintStageCanvas
                mode={heroMode}
                density={76}
                lightAngle={128}
                speed={1.25}
                drumShift={drumShift}
                paused={frozen}
                promptText={appliedPrompt}
                palette={{
                  bg: 'transparent',
                  plateA: '#0D0E12',
                  plateB: '#2346FF',
                  plateC: '#F68EC0',
                  dark: false,
                }}
                ariaLabel={`Hero overprint generative visual in ${heroMode} mode`}
              />
            </div>

            <div className="mt-1 flex items-center justify-between font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase text-[#0D0E12]">
              <span>@{heroMode}</span>
              <div className="w-32">
                <PhosphorMeter label="" value={88} compact accent="cobalt" />
              </div>
            </div>
          </div>
        </div>

        {/* Monumental Edge-Bleed 3-Regime Collision Headline */}
        <div
          className={`pointer-events-none relative z-20 mt-10 px-2 md:mt-[33vh] md:px-0 ${
            inkBurn ? 'dird-ink-burned' : ''
          }`}
        >
          <h1 className="sr-only">Build the design tool you wish existed</h1>
          <div className="-translate-x-[3vw]">
            <CollisionText
              text="design tool"
              pixelColor="#EAFF4A"
              ghostColor="#2346FF"
              shearFactor={1.1}
              baseClassName="text-[15.5vw] md:text-[13vw] lg:text-[12vw] font-semibold leading-[0.82] tracking-[-0.055em] text-white/60"
            />
          </div>
          <div className="pl-[16vw] md:pl-[26vw]">
            <CollisionText
              text="you wish"
              serif
              pixelColor="#2346FF"
              ghostColor="#DAFF3E"
              shearFactor={-1.25}
              baseClassName="text-[15.5vw] md:text-[13vw] lg:text-[12vw] font-normal italic leading-[0.82] tracking-[-0.04em] text-[#0D0E12]/85"
            />
          </div>
          <div className="pl-[3vw] md:pl-[5vw]">
            <CollisionText
              text="existed."
              pixelColor="#DAFF3E"
              ghostColor="#F68EC0"
              shearFactor={0.9}
              baseClassName="text-[16vw] md:text-[13.5vw] lg:text-[12.5vw] font-bold leading-[0.82] tracking-[-0.055em] text-[#0D0E12]"
            />
          </div>
        </div>

        {/* Stair-Stepped Micro Prompt Bar + Ragged Preset Chips */}
        <div className="relative z-30 mx-4 mt-8 mb-8 md:absolute md:right-14 md:bottom-8 md:m-0 md:w-[440px]">
          <form
            onSubmit={handlePromptSubmit}
            className="flex items-stretch border border-[#0D0E12]/20 bg-[#FAF9F5]"
          >
            <span className="flex items-center bg-[#0D0E12] px-2.5 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold text-[#DAFF3E]">
              &gt;_
            </span>
            <input
              ref={promptInputRef}
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="go on, make something..."
              aria-label="Describe a design tool to generate"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-[family-name:var(--font-dir-d-mono)] text-xs text-[#0D0E12] placeholder:text-[#0D0E12]/45 focus:outline-none"
            />
            <button
              type="submit"
              className="flex cursor-pointer items-center gap-1 bg-[#0D0E12] px-3.5 py-2 font-[family-name:var(--font-dir-d-mono)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#DAFF3E] transition-colors hover:bg-[#2346FF]"
            >
              RUN
              <IconArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </form>

          {heroNotice && (
            <div className="mt-1.5 inline-block bg-[#0D0E12] px-2 py-0.5 font-[family-name:var(--font-dir-d-mono)] text-[10px] text-[#1AE66B]">
              {heroNotice}
            </div>
          )}

          {/* Ragged Stair-Stepped Preset Chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {HERO_PRESETS.map((preset, idx) => {
              const active = heroMode === preset.mode;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleHeroPreset(preset)}
                  style={{ marginLeft: idx === 3 ? '18px' : undefined }}
                  className={`cursor-pointer px-2.5 py-1 font-[family-name:var(--font-dir-d-mono)] text-[10px] uppercase tracking-[0.05em] transition-transform hover:-translate-y-0.5 ${
                    active
                      ? 'bg-[#0D0E12] font-semibold text-[#DAFF3E]'
                      : 'border border-[#0D0E12]/20 bg-[#FAF9F5] text-[#0D0E12] hover:bg-[#DAFF3E]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 2 — COBALT ASCII INTERFERENCE FIELD & HARDWARE PATCHBAY
         ========================================================= */}
      <section
        id="dird-patchbay"
        className="relative overflow-hidden bg-[#FAF9F5] py-16 pr-0 md:py-24 md:pr-10"
      >
        {/* Full-Bleed Live Animated Cobalt ASCII Wallpaper */}
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <CobaltFieldCanvas promptText={appliedPrompt} paused={frozen} drumShift={drumShift} />
        </div>

        <div className="relative z-10 mx-auto grid max-w-[1520px] grid-cols-1 gap-8 px-4 md:px-8 lg:grid-cols-[12%_56%_32%] lg:gap-6">
          {/* Col 1: Colossal Vertical Rotated Clipped Title */}
          <div className="relative flex items-start justify-start overflow-hidden lg:min-h-[540px]">
            <div className="lg:writing-vertical-rl lg:rotate-180">
              <CollisionText
                text="LIVE_PATCH"
                pixelColor="#2346FF"
                ghostColor="#F68EC0"
                shearFactor={0.8}
                baseClassName="text-[11vw] lg:text-[72px] font-bold leading-none tracking-[-0.05em] text-[#0D0E12]"
              />
            </div>
          </div>

          {/* Col 2: Naked Floating Stage with X-Ray Cursor Loupe */}
          <div className="lg:mt-20">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] uppercase text-[#0D0E12]">
              <div className="flex items-center gap-2">
                <span className="bg-[#DAFF3E] px-1.5 py-0.5 font-bold text-[#0D0E12]">02</span>
                <span className="bg-[#FAF9F5]/85 px-1.5 py-0.5 font-semibold">{viewerTitle}</span>
              </div>
              <span className="bg-[#0D0E12] px-1.5 py-0.5 text-[#1AE66B]">⊕</span>
            </div>

            <div className="relative h-[380px] w-full overflow-hidden sm:h-[460px]">
              <OverprintStageCanvas
                canvasRef={patchCanvasRef}
                mode={viewerMode}
                density={density}
                lightAngle={lightAngle}
                speed={speed}
                drumShift={drumShift}
                mouseReactive={mouseReactive}
                soundReactive={soundReactive}
                paused={frozen}
                promptText={appliedPrompt}
                palette={
                  activePlateCombo.id === 'cobalt-paper'
                    ? { ...activePlateCombo.palette, bg: 'transparent' }
                    : activePlateCombo.palette
                }
                xrayLoupe
                ariaLabel={`Interactive overprint patchbay for ${viewerTitle}`}
                className="cursor-crosshair"
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] text-[#0D0E12]/75">
              <span className="bg-[#FAF9F5]/85 px-1.5 py-0.5">{viewerCreator}</span>
              <span className="bg-[#0D0E12] px-1.5 py-0.5 tabular-nums text-[#DAFF3E]">
                {viewerViews} · {viewerLikes} · {viewerRemixes}
              </span>
            </div>
          </div>

          {/* Col 3: Unboxed Floating Exchange-Oscilloscope Controls */}
          <div className="relative z-20 lg:-mt-24">
            <div className="p-2 backdrop-blur-[2px]">
              <div className="flex items-center justify-between border-b border-[#0D0E12]/15 pb-2">
                <h2 className="font-[family-name:var(--font-dir-d-display)] text-lg font-bold tracking-tight text-[#0D0E12]">
                  {viewerTitle}
                </h2>
                <span className="font-[family-name:var(--font-dir-d-mono)] text-xs text-[#0D0E12]">⊕</span>
              </div>

              {/* Live 4-Channel Phosphor Telemetry Meters */}
              <div className="mt-3 grid grid-cols-2 gap-2.5 border border-[#0D0E12]/20 bg-white/80 p-2.5">
                <PhosphorMeter label="DENSITY" value={density} accent="green" />
                <PhosphorMeter label="ANGLE" value={Math.round((lightAngle / 360) * 100)} accent="lime" />
                <PhosphorMeter label="VELOCITY" value={Math.round((speed / 3) * 100)} accent="cobalt" />
                <PhosphorMeter label="DRUM_PX" value={Math.round((drumShift / 18) * 100)} accent="pink" />
              </div>

              {/* Tab Switch */}
              <div className="mt-3 grid grid-cols-2 border border-[#0D0E12]/15 font-[family-name:var(--font-dir-d-mono)] text-[10px] font-semibold uppercase">
                <button
                  type="button"
                  onClick={() => {
                    pressSynth.playShutter(1);
                    setViewerTab('controllers');
                  }}
                  className={`cursor-pointer py-1.5 ${
                    viewerTab === 'controllers'
                      ? 'bg-[#0D0E12] text-[#DAFF3E]'
                      : 'bg-transparent text-[#0D0E12] hover:bg-[#DAFF3E]/50'
                  }`}
                >
                  [CONTROLLERS]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pressSynth.playShutter(2);
                    setViewerTab('presets');
                  }}
                  className={`cursor-pointer border-l border-[#0D0E12]/15 py-1.5 ${
                    viewerTab === 'presets'
                      ? 'bg-[#0D0E12] text-[#DAFF3E]'
                      : 'bg-transparent text-[#0D0E12] hover:bg-[#DAFF3E]/50'
                  }`}
                >
                  [PRESETS]
                </button>
              </div>

              {viewerTab === 'controllers' ? (
                <div className="mt-4 space-y-3.5">
                  <TactileFader
                    label="Glyph Density"
                    value={density}
                    min={30}
                    max={100}
                    unit="%"
                    onChange={setDensity}
                  />
                  <TactileFader
                    label="Oscillation Speed"
                    value={speed}
                    min={0}
                    max={3}
                    step={0.1}
                    unit="x"
                    onChange={setSpeed}
                  />
                  <TactileFader
                    label="Drum Misregister"
                    value={drumShift}
                    min={0}
                    max={18}
                    step={0.5}
                    unit="px"
                    onChange={setDrumShift}
                  />

                  <RotaryDial label="Light Azimuth" value={lightAngle} onChange={setLightAngle} />

                  <div className="grid grid-cols-2 gap-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] uppercase">
                    <button
                      type="button"
                      aria-pressed={mouseReactive}
                      onClick={() => {
                        pressSynth.playShutter(6);
                        setMouseReactive((v) => !v);
                      }}
                      className={`cursor-pointer px-2 py-1.5 text-left ${
                        mouseReactive ? 'bg-[#0D0E12] text-[#1AE66B]' : 'border border-[#0D0E12]/15 bg-white text-[#0D0E12]'
                      }`}
                    >
                      MOUSE: {mouseReactive ? 'LIVE' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={soundReactive}
                      onClick={() => {
                        pressSynth.playShutter(7);
                        setSoundReactive((v) => !v);
                      }}
                      className={`cursor-pointer px-2 py-1.5 text-left ${
                        soundReactive ? 'bg-[#0D0E12] text-[#DAFF3E]' : 'border border-[#0D0E12]/15 bg-white text-[#0D0E12]'
                      }`}
                    >
                      PULSE: {soundReactive ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  {[
                    ...VIEWER_PRESETS,
                    {
                      id: 'moire-torus',
                      label: 'Moire Interference Torus',
                      mode: 'moire-torus' as DirDVisualMode,
                      density: 84,
                      lightAngle: 145,
                      speed: 1.5,
                      soundReactive: true,
                    },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setViewerTitle(p.label);
                        setViewerMode(p.mode);
                        setDensity(p.density);
                        setLightAngle(p.lightAngle);
                        setSpeed(p.speed);
                        setSoundReactive(p.soundReactive);
                        pressSynth.playPatchLoad();
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left font-[family-name:var(--font-dir-d-mono)] text-[11px] uppercase transition-colors ${
                        viewerMode === p.mode
                          ? 'bg-[#0D0E12] text-[#DAFF3E]'
                          : 'border border-[#0D0E12]/15 bg-white text-[#0D0E12] hover:bg-[#DAFF3E]'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span className="text-[9px] opacity-75">{p.mode}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* 4 Ink-Plate Combo Swatches */}
              <div className="mt-4 border-t border-[#0D0E12]/15 pt-3">
                <div className="grid grid-cols-2 gap-1.5">
                  {INK_PLATES.map((combo) => (
                    <button
                      key={combo.id}
                      type="button"
                      onClick={() => {
                        pressSynth.playShutter(combo.id.length);
                        setInkPlateId(combo.id);
                      }}
                      className={`flex cursor-pointer items-center gap-1.5 px-2 py-1 font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase ${
                        inkPlateId === combo.id
                          ? 'bg-[#DAFF3E] font-bold text-[#0D0E12]'
                          : 'border border-[#0D0E12]/15 bg-white text-[#0D0E12]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 border border-[#0D0E12]/25"
                        style={{ backgroundColor: combo.palette.bg }}
                      />
                      <span className="truncate">{combo.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Stamps */}
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#0D0E12]/15 pt-3 font-[family-name:var(--font-dir-d-mono)] text-[10px] font-semibold uppercase">
                <button
                  type="button"
                  onClick={() => {
                    pressSynth.playStamp();
                    setSavedFlag((s) => !s);
                  }}
                  className={`flex cursor-pointer items-center gap-1 px-2.5 py-1.5 ${
                    savedFlag ? 'bg-[#1AE66B] text-[#0D0E12]' : 'border border-[#0D0E12]/15 bg-white text-[#0D0E12] hover:bg-[#DAFF3E]'
                  }`}
                >
                  <IconBookmark filled={savedFlag} className="h-3 w-3" />
                  {savedFlag ? 'SAVED' : 'SAVE'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    pressSynth.playPatchLoad();
                    setViewerRemixes((r) => r + 1);
                    setLikedFlag(true);
                    setViewerLikes((l) => (likedFlag ? l : l + 1));
                    setPatchStatus('REMIXED WITH LINEAGE');
                    window.setTimeout(() => setPatchStatus(''), 1800);
                  }}
                  className="flex cursor-pointer items-center gap-1 bg-[#F68EC0] px-2.5 py-1.5 text-[#0D0E12] hover:bg-[#DAFF3E]"
                >
                  <IconRefresh className="h-3 w-3" />
                  REMIX (+1)
                </button>
                <button
                  type="button"
                  onClick={handleExportPng}
                  className="flex cursor-pointer items-center gap-1 bg-[#0D0E12] px-2.5 py-1.5 text-[#DAFF3E] hover:bg-[#2346FF]"
                >
                  <IconDownload className="h-3 w-3" />
                  PNG
                </button>
                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="flex cursor-pointer items-center gap-1 border border-[#0D0E12]/15 bg-white px-2.5 py-1.5 text-[#0D0E12] hover:bg-[#DAFF3E]"
                >
                  SVG
                </button>
                <button
                  type="button"
                  onClick={handleCopyEmbed}
                  className="flex cursor-pointer items-center gap-1 border border-[#0D0E12]/15 bg-white px-2.5 py-1.5 text-[#0D0E12] hover:bg-[#DAFF3E]"
                >
                  <IconCopy className="h-3 w-3" />
                  EMBED
                </button>
              </div>

              {patchStatus && (
                <div className="mt-2 bg-[#0D0E12] px-2 py-1 font-[family-name:var(--font-dir-d-mono)] text-[10px] text-[#1AE66B]">
                  {patchStatus}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 3 — UNCUT PRESS SHEET INTERLUDE (SCALE WHIPLASH + STAMPING)
         ========================================================= */}
      <section id="dird-sheet" className="relative pr-0 md:pr-10">
        {/* Upper 82vh Stampable Bone-Cream Void */}
        <div
          onClick={handleVoidStamp}
          className="relative min-h-[82vh] w-full cursor-crosshair overflow-hidden bg-[#FAF7EC] select-none"
        >
          {/* Stepped Brutalist Zine Collage Strip + 01..16 / 17..30 Numbered Index Columns */}
          <div aria-hidden="true" className="pointer-events-none absolute top-10 left-0 z-10 hidden flex-col md:flex">
            <div className="dird-checkerboard-silver h-14 w-24" />
            <div className="h-8 w-16 bg-[#FF1E7A]" />
            <div className="h-7 w-28 bg-[#DAFF3E]" />
            <NumberedZineColumn start={1} count={16} className="mt-3 pl-2" />
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute top-14 right-4 z-10 hidden flex-col items-end md:flex">
            <div className="dird-checkerboard-bold h-12 w-24" />
            <PixelScaleIcon className="my-2 h-16 w-16 text-[#0D0E12]" />
            <NumberedZineColumn start={17} count={14} className="items-end" />
          </div>

          <PixelGlobeIcon className="pointer-events-none absolute top-[46%] left-[22%] z-10 hidden h-24 w-24 text-[#0D0E12]/20 md:block" />

          {/* User-stamped Risograph Artifacts */}
          {stamps.map((st) => (
            <div
              key={st.id}
              aria-hidden="true"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${st.xPct}%`,
                top: `${st.yPct}%`,
                transform: `translate(-50%, -50%) rotate(${st.rot}deg)`,
              }}
            >
              {st.kind === 0 && (
                <div className="bg-[#DAFF3E] px-1.5 py-0.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] font-bold text-[#0D0E12]">
                  ⊕ REG-MARK
                </div>
              )}
              {st.kind === 1 && (
                <div className="riso-halftone-heavy h-10 w-10 bg-[#DAFF3E]" />
              )}
              {st.kind === 2 && (
                <div className="bg-[#2346FF] px-2 py-0.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] font-semibold text-[#DAFF3E]">
                  {st.code}
                </div>
              )}
              {st.kind === 3 && (
                <div className="font-[family-name:var(--font-dir-d-pixel)] text-2xl leading-none text-[#F68EC0]">
                  ✕
                </div>
              )}
            </div>
          ))}

          {/* Tiny Off-Center Over-Inked Fluoro-Pink Specimen Ticket + Stepped Checkerboard Tab */}
          <button
            type="button"
            data-no-stamp="true"
            onClick={(e) => {
              e.stopPropagation();
              pressSynth.playShutter(activePillarIdx + 1);
              setActivePillarIdx((i) => (i + 1) % WORKFLOW_PILLARS.length);
            }}
            className="riso-halftone-heavy relative z-20 mx-auto my-24 flex w-[245px] min-h-[310px] cursor-pointer flex-col justify-between bg-[#F575B8] p-4 text-left text-[#0D0E12] transition-transform hover:-translate-y-1 md:absolute md:top-[22%] md:left-[60%] md:my-0"
          >
            <span
              aria-hidden="true"
              className="dird-checkerboard-bold pointer-events-none absolute -top-5 -right-6 h-10 w-20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 -left-5 h-6 w-20 bg-[#DAFF3E]"
            />

            <div className="flex items-center justify-between font-[family-name:var(--font-dir-d-mono)] text-[9px] font-bold uppercase">
              <span>0{activePillarIdx + 1}/03</span>
              <span className="bg-[#DAFF3E] px-1.5 py-0.5">↻</span>
            </div>

            <div className="my-auto">
              <h3 className="font-[family-name:var(--font-dir-d-display)] text-2xl font-bold leading-tight tracking-tight">
                {currentPillar.title}
              </h3>
              <p className="mt-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] leading-relaxed text-[#0D0E12]/90">
                {currentPillar.description}
              </p>
            </div>

            <div className="border-t border-[#0D0E12]/25 pt-2 font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase">
              ⊕
            </div>
          </button>

          {/* Microscopic Opposite Bottom-Left Caption */}
          <div className="absolute bottom-5 left-5 z-20 flex items-center gap-2 font-[family-name:var(--font-dir-d-mono)] text-[9px] tabular-nums text-[#0D0E12]/65">
            <span>⊕ {stamps.length}</span>
            {stamps.length > 0 && (
              <button
                type="button"
                data-no-stamp="true"
                onClick={(e) => {
                  e.stopPropagation();
                  pressSynth.playShutter(0);
                  setStamps([]);
                }}
                className="cursor-pointer bg-[#0D0E12] px-1.5 py-0.5 text-[#DAFF3E] hover:bg-[#2346FF]"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Lower 68vh Over-Inked Magenta Collision Plate */}
        <div className="riso-halftone-heavy relative min-h-[68vh] w-full overflow-hidden bg-[#F464AE]">
          {/* Ransom Collage Mixed-Regime Word Crashing Across Magenta */}
          <div className="pointer-events-none relative z-10 pt-8 pl-6 md:pl-[46%]">
            <RansomCollageWord
              text="C:O:N:T:R:O:L"
              className="text-4xl md:text-6xl"
            />
          </div>

          {/* Cropped 30vw Low-Contrast Translucent Blush Word */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-[6vw] -bottom-[6vw] font-[family-name:var(--font-dir-d-display)] text-[31vw] font-bold leading-[0.78] tracking-[-0.06em] text-white/32 select-none"
            style={{ transform: 'skewX(var(--scroll-skew, 0deg))' }}
          >
            control
          </div>

          {/* Piercing Acid-Chartreuse Aspect Morph Micro-Specimen Box */}
          <div className="relative z-20 mx-auto my-12 w-[274px] bg-[#DAFF3E] p-3 md:absolute md:top-[14%] md:left-[18%] md:my-0">
            <div className="flex items-center justify-between font-[family-name:var(--font-dir-d-mono)] text-[9px] font-bold uppercase text-[#0D0E12]">
              <span>⊕</span>
              <span className="tabular-nums">
                {COMPOSITION_PRESETS.find((c) => c.id === aspectId)?.dimensions}
              </span>
            </div>

            <div className="mt-2 h-[205px] w-full">
              <AspectMorphCanvas activeAspectId={aspectId} paused={frozen} drumShift={drumShift} />
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1 font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase">
              {COMPOSITION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    pressSynth.playTick(0.6);
                    setAspectId(preset.id);
                  }}
                  className={`cursor-pointer px-1.5 py-1 text-left ${
                    aspectId === preset.id
                      ? 'bg-[#0D0E12] font-bold text-[#DAFF3E]'
                      : 'bg-white/85 text-[#0D0E12] hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 4 — ANTI-GRID DARKROOM PINBOARD
         ========================================================= */}
      <section
        id="dird-pinboard"
        className="riso-cobalt-dots relative overflow-hidden bg-[#0D0E12] pb-24 pr-0 text-[#F6F2E7] md:pr-10"
      >
        {/* Slanted Dual-Track Kinetic Marquee Ribbon */}
        <div className="-mx-8 mt-6 -rotate-2 overflow-hidden">
          <div className="bg-[#F68EC0] py-1.5 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold tracking-[0.08em] uppercase text-[#0D0E12]">
            <div className="dird-marquee-track">
              {[0, 1].map((dup) => (
                <span key={dup} className="whitespace-nowrap px-4">
                  // BRIK_OVERPRINT // {appliedPrompt} // PLAYABLE_SIGNED_OUT // REMIX_WITH_LINEAGE // 45_COMPOSITION_SIZES //
                </span>
              ))}
            </div>
          </div>
          <div className="bg-[#DAFF3E] py-1.5 font-[family-name:var(--font-dir-d-pixel)] text-sm tracking-[0.06em] uppercase text-[#0D0E12]">
            <div className="dird-marquee-track-rev">
              {[0, 1].map((dup) => (
                <span key={dup} className="whitespace-nowrap px-4">
                  [TEAM_PICKS] [COMMUNITY] [ASCII_SPHERE] [KINETIC_TYPE] [3D_TORUS] [SOUND_REACTIVE] [MOIRE_RING] //
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Pinboard Header & Filter Rail */}
        <div className="mx-auto mt-14 max-w-[1440px] px-4 md:px-10">
          <TelemetrySymbolStrip code="BA000077" className="mb-4 text-[#DAFF3E]" />
          <div className="flex flex-col justify-between gap-6 border-b border-[#F6F2E7]/20 pb-6 md:flex-row md:items-end">
            <div>
              <CollisionText
                text="Gallery"
                pixelColor="#DAFF3E"
                ghostColor="#2346FF"
                as="h2"
                baseClassName="text-4xl md:text-6xl font-bold tracking-[-0.04em] text-[#F6F2E7]"
              />
            </div>

            <div className="flex flex-col items-start gap-2.5 md:items-end">
              <div className="flex flex-wrap gap-1.5">
                {BEHAVIORS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      pressSynth.playShutter(b.length);
                      setBehaviorFilter(b);
                    }}
                    className={`cursor-pointer border px-2.5 py-1 font-[family-name:var(--font-dir-d-mono)] text-[10px] uppercase ${
                      behaviorFilter === b
                        ? 'border-[#DAFF3E] bg-[#DAFF3E] font-bold text-[#0D0E12]'
                        : 'border-[#F6F2E7]/30 bg-transparent text-[#F6F2E7]/80 hover:border-[#DAFF3E]'
                    }`}
                  >
                    [{b}]
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="/_filter specimen..."
                aria-label="Filter gallery specimens"
                className="w-60 border border-[#F6F2E7]/30 bg-[#151720] px-3 py-1.5 font-[family-name:var(--font-dir-d-mono)] text-xs text-[#DAFF3E] placeholder:text-[#F6F2E7]/40 focus:border-[#DAFF3E] focus:outline-none"
              />
            </div>
          </div>

          {/* 6 Destructive Anti-Grid Pinboard Specimens */}
          {filteredGallery.length === 0 ? (
            <div className="my-16 border border-dashed border-[#DAFF3E]/50 p-10 text-center font-[family-name:var(--font-dir-d-mono)] text-xs text-[#DAFF3E]">
              NO SPECIMENS MATCH FILTER —{' '}
              <button
                type="button"
                onClick={() => {
                  setBehaviorFilter('All');
                  setSearchFilter('');
                }}
                className="underline"
              >
                RESET FILTER
              </button>
            </div>
          ) : (
            <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-y-12">
              {filteredGallery.map((item) => {
                const origIdx = GALLERY_ITEMS.findIndex((g) => g.id === item.id);
                const liked = !!galleryLikes[item.id];
                const likeCount = item.likes + (liked ? 1 : 0);

                const layoutMap: Record<number, { span: string; surface: string; pal: OverprintPalette; h: string }> = {
                  0: {
                    span: 'lg:col-start-5 lg:col-span-8',
                    surface: 'bg-[#DAFF3E] text-[#0D0E12]',
                    pal: { bg: '#DAFF3E', plateA: '#0D0E12', plateB: '#2346FF', plateC: '#F68EC0', dark: false },
                    h: 'h-[260px]',
                  },
                  1: {
                    span: 'lg:col-start-1 lg:col-span-4 lg:-mt-28 z-20',
                    surface: 'bg-transparent text-[#F6F2E7]',
                    pal: { bg: 'transparent', plateA: '#F6F2E7', plateB: '#DAFF3E', plateC: '#FF1E7A', dark: true },
                    h: 'h-[290px]',
                  },
                  2: {
                    span: 'lg:col-start-1 lg:col-span-8',
                    surface: 'bg-[#F68EC0] text-[#0D0E12]',
                    pal: { bg: 'transparent', plateA: '#0D0E12', plateB: '#2346FF', plateC: '#FAF9F5', dark: false },
                    h: 'h-[230px]',
                  },
                  3: {
                    span: 'lg:col-start-10 lg:col-span-3 lg:mt-14',
                    surface: 'bg-transparent text-[#F6F2E7]',
                    pal: { bg: 'transparent', plateA: '#1AE66B', plateB: '#DAFF3E', plateC: '#2346FF', dark: true },
                    h: 'h-[190px]',
                  },
                  4: {
                    span: 'lg:col-start-2 lg:col-span-5',
                    surface: 'bg-transparent text-[#F6F2E7] transition-all hover:mix-blend-exclusion',
                    pal: { bg: 'transparent', plateA: '#DAFF3E', plateB: '#F68EC0', plateC: '#2346FF', dark: true },
                    h: 'h-[240px]',
                  },
                  5: {
                    span: 'lg:col-start-7 lg:col-span-6 lg:-mt-16 z-10',
                    surface: 'bg-[#FAF9F5] text-[#0D0E12]',
                    pal: { bg: '#FAF9F5', plateA: '#2346FF', plateB: '#0D0E12', plateC: '#F68EC0', dark: false },
                    h: 'h-[240px]',
                  },
                };

                const cfg = layoutMap[origIdx] ?? layoutMap[0];
                const isFilteredCompact = behaviorFilter !== 'All' || searchFilter.trim().length > 0;

                return (
                  <article
                    key={item.id}
                    className={`relative p-4 ${isFilteredCompact ? 'lg:col-span-6' : cfg.span} ${cfg.surface}`}
                  >
                    {/* Specimen Index Collision */}
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-[family-name:var(--font-dir-d-serif)] text-4xl font-bold italic leading-none opacity-80">
                        0{origIdx + 1}
                      </span>
                      <span className="border border-current px-1.5 py-0.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] uppercase">
                        {item.behavior}
                      </span>
                    </div>

                    <div className={`mt-3 overflow-hidden ${cfg.h}`}>
                      <OverprintStageCanvas
                        mode={item.mode}
                        density={item.defaultDensity}
                        lightAngle={item.defaultAngle}
                        speed={item.defaultSpeed}
                        drumShift={drumShift}
                        paused={frozen}
                        promptText={appliedPrompt}
                        palette={cfg.pal}
                        ariaLabel={`${item.title} live preview`}
                      />
                    </div>

                    {origIdx === 3 && (
                      <div className="mt-2.5">
                        <PhosphorMeter label="AUDIO PEAK" value={84} compact accent="green" />
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h3
                          className={`text-xl font-bold leading-tight tracking-tight ${
                            origIdx === 2
                              ? 'font-[family-name:var(--font-dir-d-pixel)] text-2xl'
                              : 'font-[family-name:var(--font-dir-d-display)]'
                          }`}
                        >
                          {item.title}
                        </h3>
                        <p className="font-[family-name:var(--font-dir-d-mono)] text-[10px] opacity-75">
                          {item.creator} · {item.remixedFrom}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            pressSynth.playTick(liked ? 0.3 : 0.85);
                            setGalleryLikes((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                          }}
                          aria-pressed={liked}
                          className="flex cursor-pointer items-center gap-1 border border-current px-2 py-1 font-[family-name:var(--font-dir-d-mono)] text-[10px] tabular-nums"
                        >
                          <IconHeart filled={liked} className="h-3 w-3" />
                          {likeCount}
                        </button>
                        <button
                          type="button"
                          onClick={() => loadGalleryIntoPatchbay(item)}
                          className="flex cursor-pointer items-center gap-1 bg-[#0D0E12] px-2.5 py-1 font-[family-name:var(--font-dir-d-mono)] text-[10px] font-semibold uppercase text-[#DAFF3E] hover:bg-[#2346FF]"
                        >
                          LOAD INTO PATCHBAY
                          <IconArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          ACT 5 — PRINT-INVOICE LEDGER, MCP WIRE & COLLIDING FAQ
         ========================================================= */}
      <section
        id="dird-ledger"
        className="relative overflow-hidden bg-[#F5F1E6] py-20 pr-0 md:py-28 md:pr-10"
      >
        {/* Off-Center 32%-wide Acid-Chartreuse Paint-Roller Stripe */}
        <div
          aria-hidden="true"
          className="riso-halftone-heavy pointer-events-none absolute inset-y-0 left-[56%] w-[34%] bg-[#DAFF3E] md:left-[58%] md:w-[32%]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 md:px-10">
          {/* Header + Mechanical Billing Switch */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <CollisionText
                text="Plans"
                pixelColor="#2346FF"
                ghostColor="#F68EC0"
                as="h2"
                baseClassName="text-4xl md:text-6xl font-bold tracking-[-0.04em] text-[#0D0E12]"
              />
            </div>

            <div className="inline-flex self-start border border-[#0D0E12]/15 bg-white font-[family-name:var(--font-dir-d-mono)] text-[11px] font-bold uppercase">
              <button
                type="button"
                onClick={() => {
                  pressSynth.playShutter(1);
                  setBillingMode('yearly');
                }}
                className={`cursor-pointer px-3.5 py-2 ${
                  billingMode === 'yearly' ? 'bg-[#0D0E12] text-[#DAFF3E]' : 'text-[#0D0E12]'
                }`}
              >
                [YR -2MO]
              </button>
              <button
                type="button"
                onClick={() => {
                  pressSynth.playShutter(2);
                  setBillingMode('monthly');
                }}
                className={`cursor-pointer border-l border-[#0D0E12]/15 px-3.5 py-2 ${
                  billingMode === 'monthly' ? 'bg-[#0D0E12] text-[#DAFF3E]' : 'text-[#0D0E12]'
                }`}
              >
                [MO]
              </button>
            </div>
          </div>

          {/* 4 Wildly Staggered Ledger Rows Cutting Across Bone -> Chartreuse -> Bone */}
          <div className="mt-12 space-y-6">
            {PLANS.map((plan, idx) => {
              const indents = ['md:pl-0', 'md:pl-[12%]', 'md:pl-[4%]', 'md:pl-[22%]'];
              const displayPrice = billingMode === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
              return (
                <div
                  key={plan.name}
                  className={`relative border-t border-[#0D0E12]/20 pt-5 ${indents[idx] ?? ''}`}
                >
                  <div className="grid grid-cols-1 items-baseline gap-4 md:grid-cols-[180px_170px_190px_1fr_auto]">
                    <div className="flex items-center gap-3">
                      <span className="font-[family-name:var(--font-dir-d-serif)] text-2xl italic text-[#2346FF]">
                        0{idx + 1}
                      </span>
                      <span className="font-[family-name:var(--font-dir-d-display)] text-2xl font-bold tracking-tight">
                        {plan.name}
                      </span>
                    </div>

                    <div className="font-[family-name:var(--font-dir-d-display)] text-3xl font-bold tabular-nums md:text-4xl">
                      {displayPrice}
                    </div>

                    <div className="font-[family-name:var(--font-dir-d-pixel)] text-lg text-[#0D0E12]">
                      {plan.credits}
                    </div>

                    <p className="font-[family-name:var(--font-dir-d-mono)] text-xs text-[#0D0E12]/80">
                      {plan.highlight}
                    </p>

                    <div className="relative">
                      {plan.featured && (
                        <span className="mb-2 inline-block -rotate-6 bg-[#F68EC0] px-2 py-0.5 font-[family-name:var(--font-dir-d-mono)] text-[9px] font-bold uppercase text-[#0D0E12] md:mr-3">
                          PICK
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          pressSynth.playPatchLoad();
                          scrollToSection('dird-manifest');
                        }}
                        className="cursor-pointer bg-[#0D0E12] px-4 py-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] font-semibold uppercase text-[#DAFF3E] hover:bg-[#2346FF]"
                      >
                        SELECT ↗
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* High-Voltage Cobalt-Blue MCP Patch Strip */}
          <div className="mt-16 w-full bg-[#2346FF] p-5 text-[#F6F2E7] md:w-[76%] md:p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-2 font-[family-name:var(--font-dir-d-mono)] text-[10px] uppercase text-[#1AE66B]">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#1AE66B]" />
                  MCP
                </div>
                <div className="mt-1.5 font-[family-name:var(--font-dir-d-pixel)] text-2xl tracking-wide text-[#DAFF3E] md:text-3xl">
                  brik.space/connect/mcp
                </div>
                <p className="mt-1 font-[family-name:var(--font-dir-d-mono)] text-[11px] text-[#F6F2E7]/85">
                  Build Tools, browse the Gallery, and compose layouts straight from your AI workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyMcp}
                className="flex shrink-0 cursor-pointer items-center gap-2 bg-[#DAFF3E] px-4 py-2.5 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold uppercase text-[#0D0E12] hover:bg-[#F68EC0]"
              >
                {mcpCopied ? <IconCheck className="h-4 w-4" /> : <IconCopy className="h-4 w-4" />}
                {mcpCopied ? 'URI COPIED' : 'COPY MCP URI'}
              </button>
            </div>
          </div>

          {/* Colliding-Numeral FAQ Drawers */}
          <div className="mt-16 max-w-4xl">
            <div className="border-t border-[#0D0E12]/20">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="border-b border-[#0D0E12]/20">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        pressSynth.playShutter(idx);
                        setOpenFaqIndex(isOpen ? -1 : idx);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-[family-name:var(--font-dir-d-serif)] text-4xl font-bold italic leading-none text-[#2346FF] md:text-5xl">
                          0{idx + 1}
                        </span>
                        <span className="font-[family-name:var(--font-dir-d-display)] text-lg font-bold tracking-tight text-[#0D0E12] md:text-xl">
                          {faq.question}
                        </span>
                      </div>
                      <IconChevronDown
                        className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AccordionPanel open={isOpen}>
                      <p className="pb-5 pl-12 font-[family-name:var(--font-dir-d-mono)] text-xs leading-relaxed text-[#0D0E12]/80 md:pl-16">
                        {faq.answer}
                      </p>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACT 6 — COLLAPSED 3-PLATE CLOSER & ASYMMETRIC COLOPHON
         ========================================================= */}
      <footer
        id="dird-colophon"
        className="relative overflow-hidden bg-[#0D0E12] pt-20 pb-28 pr-0 text-[#F6F2E7] md:pt-28 md:pr-10"
      >
        {/* Angled Fluoro-Pink Halftone Wedge */}
        <div
          aria-hidden="true"
          className="riso-halftone-heavy pointer-events-none absolute inset-x-0 top-10 h-[380px] bg-[#F68EC0]/92"
          style={{ clipPath: 'polygon(0 22%, 100% 0, 100% 76%, 0 100%)' }}
        />

        {/* Narrow Live Cobalt ASCII Strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-16 hidden h-full w-36 overflow-hidden border-x border-[#2346FF]/40 bg-[#FAF9F5]/8 md:block"
        >
          <CobaltFieldCanvas promptText={appliedPrompt} paused={frozen} drumShift={drumShift} />
        </div>

        {/* Floating Containerless 3D Torus in Closer Void */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 left-[36%] z-5 hidden h-[360px] w-[420px] opacity-60 md:block"
        >
          <OverprintStageCanvas
            mode="scene-3d"
            density={72}
            lightAngle={142}
            speed={1.05}
            drumShift={drumShift}
            paused={frozen}
            promptText={appliedPrompt}
            palette={{
              bg: 'transparent',
              plateA: '#DAFF3E',
              plateB: '#2346FF',
              plateC: '#F68EC0',
              dark: true,
            }}
            ariaLabel="Floating 3D closer visual"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 md:px-10">
          {/* 3-Regime Cropped Closer Headline */}
          <div className="space-y-1">
            <div className="-translate-x-4">
              <CollisionText
                text="DESCRIBE"
                pixelColor="#DAFF3E"
                ghostColor="#2346FF"
                baseClassName="text-[14vw] md:text-[10.5vw] font-bold leading-[0.84] tracking-[-0.05em] text-white/75"
              />
            </div>
            <div className="pl-[18vw] md:pl-[24vw]">
              <CollisionText
                text="EVERY"
                pixelColor="#0D0E12"
                ghostColor="#F68EC0"
                baseClassName="text-[14vw] md:text-[10.5vw] font-bold leading-[0.84] tracking-[-0.04em] text-[#DAFF3E]"
              />
            </div>
            <div className="pl-[6vw]">
              <CollisionText
                text="PIXEL."
                serif
                pixelColor="#2346FF"
                ghostColor="#DAFF3E"
                baseClassName="text-[15vw] md:text-[11.5vw] font-normal italic leading-[0.84] tracking-[-0.03em] text-[#F6F2E7]"
              />
            </div>
          </div>

          {/* Massive Off-Center Acid-Chartreuse CTA Block */}
          <div className="mt-10 bg-[#DAFF3E] p-6 text-[#0D0E12] md:ml-[54%] md:max-w-[480px]">
            <p className="font-[family-name:var(--font-dir-d-mono)] text-xs leading-relaxed">
              {CLOSER_COPY.lead}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  pressSynth.playPatchLoad();
                  scrollToSection('dird-manifest');
                  window.setTimeout(() => promptInputRef.current?.focus(), 420);
                }}
                className="flex cursor-pointer items-center gap-1.5 bg-[#0D0E12] px-4 py-2.5 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold uppercase text-[#DAFF3E] hover:bg-[#2346FF]"
              >
                BUILD A TOOL
                <IconArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  pressSynth.playShutter(3);
                  scrollToSection('dird-patchbay');
                }}
                className="flex cursor-pointer items-center gap-1.5 bg-white px-4 py-2.5 font-[family-name:var(--font-dir-d-mono)] text-xs font-bold uppercase text-[#0D0E12] hover:bg-[#F68EC0]"
              >
                {frozen ? <IconPlay className="h-3.5 w-3.5" /> : <IconPause className="h-3.5 w-3.5" />}
                EXPLORE PATCHBAY
              </button>
            </div>
          </div>

          {/* Uneven 18% / 28% / 14% / 40% Press-Sheet Colophon */}
          <div className="mt-20 grid grid-cols-2 gap-8 border-t border-[#F6F2E7]/20 pt-10 md:grid-cols-[18%_28%_14%_40%]">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="space-y-2.5">
                <div className="font-[family-name:var(--font-dir-d-mono)] text-[10px] font-bold tracking-[0.1em] uppercase text-[#DAFF3E]">
                  {col.heading}
                </div>
                <ul className="space-y-1.5 font-[family-name:var(--font-dir-d-mono)] text-xs text-[#F6F2E7]/75">
                  {col.links.map((lk) => (
                    <li key={lk.label}>
                      <button
                        type="button"
                        onClick={() => {
                          pressSynth.playShutter(1);
                          if (lk.href === '#gallery') scrollToSection('dird-pinboard');
                          else if (lk.href === '#pricing') scrollToSection('dird-ledger');
                          else if (lk.href === '#viewer') scrollToSection('dird-patchbay');
                          else if (lk.href === '#use-cases') scrollToSection('dird-sheet');
                          else scrollToSection('dird-manifest');
                        }}
                        className="cursor-pointer text-left transition-colors hover:text-[#F68EC0]"
                      >
                        {lk.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#F6F2E7]/15 pt-5 font-[family-name:var(--font-dir-d-mono)] text-[10px] tracking-[0.08em] uppercase text-[#F6F2E7]/55">
            <span>BRIK.SPACE</span>
            <span className="text-[#1AE66B]">04</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
