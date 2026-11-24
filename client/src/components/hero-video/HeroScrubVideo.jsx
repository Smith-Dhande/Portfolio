import React, { useRef, useEffect, useCallback } from 'react';

/**
 * Mouse-scrub controlled video that plays forward/backward
 * based on horizontal mouse movement across the viewport.
 * Sits in place of the old mascot — no background, no text.
 */
const SENSITIVITY = 0.8;

export const HeroScrubVideo = () => {
  const videoRef = useRef(null);
  const prevXRef = useRef(null);
  const targetTimeRef = useRef(0);
  const seekingRef = useRef(false);

  const seekToTarget = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    seekingRef.current = true;
    video.currentTime = targetTimeRef.current;
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleSeeked = () => {
      seekingRef.current = false;
      // If targetTime moved since last seek, queue another
      if (Math.abs(video.currentTime - targetTimeRef.current) > 0.01) {
        seekToTarget();
      }
    };

    const handleMouseMove = (e) => {
      if (!video.duration) return;

      if (prevXRef.current === null) {
        prevXRef.current = e.clientX;
        return;
      }

      const delta = e.clientX - prevXRef.current;
      prevXRef.current = e.clientX;

      const timeOffset = (delta / window.innerWidth) * SENSITIVITY * video.duration;
      let newTime = targetTimeRef.current + timeOffset;

      // Clamp between 0 and duration
      newTime = Math.max(0, Math.min(video.duration, newTime));
      targetTimeRef.current = newTime;

      if (!seekingRef.current) {
        seekToTarget();
      }
    };

    // Start at the midpoint of the video so user can scrub both directions
    const handleLoadedMetadata = () => {
      if (video.duration) {
        targetTimeRef.current = video.duration * 0.5;
        video.currentTime = targetTimeRef.current;
      }
    };

    video.addEventListener('seeked', handleSeeked);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [seekToTarget]);

  return (
    <div className="w-full aspect-square max-w-[480px] mx-auto relative overflow-hidden rounded-3xl">
      <video
        ref={videoRef}
        src="/hero-visuall.webm"
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        aria-hidden="true"
      />
    </div>
  );
};
