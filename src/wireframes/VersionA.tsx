import {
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

export function VersionA() {
  return (
    <div className="bg-white text-neutral-900">
      <WireframeHeader />

      {/* 1. Opening — Centered */}
      <section
        data-rhythm="opening"
        data-layout="centered"
        className="w-full bg-neutral-100 py-6 md:py-10"
      >
        <div className={`${CONTAINER_CLASS} flex flex-col items-center text-center`}>
          <h1 className="max-w-[18ch] text-3xl font-semibold tracking-tight text-neutral-900 sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
            {HERO_COPY.headline}
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] text-neutral-700 md:text-base">
            {HERO_COPY.lead}
          </p>

          <div className="mt-4 flex w-full max-w-[600px] items-center justify-between rounded-lg border border-neutral-400 bg-white px-4 py-2 text-left">
            <span className="text-sm text-neutral-500">{HERO_COPY.promptPlaceholder}</span>
            <span className="rounded-full bg-neutral-900 px-4 py-1.5 text-[13px] font-medium text-neutral-50 whitespace-nowrap">
              {HERO_COPY.primaryAction}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            {HERO_COPY.presets.map((preset) => (
              <span
                key={preset}
                className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-[13px] text-neutral-800"
              >
                {preset}
              </span>
            ))}
          </div>

          <PlaceholderBox
            label="Hero interactive visual stage"
            className="mt-5 h-[190px] w-full sm:h-[290px] lg:h-[360px]"
          />
        </div>
      </section>

      {/* 2. Focal — 2-Column */}
      <section
        data-rhythm="focal"
        data-layout="2-column"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 items-center gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <PlaceholderBox label="Live Tool Viewer canvas" className="aspect-[4/3] w-full" />
          </div>
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              Create visuals you can control
            </h2>
            <p className="max-w-[60ch] text-[15px] text-neutral-700">
              Every generated Tool opens as a live instrument with real sliders, switches, presets,
              and direct exports.
            </p>
            <div className="space-y-3 pt-1">
              {[
                'Glyph density slider',
                'Light angle slider',
                'Controllers and Presets switch',
                'Save / Remix / Export / Place in canvas',
              ].map((slot) => (
                <div
                  key={slot}
                  className="flex h-11 items-center rounded-md border border-neutral-300 bg-neutral-100 px-4 text-[13px] font-medium text-neutral-800"
                >
                  [{slot}]
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Supporting — Asymmetrical */}
      <section
        data-rhythm="supporting"
        data-layout="asymmetrical"
        className="w-full bg-neutral-100 py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-900">
              Two halves that work together
            </h2>
            <p className="max-w-[42ch] text-[15px] text-neutral-700">
              Lay out complete compositions on the endless Canvas and drop living Tools wherever
              motion or variation belongs.
            </p>
          </div>
          <div className="lg:col-span-8 space-y-8">
            <PlaceholderBox
              label="Canvas compositions and layers diagram"
              className="aspect-[16/7] w-full"
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {WORKFLOW_PILLARS.map((pillar) => (
                <div key={pillar.title} className="space-y-2 border-t border-neutral-300 pt-4">
                  <h3 className="text-base font-semibold text-neutral-900">{pillar.title}</h3>
                  <p className="text-sm text-neutral-700">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Contrast-Break — Split-Screen */}
      <section
        data-rhythm="contrast-break"
        data-layout="split-screen"
        className="w-full bg-neutral-900 py-16 text-neutral-50 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} grid grid-cols-1 items-start gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-3xl font-semibold tracking-tight text-neutral-50">
              Explore the Tool gallery
            </h2>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-neutral-50 px-3.5 py-1 text-[13px] font-medium text-neutral-900">
                Team picks
              </span>
              <span className="rounded-full border border-neutral-700 px-3.5 py-1 text-[13px] text-neutral-300">
                Community
              </span>
            </div>
            <p className="max-w-[50ch] text-[15px] text-neutral-300">
              Browse Tools built by designers and engineers across Ascii, Typography, 3D, and
              sound-reactive systems.
            </p>
            <span className="inline-flex h-10 items-center rounded-full bg-neutral-50 px-5 text-sm font-medium text-neutral-900">
              Browse Tool gallery
            </span>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {GALLERY_ITEMS.map((item) => (
              <div key={item.title} className="space-y-2.5">
                <PlaceholderBox label={item.title} dark className="aspect-[4/3] w-full" />
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-neutral-50">{item.title}</span>
                  <span className="text-[13px] text-neutral-400">{item.creator}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Supporting — F-Shape */}
      <section
        data-rhythm="supporting"
        data-layout="f-shape"
        className="w-full bg-white py-16 md:py-24"
      >
        <div className={`${CONTAINER_CLASS} space-y-16`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className="flex flex-col justify-between rounded-md border border-neutral-300 bg-neutral-100 p-5 space-y-3"
              >
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-neutral-900">{plan.name}</span>
                  <div className="text-2xl font-semibold text-neutral-900">{plan.price}</div>
                  <div className="text-[13px] font-medium text-neutral-700">{plan.credits}</div>
                </div>
                <p className="text-[13px] text-neutral-600">{plan.highlight}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
                Common questions
              </h2>
              <p className="text-sm text-neutral-700">
                Connect directly via MCP at brik.space/connect/mcp.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-neutral-200">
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

      {/* 6. Closer — Centered */}
      <section
        data-rhythm="closer"
        data-layout="centered"
        className="w-full bg-neutral-100 py-16 md:py-20"
      >
        <div className={`${CONTAINER_CLASS} space-y-12`}>
          <div className="flex flex-col items-center text-center space-y-4">
            <h2 className="max-w-[20ch] text-3xl font-semibold tracking-tight text-neutral-900 md:text-4xl">
              {CLOSER_COPY.headline}
            </h2>
            <p className="max-w-[54ch] text-[15px] text-neutral-700">{CLOSER_COPY.lead}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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
