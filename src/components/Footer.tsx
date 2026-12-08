export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <a
            href="#top"
            className="font-display text-base font-bold tracking-tight text-slate-900"
          >
            Alder Advisory
          </a>
          <p className="text-xs text-slate-500 mt-1.5">
            Technical Strategy & Systems Architecture · San Francisco & Zurich
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
          <a href="#capabilities" className="hover:text-slate-900 transition-colors">
            Capabilities
          </a>
          <a href="#impact" className="hover:text-slate-900 transition-colors">
            Impact
          </a>
          <a href="#process" className="hover:text-slate-900 transition-colors">
            Process
          </a>
          <a href="#query" className="hover:text-slate-900 transition-colors">
            Submit Query
          </a>
        </nav>

        <p className="text-xs text-slate-500">
          © 2026 Alder Advisory LLC
        </p>
      </div>
    </footer>
  );
}
