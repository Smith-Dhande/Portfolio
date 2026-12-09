import { useCallback, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SmoothScroll } from './components/smooth-scroll/SmoothScroll';
import { Navbar } from './components/navigation/Navbar';
import { IntroOverlay } from './components/intro/IntroOverlay';
import { Home } from './pages/Home';
import { ProjectDetail } from './pages/ProjectDetail';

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
      <SmoothScroll>
        <Router>
          <div className="min-h-screen bg-bg text-text relative selection:bg-accent-blue/30 selection:text-text">
            {showIntro && <IntroOverlay onComplete={handleIntroComplete} />}
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/project/:id" element={<ProjectDetail />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </div>
        </Router>
      </SmoothScroll>
    </ThemeProvider>
  );
}

export default App;
