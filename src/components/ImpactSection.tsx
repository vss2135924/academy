const CASE_STUDIES = [
  {
    client: 'FinLedger Clearing',
    sector: 'Settlement Infrastructure · North America',
    headline: '+68% peak transaction throughput within 9 weeks',
    before: 'Single-region document lock contention caused timeouts during market-open bursts.',
    change: 'Redesigned collection partitioning and decoupled client listeners from write paths.',
    outcome: 'Sub-45ms p99 read latency sustained across 3.2x peak daily settlement volume.',
    metricValue: '45ms',
    metricLabel: 'p99 read latency at peak load',
  },
  {
    client: 'Kestrel Logistics',
    sector: 'Fleet Telemetry · European Union',
    headline: '41% monthly cloud spend reduction in Q2 2026',
    before: 'Unbounded real-time polling drove $38,000/month in redundant read and egress overages.',
    change: 'Implemented auth-gated scoped queries, deterministic cursors, and batched aggregations.',
    outcome: '$15,600 monthly infrastructure savings with zero loss in dispatch tracking freshness.',
    metricValue: '$15.6k',
    metricLabel: 'Verified monthly infrastructure savings',
  },
];

export function ImpactSection() {
  return (
    <section id="impact" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700 mb-3">Proof of Impact</p>
            <h2
              className="font-display font-bold tracking-tight text-slate-900 leading-tight"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
            >
              Measured outcomes from recent architecture engagements.
            </h2>
          </div>
          <a
            href="#query"
            className="text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          >
            Discuss a similar challenge
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {CASE_STUDIES.map((study) => (
            <article
              key={study.client}
              className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                  <span className="text-slate-900 font-semibold">{study.client}</span>
                  <span aria-hidden="true">·</span>
                  <span>{study.sector}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-900 tracking-tight mb-6">
                  {study.headline}
                </h3>

                <dl className="space-y-4 text-sm text-slate-600 leading-relaxed mb-8">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                    <dt className="font-semibold text-slate-900">Before</dt>
                    <dd className="sm:col-span-3">{study.before}</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                    <dt className="font-semibold text-slate-900">Change</dt>
                    <dd className="sm:col-span-3">{study.change}</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 sm:gap-4">
                    <dt className="font-semibold text-slate-900">Outcome</dt>
                    <dd className="sm:col-span-3">{study.outcome}</dd>
                  </div>
                </dl>
              </div>

              <div className="pt-6 border-t border-slate-200 flex items-baseline justify-between gap-4">
                <span className="font-display font-bold text-3xl text-blue-700 tabular-nums">
                  {study.metricValue}
                </span>
                <span className="text-xs font-medium text-slate-500 text-right">
                  {study.metricLabel}
                </span>
              </div>
            </article>
          ))}
        </div>

        <figure className="mt-10 bg-white border border-slate-200 rounded-2xl p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <blockquote className="text-base sm:text-lg text-slate-800 leading-relaxed max-w-3xl">
            “Before engaging Alder Advisory, our engineering team spent three sprints chasing
            intermittent write contention. Within ten days of submitting our brief, we had a
            validated schema blueprint and cut peak settlement latency by more than half.”
          </blockquote>
          <figcaption className="shrink-0 lg:text-right">
            <div className="text-sm font-semibold text-slate-900">Elena Vance</div>
            <div className="text-xs text-slate-500 mt-0.5">
              VP of Engineering, FinLedger Clearing
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
