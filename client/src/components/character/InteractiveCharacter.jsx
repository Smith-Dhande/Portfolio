import React, { useState, useEffect, useRef } from 'react';
import bodyImg from '../../assets/mascot/body.png';
import headImg from '../../assets/mascot/head.png';
import pupilLeftImg from '../../assets/mascot/pupil_left.png';
import pupilRightImg from '../../assets/mascot/pupil_right.png';

/**
 * InteractiveCharacter Component
 * 
 * Sumit's custom 2D mascot with simultaneous dual-eye tracking:
 * 1. Both pupils move simultaneously with identical relative offsets.
 * 2. Head subtly turns and tilts toward the cursor (around neck pivot 59% 93%).
 * 3. Sitting body remains 100% stable and stationary.
 * 4. Realistic clamped travel bounds so pupils stay inside the eye sockets.
 * 5. Smooth organic blinking with sinusoidal eyelid motion.
 * 6. Subtle idle breathing micro-movement and autonomous glancing.
 * 7. Clean aesthetic without outer demo boxes or status pills.
 */
export const InteractiveCharacter = ({ 
  className = "",
  size = 460,
}) => {
  const containerRef = useRef(null);
  const [blinkPhase, setBlinkPhase] = useState(0);

  // Animation state in ref for 60fps RAF loop
  const animState = useRef({
    targetX: 0,
    targetY: 0,
    eyeX: 0,
    eyeY: 0,
    headX: 0,
    headY: 0,
    headTilt: 0,
    idleTime: 0,
    lastMouseMoveTime: Date.now(),
  });

  const headRef = useRef(null);
  const pupilLeftRef = useRef(null);
  const pupilRightRef = useRef(null);
  const eyelidLeftRef = useRef(null);
  const eyelidRightRef = useRef(null);

  const lerp = (start, end, factor) => start + (end - start) * factor;

  // Blinking loop (autonomous, realistic intervals)
  useEffect(() => {
    let blinkTimeout;
    let blinkRaf;

    const runBlink = () => {
      const startTime = performance.now();
      const duration = 180; // ms

      const stepBlink = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        let phase = 0;
        if (progress < 0.45) {
          phase = progress / 0.45;
        } else if (progress < 0.55) {
          phase = 1;
        } else {
          phase = 1 - (progress - 0.55) / 0.45;
        }

        setBlinkPhase(phase);

        if (eyelidLeftRef.current && eyelidRightRef.current) {
          const transformStr = `scaleY(${phase})`;
          eyelidLeftRef.current.style.transform = transformStr;
          eyelidRightRef.current.style.transform = transformStr;
        }

        if (progress < 1) {
          blinkRaf = requestAnimationFrame(stepBlink);
        } else {
          setBlinkPhase(0);
          const nextInterval = 3200 + Math.random() * 3400;
          blinkTimeout = setTimeout(runBlink, nextInterval);
        }
      };

      blinkRaf = requestAnimationFrame(stepBlink);
    };

    blinkTimeout = setTimeout(runBlink, 2600);

    return () => {
      clearTimeout(blinkTimeout);
      cancelAnimationFrame(blinkRaf);
    };
  }, []);

  // Global mouse tracking and continuous RAF render loop
  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      if (!containerRef.current) return;
      animState.current.lastMouseMoveTime = Date.now();

      const rect = containerRef.current.getBoundingClientRect();
      const mascotCenterX = rect.left + rect.width * 0.65;
      const mascotCenterY = rect.top + rect.height * 0.22;

      const dx = e.clientX - mascotCenterX;
      const dy = e.clientY - mascotCenterY;

      const maxDistX = Math.max(window.innerWidth * 0.5, 300);
      const maxDistY = Math.max(window.innerHeight * 0.5, 300);

      const normX = Math.max(-1, Math.min(1, dx / maxDistX));
      const normY = Math.max(-1, Math.min(1, dy / maxDistY));

      animState.current.targetX = normX;
      animState.current.targetY = normY;
    };

    const handleTouchMove = (e) => {
      if (!containerRef.current || !e.touches || e.touches.length === 0) return;
      animState.current.lastMouseMoveTime = Date.now();

      const touch = e.touches[0];
      const rect = containerRef.current.getBoundingClientRect();
      const mascotCenterX = rect.left + rect.width * 0.65;
      const mascotCenterY = rect.top + rect.height * 0.22;

      const dx = touch.clientX - mascotCenterX;
      const dy = touch.clientY - mascotCenterY;

      const maxDist = Math.max(window.innerWidth * 0.5, 200);
      animState.current.targetX = Math.max(-1, Math.min(1, dx / maxDist));
      animState.current.targetY = Math.max(-1, Math.min(1, dy / maxDist));
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    let rafId;

    const renderLoop = () => {
      const state = animState.current;
      state.idleTime += 0.02;

      const isIdle = Date.now() - state.lastMouseMoveTime > 2500;

      let effectiveTargetX = state.targetX;
      let effectiveTargetY = state.targetY;

      if (isIdle) {
        const glance = state.idleTime * 0.5;
        effectiveTargetX = Math.sin(glance) * 0.25 + Math.sin(glance * 2.1) * 0.1;
        effectiveTargetY = Math.cos(glance * 0.7) * 0.15;
      }

      // ========================================================
      // 1. SIMULTANEOUS DUAL-EYE TRACKING (Both pupils track together)
      // ========================================================
      const MAX_PUPIL_X = 4.2; // Maximum pixel displacement inside socket
      const MAX_PUPIL_Y = 3.2;

      const targetEyeX = effectiveTargetX * MAX_PUPIL_X;
      const targetEyeY = effectiveTargetY * MAX_PUPIL_Y;

      state.eyeX = lerp(state.eyeX, targetEyeX, 0.12);
      state.eyeY = lerp(state.eyeY, targetEyeY, 0.12);

      // ========================================================
      // 2. HEAD ORIENTATION & TILT (Trailing follower with organic delay)
      // ========================================================
      const MAX_HEAD_TILT = 4.8; // Degrees
      const MAX_HEAD_X = 3.5;    // Pixels
      const MAX_HEAD_Y = 2.2;

      const breathing = Math.sin(state.idleTime * 1.5) * 0.7;

      const targetHeadTilt = effectiveTargetX * MAX_HEAD_TILT;
      const targetHeadX = effectiveTargetX * MAX_HEAD_X;
      const targetHeadY = effectiveTargetY * MAX_HEAD_Y + breathing;

      state.headTilt = lerp(state.headTilt, targetHeadTilt, 0.045);
      state.headX = lerp(state.headX, targetHeadX, 0.045);
      state.headY = lerp(state.headY, targetHeadY, 0.045);

      // Apply transforms
      if (headRef.current) {
        headRef.current.style.transform = `translate3d(${state.headX.toFixed(2)}px, ${state.headY.toFixed(2)}px, 0) rotate(${state.headTilt.toFixed(2)}deg)`;
      }

      // BOTH PUPILS MOVE SIMULTANEOUSLY WITH IDENTICAL TRANSFORMS
      const pupilTransform = `translate3d(${state.eyeX.toFixed(2)}px, ${state.eyeY.toFixed(2)}px, 0)`;
      if (pupilLeftRef.current) {
        pupilLeftRef.current.style.transform = pupilTransform;
      }
      if (pupilRightRef.current) {
        pupilRightRef.current.style.transform = pupilTransform;
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleTap = () => {
    animState.current.lastMouseMoveTime = Date.now();
    animState.current.targetY = -0.7;
    setTimeout(() => {
      animState.current.targetY = 0;
    }, 400);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      style={{ width: `${size}px`, height: `${size * 0.81}px` }}
      onClick={handleTap}
      aria-label="Interactive developer mascot. Head and both eyes smoothly follow your cursor."
    >
      {/* Ambient subtle back glow */}
      <div 
        className="absolute inset-0 rounded-full blur-3xl opacity-25 pointer-events-none transition-all duration-700 bg-gradient-to-tr from-accent-blue/20 to-text-secondary/10 scale-95"
      />

      {/* Main Mascot Stage (837 x 676 aspect ratio) */}
      <div className="w-full h-full relative overflow-visible flex items-center justify-center">
        <div className="relative w-full h-full" style={{ aspectRatio: '837 / 676' }}>
          
          {/* ==============================================================
              1. STATIONARY BASE: SITTING BODY, LEGS, SHOES & SUIT JACKET
              100% stable, grounded posture.
             ============================================================== */}
          <img 
            src={bodyImg} 
            alt="Sumit Dhande Mascot" 
            className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 drop-shadow-xl"
            loading="eager"
            draggable={false}
          />

          {/* ==============================================================
              2. ANIMATED HEAD LAYER: TURNS, TILTS & BLINKS
              Positioned relative to the body base (837 x 676):
              x: 390 / 837 = 46.59%
              y: 10 / 676 = 1.48%
              width: 313 / 837 = 37.39%
              height: 295 / 676 = 43.64%
              Pivot point: neck top at (59% x, 93% y)
             ============================================================== */}
          <div 
            ref={headRef}
            className="absolute z-20 will-change-transform"
            style={{
              left: '46.59%',
              top: '1.48%',
              width: '37.39%',
              height: '43.64%',
              transformOrigin: '59% 93%',
            }}
          >
            {/* Head Silhouette, Hair, Glasses, Sclera (Eye Whites) */}
            <img 
              src={headImg} 
              alt="" 
              className="w-full h-full object-contain pointer-events-none"
              loading="eager"
              draggable={false}
            />

            {/* ==========================================================
                3. LEFT EYE (Character's Right, Our Left)
                Center in head: (154 / 313) = 49.20%, (106 / 295) = 35.93%
                Size: 16px / 313 = 5.11% x 5.42%
               ========================================================== */}
            <div 
              className="absolute pointer-events-none overflow-hidden rounded-full"
              style={{
                left: '46.65%',
                top: '33.22%',
                width: '5.11%',
                height: '5.42%',
              }}
            >
              <img 
                ref={pupilLeftRef}
                src={pupilLeftImg} 
                alt="" 
                className="w-full h-full object-contain will-change-transform"
                draggable={false}
              />
            </div>

            {/* Left Eyelid Overlay for Organic Blinking */}
            <div 
              ref={eyelidLeftRef}
              className="absolute pointer-events-none rounded-t-sm will-change-transform"
              style={{
                left: '46.0%',
                top: '32.6%',
                width: '6.4%',
                height: '6.6%',
                backgroundColor: '#F1B79E',
                transformOrigin: 'top center',
                transform: 'scaleY(0)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
              }}
            />

            {/* ==========================================================
                4. RIGHT EYE (Character's Left, Our Right)
                Center in head: (206 / 313) = 65.81%, (106 / 295) = 35.93%
                Size: 16px / 313 = 5.11% x 5.42%
               ========================================================== */}
            <div 
              className="absolute pointer-events-none overflow-hidden rounded-full"
              style={{
                left: '63.26%',
                top: '33.22%',
                width: '5.11%',
                height: '5.42%',
              }}
            >
              <img 
                ref={pupilRightRef}
                src={pupilRightImg} 
                alt="" 
                className="w-full h-full object-contain will-change-transform"
                draggable={false}
              />
            </div>

            {/* Right Eyelid Overlay for Organic Blinking */}
            <div 
              ref={eyelidRightRef}
              className="absolute pointer-events-none rounded-t-sm will-change-transform"
              style={{
                left: '62.6%',
                top: '32.6%',
                width: '6.4%',
                height: '6.6%',
                backgroundColor: '#F1B79E',
                transformOrigin: 'top center',
                transform: 'scaleY(0)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
