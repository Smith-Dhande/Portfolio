import { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

export const PullCordSwitch = () => {
  const { theme, toggleTheme, setIsPulling: setGlobalPulling, setIsCordHovered } = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const containerRef = useRef(null);
  const hasTriggeredRef = useRef(false);
  const maxPullSeenRef = useRef(0);

  // Physics motion values
  const pullY = useMotionValue(0);
  const springConfig = { stiffness: 450, damping: 18, mass: 0.6 };
  const smoothY = useSpring(pullY, springConfig);

  // Sway motion value for pendulum effect on ambient mouse movement
  const swayX = useMotionValue(0);
  const smoothSwayX = useSpring(swayX, { stiffness: 180, damping: 12 });

  // Cord height parameters
  const BASE_HEIGHT = 65;
  const MAX_PULL = 46;
  const TRIGGER_PULL = 28;
  const TAP_SLOP = 8;

  // Transform coordinates for SVG curve
  const cordEndY = useTransform(smoothY, (y) => BASE_HEIGHT + y);
  const handleY = useTransform(smoothY, (y) => BASE_HEIGHT + y);

  // Listen to ambient mouse movement near the cord to create gentle pendulum sway (desktop only)
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isPulling || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cordCenterX = rect.left + rect.width / 2;
      const cordCenterY = rect.top + BASE_HEIGHT / 2;
      const distX = e.clientX - cordCenterX;
      const distY = e.clientY - cordCenterY;
      const distance = Math.hypot(distX, distY);

      if (distance < 160) {
        const pullFactor = (1 - distance / 160) * 10;
        swayX.set(Math.sign(distX) * Math.min(Math.abs(distX * 0.08), pullFactor));
      } else {
        swayX.set(0);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isPulling, swayX]);

  // Helper to get the knob's bounding rect for the circular reveal origin
  const getKnobRect = () => {
    if (containerRef.current) {
      const knob = containerRef.current.querySelector('[role="button"]');
      if (knob) return knob.getBoundingClientRect();
    }
    return null;
  };

  // Click / Tap & Drag / Pull handlers — safe on mobile touch (prevents pull-to-refresh)
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;

    const target = e.currentTarget;
    const pointerId = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;

    // Prevent browser scroll / pull-to-refresh while gripping the cord
    if (e.cancelable) e.preventDefault();
    try {
      target.setPointerCapture?.(pointerId);
    } catch {
      // ignore if capture is unsupported
    }

    setIsPulling(true);
    setGlobalPulling(true);
    setHasTriggered(false);
    hasTriggeredRef.current = false;
    maxPullSeenRef.current = 0;

    const cleanup = () => {
      try {
        if (target.hasPointerCapture?.(pointerId)) {
          target.releasePointerCapture(pointerId);
        }
      } catch {
        // ignore
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };

    const finishPull = (shouldToggle) => {
      cleanup();
      if (shouldToggle) {
        toggleTheme(getKnobRect());
      }
      pullY.set(0);
      setIsPulling(false);
      setGlobalPulling(false);
      setHasTriggered(false);
      hasTriggeredRef.current = false;
      maxPullSeenRef.current = 0;
    };

    const onPointerMove = (moveEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      if (moveEvent.cancelable) moveEvent.preventDefault();

      const dx = Math.abs(moveEvent.clientX - startX);
      const dyRaw = moveEvent.clientY - startY;
      maxPullSeenRef.current = Math.max(maxPullSeenRef.current, Math.hypot(dx, dyRaw));

      const deltaY = Math.max(0, dyRaw);
      const clampedY = Math.min(deltaY * 0.85, MAX_PULL);
      pullY.set(clampedY);

      if (clampedY >= TRIGGER_PULL && !hasTriggeredRef.current) {
        if (navigator.vibrate) navigator.vibrate(12);
        hasTriggeredRef.current = true;
        setHasTriggered(true);
      }
    };

    const onPointerUp = (upEvent) => {
      if (upEvent.pointerId !== pointerId) return;
      const currentPull = pullY.get();
      const isQuickTap = maxPullSeenRef.current < TAP_SLOP;

      if (currentPull >= TRIGGER_PULL) {
        finishPull(true);
      } else if (isQuickTap) {
        // Give a crisp miniature tug bounce before toggling on tap
        pullY.set(TRIGGER_PULL * 0.7);
        setTimeout(() => finishPull(true), 110);
      } else {
        finishPull(false);
      }
    };

    const onPointerCancel = (cancelEvent) => {
      if (cancelEvent.pointerId !== pointerId) return;
      finishPull(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  };

  // Keyboard accessibility
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pullY.set(TRIGGER_PULL + 5);
      setTimeout(() => {
        toggleTheme(getKnobRect());
        pullY.set(0);
      }, 140);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-start select-none pointer-events-auto touch-none"
      style={{ width: '48px', height: '124px', touchAction: 'none' }}
      title={`Theme: ${theme.toUpperCase()} (Pull or tap cord to switch)`}
    >
      {/* Eyelet Bracket: Physically tied / anchored to the bottom border of the navbar */}
      <div className="flex flex-col items-center -mt-0.5 pointer-events-none">
        {/* Metal Mount Plate */}
        <div className="w-3 h-1 bg-text-secondary/70 rounded-full border border-border shadow-xs" />
        {/* Tiny Hanging Ring / Loop */}
        <div className="w-1.5 h-1.5 rounded-full border border-text-secondary/80 -mt-0.5" />
      </div>

      {/* SVG Cord */}
      <svg
        className="overflow-visible absolute top-2 pointer-events-none"
        width="40"
        height="130"
      >
        <motion.path
          d={useTransform([smoothSwayX, cordEndY], ([sx, ey]) => {
            const startX = 20;
            const startY = 1;
            const endX = 20 + sx;
            const endY = ey;
            const midX = 20 + sx * 0.5;
            const midY = endY * 0.5;
            return `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`;
          })}
          fill="none"
          stroke="currentColor"
          className="text-text-secondary transition-colors duration-300"
          strokeWidth="1.35"
          strokeDasharray={isPulling ? 'none' : '2.5, 1.5'}
        />
      </svg>

      {/* Hanging Physical Pull Handle (expanded invisible 48x48 touch hitbox for mobile) */}
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`Current theme is ${theme}. Pull or tap cord to switch to ${theme === 'dark' ? 'light' : 'dark'} theme.`}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onContextMenu={(e) => e.preventDefault()}
        onHoverStart={() => {
          setIsHovered(true);
          setIsCordHovered(true);
        }}
        onHoverEnd={() => {
          setIsHovered(false);
          setIsCordHovered(false);
        }}
        style={{
          y: handleY,
          x: smoothSwayX,
          cursor: isPulling ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.95 }}
        className="absolute top-2 flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue rounded-full group touch-none"
      >
        {/* Invisible expanded touch target (48×48px) — zero visual change */}
        <span
          aria-hidden="true"
          className="absolute -inset-x-5 -inset-y-4 rounded-full bg-transparent"
        />

        {/* Metal Ferrule Connector */}
        <div className="relative z-10 w-2 h-2 rounded-t-sm bg-text-secondary border-t border-border shadow-inner" />

        {/* Weighted Vintage Handle / Bell Drop */}
        <div
          className={`relative z-10 w-3.5 h-6 rounded-b-full rounded-t-sm transition-all duration-300 flex items-center justify-center shadow-md ${
            theme === 'dark'
              ? 'bg-gradient-to-b from-[#2C2C2C] to-[#161616] border border-[#3A3A3A] group-hover:border-[#F5F3EF]/60 shadow-[0_4px_12px_rgba(0,0,0,0.6)]'
              : 'bg-gradient-to-b from-[#FAF8F4] to-[#DCD6CA] border border-[#9E978B] group-hover:border-[#121212] shadow-[0_4px_12px_rgba(18,18,18,0.18)]'
          }`}
        >
          {/* Subtle indicator dot inside handle */}
          <div
            className={`w-1 h-1 rounded-full transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-amber-400/80 shadow-[0_0_6px_rgba(251,191,36,0.8)]'
                : 'bg-[#1D4ED8]'
            }`}
          />
        </div>

        {/* Hover / Pull Tooltip */}
        <div
          className={`absolute top-full mt-1.5 px-2 py-0.5 rounded text-[10px] font-mono tracking-wider uppercase whitespace-nowrap pointer-events-none transition-all duration-200 border ${
            isHovered || isPulling ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
          } ${
            theme === 'dark'
              ? 'bg-[#181818] text-[#F5F3EF] border-[#333]'
              : 'bg-[#FAF8F4] text-[#121212] border-[#B8B1A5] shadow-sm'
          }`}
        >
          {isPulling
            ? hasTriggered
              ? 'Release!'
              : 'Pull...'
            : theme === 'dark'
              ? 'Pull for Light'
              : 'Pull for Dark'}
        </div>
      </motion.div>
    </div>
  );
};
