import {
  CAPABILITY_ITEMS,
  CLOSER_COPY,
  FAQS,
  GALLERY_ITEMS,
  HERO_COPY,
  PLANS,
  WORKFLOW_PILLARS,
} from '../data/brikContent';
import {
  CONTAINER_CLASS,
  PlaceholderBox,
  WireframeFooter,
  WireframeHeader,
} from '../components/WireframePrimitives';

export function VersionC() {
  return (
    <div className="bg-white text-neutral-900">
      <WireframeHeader />

      {/* 1. Opening — Asymmetrical (Text & Prompt First on Mobile, Editorial 3-Zone on Desktop) */}
      <section
        data-rhythm="opening"
        data-layout="asymmetrical"
        className="w-full bg-neutral-100 py-6 md:py-10"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-12 lg:gap-8`}>
          <div className="order-1 lg:col-span-4 lg:self-start space-y-3">
            <h1 className="max-w-[14ch] text-3xl font-semibold tracking-tight text-neutral-900 sm:text-5xl lg:text-[52px] lg:leading-[1.05]">
              {HERO_COPY.headline}
            </h1>
            <p className="max-w-[38ch] text-[15px] text-neutral-700 md:text-base">
              {HERO_COPY.lead}
            </p>
          </div>

          <div className="order-3 lg:order-2 lg:col-span-5 lg:self-center">
            <PlaceholderBox
              label="Hero symbol-halftone visual stage"
              className="h-[190px] w-full sm:h-[300px] lg:h-[460px]"
            />
          </div>

          <div className="order-2 lg:order-3 lg:col-span-3 lg:self-end rounded-md bg-neutral-200 p-4 md:p-5 space-y-3">
            <div className="flex items-center justify-between rounded-md border border-neutral-400 bg-white px-3 py-2">
              <span className="text-[13px] text-neutral-500">{HERO_COPY.promptPlaceholder}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {HERO_COPY.presets.map((preset) => (
                <span
                  key={preset}
                  className="rounded-full bg-white px-2.5 py-0.5 text-[13px] text-neutral-800"
                >
                  {preset}
                </span>
              ))}
            </div>
            <div>
              <span className="inline-flex h-9 items-center rounded-full bg-neutral-900 px-4 text-[13px] font-medium text-neutral-50">
                {HERO_COPY.primaryAction}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Focal — F-Shape */}
      <section
        data-rhythm="focal"
        data-layout="f-shape"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              What powers Brik
            </h2>
            <p className="max-w-[38ch] text-[15px] text-neutral-700">
              Define how visuals look, move, and respond once, then control every instance across
              your Canvas.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <PlaceholderBox
              label="Vertical symbol-halftone relief and Tool stage"
              className="aspect-[16/9] w-full"
            />
            <div className="grid grid-cols-1 gap-6 rounded-md bg-neutral-200 p-6 md:grid-cols-3">
              {WORKFLOW_PILLARS.map((pillar) => (
                <div key={pillar.title} className="space-y-1.5">
                  <h3 className="text-base font-semibold text-neutral-900">{pillar.title}</h3>
                  <p className="text-sm text-neutral-800">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Supporting — 2-Column */}
      <section
        data-rhythm="supporting"
        data-layout="2-column"
        className="w-full bg-neutral-100 py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 items-center gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-6">
            <PlaceholderBox
              label="Live Tool Viewer and Controllers rail"
              className="aspect-[4/3] w-full"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              Instruments built for production workflows
            </h2>
            <div className="space-y-5">
              {CAPABILITY_ITEMS.map((item) => (
                <div key={item.title} className="space-y-1 border-t border-neutral-300 pt-4">
                  <h3 className="text-base font-semibold text-neutral-900">{item.title}</h3>
                  <p className="max-w-[60ch] text-sm text-neutral-700">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Contrast-Break — Centered */}
      <section
        data-rhythm="contrast-break"
        data-layout="centered"
        className="w-full bg-neutral-900 py-16 text-neutral-50 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} space-y-10`}>
          <div className="mx-auto max-w-[60ch] text-center space-y-4">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-50">
              Built and remixed by the community
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {['Team picks', 'Community', 'Ascii', '3D', 'Kinetic Type'].map((tag, idx) => (
                <span
                  key={tag}
                  className={`rounded-full px-3.5 py-1 text-[13px] ${
                    idx === 0
                      ? 'bg-neutral-50 font-medium text-neutral-900'
                      : 'border border-neutral-700 text-neutral-300'
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {GALLERY_ITEMS.slice(0, 3).map((item) => (
              <div key={item.title} className="space-y-2.5">
                <PlaceholderBox label={item.title} dark className="aspect-[4/3] w-full" />
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-neutral-50">{item.title}</span>
                  <span className="text-[13px] text-neutral-400">{item.creator}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <span className="inline-flex h-10 items-center rounded-full bg-neutral-50 px-5 text-sm font-medium text-neutral-900">
              Open Tool gallery
            </span>
          </div>
        </div>
      </section>

      {/* 5. Supporting — F-Shape */}
      <section
        data-rhythm="supporting"
        data-layout="f-shape"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              Plans, credits, and FAQ
            </h2>
            <p className="text-sm text-neutral-700">
              Connected AI MCP endpoint: brik.space/connect/mcp.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-10">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className="rounded-md border border-neutral-300 bg-neutral-100 p-5 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-neutral-900">{plan.name}</span>
                    <span className="text-lg font-semibold text-neutral-900">{plan.price}</span>
                  </div>
                  <div className="text-[13px] font-medium text-neutral-700">{plan.credits}</div>
                  <p className="text-[13px] text-neutral-600">{plan.highlight}</p>
                </div>
              ))}
            </div>

            <div className="divide-y divide-neutral-200">
              {FAQS.map((faq) => (
                <div key={faq.question} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <h3 className="text-base font-semibold text-neutral-900">{faq.question}</h3>
                  <p className="max-w-[65ch] text-sm text-neutral-700">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Closer — Asymmetrical */}
      <section
        data-rhythm="closer"
        data-layout="asymmetrical"
        className="w-full bg-neutral-100 py-16 md:py-20"
      >
        <div className={`${CONTAINER_CLASS} space-y-12`}>
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
                {CLOSER_COPY.headline}
              </h2>
              <p className="max-w-[56ch] text-[15px] text-neutral-700">{CLOSER_COPY.lead}</p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap items-center gap-3 lg:justify-end">
              <span className="inline-flex h-10 items-center rounded-full bg-neutral-900 px-5 text-sm font-medium text-neutral-50">
                {HERO_COPY.primaryAction}
              </span>
              <span className="inline-flex h-10 items-center rounded-full border border-neutral-400 bg-white px-5 text-sm font-medium text-neutral-900">
                {HERO_COPY.secondaryAction}
              </span>
            </div>
          </div>

          <WireframeFooter />
        </div>
      </section>
    </div>
  );
}
