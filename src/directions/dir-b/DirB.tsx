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

type GroundKey = 'obsidian' | 'rose' | 'white' | 'lime';

const GROUNDS: Record<GroundKey, { label: string; bg: string; fg: string; accent: string }> = {
  obsidian: { label: 'Deep Obsidian', bg: '#0E1014', fg: '#F39BBE', accent: '#DDFD6A' },
  rose: { label: 'Risograph Rose', bg: '#F39BBE', fg: '#121316', accent: '#121316' },
  white: { label: 'Gallery White', bg: '#FFFFFF', fg: '#121316', accent: '#121316' },
  lime: { label: 'Acid Chartreuse', bg: '#DDFD6A', fg: '#121316', accent: '#121316' },
};

const BEHAVIORS = ['All', 'Ascii', 'Typography', '3D', 'Sound reactive', 'Motion'] as const;

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}

export function DirB() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hero state
  const [promptInput, setPromptInput] = useState('');
  const [appliedPrompt, setAppliedPrompt] = useState('BRIK LIVE TOOLS');
  const [heroMode, setHeroMode] = useState<VisualMode>('ascii-sphere');
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroNotice, setHeroNotice] = useState('');

  // Pillar + Composition state
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [compId, setCompId] = useState<string>(COMPOSITION_PRESETS[0].id);

  // Live Tool Viewer state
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
  const [groundKey, setGroundKey] = useState<GroundKey>('obsidian');
  const [viewerSaved, setViewerSaved] = useState(false);
  const [isRemixedCopy, setIsRemixedCopy] = useState(false);
  const [viewerStatus, setViewerStatus] = useState('');

  // Gallery state
  const [galleryView, setGalleryView] = useState<'All' | 'Team picks' | 'Community'>('Team picks');
  const [behaviorFilter, setBehaviorFilter] = useState<(typeof BEHAVIORS)[number]>('All');
  const [likedIds, setLikedIds] = useState<string[]>(['3d-logo-orbit']);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Pricing & FAQ state
  const [yearlyBilling, setYearlyBilling] = useState(true);
  const [mcpCopied, setMcpCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const activeGround = GROUNDS[groundKey];
  const activeComp =
    COMPOSITION_PRESETS.find((c) => c.id === compId) ?? COMPOSITION_PRESETS[0];
  const activePillar = WORKFLOW_PILLARS[activePillarIdx] ?? WORKFLOW_PILLARS[0];

  const filteredGallery = useMemo(() => {
    return GALLERY_ITEMS.filter((item) => {
      if (galleryView !== 'All' && item.viewGroup !== galleryView) return false;
      if (behaviorFilter !== 'All' && item.behavior !== behaviorFilter) return false;
      return true;
    });
  }, [galleryView, behaviorFilter]);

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

  const handleSelectBehavior = (beh: (typeof BEHAVIORS)[number]) => {
    setBehaviorFilter(beh);
    if (beh !== 'All' && galleryView !== 'All') {
      const hasInView = GALLERY_ITEMS.some(
        (item) => item.viewGroup === galleryView && item.behavior === beh
      );
      if (!hasInView) {
        setGalleryView('All');
      }
    }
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
      monoFont: 'Spline Sans Mono',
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
    <div className="theme-dir-b surface-dark min-h-screen bg-[#0E1014] text-[#F4F2EC] font-dir-b-main">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="w-full bg-[#0E1014]">
        <div className={`${CONTAINER} flex h-[72px] items-center justify-between gap-4`}>
          <a
            href="#main-content"
            className="font-dir-b-display text-[24px] font-semibold tracking-[-0.02em] text-[#F4F2EC]"
          >
            Brik
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[14px] font-medium text-[#C8CBD3] transition-colors hover:text-[#DDFD6A] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="#pricing"
              className="brik-pressable hidden sm:inline-flex h-9 items-center rounded-full border border-white/20 px-4 text-[13px] font-medium text-[#F4F2EC] hover:border-white/40 whitespace-nowrap"
            >
              Sign in
            </a>
            <a
              href="#viewer"
              className="brik-pressable group inline-flex h-9 items-center gap-1.5 rounded-full bg-[#DDFD6A] px-4 text-[13px] font-semibold text-[#121316] hover:bg-[#d0f452] whitespace-nowrap"
            >
              <span>{HERO_COPY.primaryAction}</span>
              <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation"
              className="brik-pressable md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-[#F4F2EC] hover:bg-[#171A21]"
            >
              {mobileOpen ? <IconX /> : <IconMenu />}
            </button>
          </div>
        </div>

        <AccordionPanel open={mobileOpen} className="md:hidden">
          <nav aria-label="Mobile navigation" className={`${CONTAINER} pb-4`}>
            <div className="flex flex-wrap gap-2 pt-2">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="brik-pressable inline-flex h-9 items-center rounded-full border border-white/20 bg-[#171A21] px-4 text-[13px] font-medium text-[#F4F2EC]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        </AccordionPanel>
      </header>

      {/* 1. Opening — Centered Luminous Nocturne Stage */}
      <section
        id="main-content"
        data-rhythm="opening"
        data-layout="centered"
        className="w-full bg-[#0E1014] py-4 sm:py-6 lg:py-8"
      >
        <div className={`${CONTAINER} flex flex-col items-center text-center`}>
          <h1 className="hero-reveal-1 font-dir-b-display max-w-[18ch] text-[30px] font-medium leading-[1.06] tracking-[-0.025em] text-[#F4F2EC] sm:text-5xl lg:text-[56px]">
            {HERO_COPY.headline}
          </h1>
          <p className="hero-reveal-2 mt-2.5 max-w-[66ch] text-[15px] text-[#C8CBD3] md:text-[17px]">
            {HERO_COPY.lead}
          </p>

          <form onSubmit={handleHeroSubmit} className="hero-reveal-3 mt-4 w-full max-w-[580px]">
            <label htmlFor="dirb-hero-prompt" className="sr-only">
              Describe a visual tool
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-[#171A21] pl-4 pr-1.5 py-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#DDFD6A]">
              <input
                id="dirb-hero-prompt"
                name="prompt"
                type="text"
                autoComplete="off"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder={HERO_COPY.promptPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-[14px] text-[#F4F2EC] placeholder:text-[#A4A8B3] focus:outline-none"
              />
              <button
                type="submit"
                className="brik-pressable group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#DDFD6A] px-4 text-[13px] font-semibold text-[#121316] hover:bg-[#d0f452] whitespace-nowrap"
              >
                <span>Build Tool</span>
                <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
                  className={`brik-pressable inline-flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap ${
                    active
                      ? 'bg-[#DDFD6A] text-[#121316]'
                      : 'border border-white/15 bg-[#171A21] text-[#F4F2EC] hover:border-white/35'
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

          <div className="hero-reveal-4 relative mt-4 h-[200px] w-full sm:h-[260px] lg:h-[325px]">
            <BrikCanvasVisual
              mode={heroMode}
              density={74}
              lightAngle={132}
              speed={1.2}
              paused={heroPaused}
              promptText={appliedPrompt}
              bgColor="transparent"
              fgColor="#F39BBE"
              accentColor="#DDFD6A"
              monoFont="Spline Sans Mono"
              ariaLabel={`Interactive ${heroMode} luminous halftone preview`}
            />
            <button
              type="button"
              onClick={() => setHeroPaused((p) => !p)}
              aria-pressed={heroPaused}
              className="brik-pressable absolute bottom-2 right-2 inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-[#171A21]/90 px-3.5 text-[13px] font-medium text-[#F4F2EC] hover:border-white/50"
            >
              {heroPaused ? <IconPlay className="h-3.5 w-3.5" /> : <IconPause className="h-3.5 w-3.5" />}
              <span>{heroPaused ? 'Play' : 'Pause'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Supporting — F-Shape Workflow with High-Contrast Bone Composition Plate */}
      <section
        id="use-cases"
        data-rhythm="supporting"
        data-layout="f-shape"
        className="w-full bg-[#171A21] py-16 text-[#F4F2EC] md:py-24"
      >
        <div className={`${CONTAINER} space-y-10`}>
          <Reveal variant="rise" className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-2.5">
              <h2 className="font-dir-b-display text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#F4F2EC] sm:text-[36px]">
                Two halves that work together
              </h2>
              <p className="max-w-[46ch] text-[15px] text-[#C8CBD3]">
                Switch between Canvas layout and living Tool logic without leaving the same workspace.
              </p>
            </div>

            <div className="lg:col-span-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Brik workflow pillars">
                {WORKFLOW_PILLARS.map((pillar, idx) => {
                  const active = activePillarIdx === idx;
                  return (
                    <button
                      key={pillar.title}
                      type="button"
                      onClick={() => setActivePillarIdx(idx)}
                      aria-pressed={active}
                      className={`brik-pressable rounded-full px-4 py-2 text-[13px] font-medium ${
                        active
                          ? 'bg-[#DDFD6A] text-[#121316]'
                          : 'bg-[#0E1014] text-[#C8CBD3] hover:text-white'
                      }`}
                    >
                      {pillar.title}
                    </button>
                  );
                })}
              </div>
              <span className="font-dir-b-mono text-[13px] text-[#C8CBD3] tabular-nums">
                {activeComp.dimensions} px
              </span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <Reveal variant="rise" delayMs={60} className="lg:col-span-4 space-y-6">
              <p
                key={activePillar.title}
                className="brik-panel-enter max-w-[40ch] text-[16px] leading-relaxed text-[#F4F2EC]"
              >
                {activePillar.description}
              </p>
              <div className="space-y-2" role="group" aria-labelledby="dirb-comp-label">
                <span id="dirb-comp-label" className="block text-[13px] font-medium text-[#A4A8B3]">
                  Composition frame preset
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
                        className={`brik-pressable rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                          active
                            ? 'bg-[#F39BBE] text-[#121316]'
                            : 'bg-[#0E1014] text-[#F4F2EC] hover:bg-[#232732]'
                        }`}
                      >
                        {comp.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            <Reveal variant="curtain" delayMs={100} className="lg:col-span-8">
              <div
                key={activeComp.id}
                className={`brik-panel-enter w-full overflow-hidden rounded-xl bg-[#F4F2EC] p-3 sm:p-5 ${activeComp.aspectClass}`}
              >
                <BrikCanvasVisual
                  mode={pillarModes[activePillarIdx] ?? 'column-relief'}
                  density={78}
                  lightAngle={115}
                  speed={1.3}
                  soundReactive={true}
                  bgColor="#F4F2EC"
                  fgColor="#121316"
                  accentColor="#121316"
                  monoFont="Spline Sans Mono"
                  ariaLabel={`Preview for ${activePillar.title} at ${activeComp.label}`}
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Focal — 2-Column Dark Live Tool Viewer */}
      <section
        id="viewer"
        data-rhythm="focal"
        data-layout="2-column"
        className="w-full bg-[#0E1014] py-16 text-[#F4F2EC] md:py-24"
      >
        <div className={`${CONTAINER} grid grid-cols-1 items-start gap-10 lg:grid-cols-12`}>
          <Reveal variant="curtain" className="lg:col-span-7 rounded-xl bg-[#171A21] p-4">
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
              <div className="flex items-center gap-3 font-dir-b-mono text-[13px] text-[#A4A8B3] tabular-nums">
                <span>{viewerViews} views</span>
                <span>{viewerLikes} likes</span>
                <span>{viewerRemixes} remixes</span>
              </div>
            </div>

            <div
              className="h-[290px] w-full overflow-hidden rounded-lg transition-[background-color] duration-300 sm:h-[360px] lg:h-[400px]"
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
                monoFont="Spline Sans Mono"
                ariaLabel={`Live Tool Viewer rendering ${viewerTitle}`}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[13px]">
                <span className="h-2 w-2 rounded-full bg-[#DDFD6A]" aria-hidden="true" />
                <span className="font-medium text-[#F4F2EC]">Live Tool</span>
                {viewerStatus && (
                  <span key={viewerStatus} className="brik-status-pop text-[#C8CBD3]" aria-live="polite">
                    {viewerStatus}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setViewerSaved((s) => !s);
                    setViewerStatus(viewerSaved ? 'Removed from Saved.' : 'Saved to Workspace.');
                  }}
                  aria-pressed={viewerSaved}
                  className={`brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium ${
                    viewerSaved
                      ? 'border-[#DDFD6A] bg-[#DDFD6A] text-[#121316]'
                      : 'border-white/20 bg-[#0E1014] text-[#F4F2EC] hover:border-white/40'
                  }`}
                >
                  <IconBookmark filled={viewerSaved} className="h-3.5 w-3.5" />
                  <span>{viewerSaved ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemix}
                  className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F39BBE] px-3.5 text-[13px] font-medium text-[#121316] hover:bg-[#f7b1ce]"
                >
                  <IconRefresh className="h-3.5 w-3.5" />
                  <span>Remix</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPng}
                  className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#DDFD6A] px-3.5 text-[13px] font-semibold text-[#121316] hover:bg-[#d0f452]"
                >
                  <IconDownload className="h-3.5 w-3.5" />
                  <span>Export PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-[#0E1014] px-3.5 text-[13px] font-medium text-[#F4F2EC] hover:border-white/40"
                >
                  <span>Export SVG</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyEmbed}
                  className="brik-pressable inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-[#0E1014] px-3.5 text-[13px] font-medium text-[#F4F2EC] hover:border-white/40"
                >
                  <IconCopy className="h-3.5 w-3.5" />
                  <span>Copy embed</span>
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal variant="rise" delayMs={80} className="lg:col-span-5 space-y-6">
            <div className="space-y-2.5">
              <h2 className="font-dir-b-display text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#F4F2EC] sm:text-[34px]">
                Create visuals you can control
              </h2>
              <p className="max-w-[50ch] text-[15px] text-[#C8CBD3]">
                Playable signed out. Tune Controllers, test studio lighting, or trigger curated
                Presets instantly.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Tool viewer panels"
              className="inline-flex rounded-lg bg-[#171A21] p-1"
            >
              <button
                id="dirb-tab-controllers"
                type="button"
                role="tab"
                aria-selected={viewerTab === 'controllers'}
                aria-controls="dirb-panel-controllers"
                tabIndex={viewerTab === 'controllers' ? 0 : -1}
                onKeyDown={handleTabKeyDown}
                onClick={() => setViewerTab('controllers')}
                className={`brik-pressable rounded-md px-4 py-1.5 text-[13px] font-medium ${
                  viewerTab === 'controllers'
                    ? 'bg-[#DDFD6A] text-[#121316]'
                    : 'text-[#C8CBD3] hover:text-white'
                }`}
              >
                Controllers
              </button>
              <button
                id="dirb-tab-presets"
                type="button"
                role="tab"
                aria-selected={viewerTab === 'presets'}
                aria-controls="dirb-panel-presets"
                tabIndex={viewerTab === 'presets' ? 0 : -1}
                onKeyDown={handleTabKeyDown}
                onClick={() => setViewerTab('presets')}
                className={`brik-pressable rounded-md px-4 py-1.5 text-[13px] font-medium ${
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
                key="controllers"
                id="dirb-panel-controllers"
                role="tabpanel"
                aria-labelledby="dirb-tab-controllers"
                className="brik-panel-enter space-y-5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[14px]">
                    <label htmlFor="dirb-density" className="font-medium text-[#F4F2EC]">
                      Glyph density
                    </label>
                    <span className="font-dir-b-mono text-[13px] text-[#DDFD6A] tabular-nums">
                      {density}%
                    </span>
                  </div>
                  <input
                    id="dirb-density"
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
                    <label htmlFor="dirb-angle" className="font-medium text-[#F4F2EC]">
                      Light angle
                    </label>
                    <span className="font-dir-b-mono text-[13px] text-[#DDFD6A] tabular-nums">
                      {lightAngle} deg
                    </span>
                  </div>
                  <input
                    id="dirb-angle"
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
                    <label htmlFor="dirb-speed" className="font-medium text-[#F4F2EC]">
                      Motion speed
                    </label>
                    <span className="font-dir-b-mono text-[13px] text-[#DDFD6A] tabular-nums">
                      {speed.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    id="dirb-speed"
                    type="range"
                    min={0}
                    max={3}
                    step={0.1}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={mouseReactive}
                    onClick={() => setMouseReactive((v) => !v)}
                    className="brik-pressable flex items-center justify-between rounded-lg bg-[#171A21] px-3.5 py-2.5 text-[13px] font-medium text-[#F4F2EC]"
                  >
                    <span>Mouse reactive</span>
                    <span
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-200 ${
                        mouseReactive ? 'bg-[#DDFD6A]' : 'bg-[#313542]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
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
                    className="brik-pressable flex items-center justify-between rounded-lg bg-[#171A21] px-3.5 py-2.5 text-[13px] font-medium text-[#F4F2EC]"
                  >
                    <span>Sound reactive</span>
                    <span
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-200 ${
                        soundReactive ? 'bg-[#DDFD6A]' : 'bg-[#313542]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          soundReactive ? 'translate-x-4 bg-[#121316]' : 'translate-x-0 bg-[#F4F2EC]'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                <div className="space-y-2 pt-1" role="group" aria-labelledby="dirb-ground-label">
                  <span id="dirb-ground-label" className="block text-[13px] font-medium text-[#C8CBD3]">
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
                          className={`brik-pressable h-9 w-9 rounded-full border border-white/30 ${
                            active ? 'ring-2 ring-[#DDFD6A] ring-offset-2 ring-offset-[#0E1014] scale-105' : 'hover:scale-105'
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
                key="presets"
                id="dirb-panel-presets"
                role="tabpanel"
                aria-labelledby="dirb-tab-presets"
                className="brik-panel-enter grid grid-cols-1 gap-3 sm:grid-cols-2"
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
                      className={`brik-pressable rounded-lg p-3.5 text-left ${
                        active
                          ? 'bg-[#DDFD6A] text-[#121316]'
                          : 'bg-[#171A21] text-[#F4F2EC] hover:bg-[#1F242E]'
                      }`}
                    >
                      <div className="text-[14px] font-semibold">{preset.label}</div>
                      <div
                        className={`mt-1 font-dir-b-mono text-[13px] tabular-nums ${
                          active ? 'text-[#121316]/80' : 'text-[#A4A8B3]'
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

      {/* 4. Contrast-Break — Bright Gallery White Tonal Inversion */}
      <section
        id="gallery"
        data-rhythm="contrast-break"
        data-layout="split-screen"
        className="surface-light w-full bg-white py-16 text-[#121316] md:py-24"
      >
        <div className={`${CONTAINER} grid grid-cols-1 items-start gap-10 lg:grid-cols-12`}>
          <Reveal variant="rise" className="lg:col-span-5 space-y-5">
            <h2 className="font-dir-b-display text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#121316] sm:text-[36px]">
              Explore the Tool gallery
            </h2>
            <p className="max-w-[48ch] text-[15px] text-[#52555C]">
              Every public Tool runs live in your browser. Filter by visual behavior and load any
              artifact straight into the studio viewer.
            </p>

            <div className="flex flex-wrap gap-2">
              {(['Team picks', 'Community', 'All'] as const).map((view) => {
                const active = galleryView === view;
                return (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setGalleryView(view)}
                    aria-pressed={active}
                    className={`brik-pressable rounded-full px-4 py-1.5 text-[13px] font-medium ${
                      active
                        ? 'bg-[#121316] text-white'
                        : 'bg-[#F5F4F1] text-[#121316] hover:bg-neutral-200'
                    }`}
                  >
                    {view}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BEHAVIORS.map((beh) => {
                const active = behaviorFilter === beh;
                return (
                  <button
                    key={beh}
                    type="button"
                    onClick={() => handleSelectBehavior(beh)}
                    aria-pressed={active}
                    className={`brik-pressable rounded-full px-3 py-1 text-[13px] ${
                      active
                        ? 'bg-[#DDFD6A] text-[#121316] font-medium border border-[#121316]'
                        : 'border border-[#E5E3DD] text-[#52555C] hover:text-[#121316]'
                    }`}
                  >
                    {beh}
                  </button>
                );
              })}
            </div>

            <p className="text-[13px] text-[#52555C]" aria-live="polite">
              Showing {filteredGallery.length} {filteredGallery.length === 1 ? 'Tool' : 'Tools'}
            </p>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {filteredGallery.length === 0 ? (
              <div className="sm:col-span-2 rounded-xl bg-[#F5F4F1] p-8 text-center space-y-3">
                <p className="text-[15px] text-[#52555C]">
                  No Tools match the current filter combination.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setGalleryView('All');
                    setBehaviorFilter('All');
                  }}
                  className="brik-pressable inline-flex h-9 items-center rounded-full bg-[#121316] px-4 text-[13px] font-medium text-white"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredGallery.map((item, idx) => {
                const isLiked = likedIds.includes(item.id);
                const isSaved = savedIds.includes(item.id);
                return (
                  <Reveal key={item.id} variant="rise" delayMs={(idx % 2) * 70}>
                    <article className="group flex flex-col gap-3 rounded-xl bg-[#F5F4F1] p-3">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F39BBE]">
                        <div className="h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
                          <BrikCanvasVisual
                            mode={item.mode}
                            density={item.defaultDensity}
                            lightAngle={item.defaultAngle}
                            speed={item.defaultSpeed}
                            bgColor="#F39BBE"
                            fgColor="#121316"
                            monoFont="Spline Sans Mono"
                            ariaLabel={`${item.title} preview`}
                          />
                        </div>
                      </div>
                      <div className="flex items-start justify-between gap-2 px-1">
                        <div>
                          <h3 className="text-[15px] font-semibold text-[#121316]">{item.title}</h3>
                          <p className="text-[13px] text-[#52555C]">{item.creator}</p>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => toggleId(likedIds, item.id, setLikedIds)}
                            aria-label={`Like ${item.title}`}
                            aria-pressed={isLiked}
                            className={`brik-pressable inline-flex h-10 w-10 items-center justify-center rounded-full ${
                              isLiked ? 'text-[#121316]' : 'text-[#52555C] hover:text-[#121316]'
                            }`}
                          >
                            <IconHeart filled={isLiked} />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleId(savedIds, item.id, setSavedIds)}
                            aria-label={`Bookmark ${item.title}`}
                            aria-pressed={isSaved}
                            className={`brik-pressable inline-flex h-10 w-10 items-center justify-center rounded-full ${
                              isSaved ? 'text-[#121316]' : 'text-[#52555C] hover:text-[#121316]'
                            }`}
                          >
                            <IconBookmark filled={isSaved} />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-1 pb-1">
                        <span className="font-dir-b-mono text-[13px] text-[#52555C] tabular-nums">
                          {item.views} views
                        </span>
                        <button
                          type="button"
                          onClick={() => handleLoadInViewer(item)}
                          className="brik-pressable inline-flex h-9 items-center rounded-full bg-[#121316] px-4 text-[13px] font-medium text-white hover:bg-[#2A2C33]"
                        >
                          Load in viewer
                        </button>
                      </div>
                    </article>
                  </Reveal>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 5. Supporting — Asymmetrical Dark Plans + FAQ */}
      <section
        id="pricing"
        data-rhythm="supporting"
        data-layout="asymmetrical"
        className="w-full bg-[#0E1014] py-16 text-[#F4F2EC] md:py-24"
      >
        <div className={`${CONTAINER} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5 space-y-6">
            <Reveal variant="rise" className="space-y-3">
              <h2 className="font-dir-b-display text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#F4F2EC]">
                Simple plans built around AI credits
              </h2>
              <div className="inline-flex rounded-full bg-[#171A21] p-1">
                <button
                  type="button"
                  onClick={() => setYearlyBilling(true)}
                  aria-pressed={yearlyBilling}
                  className={`brik-pressable rounded-full px-3.5 py-1 text-[13px] font-medium ${
                    yearlyBilling ? 'bg-[#DDFD6A] text-[#121316]' : 'text-[#C8CBD3]'
                  }`}
                >
                  Yearly (2 months free)
                </button>
                <button
                  type="button"
                  onClick={() => setYearlyBilling(false)}
                  aria-pressed={!yearlyBilling}
                  className={`brik-pressable rounded-full px-3.5 py-1 text-[13px] font-medium ${
                    !yearlyBilling ? 'bg-[#DDFD6A] text-[#121316]' : 'text-[#C8CBD3]'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </Reveal>

            <div className="space-y-3">
              {PLANS.map((plan, idx) => {
                const featured = Boolean(plan.featured);
                const price = yearlyBilling ? plan.yearlyPrice : plan.monthlyPrice;
                return (
                  <Reveal key={plan.name} variant="rise" delayMs={idx * 45}>
                    <div
                      className={`flex items-center justify-between gap-4 rounded-xl px-5 py-4 ${
                        featured
                          ? 'surface-accent bg-[#DDFD6A] text-[#121316]'
                          : 'bg-[#171A21] text-[#F4F2EC]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-semibold">{plan.name}</span>
                          {featured && (
                            <span className="rounded-full bg-[#121316] px-2.5 py-0.5 text-[13px] font-medium text-[#DDFD6A]">
                              Popular
                            </span>
                          )}
                        </div>
                        <div
                          className={`font-dir-b-mono text-[13px] tabular-nums ${
                            featured ? 'text-[#121316]/85' : 'text-[#A4A8B3]'
                          }`}
                        >
                          {plan.credits}
                        </div>
                        <p className={`text-[13px] ${featured ? 'text-[#121316]/90' : 'text-[#C8CBD3]'}`}>
                          {plan.highlight}
                        </p>
                      </div>
                      <span className="font-dir-b-display text-2xl font-semibold tabular-nums shrink-0">
                        {price}
                      </span>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#171A21] px-4 py-3">
              <span className="font-dir-b-mono text-[13px] text-[#F4F2EC] truncate">
                brik.space/connect/mcp
              </span>
              <button
                type="button"
                onClick={handleCopyMcp}
                className="brik-pressable inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#0E1014] border border-white/20 px-3 text-[13px] font-medium text-[#F4F2EC] hover:border-white/45"
              >
                {mcpCopied ? <IconCheck className="h-3.5 w-3.5" /> : <IconCopy className="h-3.5 w-3.5" />}
                <span>{mcpCopied ? 'Copied' : 'Copy MCP'}</span>
              </button>
            </div>
            <span className="sr-only" aria-live="polite">
              {mcpCopied ? 'Copied MCP endpoint to clipboard.' : ''}
            </span>
          </div>

          <Reveal variant="rise" delayMs={70} className="lg:col-span-7 space-y-6">
            <h2 className="font-dir-b-display text-3xl font-medium leading-[1.1] tracking-[-0.02em] text-[#F4F2EC]">
              Frequently asked questions
            </h2>
            <div className="divide-y divide-white/10">
              {FAQS.map((faq, idx) => {
                const expanded = openFaq === idx;
                const answerId = `dirb-faq-panel-${idx}`;
                return (
                  <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={answerId}
                      onClick={() => setOpenFaq(expanded ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 py-1 text-left text-[16px] font-semibold text-[#F4F2EC]"
                    >
                      <span>{faq.question}</span>
                      <IconChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                          expanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AccordionPanel open={expanded} id={answerId}>
                      <p className="pt-2 max-w-[65ch] text-[14px] leading-relaxed text-[#C8CBD3]">
                        {faq.answer}
                      </p>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Closer — Centered Acid Chartreuse CTA Plate + Footer */}
      <section
        data-rhythm="closer"
        data-layout="centered"
        className="w-full bg-[#171A21] py-16 text-[#F4F2EC] md:py-20"
      >
        <div className={`${CONTAINER} space-y-14`}>
          <Reveal variant="curtain">
            <div className="surface-accent flex flex-col items-center rounded-xl bg-[#DDFD6A] riso-stipple px-6 py-12 text-center text-[#121316] space-y-4">
              <h2 className="font-dir-b-display max-w-[20ch] text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-[#121316] md:text-4xl">
                {CLOSER_COPY.headline}
              </h2>
              <p className="max-w-[54ch] text-[15px] text-[#121316]/90">{CLOSER_COPY.lead}</p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href="#main-content"
                  className="brik-pressable group inline-flex h-10 items-center gap-1.5 rounded-full bg-[#121316] px-5 text-[14px] font-semibold text-white hover:bg-[#2A2C33]"
                >
                  <span>{HERO_COPY.primaryAction}</span>
                  <IconArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <a
                  href="#gallery"
                  className="brik-pressable inline-flex h-10 items-center rounded-full border border-[#121316]/30 bg-white/75 px-5 text-[14px] font-medium text-[#121316] hover:bg-white"
                >
                  {HERO_COPY.secondaryAction}
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal variant="rise" delayMs={80}>
            <footer className="pt-8 md:pt-12">
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                {FOOTER_COLUMNS.map((col) => (
                  <div key={col.heading} className="space-y-3">
                    <h3 className="text-[14px] font-semibold text-[#F4F2EC]">{col.heading}</h3>
                    <ul className="space-y-2">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            className="text-[13px] text-[#A4A8B3] transition-colors hover:text-[#DDFD6A]"
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-10 flex flex-col gap-2 pt-6 text-[13px] text-[#A4A8B3] sm:flex-row sm:items-center sm:justify-between">
                <span className="font-dir-b-display text-[16px] font-semibold text-[#F4F2EC]">
                  Brik
                </span>
                <span>Interactive design tools, built from prompts.</span>
              </div>
            </footer>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
