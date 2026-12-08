import { useAuth } from '../context/AuthContext';
import { GoogleMark } from './GoogleMark';

export function TopBar() {
  const { user, authReady, signingIn, signInWithGoogle, signOutUser } = useAuth();

  const handleHeaderAction = async () => {
    if (user) {
      await signOutUser();
      return;
    }
    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      document.getElementById('query')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-50/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
        >
          Alder Advisory
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#capabilities"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          >
            Capabilities
          </a>
          <a
            href="#impact"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          >
            Impact
          </a>
          <a
            href="#process"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          >
            Process
          </a>
          <a
            href="#query"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
          >
            Submit Query
          </a>
        </nav>

        <div className="shrink-0">
          {!authReady ? (
            <div className="h-10 w-36 rounded-lg bg-slate-200 animate-pulse" aria-hidden="true" />
          ) : user ? (
            <button
              type="button"
              onClick={handleHeaderAction}
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={handleHeaderAction}
              disabled={signingIn}
              className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-white">
                <GoogleMark className="w-3.5 h-3.5" />
              </span>
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
