import { lazy, Suspense, useCallback, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PortfolioDataProvider } from './context/PortfolioDataContext';
import { SmoothScroll } from './components/smooth-scroll/SmoothScroll';
import { Navbar } from './components/navigation/Navbar';
import { IntroOverlay } from './components/intro/IntroOverlay';
import { Home } from './pages/Home';
import { ProjectDetail } from './pages/ProjectDetail';

const CrmPage = lazy(() => import('./pages/CrmPage'));

const AppShell = ({ showIntro, onIntroComplete }) => {
  const location = useLocation();
  const isCrmRoute = location.pathname.startsWith('/crm');

  if (isCrmRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-bg text-text flex items-center justify-center font-mono text-xs uppercase tracking-widest text-text-secondary">
            Loading Studio CRM...
          </div>
        }
      >
        <Routes>
          <Route path="/crm/*" element={<CrmPage />} />
          <Route path="/crm" element={<CrmPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <PortfolioDataProvider>
      <SmoothScroll>
        <div className="min-h-screen bg-bg text-text relative selection:bg-accent-blue/30 selection:text-text">
          {showIntro && <IntroOverlay onComplete={onIntroComplete} />}
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </SmoothScroll>
    </PortfolioDataProvider>
  );
};

function App() {
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !reducedMotion && window.location.pathname === '/';
  });

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <AppShell showIntro={showIntro} onIntroComplete={handleIntroComplete} />
      </Router>
    </ThemeProvider>
  );
}

export default App;
