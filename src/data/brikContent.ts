export type VisualMode =
  | 'ascii-sphere'
  | 'column-relief'
  | 'logo-motion'
  | 'kinetic-type'
  | 'scene-3d'
  | 'animated-gallery';

export interface GalleryItem {
  id: string;
  title: string;
  creator: string;
  remixedFrom: string;
  behavior: 'Ascii' | 'Typography' | '3D' | 'Sound reactive' | 'Motion';
  viewGroup: 'Team picks' | 'Community';
  mode: VisualMode;
  views: string;
  likes: number;
  remixes: number;
  defaultDensity: number;
  defaultAngle: number;
  defaultSpeed: number;
}

export interface PlanItem {
  name: string;
  price: string;
  yearlyPrice: string;
  monthlyPrice: string;
  credits: string;
  highlight: string;
  featured?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ViewerPreset {
  id: string;
  label: string;
  mode: VisualMode;
  density: number;
  lightAngle: number;
  speed: number;
  soundReactive: boolean;
}

export interface CompositionPreset {
  id: string;
  label: string;
  aspectClass: string;
  dimensions: string;
}

export const NAV_LINKS = [
  { label: 'Use cases', href: '#use-cases' },
  { label: 'Tool gallery', href: '#gallery' },
  { label: 'Collections', href: '#viewer' },
  { label: 'Pricing', href: '#pricing' },
] as const;

export const HERO_COPY = {
  headline: 'Build the design tool you wish existed',
  lead: 'Brik builds a custom design tool around your idea, with controls to match.',
  promptPlaceholder: 'go on, make something…',
  primaryAction: 'Build a Tool',
  secondaryAction: 'Explore community',
  presets: [
    'Image Effect',
    'Logo Motion',
    'Kinetic Typography',
    '3D Scene',
    'Animated Gallery',
  ],
} as const;

export const HERO_PRESET_MAP: readonly { label: string; mode: VisualMode; promptHint: string }[] = [
  { label: 'Image Effect', mode: 'ascii-sphere', promptHint: 'RISOSPHERE' },
  { label: 'Logo Motion', mode: 'logo-motion', promptHint: 'ORBIT MARK' },
  { label: 'Kinetic Typography', mode: 'kinetic-type', promptHint: 'BRIK LIVE TOOLS' },
  { label: '3D Scene', mode: 'scene-3d', promptHint: 'TORUS FIELD' },
  { label: 'Animated Gallery', mode: 'animated-gallery', promptHint: 'GALLERY WALL' },
] as const;

export const VIEWER_PRESETS: readonly ViewerPreset[] = [
  {
    id: 'editorial-sphere',
    label: 'Editorial Sphere',
    mode: 'ascii-sphere',
    density: 74,
    lightAngle: 132,
    speed: 1.2,
    soundReactive: false,
  },
  {
    id: 'column-relief',
    label: 'Column Relief',
    mode: 'column-relief',
    density: 80,
    lightAngle: 95,
    speed: 1.4,
    soundReactive: true,
  },
  {
    id: 'harmonic-torus',
    label: 'Harmonic Torus',
    mode: 'scene-3d',
    density: 76,
    lightAngle: 164,
    speed: 1.5,
    soundReactive: false,
  },
  {
    id: 'kinetic-poster',
    label: 'Kinetic Poster',
    mode: 'kinetic-type',
    density: 70,
    lightAngle: 112,
    speed: 1.6,
    soundReactive: false,
  },
] as const;

export const COMPOSITION_PRESETS: readonly CompositionPreset[] = [
  { id: '16-9', label: '16:9 Hero', aspectClass: 'aspect-[16/9]', dimensions: '1440 x 810' },
  { id: '1-1', label: '1:1 Social', aspectClass: 'aspect-square max-w-[340px] mx-auto', dimensions: '1080 x 1080' },
  { id: '4-3', label: '4:3 Deck', aspectClass: 'aspect-[4/3] max-w-[460px] mx-auto', dimensions: '1600 x 1200' },
  { id: '9-16', label: '9:16 Story', aspectClass: 'aspect-[9/14] max-w-[260px] mx-auto', dimensions: '1080 x 1920' },
] as const;

export const WORKFLOW_PILLARS = [
  {
    title: 'The Canvas',
    description:
      'Lay out type, shapes, media, 3D models, and live Tools across 45 composition sizes.',
  },
  {
    title: 'Live Tools',
    description:
      'Describe visual behavior in plain words. Brik wires real sliders, presets, and toggles.',
  },
  {
    title: 'Remix and export',
    description:
      'Publish to the Gallery, remix with lineage, or export PNG, transparent WebM, and HTML.',
  },
] as const;

export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: 'ascii-sphere',
    title: 'ASCII Halftone Sphere',
    creator: 'by @mira_chen',
    remixedFrom: 'Remixed from Pulse Grid',
    behavior: 'Ascii',
    viewGroup: 'Team picks',
    mode: 'ascii-sphere',
    views: '1.4k',
    likes: 218,
    remixes: 46,
    defaultDensity: 74,
    defaultAngle: 132,
    defaultSpeed: 1.2,
  },
  {
    id: 'kinetic-type-grid',
    title: 'Kinetic Type Grid',
    creator: 'by @tomas_k',
    remixedFrom: 'Original instrument',
    behavior: 'Typography',
    viewGroup: 'Team picks',
    mode: 'kinetic-type',
    views: '980',
    likes: 164,
    remixes: 29,
    defaultDensity: 70,
    defaultAngle: 108,
    defaultSpeed: 1.5,
  },
  {
    id: '3d-logo-orbit',
    title: '3D Logo Orbit',
    creator: 'by @studio_noa',
    remixedFrom: 'Remixed from Orbital Mark',
    behavior: '3D',
    viewGroup: 'Team picks',
    mode: 'scene-3d',
    views: '2.1k',
    likes: 342,
    remixes: 68,
    defaultDensity: 78,
    defaultAngle: 156,
    defaultSpeed: 1.4,
  },
  {
    id: 'sound-reactive-waves',
    title: 'Sound Reactive Waves',
    creator: 'by @r_alvarez',
    remixedFrom: 'Remixed from Column Relief',
    behavior: 'Sound reactive',
    viewGroup: 'Team picks',
    mode: 'column-relief',
    views: '1.2k',
    likes: 195,
    remixes: 37,
    defaultDensity: 82,
    defaultAngle: 94,
    defaultSpeed: 1.7,
  },
  {
    id: 'risograph-ring-mark',
    title: 'Risograph Ring Mark',
    creator: 'by @hana_studio',
    remixedFrom: 'Original instrument',
    behavior: 'Motion',
    viewGroup: 'Community',
    mode: 'logo-motion',
    views: '860',
    likes: 129,
    remixes: 21,
    defaultDensity: 72,
    defaultAngle: 140,
    defaultSpeed: 1.3,
  },
  {
    id: 'staggered-wall-04',
    title: 'Staggered Wall 04',
    creator: 'by @dev_okafor',
    remixedFrom: 'Remixed from Frame Matrix',
    behavior: 'Ascii',
    viewGroup: 'Community',
    mode: 'animated-gallery',
    views: '1.1k',
    likes: 173,
    remixes: 33,
    defaultDensity: 76,
    defaultAngle: 120,
    defaultSpeed: 1.2,
  },
] as const;

export const CAPABILITY_ITEMS = [
  {
    title: 'Playable signed out',
    description:
      'Anyone with a link can adjust Controllers, preview Presets, and test live motion without creating an account.',
  },
  {
    title: 'Remix with lineage',
    description:
      'Duplicate any published Tool into your Workspace as an editable draft while preserving attribution to the original creator.',
  },
  {
    title: 'Export PNG, WebM, and HTML',
    description:
      'Download still frames, transparent video loops, or standalone embeddable bundles straight from any Composition or Tool.',
  },
] as const;

export const PLANS: readonly PlanItem[] = [
  {
    name: 'Free',
    price: '$0',
    yearlyPrice: '$0',
    monthlyPrice: '$0',
    credits: '60 credits / mo',
    highlight: 'Core Canvas and daily allowance',
  },
  {
    name: 'Play',
    price: '$7/mo',
    yearlyPrice: '$7/mo',
    monthlyPrice: '$9/mo',
    credits: '120 credits / mo',
    highlight: 'Image and video export, no watermark',
  },
  {
    name: 'Standard',
    price: '$12/mo',
    yearlyPrice: '$12/mo',
    monthlyPrice: '$15/mo',
    credits: '240 credits / mo',
    highlight: 'Code, embed export, and video render',
    featured: true,
  },
  {
    name: 'Pro',
    price: '$40/mo',
    yearlyPrice: '$40/mo',
    monthlyPrice: '$50/mo',
    credits: '1,000 credits / mo',
    highlight: 'Priority render queue and full exports',
  },
] as const;

export const FAQS: readonly FaqItem[] = [
  {
    question: 'What is Brik?',
    answer:
      'Brik pairs an endless Canvas with prompt-generated Tools that stay editable through live sliders, toggles, and presets.',
  },
  {
    question: 'Do I need to know how to code?',
    answer:
      'No. Describe what should move or react in plain words and shape the result directly with visual Controllers.',
  },
  {
    question: 'What formats can I export?',
    answer:
      'Export PNG, JPEG, or AVIF stills, animated GIF, MP4, or transparent WebM clips, plus standalone HTML and embeds.',
  },
  {
    question: 'Can I connect Brik to Claude or ChatGPT?',
    answer:
      'Yes. Connect via brik.space/connect/mcp so your AI workspace can build Tools, browse the Gallery, and lay out compositions.',
  },
] as const;

export const FOOTER_COLUMNS = [
  {
    heading: 'Product',
    links: [
      { label: 'The Canvas', href: '#use-cases' },
      { label: 'Tool viewer', href: '#viewer' },
      { label: 'Export formats', href: '#viewer' },
      { label: 'Pricing', href: '#pricing' },
    ],
  },
  {
    heading: 'Use cases',
    links: [
      { label: 'Interactive heroes', href: '#main-content' },
      { label: 'Animated galleries', href: '#gallery' },
      { label: 'Logo systems', href: '#viewer' },
      { label: 'Kinetic typography', href: '#gallery' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'Tool gallery', href: '#gallery' },
      { label: 'Team picks', href: '#gallery' },
      { label: 'Collections', href: '#viewer' },
      { label: 'Remix lineage', href: '#gallery' },
    ],
  },
  {
    heading: 'Connected AI',
    links: [
      { label: 'brik.space/connect/mcp', href: '#pricing' },
      { label: 'Claude & ChatGPT', href: '#pricing' },
      { label: 'Canvas API', href: '#use-cases' },
      { label: 'Build a Tool', href: '#main-content' },
    ],
  },
] as const;

export const CLOSER_COPY = {
  headline: 'Describe your vision. Control every pixel.',
  lead: 'Start with a single prompt or open any community Tool to remix and export in seconds.',
} as const;
