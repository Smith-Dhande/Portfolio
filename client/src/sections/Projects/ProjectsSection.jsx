import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { ProjectCard } from '../../components/projects/ProjectCard';

export const ProjectsSection = () => {
  const { projects: projectsData } = usePortfolioData();
  const [scope, setScope] = useState('flagship'); // 'flagship' | 'all'
  const deckRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const visibleProjects = useMemo(
    () => (scope === 'flagship' ? projectsData.filter((p) => p.isFeatured) : projectsData),
    [scope, projectsData]
  );

  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ['start start', 'end end'],
  });

  const flagshipCount = useMemo(
    () => projectsData.filter((p) => p.isFeatured).length,
    [projectsData]
  );

  // Fan cards gently (22px) in the 6-card deck so tall cards + stacked headers fit cleanly on 720p laptops;
  // tighten slightly when showing all 11 builds.
  const desktopStep = visibleProjects.length <= 6 ? 22 : 12;

  return (
    <section id="projects" className="py-12 md:py-20 px-4 md:px-8 max-w-7xl mx-auto scroll-mt-20">
      {/* Minimal Editorial Header — sticky on mobile so heading stays visible with cards while scrolling */}
      <div className="sticky top-[68px] z-30 bg-bg pb-3.5 pt-2 mb-5 -mx-4 px-4 border-b border-border flex flex-col justify-between gap-3 md:static md:top-auto md:z-auto md:bg-transparent md:pb-8 md:pt-0 md:mb-10 md:mx-0 md:px-0 md:flex-row md:items-end md:gap-6">
        <div>
          <div className="flex items-center gap-2 md:gap-2.5 text-[10px] md:text-[11px] font-mono tracking-[0.18em] uppercase text-accent-blue mb-1.5 md:mb-3">
            <span className="w-4 md:w-5 h-[1px] bg-accent-blue" />
            <span>01 // Selected Work</span>
          </div>
          <h2 className="text-[1.32rem] sm:text-3xl md:text-5xl pr-10 md:pr-0 font-editorial-headline font-normal text-text leading-[1.08]">
            Crafted with <span className="italic text-accent-blue">intent</span> &amp;{' '}
            <span className="italic text-accent-blue">precision.</span>
          </h2>
        </div>

        {/* Simple Curated vs All Work Toggle (clear of hanging PullCordSwitch on desktop) */}
        <div
          className="inline-flex items-center border border-border rounded-full p-0.5 md:p-1 bg-bg-secondary self-start md:self-auto md:mr-14"
          role="tablist"
          aria-label="Project view scope"
        >
          {[
            { id: 'flagship', label: 'Flagship', count: flagshipCount },
            { id: 'all', label: 'All Projects', count: projectsData.length },
          ].map((tab) => {
            const isActive = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setScope(tab.id)}
                className={`relative px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[10px] md:text-xs font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 md:gap-2 ${
                  isActive
                    ? 'text-white'
                    : 'text-text-secondary hover:text-text'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="projectsScopePill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-full bg-accent-blue"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 text-[9px] md:text-[10px] tabular-nums ${
                    isActive ? 'text-white' : 'text-text-muted'
                  }`}
                >
                  {String(tab.count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sticky Stacking Horizontal Card Deck */}
      <div
        ref={deckRef}
        className="relative flex flex-col gap-5 sm:gap-7 md:gap-10 pb-8 md:pb-12"
      >
        {visibleProjects.map((project, idx) => {
          const total = visibleProjects.length;
          const stepStart = idx / Math.max(total, 1);
          const targetScale = 1 - (total - 1 - idx) * 0.022;

          return (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              total={total}
              progress={scrollYProgress}
              range={[stepStart, 1]}
              targetScale={Math.max(targetScale, 0.84)}
              prefersReducedMotion={prefersReducedMotion}
              desktopStep={desktopStep}
            />
          );
        })}
      </div>
    </section>
  );
};
