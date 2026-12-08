import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleMark, StudioImage } from './GoogleMark';

const HERO_METRICS = [
  {
    value: '140+',
    label: 'Production architectures audited since 2021',
  },
  {
    value: '99.94%',
    label: 'Mean post-engagement service availability',
  },
  {
    value: '< 4 hrs',
    label: 'Median principal response on verified queries',
  },
  {
    value: '42M+',
    label: 'Daily requests handled across client systems',
  },
];

export function HeroSection() {
  const { user, signingIn, signInWithGoogle } = useAuth();

  const handlePrimaryCta = async () => {
    if (user) {
      document.getElementById('query')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      document.getElementById('query')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="top" className="pt-12 pb-16 lg:pt-20 lg:pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-700 mb-4">
              Technical Strategy & Systems Architecture
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.06] mb-6"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
            >
              Clear architectural answers before you commit engineering time.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
              We partner with product and infrastructure teams to audit cloud systems, design
              resilient data pipelines, and scope critical builds. Verify your Google account to
              submit a structured brief directly to a principal engineer.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              {user ? (
                <a
                  href="#query"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  <span>Open Query Form</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  disabled={signingIn}
                  className="inline-flex items-center justify-center gap-3 px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white">
                    <GoogleMark className="w-3.5 h-3.5" />
                  </span>
                  <span>
                    {signingIn ? 'Verifying with Google...' : 'Continue with Google to Submit Query'}
                  </span>
                </button>
              )}

              <a
                href="#capabilities"
                className="text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
              >
                Explore capabilities
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <StudioImage
                src="/src/assets/images/hero_advisory_studio_1796720937711.jpg"
                alt="Alder Advisory architectural engineering studio with glass windows and minimalist ash conference table"
                fallbackTitle="Alder Advisory Studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 lg:mt-20 border-y border-slate-200 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {HERO_METRICS.map((metric) => (
            <div key={metric.value} className="flex flex-col">
              <span className="font-display font-bold text-3xl text-slate-900 tabular-nums tracking-tight">
                {metric.value}
              </span>
              <span className="text-sm text-slate-600 mt-1.5 leading-snug">{metric.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
