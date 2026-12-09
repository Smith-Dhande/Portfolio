import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { DesktopScrollBook, InteractiveBookReader } from '../../components/experience/JourneyBook';

export const ExperienceSection = () => {
  const scrollTrackRef = useRef(null);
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

  const { scrollYProgress } = useScroll({
    target: scrollTrackRef,
    offset: ['start start', 'end end'],
  });

  // Separate entrance reveal while scrolling from blank buffer into viewport
  const { scrollYProgress: entranceProgress } = useScroll({
    target: scrollTrackRef,
    offset: ['start 0.85', 'start start'],
  });

  const handleJumpToTarget = useCallback((fraction) => {
    const el = scrollTrackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
    const destY = trackTop + scrollable * fraction;
    window.scrollTo({ top: destY, behavior: 'smooth' });
  }, []);

  return (
    <section
      id="experience"
      className="w-full border-t border-border bg-bg scroll-mt-20 relative"
    >
      {/* Desktop: Quiet Blank Breathing Zone + Sticky Spotlight 3D Scroll Book */}
      {!prefersReducedMotion && (
        <>
          <div aria-hidden="true" className="hidden md:block h-[16vh]" />
          <div
            ref={scrollTrackRef}
            className="hidden md:block relative h-[460vh]"
          >
            <DesktopScrollBook
              scrollYProgress={scrollYProgress}
              entranceProgress={entranceProgress}
              onJumpToTarget={handleJumpToTarget}
            />
          </div>
        </>
      )}

      {/* Mobile & Reduced-Motion Clean Interactive Book Reader */}
      <div
        className={`${
          prefersReducedMotion ? 'block' : 'md:hidden'
        } py-16 px-4 max-w-5xl mx-auto`}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-10 border-b border-border gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
              <Briefcase size={13} />
              <span>03 // Timeline &amp; Trajectory</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-editorial-headline font-normal text-text">
              My <span className="italic text-accent-blue">journey</span>, page by page.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md font-sans leading-relaxed">
            Flip through four chapters covering academic foundations, verified credentials,
            competitive prototyping, and production engineering.
          </p>
        </div>

        <InteractiveBookReader />
      </div>
    </section>
  );
};
