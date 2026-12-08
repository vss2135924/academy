import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { ImpactSection } from './components/ImpactSection';
import { ProcessSection } from './components/ProcessSection';
import { QueryPortalSection } from './components/QueryPortalSection';
import { TopBar } from './components/TopBar';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
          <TopBar />
          <main className="flex-1">
            <HeroSection />
            <CapabilitiesSection />
            <ImpactSection />
            <ProcessSection />
            <QueryPortalSection />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ErrorBoundary>
  );
}
