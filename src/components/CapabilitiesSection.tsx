import { StudioImage } from './GoogleMark';

export function CapabilitiesSection() {
  return (
    <section id="capabilities" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-12 lg:mb-16">
          <p className="text-sm font-medium text-blue-700 mb-3">Advisory Capabilities</p>
          <h2
            className="font-display font-bold tracking-tight text-slate-900 leading-tight mb-4"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            Focused engineering reviews for high-leverage technical decisions.
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Every engagement starts with a documented query brief and delivers concrete architectural
            specifications rather than generic slide decks.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 01: Asymmetric wide span */}
          <article className="lg:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                  01. Cloud & Identity Architecture
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  Zero-trust IAM boundaries, Firebase and multi-region Firestore data modeling, and
                  predictable read/write cost containment under peak load.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 pt-4 border-t border-slate-200">
                <span>Zero-Trust Auth</span>
                <span aria-hidden="true">·</span>
                <span>Multi-Region Firestore</span>
                <span aria-hidden="true">·</span>
                <span>Quota Modeling</span>
              </div>
            </div>
            <div className="md:col-span-5 min-h-[220px] border-t md:border-t-0 md:border-l border-slate-200">
              <StudioImage
                src="/src/assets/images/capability_cloud_architecture_1796720938205.jpg"
                alt="Minimalist symmetrical data center architecture corridor in brushed steel and cobalt lighting"
                fallbackTitle="Cloud & Identity Architecture"
                className="w-full h-full object-cover"
              />
            </div>
          </article>

          {/* Card 02: Typographic surface */}
          <article className="lg:col-span-1 bg-slate-50 border border-slate-200 rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                02. Security & Compliance Audits
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                Line-by-line security rule verification, PII isolation patterns, and adversarial
                payload audits designed to eliminate privilege escalation gaps.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 pt-4 border-t border-slate-200">
              <span>Rule Hardening</span>
              <span aria-hidden="true">·</span>
              <span>PII Isolation</span>
              <span aria-hidden="true">·</span>
              <span>Threat Modeling</span>
            </div>
          </article>

          {/* Card 03: Typographic surface */}
          <article className="lg:col-span-1 bg-slate-50 border border-slate-200 rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                03. Data Pipelines & Telemetry
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                Deterministic schema design, cursor-paginated queries, and clean event ingestion
                architecture that avoids expensive full-collection scans.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 pt-4 border-t border-slate-200">
              <span>Event Ingestion</span>
              <span aria-hidden="true">·</span>
              <span>Index Strategy</span>
              <span aria-hidden="true">·</span>
              <span>Latency Budgets</span>
            </div>
          </article>

          {/* Card 04: Asymmetric wide span */}
          <article className="lg:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 min-h-[220px] border-b md:border-b-0 md:border-r border-slate-200">
              <StudioImage
                src="/src/assets/images/capability_product_engineering_1796720939126.jpg"
                alt="Precision anodized aluminum engineering instruments and grid notebooks on a cool stone desk"
                fallbackTitle="Full-Stack Product Delivery"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                  04. Full-Stack Product Delivery
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  Production TypeScript web applications, resilient API boundaries, and phased
                  migration plans executed alongside your core engineering team.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 pt-4 border-t border-slate-200">
                <span>TypeScript Systems</span>
                <span aria-hidden="true">·</span>
                <span>API Design</span>
                <span aria-hidden="true">·</span>
                <span>Zero-Downtime Rollout</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
