import { useEffect, useRef, useState } from 'react';
import atlasUrl from '../../assets/mascot/hero-mascot-atlas.webp';
import atlasMeta from '../../assets/mascot/hero-mascot-atlas.json';
import { useTheme } from '../../context/ThemeContext';
import { usePortfolioData } from '../../context/PortfolioDataContext';

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

// Resting pose index (f_054) aligns closest with the illustrated blink frames
const RESTING_INDEX = 13;

/**
 * HeroMascotCanvas
 *
 * Renders the edge-cleaned mascot sprite atlas on a HiDPI canvas using pre-sliced
 * GPU ImageBitmaps. Keeps the seated body 100% planted on the baseline, smoothly
 * tracks pointer movement while active, settles into a calm seated rest with
 * periodic eye blinks and GPU-only breathing when idle (0% JS CPU when still),
 * and glances up toward the hanging PullCordSwitch when hovered or pulled.
 */
export const HeroMascotCanvas = ({ className = '' }) => {
  const { theme, isPulling, isCordHovered } = useTheme();
  const { mascotAtlasUrl } = usePortfolioData();
  const activeAtlasSrc = mascotAtlasUrl || atlasUrl;
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const controlsRef = useRef({
    setCordEngaged: null,
    triggerBlink: null,
  });

  const prevThemeRef = useRef(theme);
  useEffect(() => {
    if (prevThemeRef.current !== theme) {
      prevThemeRef.current = theme;
      controlsRef.current.triggerBlink?.();
    }
  }, [theme]);

  useEffect(() => {
    controlsRef.current.setCordEngaged?.(Boolean(isPulling || isCordHovered));
  }, [isPulling, isCordHovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const {
      tileWidth,
      tileHeight,
      cols,
      gazeCount,
      blinkOffset,
    } = atlasMeta;

    const restingX = (RESTING_INDEX / (gazeCount - 1)) * 2 - 1;

    const state = {
      targetX: restingX,
      smoothX: restingX,
      cordEngaged: false,
      lastTime: performance.now(),
      lastDrawnFrame: -1,
      blinkState: 0, // 0=open, 1=closing, 2=closed, 3=opening
      blinkTimer: 0,
    };

    const img = new Image();
    img.decoding = 'async';
    if (activeAtlasSrc !== atlasUrl) {
      img.crossOrigin = 'anonymous';
      img.onerror = () => {
        if (!destroyed && img.src !== atlasUrl) {
          img.onerror = null;
          img.crossOrigin = null;
          img.src = atlasUrl;
        }
      };
    }
    img.src = activeAtlasSrc;

    let atlasBitmap = null;
    let rafId = null;
    let idleTimeoutId = null;
    let blinkTimeoutId = null;
    let bitmapTimerId = null;
    let imageReady = false;
    let destroyed = false;

    const drawFrame = (frameIndex) => {
      if (!imageReady || destroyed) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(tileWidth * dpr);
      const targetH = Math.round(tileHeight * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const col = frameIndex % cols;
      const row = Math.floor(frameIndex / cols);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        atlasBitmap || img,
        col * tileWidth,
        row * tileHeight,
        tileWidth,
        tileHeight,
        0,
        0,
        canvas.width,
        canvas.height
      );
      state.lastDrawnFrame = frameIndex;
    };

    const tick = (now) => {
      const dt = Math.max(0, Math.min((now - state.lastTime) / 1000, 0.05));
      state.lastTime = now;

      const diffX = state.targetX - state.smoothX;
      if (Math.abs(diffX) > 0.0025) {
        const factor = 1 - Math.exp(-10 * dt);
        state.smoothX = clamp(state.smoothX + diffX * factor, -1, 1);
      } else {
        state.smoothX = state.targetX;
      }

      const norm = (state.smoothX + 1) * 0.5;
      let activeFrame = clamp(Math.round(norm * (gazeCount - 1)), 0, gazeCount - 1);

      if (state.blinkState > 0) {
        state.blinkTimer += dt * 1000;
        if (state.blinkTimer < 45) {
          activeFrame = blinkOffset + 1;
        } else if (state.blinkTimer < 120) {
          activeFrame = blinkOffset + 2;
        } else if (state.blinkTimer < 165) {
          activeFrame = blinkOffset + 1;
        } else {
          state.blinkState = 0;
        }
      }

      if (activeFrame !== state.lastDrawnFrame) {
        drawFrame(activeFrame);
      }

      // Stop RAF completely once settled and blink finishes -> 0% idle CPU
      const settled = state.smoothX === state.targetX && state.blinkState === 0;
      if (settled) {
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === null && imageReady && !destroyed && !prefersReducedMotion) {
        state.lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleIdleReturn = () => {
      if (idleTimeoutId) clearTimeout(idleTimeoutId);
      idleTimeoutId = setTimeout(() => {
        if (!state.cordEngaged) {
          state.targetX = restingX;
          ensureLoop();
        }
      }, 2000);
    };

    const scheduleNextBlink = () => {
      if (blinkTimeoutId) clearTimeout(blinkTimeoutId);
      if (prefersReducedMotion) return;
      blinkTimeoutId = setTimeout(() => {
        if (
          !destroyed &&
          !state.cordEngaged &&
          state.blinkState === 0 &&
          Math.abs(state.smoothX - restingX) < 0.35
        ) {
          state.blinkState = 1;
          state.blinkTimer = 0;
          ensureLoop();
        }
        scheduleNextBlink();
      }, 3600 + Math.random() * 2400);
    };

    const updatePointer = (clientX) => {
      if (prefersReducedMotion) return;
      const rect = wrapper.getBoundingClientRect();
      if (!rect.width) return;

      const eyeX = rect.left + rect.width * 0.5;
      const dx = clientX - eyeX;
      const maxDx = Math.max(window.innerWidth * 0.42, 260);
      const nextTargetX = clamp(dx / maxDx, -1, 1);

      if (!state.cordEngaged && Math.abs(nextTargetX - state.targetX) > 0.005) {
        state.targetX = nextTargetX;
        ensureLoop();
      }
      scheduleIdleReturn();
    };

    const handlePointerMove = (e) => {
      updatePointer(e.clientX);
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        updatePointer(e.touches[0].clientX);
      }
    };

    controlsRef.current.setCordEngaged = (engaged) => {
      state.cordEngaged = engaged;
      if (prefersReducedMotion) return;
      if (engaged) {
        if (idleTimeoutId) clearTimeout(idleTimeoutId);
        state.targetX = 0.82;
        ensureLoop();
      } else {
        scheduleIdleReturn();
      }
    };

    controlsRef.current.triggerBlink = () => {
      if (prefersReducedMotion || state.cordEngaged) return;
      if (Math.abs(state.smoothX - restingX) < 0.45) {
        state.blinkState = 1;
        state.blinkTimer = 0;
        ensureLoop();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    img.onload = () => {
      if (destroyed) return;
      imageReady = true;
      setIsLoaded(true);
      drawFrame(RESTING_INDEX);
      scheduleNextBlink();

      // Defer single GPU ImageBitmap decode until after the 2.5s intro zoom completes
      if (typeof window.createImageBitmap === 'function') {
        bitmapTimerId = setTimeout(async () => {
          if (destroyed) return;
          try {
            const bm = await window.createImageBitmap(img);
            if (destroyed) {
              bm.close?.();
              return;
            }
            atlasBitmap = bm;
          } catch {
            atlasBitmap = null;
          }
        }, 2600);
      }
    };

    return () => {
      destroyed = true;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (idleTimeoutId) clearTimeout(idleTimeoutId);
      if (blinkTimeoutId) clearTimeout(blinkTimeoutId);
      if (bitmapTimerId) clearTimeout(bitmapTimerId);
      atlasBitmap?.close?.();
    };
  }, [activeAtlasSrc]);

  return (
    <div
      ref={wrapperRef}
      onClick={() => controlsRef.current.triggerBlink?.()}
      className={`relative select-none cursor-pointer flex items-end justify-center ${className}`}
      style={{ aspectRatio: `${atlasMeta.tileWidth} / ${atlasMeta.tileHeight}` }}
      aria-label="Interactive illustration of Sumit Dhande that tracks your cursor movement"
    >
      {/* Grounded contact shadow anchored cleanly under his seated posture */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[74%] h-4 rounded-full blur-md transition-opacity duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${
          theme === 'dark'
            ? 'bg-black/85 shadow-[0_0_24px_rgba(37,99,255,0.12)]'
            : 'bg-[#121212]/22'
        }`}
      />

      <div className="relative w-full h-full animate-mascot-breathe">
        <canvas
          ref={canvasRef}
          className={`w-full h-full block pointer-events-none transition-opacity duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    </div>
  );
};
