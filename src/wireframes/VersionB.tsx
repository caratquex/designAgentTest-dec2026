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

export function VersionB() {
  return (
    <div className="bg-white text-neutral-900">
      <WireframeHeader />

      {/* 1. Opening — Split-Screen */}
      <section
        data-rhythm="opening"
        data-layout="split-screen"
        className="w-full bg-neutral-100 py-6 md:py-12"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 items-center gap-5 md:gap-8 lg:grid-cols-12 lg:gap-12`}>
          <div className="lg:col-span-6 space-y-4">
            <h1 className="max-w-[16ch] text-3xl font-semibold tracking-tight text-neutral-900 sm:text-5xl lg:text-[56px] lg:leading-[1.05]">
              {HERO_COPY.headline}
            </h1>
            <p className="max-w-[52ch] text-[15px] text-neutral-700 md:text-base">
              {HERO_COPY.lead}
            </p>

            <div className="flex w-full max-w-[540px] items-center justify-between rounded-lg border border-neutral-400 bg-white px-3.5 py-2">
              <span className="text-sm text-neutral-500">{HERO_COPY.promptPlaceholder}</span>
              <span className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-[13px] font-medium text-neutral-50 whitespace-nowrap">
                Build Tool
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {HERO_COPY.presets.map((preset) => (
                <span
                  key={preset}
                  className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-[13px] text-neutral-800"
                >
                  {preset}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex h-10 items-center rounded-full bg-neutral-900 px-5 text-sm font-medium text-neutral-50">
                {HERO_COPY.primaryAction}
              </span>
              <span className="inline-flex h-10 items-center rounded-full border border-neutral-400 bg-white px-5 text-sm font-medium text-neutral-900">
                {HERO_COPY.secondaryAction}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <PlaceholderBox
              label="Hero interactive visual stage"
              className="h-[200px] w-full sm:h-[320px] lg:h-[480px]"
            />
          </div>
        </div>
      </section>

      {/* 2. Focal — Centered */}
      <section
        data-rhythm="focal"
        data-layout="centered"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} space-y-10`}>
          <div className="mx-auto max-w-[60ch] text-center space-y-3">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              Canvas and live Tools in one studio
            </h2>
            <p className="text-[15px] text-neutral-700">
              Combine static layout composition with prompt-built interactive Tools that stay editable
              on your Canvas.
            </p>
          </div>

          <PlaceholderBox
            label="Endless Canvas and Live Tool Viewer"
            className="aspect-[16/8] w-full"
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {WORKFLOW_PILLARS.map((pillar) => (
              <div key={pillar.title} className="space-y-2 border-t border-neutral-300 pt-4">
                <h3 className="text-base font-semibold text-neutral-900">{pillar.title}</h3>
                <p className="text-sm text-neutral-700">{pillar.description}</p>
              </div>
            ))}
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
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              Shape motion with live Controllers
            </h2>
            <div className="space-y-4">
              {[
                {
                  title: '45 composition presets',
                  text: 'Start from social, web, mobile, tablet, presentation, or print frames.',
                },
                ...CAPABILITY_ITEMS.slice(0, 2).map((c) => ({ title: c.title, text: c.description })),
              ].map((item) => (
                <div key={item.title} className="rounded-md border border-neutral-300 bg-white p-4 space-y-1">
                  <h3 className="text-sm font-semibold text-neutral-900">{item.title}</h3>
                  <p className="text-[13px] text-neutral-700">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <PlaceholderBox
              label="Controllers rail and export preview"
              className="aspect-[4/3] w-full"
            />
          </div>
        </div>
      </section>

      {/* 4. Contrast-Break — Asymmetrical */}
      <section
        data-rhythm="contrast-break"
        data-layout="asymmetrical"
        className="w-full bg-neutral-900 py-16 text-neutral-50 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} space-y-10`}>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-50">
                Tool gallery
              </h2>
              <p className="max-w-[52ch] text-[15px] text-neutral-300">
                Open any Tool to play with its controls, export outputs, or remix it into your
                Workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Team picks', 'Community', 'Ascii', '3D', 'Motion'].map((filter, idx) => (
                <span
                  key={filter}
                  className={`rounded-full px-3.5 py-1 text-[13px] ${
                    idx === 0
                      ? 'bg-neutral-50 font-medium text-neutral-900'
                      : 'border border-neutral-700 text-neutral-300'
                  }`}
                >
                  {filter}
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

          <div>
            <span className="inline-flex h-10 items-center rounded-full bg-neutral-50 px-5 text-sm font-medium text-neutral-900">
              Explore all Tools
            </span>
          </div>
        </div>
      </section>

      {/* 5. Supporting — Split-Screen */}
      <section
        data-rhythm="supporting"
        data-layout="split-screen"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
              Simple plans built around AI credits
            </h2>
            <div className="space-y-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className="flex items-center justify-between rounded-md border border-neutral-300 bg-neutral-100 px-4 py-3"
                >
                  <div>
                    <span className="text-sm font-semibold text-neutral-900">{plan.name}</span>
                    <div className="text-[13px] text-neutral-600">{plan.credits}</div>
                  </div>
                  <span className="text-base font-semibold text-neutral-900">{plan.price}</span>
                </div>
              ))}
            </div>
            <p className="text-[13px] text-neutral-600">
              Connected AI server at brik.space/connect/mcp.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
              Frequently asked questions
            </h2>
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

      {/* 6. Closer — 2-Column */}
      <section
        data-rhythm="closer"
        data-layout="2-column"
        className="w-full bg-neutral-100 py-16 md:py-20"
      >
        <div className={`${CONTAINER_CLASS} space-y-12`}>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
                {CLOSER_COPY.headline}
              </h2>
              <p className="max-w-[55ch] text-[15px] text-neutral-700">{CLOSER_COPY.lead}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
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
