import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SmoothScroll } from './components/smooth-scroll/SmoothScroll';
import { Navbar } from './components/navigation/Navbar';
import { Home } from './pages/Home';
import { ProjectDetail } from './pages/ProjectDetail';

function App() {
  return (
    <ThemeProvider>
      <SmoothScroll>
        <Router>
          <div className="min-h-screen bg-bg text-text relative selection:bg-accent-blue/30 selection:text-text">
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
