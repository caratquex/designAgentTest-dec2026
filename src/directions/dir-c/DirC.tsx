import { useMemo, useRef, useState } from 'react';
import {
  BrikCanvasVisual,
  exportCanvasAsSvg,
} from '../../components/BrikCanvasVisual';
import { AccordionPanel, Reveal } from '../../components/MotionPrimitives';
import {
  IconArrowUpRight,
  IconBookmark,
  IconCheck,
  IconChevronDown,
  IconCopy,
  IconDownload,
  IconHeart,
  IconMenu,
  IconPause,
  IconPlay,
  IconRefresh,
  IconX,
} from '../../components/BrikIcons';
import {
  CLOSER_COPY,
  COMPOSITION_PRESETS,
  FAQS,
  FOOTER_COLUMNS,
  GALLERY_ITEMS,
  HERO_COPY,
  HERO_PRESET_MAP,
  NAV_LINKS,
  PLANS,
  VIEWER_PRESETS,
  WORKFLOW_PILLARS,
  type GalleryItem,
  type VisualMode,
} from '../../data/brikContent';

const CONTAINER = 'mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-16';

type GroundKey = 'rose' | 'white' | 'ink' | 'lime';

const GROUNDS: Record<GroundKey, { label: string; bg: string; fg: string; accent: string }> = {
  rose: { label: 'Risograph Rose', bg: '#F39BBE', fg: '#121316', accent: '#121316' },
  white: { label: 'Gallery White', bg: '#FFFFFF', fg: '#121316', accent: '#121316' },
  ink: { label: 'Charcoal Ink', bg: '#0E1014', fg: '#F39BBE', accent: '#DDFD6A' },
  lime: { label: 'Acid Chartreuse', bg: '#DDFD6A', fg: '#121316', accent: '#121316' },
};

const BEHAVIORS = ['All', 'Ascii', 'Typography', '3D', 'Sound reactive', 'Motion'] as const;

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}

export function DirC() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hero & shared instrument state (Hero controls stay live in Full Viewer)
  const [promptInput, setPromptInput] = useState('');
  const [appliedPrompt, setAppliedPrompt] = useState('BRIK LIVE TOOLS');
  const [heroMode, setHeroMode] = useState<VisualMode>('ascii-sphere');
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroNotice, setHeroNotice] = useState('');

  // Viewer state
  const viewerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewerTitle, setViewerTitle] = useState('ASCII Column Relief');
  const [viewerCreator, setViewerCreator] = useState('by @mira_chen');
  const [viewerLineage, setViewerLineage] = useState('Remixed from Pulse Grid');
  const [viewerViews, setViewerViews] = useState('1.4k');
  const [viewerLikes, setViewerLikes] = useState(218);
  const [viewerRemixes, setViewerRemixes] = useState(46);
  const [viewerMode, setViewerMode] = useState<VisualMode>('column-relief');
  const [viewerTab, setViewerTab] = useState<'controllers' | 'presets'>('controllers');
  const [density, setDensity] = useState(74);
  const [lightAngle, setLightAngle] = useState(132);
  const [speed, setSpeed] = useState(1.2);
  const [mouseReactive, setMouseReactive] = useState(true);
  const [soundReactive, setSoundReactive] = useState(false);
  const [groundKey, setGroundKey] = useState<GroundKey>('rose');
  const [viewerSaved, setViewerSaved] = useState(false);
  const [isRemixedCopy, setIsRemixedCopy] = useState(false);
  const [viewerStatus, setViewerStatus] = useState('');

  // Canvas & composition state
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [compId, setCompId] = useState<string>(COMPOSITION_PRESETS[0].id);

  // Gallery state (defaults to 'All' = 6 items -> symmetrical 3x2 desktop / 2x3 tablet)
  const [galleryView, setGalleryView] = useState<'All' | 'Team picks' | 'Community'>('All');
  const [behaviorFilter, setBehaviorFilter] = useState<(typeof BEHAVIORS)[number]>('All');
  const [galleryQuery, setGalleryQuery] = useState('');
  const [likedIds, setLikedIds] = useState<string[]>(['ascii-sphere']);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Pricing & FAQ state
  const [yearlyBilling, setYearlyBilling] = useState(true);
  const [mcpCopied, setMcpCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const activeGround = GROUNDS[groundKey];
  const activeComp =
    COMPOSITION_PRESETS.find((c) => c.id === compId) ?? COMPOSITION_PRESETS[0];

  const isSearching = galleryQuery.trim().length > 0;
  const effectiveGalleryView = isSearching ? 'All' : galleryView;

  const filteredGallery = useMemo(() => {
    const q = galleryQuery.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      if (!q && galleryView !== 'All' && item.viewGroup !== galleryView) return false;
      if (behaviorFilter !== 'All' && item.behavior !== behaviorFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.creator.toLowerCase().includes(q) &&
        !item.behavior.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [galleryView, behaviorFilter, galleryQuery]);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promptInput.trim();
    const nextText = cleaned.length > 0 ? cleaned : 'BRIK LIVE TOOLS';
    setAppliedPrompt(nextText);
    setViewerMode(heroMode);
    setViewerTitle(cleaned.length > 0 ? cleaned.slice(0, 28) : 'Prompt Instrument');
    setViewerCreator('by @you');
    setViewerLineage('Generated from prompt');
    setIsRemixedCopy(false);
    setHeroNotice(`Built ${heroMode.replace('-', ' ')} instrument for "${nextText}".`);
  };

  const handleSelectPresetChip = (label: string, mode: VisualMode, hint: string) => {
    setHeroMode(mode);
    setViewerMode(mode);
    if (!promptInput.trim()) {
      setAppliedPrompt(hint);
    }
    setHeroNotice(`Loaded ${label} preset.`);
  };

  const handleRemix = () => {
    if (!isRemixedCopy) {
      setViewerRemixes((r) => r + 1);
      setIsRemixedCopy(true);
    }
    setViewerLineage(`Remixed draft from ${viewerTitle}`);
    setViewerStatus('Remixed into your Workspace draft.');
  };

  const handleExportPng = () => {
    const canvas = viewerCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${viewerTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setViewerStatus('Exported PNG snapshot.');
  };

  const handleExportSvg = () => {
    const svg = exportCanvasAsSvg(viewerMode, {
      density,
      lightAngle,
      speed,
      soundReactive,
      promptText: appliedPrompt,
      fgColor: activeGround.fg,
      bgColor: activeGround.bg,
      accentColor: activeGround.accent,
      monoFont: 'Azeret Mono',
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${viewerTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    setViewerStatus('Exported vector SVG.');
  };

  const handleCopyEmbed = async () => {
    const snippet = `<iframe src="https://brik.space/embed/${viewerMode}" title="${viewerTitle}" width="800" height="520" loading="lazy"></iframe>`;
    try {
      await navigator.clipboard.writeText(snippet);
      setViewerStatus('Copied embed HTML.');
    } catch {
      setViewerStatus('Embed snippet ready.');
    }
  };

  const handleCopyMcp = async () => {
    try {
      await navigator.clipboard.writeText('https://brik.space/connect/mcp');
    } catch {
      // clipboard fallback
    }
    setMcpCopied(true);
    window.setTimeout(() => setMcpCopied(false), 2400);
  };

  const handleLoadInViewer = (item: GalleryItem) => {
    setViewerTitle(item.title);
    setViewerCreator(item.creator);
    setViewerLineage(item.remixedFrom);
    setViewerViews(item.views);
    setViewerLikes(item.likes);
    setViewerRemixes(item.remixes);
    setViewerMode(item.mode);
    setDensity(item.defaultDensity);
    setLightAngle(item.defaultAngle);
    setSpeed(item.defaultSpeed);
    setIsRemixedCopy(false);
    setViewerStatus(`Loaded ${item.title} into viewer.`);
    scrollToId('viewer');
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setViewerTab((prev) => (prev === 'controllers' ? 'presets' : 'controllers'));
    }
  };

  const toggleId = (list: string[], id: string, setList: (next: string[]) => void) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const pillarModes: VisualMode[] = ['column-relief', 'logo-motion', 'animated-gallery'];

  return (
    <div className="theme-dir-c min-h-screen bg-white text-[#121316] font-dir-c-main">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="w-full bg-white">
        <div className={`${CONTAINER} flex h-[72px] items-center justify-between gap-4`}>
          <a
            href="#main-content"
            className="font-dir-c-display text-[20px] font-semibold tracking-[-0.03em] text-[#121316]"
          >
            Brik
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[14px] font-medium text-[#52555C] transition-colors hover:text-[#121316] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="#pricing"
              className="hidden sm:inline-flex h-9 items-center rounded-full border border-[#DFDDD7] px-4 text-[13px] font-medium text-[#121316] transition-colors hover:bg-[#F5F4F1] whitespace-nowrap"
            >
              Sign in
            </a>
            <a
              href="#viewer"
              className="group brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#121316] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#2A2C33] whitespace-nowrap"
            >
              <span>{HERO_COPY.primaryAction}</span>
              <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="dirc-mobile-nav"
              aria-label="Toggle navigation"
              className="brik-pressable md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFDDD7] text-[#121316] transition-colors duration-150 hover:bg-[#F5F4F1]"
            >
              {mobileOpen ? <IconX /> : <IconMenu />}
            </button>
          </div>
        </div>

        <AccordionPanel open={mobileOpen} id="dirc-mobile-nav" className="md:hidden">
          <nav aria-label="Mobile navigation" className={`${CONTAINER} pb-4`}>
            <div className="flex flex-wrap gap-2 pt-2">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="brik-pressable inline-flex h-9 items-center rounded-full border border-[#DFDDD7] bg-[#F5F4F1] px-4 text-[13px] font-medium text-[#121316] transition-colors duration-150 hover:bg-[#EAE8E2]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        </AccordionPanel>
      </header>

      {/* 1. Opening — Centered Interactive-Forward Split Instrument Stage */}
      <section
        id="main-content"
        data-rhythm="opening"
        data-layout="centered"
        className="w-full bg-white py-4 sm:py-6 lg:py-7"
      >
        <div className={`${CONTAINER} flex flex-col items-center text-center`}>
          <h1 className="hero-reveal-1 font-dir-c-display max-w-[18ch] text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#121316] sm:text-4xl lg:text-[46px]">
            {HERO_COPY.headline}
          </h1>
          <p className="hero-reveal-2 mt-2 max-w-[66ch] text-[14px] text-[#52555C] sm:text-[15px]">
            {HERO_COPY.lead}
          </p>

          <form onSubmit={handleHeroSubmit} className="hero-reveal-3 mt-3.5 w-full max-w-[600px]">
            <label htmlFor="dirc-hero-prompt" className="sr-only">
              Describe a visual tool
            </label>
            <div className="flex items-center gap-2 rounded-xl border-2 border-[#121316] bg-white pl-4 pr-1.5 py-1 transition-shadow duration-150 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#121316]">
              <input
                id="dirc-hero-prompt"
                name="prompt"
                type="text"
                autoComplete="off"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder={HERO_COPY.promptPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-[14px] text-[#121316] placeholder:text-[#52555C] focus:outline-none"
              />
              <button
                type="submit"
                className="group brik-pressable inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#121316] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#2A2C33] whitespace-nowrap"
              >
                <span>Build Tool</span>
                <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </form>

          <div className="hero-reveal-3 mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {HERO_PRESET_MAP.map((preset) => {
              const active = heroMode === preset.mode;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSelectPresetChip(preset.label, preset.mode, preset.promptHint)}
                  aria-pressed={active}
                  className={`brik-pressable inline-flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-[#121316] text-white'
                      : 'bg-[#F5F4F1] text-[#121316] hover:bg-neutral-200'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            {heroNotice}
          </p>

          <div className="hero-reveal-4 mt-4 grid w-full grid-cols-1 gap-3 text-left lg:grid-cols-12">
            {/* Quick-Controls Plate first on mobile/tablet, right on desktop */}
            <div className="surface-accent order-1 rounded-xl border border-[#121316] bg-[#DDFD6A] riso-stipple p-3 sm:p-4 lg:order-2 lg:col-span-4 lg:flex lg:flex-col lg:justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-[#121316]">
                  Live instrument controls
                </span>
                <button
                  type="button"
                  onClick={() => setHeroPaused((p) => !p)}
                  aria-pressed={heroPaused}
                  className="brik-pressable inline-flex h-8 items-center gap-1.5 rounded-full bg-[#121316] px-3 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#2A2C33]"
                >
                  {heroPaused ? <IconPlay className="h-3.5 w-3.5" /> : <IconPause className="h-3.5 w-3.5" />}
                  <span>{heroPaused ? 'Play' : 'Pause'}</span>
                </button>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <label htmlFor="dirc-hero-density" className="font-medium text-[#121316]">
                      Density
                    </label>
                    <span className="font-dir-c-mono text-[13px] text-[#121316] tabular-nums">
                      {density}%
                    </span>
                  </div>
                  <input
                    id="dirc-hero-density"
                    type="range"
                    min={30}
                    max={100}
                    value={density}
                    onChange={(e) => setDensity(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <label htmlFor="dirc-hero-speed" className="font-medium text-[#121316]">
                      Speed
                    </label>
                    <span className="font-dir-c-mono text-[13px] text-[#121316] tabular-nums">
                      {speed.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    id="dirc-hero-speed"
                    type="range"
                    min={0}
                    max={3}
                    step={0.1}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>
              </div>

              <div className="mt-3 hidden items-center justify-between pt-3 lg:flex">
                <span className="text-[13px] text-[#121316]/85">
                  Synced with Full Viewer
                </span>
                <a
                  href="#viewer"
                  className="group inline-flex items-center gap-1 text-[13px] font-semibold text-[#121316] hover:underline underline-offset-4"
                >
                  <span>Full viewer</span>
                  <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>

            {/* Risograph Rose Hero Stage */}
            <div className="order-2 h-[185px] w-full overflow-hidden rounded-xl bg-[#F39BBE] riso-stipple sm:h-[245px] lg:order-1 lg:col-span-8 lg:h-[300px]">
              <BrikCanvasVisual
                mode={heroMode}
                density={density}
                lightAngle={132}
                speed={speed}
                paused={heroPaused}
                promptText={appliedPrompt}
                bgColor="transparent"
                fgColor="#121316"
                monoFont="Azeret Mono"
                ariaLabel={`Interactive ${heroMode} kinetic instrument preview`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Focal — Dark Studio Slate 8/4 Asymmetrical Live Tool Viewer */}
      <section
        id="viewer"
        data-rhythm="focal"
        data-layout="asymmetrical"
        className="surface-dark w-full bg-[#171A21] py-16 text-[#F4F2EC] md:py-24"
      >
        <div className={`${CONTAINER} grid grid-cols-1 items-start gap-10 lg:grid-cols-12`}>
          <Reveal variant="curtain" className="lg:col-span-8">
            <div className="rounded-xl bg-[#0E1014] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-[15px] font-semibold text-[#F4F2EC]">{viewerTitle}</span>
                    <span className="text-[13px] text-[#A4A8B3]">{viewerCreator}</span>
                    {isRemixedCopy && (
                      <span className="brik-status-pop rounded-full bg-[#DDFD6A] px-2.5 py-0.5 text-[13px] font-medium text-[#121316]">
                        Remix draft
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[#A4A8B3]">{viewerLineage}</p>
                </div>
                <div className="flex items-center gap-3 font-dir-c-mono text-[13px] text-[#A4A8B3] tabular-nums">
                  <span>{viewerViews} views</span>
                  <span>{viewerLikes} likes</span>
                  <span>{viewerRemixes} remixes</span>
                </div>
              </div>

              <div
                className="h-[300px] w-full overflow-hidden rounded-lg transition-[background-color] duration-300 ease-[var(--ease-out-expo)] sm:h-[380px] lg:h-[420px]"
                style={{ backgroundColor: activeGround.bg }}
              >
                <BrikCanvasVisual
                  canvasRef={viewerCanvasRef}
                  mode={viewerMode}
                  density={density}
                  lightAngle={lightAngle}
                  speed={speed}
                  mouseReactive={mouseReactive}
                  soundReactive={soundReactive}
                  promptText={appliedPrompt}
                  bgColor={activeGround.bg}
                  fgColor={activeGround.fg}
                  accentColor={activeGround.accent}
                  monoFont="Azeret Mono"
                  ariaLabel={`Live Tool Viewer rendering ${viewerTitle}`}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[13px] text-[#F4F2EC]">
                  <span className="h-2 w-2 rounded-full bg-[#DDFD6A]" aria-hidden="true" />
                  <span className="font-medium">Live Tool</span>
                  <span className="text-[#C8CBD3]" aria-live="polite">
                    <span key={viewerStatus} className="brik-status-pop inline-block">
                      {viewerStatus}
                    </span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setViewerSaved((s) => !s);
                      setViewerStatus(viewerSaved ? 'Removed from Saved.' : 'Saved to Workspace.');
                    }}
                    aria-pressed={viewerSaved}
                    className={`brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-150 ${
                      viewerSaved
                        ? 'border-[#DDFD6A] bg-[#DDFD6A] text-[#121316]'
                        : 'border-white/20 bg-[#171A21] text-[#F4F2EC] hover:border-white/40'
                    }`}
                  >
                    <IconBookmark filled={viewerSaved} className="h-3.5 w-3.5" />
                    <span>{viewerSaved ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemix}
                    className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F39BBE] px-3.5 text-[13px] font-medium text-[#121316] transition-colors duration-150 hover:bg-[#f7b1ce]"
                  >
                    <IconRefresh className="h-3.5 w-3.5" />
                    <span>Remix</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPng}
                    className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#DDFD6A] px-3.5 text-[13px] font-semibold text-[#121316] transition-colors duration-150 hover:bg-[#d0f452]"
                  >
                    <IconDownload className="h-3.5 w-3.5" />
                    <span>Export PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportSvg}
                    className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-[#171A21] px-3.5 text-[13px] font-medium text-[#F4F2EC] transition-colors duration-150 hover:border-white/40"
                  >
                    <span>Export SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEmbed}
                    className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-[#171A21] px-3.5 text-[13px] font-medium text-[#F4F2EC] transition-colors duration-150 hover:border-white/40"
                  >
                    <IconCopy className="h-3.5 w-3.5" />
                    <span>Copy embed</span>
                  </button>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal variant="rise" delayMs={80} className="lg:col-span-4 space-y-6">
            <div className="space-y-2.5">
              <h2 className="font-dir-c-display text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#F4F2EC] sm:text-[28px]">
                Create visuals you can control
              </h2>
              <p className="max-w-[56ch] text-[14px] text-[#C8CBD3]">
                Dial in halftone parameters, switch curated looks, or export directly without an
                account.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Tool viewer panels"
              className="inline-flex rounded-lg bg-[#0E1014] p-1"
            >
              <button
                id="dirc-tab-controllers"
                type="button"
                role="tab"
                aria-selected={viewerTab === 'controllers'}
                aria-controls="dirc-panel-controllers"
                tabIndex={viewerTab === 'controllers' ? 0 : -1}
                onKeyDown={handleTabKeyDown}
                onClick={() => setViewerTab('controllers')}
                className={`brik-pressable rounded-md px-4 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  viewerTab === 'controllers'
                    ? 'bg-[#DDFD6A] text-[#121316]'
                    : 'text-[#C8CBD3] hover:text-white'
                }`}
              >
                Controllers
              </button>
              <button
                id="dirc-tab-presets"
                type="button"
                role="tab"
                aria-selected={viewerTab === 'presets'}
                aria-controls="dirc-panel-presets"
                tabIndex={viewerTab === 'presets' ? 0 : -1}
                onKeyDown={handleTabKeyDown}
                onClick={() => setViewerTab('presets')}
                className={`brik-pressable rounded-md px-4 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  viewerTab === 'presets'
                    ? 'bg-[#DDFD6A] text-[#121316]'
                    : 'text-[#C8CBD3] hover:text-white'
                }`}
              >
                Presets
              </button>
            </div>

            {viewerTab === 'controllers' ? (
              <div
                key="panel-controllers"
                id="dirc-panel-controllers"
                role="tabpanel"
                aria-labelledby="dirc-tab-controllers"
                className="brik-panel-enter space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[14px]">
                    <label htmlFor="dirc-density" className="font-medium text-[#F4F2EC]">
                      Glyph density
                    </label>
                    <span className="font-dir-c-mono text-[13px] text-[#DDFD6A] tabular-nums">
                      {density}%
                    </span>
                  </div>
                  <input
                    id="dirc-density"
                    type="range"
                    min={30}
                    max={100}
                    value={density}
                    onChange={(e) => setDensity(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[14px]">
                    <label htmlFor="dirc-angle" className="font-medium text-[#F4F2EC]">
                      Light angle
                    </label>
                    <span className="font-dir-c-mono text-[13px] text-[#DDFD6A] tabular-nums">
                      {lightAngle} deg
                    </span>
                  </div>
                  <input
                    id="dirc-angle"
                    type="range"
                    min={0}
                    max={360}
                    value={lightAngle}
                    onChange={(e) => setLightAngle(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[14px]">
                    <label htmlFor="dirc-speed" className="font-medium text-[#F4F2EC]">
                      Motion speed
                    </label>
                    <span className="font-dir-c-mono text-[13px] text-[#DDFD6A] tabular-nums">
                      {speed.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    id="dirc-speed"
                    type="range"
                    min={0}
                    max={3}
                    step={0.1}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={mouseReactive}
                    onClick={() => setMouseReactive((v) => !v)}
                    className="brik-pressable flex w-full items-center justify-between rounded-lg bg-[#0E1014] px-3.5 py-2.5 text-[13px] font-medium text-[#F4F2EC] transition-colors duration-150 hover:bg-[#191D26]"
                  >
                    <span>Mouse reactive</span>
                    <span
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-150 ${
                        mouseReactive ? 'bg-[#DDFD6A]' : 'bg-[#313542]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full transition-transform duration-150 ease-[var(--ease-out-expo)] ${
                          mouseReactive ? 'translate-x-4 bg-[#121316]' : 'translate-x-0 bg-[#F4F2EC]'
                        }`}
                      />
                    </span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundReactive}
                    onClick={() => setSoundReactive((v) => !v)}
                    className="brik-pressable flex w-full items-center justify-between rounded-lg bg-[#0E1014] px-3.5 py-2.5 text-[13px] font-medium text-[#F4F2EC] transition-colors duration-150 hover:bg-[#191D26]"
                  >
                    <span>Sound reactive</span>
                    <span
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-150 ${
                        soundReactive ? 'bg-[#DDFD6A]' : 'bg-[#313542]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full transition-transform duration-150 ease-[var(--ease-out-expo)] ${
                          soundReactive ? 'translate-x-4 bg-[#121316]' : 'translate-x-0 bg-[#F4F2EC]'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                <div className="space-y-2 pt-1" role="group" aria-labelledby="dirc-ground-label">
                  <span id="dirc-ground-label" className="block text-[13px] font-medium text-[#C8CBD3]">
                    Canvas ground
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {(Object.keys(GROUNDS) as GroundKey[]).map((key) => {
                      const g = GROUNDS[key];
                      const active = groundKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setGroundKey(key)}
                          aria-label={g.label}
                          aria-pressed={active}
                          style={{ backgroundColor: g.bg }}
                          className={`brik-pressable h-9 w-9 rounded-full border border-white/30 transition-transform duration-150 ease-[var(--ease-out-expo)] ${
                            active ? 'ring-2 ring-[#DDFD6A] ring-offset-2 ring-offset-[#171A21] scale-105' : 'hover:scale-105'
                          }`}
                        />
                      );
                    })}
                    <span className="text-[13px] text-[#C8CBD3]">{activeGround.label}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                key="panel-presets"
                id="dirc-panel-presets"
                role="tabpanel"
                aria-labelledby="dirc-tab-presets"
                className="brik-panel-enter grid grid-cols-1 gap-3"
              >
                {VIEWER_PRESETS.map((preset) => {
                  const active = viewerMode === preset.mode && density === preset.density;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setViewerMode(preset.mode);
                        setDensity(preset.density);
                        setLightAngle(preset.lightAngle);
                        setSpeed(preset.speed);
                        setSoundReactive(preset.soundReactive);
                        setViewerStatus(`Applied ${preset.label} preset.`);
                      }}
                      className={`brik-pressable rounded-lg p-3.5 text-left transition-colors duration-150 ${
                        active
                          ? 'bg-[#DDFD6A] text-[#121316]'
                          : 'bg-[#0E1014] text-[#F4F2EC] hover:bg-[#1F242E]'
                      }`}
                    >
                      <div className="text-[14px] font-semibold">{preset.label}</div>
                      <div
                        className={`mt-1 font-dir-c-mono text-[13px] tabular-nums ${
                          active ? 'text-[#121316]/85' : 'text-[#A4A8B3]'
                        }`}
                      >
                        {preset.density}% density
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 3. Supporting — 2-Column White Composition Ratio Lab */}
      <section
        id="use-cases"
        data-rhythm="supporting"
        data-layout="2-column"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER} grid grid-cols-1 items-center gap-10 lg:grid-cols-12`}>
          <Reveal variant="rise" className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <h2 className="font-dir-c-display text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#121316] sm:text-[30px]">
                Two halves that work together
              </h2>
              <p className="max-w-[46ch] text-[15px] text-[#52555C]">
                Test how living Tools adapt across 45 social, presentation, web, and print Canvas
                compositions.
              </p>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Brik workflow pillars">
              {WORKFLOW_PILLARS.map((pillar, idx) => {
                const active = activePillarIdx === idx;
                return (
                  <button
                    key={pillar.title}
                    type="button"
                    onClick={() => setActivePillarIdx(idx)}
                    aria-pressed={active}
                    className={`brik-pressable w-full rounded-xl p-4 text-left transition-colors duration-150 ${
                      active
                        ? 'border border-[#121316] bg-[#DDFD6A] text-[#121316]'
                        : 'bg-[#F5F4F1] text-[#121316] hover:bg-[#EAE8E2]'
                    }`}
                  >
                    <div className="text-[15px] font-semibold">{pillar.title}</div>
                    <p className="mt-1 max-w-[56ch] text-[14px] text-[#121316]/85">
                      {pillar.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2" role="group" aria-labelledby="dirc-comp-label">
              <span id="dirc-comp-label" className="block text-[13px] font-medium text-[#52555C]">
                Composition ratio preset
              </span>
              <div className="flex flex-wrap gap-2">
                {COMPOSITION_PRESETS.map((comp) => {
                  const active = comp.id === compId;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setCompId(comp.id)}
                      aria-pressed={active}
                      className={`brik-pressable rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                        active
                          ? 'bg-[#121316] text-white'
                          : 'bg-[#F5F4F1] text-[#121316] hover:bg-neutral-200'
                      }`}
                    >
                      {comp.label}
                    </button>
                  );
                })}
              </div>
              <div className="font-dir-c-mono text-[13px] text-[#52555C] tabular-nums">
                {activeComp.dimensions} px
              </div>
            </div>
          </Reveal>

          <Reveal variant="curtain" delayMs={80} className="lg:col-span-7">
            <div className="rounded-xl bg-[#F5F4F1] p-4 sm:p-6">
              <div className={`w-full overflow-hidden rounded-lg bg-white ${activeComp.aspectClass}`}>
                <BrikCanvasVisual
                  mode={pillarModes[activePillarIdx] ?? 'column-relief'}
                  density={78}
                  lightAngle={112}
                  speed={1.3}
                  soundReactive={true}
                  bgColor="#FFFFFF"
                  fgColor="#121316"
                  monoFont="Azeret Mono"
                  ariaLabel={`Composition ratio lab in ${activeComp.label}`}
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Contrast-Break — Centered Kinetic Tool Gallery with Search */}
      <section
        id="gallery"
        data-rhythm="contrast-break"
        data-layout="centered"
        className="surface-dark w-full bg-[#121316] py-16 text-white md:py-24"
      >
        <div className={`${CONTAINER} space-y-10`}>
          <Reveal
            variant="rise"
            className="mx-auto flex max-w-[740px] flex-col items-center text-center space-y-4"
          >
            <h2 className="font-dir-c-display text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[34px]">
              Explore the Tool gallery
            </h2>
            <p className="max-w-[54ch] text-[15px] text-[#C9CCD4]">
              Search across Team picks and Community Tools by style or visual behavior, then load any
              Tool straight into your studio viewer.
            </p>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <div className="inline-flex rounded-full bg-[#1D2028] p-1 self-center">
                {(['All', 'Team picks', 'Community'] as const).map((view) => {
                  const active = effectiveGalleryView === view;
                  return (
                    <button
                      key={view}
                      type="button"
                      onClick={() => setGalleryView(view)}
                      aria-pressed={active}
                      className={`brik-pressable rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                        active ? 'bg-[#DDFD6A] text-[#121316]' : 'text-[#C9CCD4] hover:text-white'
                      }`}
                    >
                      {view}
                    </button>
                  );
                })}
              </div>

              <div className="w-full sm:w-[260px]">
                <label htmlFor="dirc-gallery-search" className="sr-only">
                  Search tools or creators
                </label>
                <input
                  id="dirc-gallery-search"
                  name="gallerySearch"
                  type="search"
                  autoComplete="off"
                  style={{ colorScheme: 'dark' }}
                  value={galleryQuery}
                  onChange={(e) => setGalleryQuery(e.target.value)}
                  placeholder="Search tools or creators…"
                  className="h-10 w-full rounded-full border border-white/20 bg-[#1D2028] px-4 text-[13px] text-white placeholder:text-[#A4A8B3]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {BEHAVIORS.map((beh) => {
                const active = behaviorFilter === beh;
                return (
                  <button
                    key={beh}
                    type="button"
                    onClick={() => setBehaviorFilter(beh)}
                    aria-pressed={active}
                    className={`brik-pressable rounded-full px-3 py-1 text-[13px] transition-colors duration-150 ${
                      active
                        ? 'bg-white text-[#121316] font-medium'
                        : 'border border-white/15 text-[#C9CCD4] hover:text-white'
                    }`}
                  >
                    {beh}
                  </button>
                );
              })}
            </div>

            <p className="text-[13px] text-[#A4A8B3]" aria-live="polite">
              Showing {filteredGallery.length} {filteredGallery.length === 1 ? 'Tool' : 'Tools'}
            </p>
          </Reveal>

          {filteredGallery.length === 0 ? (
            <div className="brik-panel-enter mx-auto max-w-[520px] rounded-xl bg-[#191C24] p-8 text-center space-y-3">
              <p className="text-[15px] text-[#C9CCD4]">
                No Tools matched your search or behavior filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGalleryView('All');
                  setBehaviorFilter('All');
                  setGalleryQuery('');
                }}
                className="brik-pressable inline-flex h-9 items-center rounded-full bg-[#DDFD6A] px-4 text-[13px] font-medium text-[#121316]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredGallery.map((item, idx) => {
                const isLiked = likedIds.includes(item.id);
                const isSaved = savedIds.includes(item.id);
                return (
                  <Reveal key={item.id} variant="curtain" delayMs={(idx % 3) * 65}>
                    <article className="group flex h-full flex-col gap-3 rounded-xl bg-[#191C24] p-3 transition-colors duration-150 hover:bg-[#1E222C]">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#0E1014]">
                        <div className="h-full w-full transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-[1.02]">
                          <BrikCanvasVisual
                            mode={item.mode}
                            density={item.defaultDensity}
                            lightAngle={item.defaultAngle}
                            speed={item.defaultSpeed}
                            bgColor="#0E1014"
                            fgColor="#DDFD6A"
                            accentColor="#F39BBE"
                            monoFont="Azeret Mono"
                            ariaLabel={`${item.title} interactive preview`}
                          />
                        </div>
                      </div>
                      <div className="flex items-start justify-between gap-2 px-1">
                        <div>
                          <h3 className="text-[15px] font-semibold text-white">{item.title}</h3>
                          <p className="text-[13px] text-[#A4A8B3]">{item.creator}</p>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => toggleId(likedIds, item.id, setLikedIds)}
                            aria-label={`Like ${item.title}`}
                            aria-pressed={isLiked}
                            className={`brik-pressable inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 ${
                              isLiked ? 'text-[#F39BBE]' : 'text-[#A4A8B3] hover:text-white'
                            }`}
                          >
                            <IconHeart filled={isLiked} />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleId(savedIds, item.id, setSavedIds)}
                            aria-label={`Bookmark ${item.title}`}
                            aria-pressed={isSaved}
                            className={`brik-pressable inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 ${
                              isSaved ? 'text-[#DDFD6A]' : 'text-[#A4A8B3] hover:text-white'
                            }`}
                          >
                            <IconBookmark filled={isSaved} />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-1 pb-1">
                        <span className="font-dir-c-mono text-[13px] text-[#A4A8B3] tabular-nums">
                          {item.views} views
                        </span>
                        <button
                          type="button"
                          onClick={() => handleLoadInViewer(item)}
                          className="brik-pressable inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-medium text-[#121316] transition-colors duration-150 hover:bg-[#DDFD6A]"
                        >
                          Load in viewer
                        </button>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. Supporting — F-Shape Plans + FAQ */}
      <section
        id="pricing"
        data-rhythm="supporting"
        data-layout="f-shape"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
          <Reveal variant="rise" className="lg:col-span-4 space-y-5">
            <h2 className="font-dir-c-display text-2xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#121316] sm:text-[30px]">
              Plans, credits, and FAQ
            </h2>
            <p className="max-w-[38ch] text-[14px] text-[#52555C]">
              Pay only for AI generation credits while keeping unlimited interactive Canvas runs.
            </p>

            <div className="inline-flex rounded-full bg-[#F5F4F1] p-1">
              <button
                type="button"
                onClick={() => setYearlyBilling(true)}
                aria-pressed={yearlyBilling}
                className={`brik-pressable rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  yearlyBilling ? 'bg-[#121316] text-white' : 'text-[#52555C]'
                }`}
              >
                Yearly
              </button>
              <button
                type="button"
                onClick={() => setYearlyBilling(false)}
                aria-pressed={!yearlyBilling}
                className={`brik-pressable rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  !yearlyBilling ? 'bg-[#121316] text-white' : 'text-[#52555C]'
                }`}
              >
                Monthly
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F4F1] px-3.5 py-2.5">
              <span className="font-dir-c-mono text-[13px] text-[#121316] truncate">
                brik.space/connect/mcp
              </span>
              <button
                type="button"
                onClick={handleCopyMcp}
                className="brik-pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-white border border-[#DFDDD7] px-3 text-[13px] font-medium text-[#121316] transition-colors duration-150 hover:bg-neutral-50"
              >
                {mcpCopied ? <IconCheck className="h-3.5 w-3.5" /> : <IconCopy className="h-3.5 w-3.5" />}
                <span>{mcpCopied ? 'Copied' : 'Copy MCP'}</span>
              </button>
            </div>
            <span className="sr-only" aria-live="polite">
              {mcpCopied ? 'Copied MCP endpoint to clipboard.' : ''}
            </span>
          </Reveal>

          <div className="lg:col-span-8 space-y-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PLANS.map((plan, idx) => {
                const featured = Boolean(plan.featured);
                const displayPrice = yearlyBilling ? plan.yearlyPrice : plan.monthlyPrice;
                return (
                  <Reveal key={plan.name} variant="rise" delayMs={idx * 55}>
                    <div
                      className={`h-full rounded-xl p-5 space-y-2 transition-colors duration-150 ${
                        featured
                          ? 'surface-dark bg-[#121316] text-white'
                          : 'bg-[#F5F4F1] text-[#121316] hover:bg-[#EAE8E2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-semibold">{plan.name}</span>
                          {featured && (
                            <span className="rounded-full bg-[#DDFD6A] px-2.5 py-0.5 text-[13px] font-semibold text-[#121316]">
                              Popular
                            </span>
                          )}
                        </div>
                        <span
                          key={displayPrice}
                          className="brik-status-pop font-dir-c-display text-xl font-semibold tabular-nums"
                        >
                          {displayPrice}
                        </span>
                      </div>
                      <div
                        className={`font-dir-c-mono text-[13px] tabular-nums ${
                          featured ? 'text-[#DDFD6A]' : 'text-[#52555C]'
                        }`}
                      >
                        {plan.credits}
                      </div>
                      <p className={`text-[14px] ${featured ? 'text-[#C9CCD4]' : 'text-[#52555C]'}`}>
                        {plan.highlight}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal variant="rise" delayMs={100}>
              <div className="divide-y divide-[#ECEAE4]">
                {FAQS.map((faq, idx) => {
                  const expanded = openFaq === idx;
                  const answerId = `dirc-faq-panel-${idx}`;
                  return (
                    <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={answerId}
                        onClick={() => setOpenFaq(expanded ? -1 : idx)}
                        className="brik-pressable flex w-full items-center justify-between gap-4 py-1 text-left text-[16px] font-semibold text-[#121316]"
                      >
                        <span>{faq.question}</span>
                        <IconChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-[var(--ease-out-expo)] ${
                            expanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AccordionPanel open={expanded} id={answerId}>
                        <p className="pt-2 max-w-[65ch] text-[14px] leading-relaxed text-[#52555C]">
                          {faq.answer}
                        </p>
                      </AccordionPanel>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. Closer — Bookended Risograph Rose Finale + Footer */}
      <section
        data-rhythm="closer"
        data-layout="centered"
        className="w-full bg-[#F39BBE] riso-stipple py-16 text-[#121316] md:py-20"
      >
        <div className={`${CONTAINER} space-y-14`}>
          <Reveal variant="rise" className="flex flex-col items-center text-center space-y-4">
            <h2 className="font-dir-c-display max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#121316] md:text-4xl">
              {CLOSER_COPY.headline}
            </h2>
            <p className="max-w-[54ch] text-[15px] text-[#121316]/90">{CLOSER_COPY.lead}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="#main-content"
                className="group brik-pressable inline-flex h-10 items-center gap-1.5 rounded-full bg-[#121316] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#2A2C33]"
              >
                <span>{HERO_COPY.primaryAction}</span>
                <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="#gallery"
                className="brik-pressable inline-flex h-10 items-center rounded-full border border-[#121316]/30 bg-white/85 px-5 text-[14px] font-medium text-[#121316] transition-colors duration-150 hover:bg-white"
              >
                {HERO_COPY.secondaryAction}
              </a>
            </div>
          </Reveal>

          <footer className="pt-12 md:pt-16">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {FOOTER_COLUMNS.map((col, idx) => (
                <Reveal key={col.heading} variant="rise" delayMs={idx * 50} className="space-y-3">
                  <h3 className="text-[14px] font-semibold text-[#121316]">{col.heading}</h3>
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-[13px] text-[#121316]/85 transition-colors duration-150 hover:text-[#121316] hover:underline underline-offset-4"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
            <div className="mt-10 flex flex-col gap-2 pt-6 text-[13px] text-[#121316]/85 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-dir-c-display text-[15px] font-semibold text-[#121316]">
                Brik
              </span>
              <span>Interactive design tools, built from prompts.</span>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
