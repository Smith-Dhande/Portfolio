import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import {
  DesktopScrollBook,
  MobileScrollBook,
  InteractiveBookReader,
} from '../../components/experience/JourneyBook';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const jumpToTrack = (trackEl, fraction) => {
  if (!trackEl) return;
  const rect = trackEl.getBoundingClientRect();
  const trackTop = window.scrollY + rect.top;
  const scrollable = Math.max(trackEl.offsetHeight - window.innerHeight, 1);
  const destY = trackTop + scrollable * fraction;
  window.scrollTo({ top: destY, behavior: 'smooth' });
};

/**
 * Isolated desktop track wrapper so Framer Motion useScroll only mounts when its ref is rendered.
 */
const DesktopExperienceTrack = () => {
  const scrollTrackRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: scrollTrackRef,
    offset: ['start start', 'end end'],
  });

  // Separate entrance reveal while scrolling from blank buffer into viewport
  const { scrollYProgress: entranceProgress } = useScroll({
    target: scrollTrackRef,
    offset: ['start 0.85', 'start start'],
  });

  const handleJump = useCallback(
    (fraction) => jumpToTrack(scrollTrackRef.current, fraction),
    []
  );

  return (
    <>
      <div aria-hidden="true" className="h-[16vh]" />
      <div ref={scrollTrackRef} className="relative h-[460vh]">
        <DesktopScrollBook
          scrollYProgress={scrollYProgress}
          entranceProgress={entranceProgress}
          onJumpToTarget={handleJump}
        />
      </div>
    </>
  );
};

/**
 * Isolated mobile track wrapper so useScroll never observes an unmounted or display:none element.
 */
const MobileExperienceTrack = () => {
  const mobileScrollTrackRef = useRef(null);

  const { scrollYProgress: mobileScrollProgress } = useScroll({
    target: mobileScrollTrackRef,
    offset: ['start start', 'end end'],
  });

  const handleJump = useCallback(
    (fraction) => jumpToTrack(mobileScrollTrackRef.current, fraction),
    []
  );

  return (
    <div ref={mobileScrollTrackRef} className="relative h-[360vh]">
      <MobileScrollBook
        scrollYProgress={mobileScrollProgress}
        onJumpToTarget={handleJump}
      />
    </div>
  );
};

const useMediaQuery = (query, fallback = false) => {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : fallback
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
};

export const ExperienceSection = () => {
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY, false);
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY, true);

  return (
    <section
      id="experience"
      className="w-full border-t border-border bg-bg scroll-mt-20 relative"
    >
      {/* Desktop (>= md): Quiet Blank Breathing Zone + Sticky Spotlight 3D Scroll Book */}
      {!prefersReducedMotion && isDesktop && <DesktopExperienceTrack />}

      {/* Mobile (< md): Sticky Scroll-Driven Book Flipping One Page at a Time */}
      {!prefersReducedMotion && !isDesktop && <MobileExperienceTrack />}

      {/* Reduced-Motion Fallback */}
      {prefersReducedMotion && (
        <div className="py-16 px-4 max-w-5xl mx-auto">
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
      )}
    </section>
  );
};
