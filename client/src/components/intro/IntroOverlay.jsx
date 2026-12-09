import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * IntroOverlay
 *
 * ~2.5s opening sequence on initial portfolio load:
 * 0.00s - 0.25s : Clean blank canvas (matches current dark/light theme + grain)
 * 0.25s - 1.25s : Masked editorial reveal of "Sumit DHANDE" in center
 * 1.25s - 2.45s : Massive scale zoom out of the viewport as the curtain dissolves
 *                 to reveal the live portfolio page underneath
 */
export const IntroOverlay = ({ onComplete }) => {
  const [exitingFast, setExitingFast] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Lock page scroll cleanly while the intro curtain is mounted
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setExitingFast(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const completeTimer = setTimeout(() => {
      onCompleteRef.current?.();
    }, 2500);

    return () => {
      clearTimeout(completeTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Allow visitors to click/key-skip cleanly in 220ms
  useEffect(() => {
    if (!exitingFast) return;
    const skipTimer = setTimeout(() => {
      onCompleteRef.current?.();
    }, 220);
    return () => clearTimeout(skipTimer);
  }, [exitingFast]);

  return (
    <motion.div
      role="presentation"
      onClick={() => setExitingFast(true)}
      initial={{ opacity: 1 }}
      animate={
        exitingFast
          ? { opacity: 0 }
          : { opacity: [1, 1, 0] }
      }
      transition={
        exitingFast
          ? { duration: 0.22, ease: 'easeOut' }
          : {
              duration: 2.48,
              times: [0, 0.72, 1], // Solid blank/name backdrop until ~1.79s while zoom punches outward, then reveals page by 2.48s
              ease: ['linear', [0.4, 0, 0.2, 1]],
            }
      }
      className="fixed inset-0 z-[90] bg-bg flex items-center justify-center overflow-hidden select-none cursor-pointer"
      aria-hidden="true"
    >
      {/* Subtle matching editorial paper grain */}
      <div className="grain-overlay absolute inset-0 pointer-events-none" />

      {/* Centered Name Lockup that zooms out past the viewport */}
      <motion.div
        initial={{ scale: 1, opacity: 1 }}
        animate={{
          scale: [1, 1, 14],
          opacity: [1, 1, 1, 0],
        }}
        transition={{
          scale: {
            duration: 2.48,
            times: [0, 0.47, 1], // Starts zoom at ~1.17s -> accelerates smoothly to 14x past viewport edges
            ease: ['linear', [0.55, 0, 0.12, 1]],
          },
          opacity: {
            duration: 2.48,
            times: [0, 0.47, 0.86, 1], // Stays crisp through zoom, fades softly at the very end
            ease: ['linear', 'linear', 'easeOut'],
          },
        }}
        style={{ transformOrigin: '50% 48%' }}
        className="relative flex flex-col items-center text-center will-change-transform px-6"
      >
        {/* First Name: Masked upward editorial rise */}
        <div className="overflow-hidden py-1">
          <motion.span
            initial={{ y: '115%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: 0.25,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="block font-editorial-headline italic font-normal text-text text-5xl sm:text-7xl md:text-8xl leading-[0.9] tracking-[-0.03em]"
          >
            Sumit
          </motion.span>
        </div>

        {/* Last Name: Staggered condensed impact rise */}
        <div className="overflow-hidden -mt-1 sm:-mt-2 py-1">
          <motion.span
            initial={{ y: '115%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: 0.38,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="block font-editorial-impact uppercase text-accent-blue text-6xl sm:text-8xl md:text-9xl leading-[0.88] tracking-[0.02em]"
          >
            DHANDE
          </motion.span>
        </div>
      </motion.div>
    </motion.div>
  );
};
