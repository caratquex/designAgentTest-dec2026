export type AppRoute = '/wireframe' | '/dir-a' | '/dir-b' | '/dir-c' | '/dir-d';

interface ExploreBarProps {
  route: AppRoute;
  onNavigate: (next: AppRoute) => void;
  grayscale: boolean;
  onToggleGrayscale: () => void;
  showRhythm: boolean;
  onToggleRhythm: () => void;
}

const ROUTES: { id: AppRoute; label: string }[] = [
  { id: '/wireframe', label: 'Wireframe' },
  { id: '/dir-a', label: 'Dir A: Risograph' },
  { id: '/dir-b', label: 'Dir B: Nocturne' },
  { id: '/dir-c', label: 'Dir C: Kinetic' },
  { id: '/dir-d', label: 'Dir D: Overprint' },
];

export function ExploreBar({
  route,
  onNavigate,
  grayscale,
  onToggleGrayscale,
  showRhythm,
  onToggleRhythm,
}: ExploreBarProps) {
  return (
    <aside
      aria-label="Design exploration switcher"
      className="fixed bottom-4 left-1/2 z-50 flex max-w-[96vw] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-neutral-300 bg-white/95 px-2.5 py-1.5 text-neutral-900 backdrop-blur-sm"
    >
      {ROUTES.map((item) => {
        const active = item.id === route;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-pressed={active}
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#121316] text-white'
                : 'bg-transparent text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {item.label}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onToggleGrayscale}
        aria-pressed={grayscale}
        className={`rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
          grayscale
            ? 'border-[#121316] bg-[#DDFD6A] text-[#121316]'
            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
        }`}
      >
        B&amp;W
      </button>
      <button
        type="button"
        onClick={onToggleRhythm}
        aria-pressed={showRhythm}
        className={`rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
          showRhythm
            ? 'border-[#121316] bg-neutral-200 text-[#121316]'
            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
        }`}
      >
        Rhythm
      </button>
    </aside>
  );
}
