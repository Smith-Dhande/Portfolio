import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HeroMascotCanvas } from '../../components/hero-mascot/HeroMascotCanvas';
import { usePortfolioData } from '../../context/PortfolioDataContext';

const LiveIstClock = () => {
  const [timeStr, setTimeStr] = useState(() =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date())
  );

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const interval = setInterval(() => {
      setTimeStr(formatter.format(new Date()));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return <span className="tabular-nums text-text">{timeStr} IST</span>;
};

export const HeroSection = () => {
  const { siteConfig } = usePortfolioData();
  const hero = siteConfig.hero || {};
  const contact = siteConfig.contact || {};
  const heroRef = useRef(null);
  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);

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

  // Scroll-linked depth recession on the giant masthead as the user enters the Marquee
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const mastheadScrollY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const mastheadScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const mastheadOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.28]);

  // On-demand 60fps cursor depth parallax (sleeps at 0% CPU once settled)
  useEffect(() => {
    if (prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let lastTime = performance.now();
    let rafId = null;
    let idleTimeoutId = null;

    const animate = (now) => {
      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
      lastTime = now;
      const factor = 1 - Math.exp(-7 * dt);

      const dx = targetX - smoothX;
      const dy = targetY - smoothY;

      if (Math.abs(dx) > 0.0015 || Math.abs(dy) > 0.0015) {
        smoothX = Math.max(-1, Math.min(1, smoothX + dx * factor));
        smoothY = Math.max(-1, Math.min(1, smoothY + dy * factor));
      } else {
        smoothX = targetX;
        smoothY = targetY;
      }

      if (firstNameRef.current) {
        firstNameRef.current.style.transform = `translate3d(${(-smoothX * 10).toFixed(2)}px, ${(-smoothY * 5).toFixed(2)}px, 0)`;
      }
      if (lastNameRef.current) {
        lastNameRef.current.style.transform = `translate3d(${(-smoothX * 18).toFixed(2)}px, ${(-smoothY * 8).toFixed(2)}px, 0)`;
      }

      if (smoothX === targetX && smoothY === targetY) {
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(animate);
    };

    const ensureLoop = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const scheduleIdleCenter = () => {
      if (idleTimeoutId) clearTimeout(idleTimeoutId);
      idleTimeoutId = setTimeout(() => {
        targetX = 0;
        targetY = 0;
        ensureLoop();
      }, 2000);
    };

    const onPointerMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      ensureLoop();
      scheduleIdleCenter();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (idleTimeoutId) clearTimeout(idleTimeoutId);
    };
  }, [prefersReducedMotion]);

  const scrollToSection = (e, selector) => {
    e.preventDefault();
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative w-full min-h-[100vh] md:min-h-[100svh] flex flex-col justify-between pt-20 md:pt-28 pb-0 overflow-hidden bg-bg sunlit-hero-wash"
    >
      {/* Subtle Architectural Editorial Grid Lines framing the central figure cleanly */}
      <div className="max-w-7xl mx-auto inset-0 absolute pointer-events-none hidden md:grid md:grid-cols-3 px-4 md:px-8">
        <div className="hero-rail-line h-full" />
        <div className="hero-rail-line h-full" />
        <div className="h-full" />
      </div>

      {/* Tactile Editorial Paper Grain */}
      <div className="grain-overlay absolute inset-0 pointer-events-none z-0" />

      {/* Top Cover Marginalia Bar — leaves clear breathing room on the right for the hanging PullCordSwitch */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 max-w-7xl mx-auto w-full px-4 md:px-8"
      >
        <div className="flex items-center justify-between gap-4 pb-2 md:pb-3 border-b border-border pr-14 sm:pr-16 text-[10px] sm:text-[11px] font-mono tracking-[0.14em] uppercase text-text-secondary">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span>{hero.locationLabel || 'Amravati, IN'}</span>
            <span className="text-border">·</span>
            <LiveIstClock />
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span>{hero.issueLabel || 'Issue 2026'}</span>
            <span className="text-border">/</span>
            <span className="text-accent-blue font-semibold">
              {hero.roleTitle || 'Full-Stack Developer'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Magazine Cover Composition Stage */}
      <div className="relative flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 flex flex-col justify-end">
        {/* Background Giant Dual-Font Masthead (Sumit / DHANDE) */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                y: mastheadScrollY,
                scale: mastheadScale,
                opacity: mastheadOpacity,
              }
          }
          className="relative md:absolute md:inset-x-8 md:top-5 lg:top-7 z-10 pointer-events-none select-none flex flex-col items-center text-center pt-2 md:pt-0 mt-auto md:mt-0"
        >
          <h1 className="w-full m-0 p-0 font-normal flex flex-col items-center">
            <span className="w-full block">
              <span
                ref={firstNameRef}
                className="block font-editorial-headline italic font-normal text-text text-[19.5vw] sm:text-[13vw] md:text-[clamp(6.5rem,13vw,11.5rem)] leading-[0.82] tracking-[-0.03em] will-change-transform"
              >
                {hero.firstName || 'Sumit'}
              </span>
            </span>

            <span className="w-full block -mt-1 sm:-mt-2">
              <span
                ref={lastNameRef}
                className="block font-editorial-impact uppercase text-accent-blue text-[22vw] sm:text-[16vw] md:text-[clamp(8.5rem,17.2vw,15.5rem)] leading-[0.84] tracking-[0.02em] will-change-transform"
              >
                {hero.lastName || 'DHANDE'}
              </span>
            </span>
          </h1>
        </motion.div>

        {/* Foreground Layer: Grounded Mascot Centerpiece + Asymmetric Cover Margins */}
        <div className="relative z-20 w-full grid grid-cols-1 md:grid-cols-12 items-end gap-3.5 md:gap-4 mt-0 md:mt-auto">
          {/* Lower-Left Margin: Grounded Engineering Deckline (clean transparent typography — no box) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-4 order-2 md:order-1 pb-0 md:pb-8 lg:pb-10 flex flex-col gap-1.5 md:gap-2.5"
          >
            <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] uppercase text-accent-blue font-semibold">
              <span className="w-4 h-[1px] bg-accent-blue" />
              <span>{hero.eyebrow || 'Engineer & Builder'}</span>
            </div>
            <p className="text-xs md:text-[15px] text-text-secondary font-sans leading-relaxed max-w-[300px] md:max-w-[290px]">
              {hero.deckline ||
                'Shipping production MERN web platforms, Electron desktop tools like BS Code IDE, and 100/100 Lighthouse client builds.'}
            </p>
          </motion.div>

          {/* Center Foreground Subject: Seated Directly on the Marquee Baseline */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-4 order-1 md:order-2 flex justify-center items-end -mt-12 sm:-mt-14 md:mt-0 border-b border-border md:border-b-0 pb-1 md:pb-0"
          >
            <HeroMascotCanvas className="h-[clamp(270px,41vh,380px)] md:h-[min(465px,55vh)] lg:h-[min(525px,60vh)] w-auto" />
          </motion.div>

          {/* Lower-Right Margin: Minimal Cover Actions & Direct Links */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-4 order-3 pb-5 md:pb-8 lg:pb-10 flex flex-col items-start md:items-end gap-2.5 md:gap-4"
          >
            <div className="flex flex-wrap items-center md:justify-end gap-2.5 md:gap-3">
              <a
                href="#projects"
                onClick={(e) => scrollToSection(e, '#projects')}
                className="px-4 py-2 md:px-5 md:py-2.5 rounded-full bg-accent-blue text-white font-mono text-[10px] md:text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-accent-blue-hover active:scale-[0.97] transition-all duration-200 inline-flex items-center gap-2 group shadow-md shadow-accent-blue-glow"
              >
                <span>{hero.primaryCta || 'Selected Work'}</span>
                <ArrowDown size={13} className="group-hover:translate-y-0.5 transition-transform" />
              </a>

              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, '#contact')}
                className="px-4 py-2 md:px-5 md:py-2.5 rounded-full bg-bg-secondary border border-border text-text font-mono text-[10px] md:text-[11px] font-semibold tracking-[0.12em] uppercase hover:border-accent-blue hover:text-accent-blue active:scale-[0.97] transition-all duration-200 inline-flex items-center gap-1.5 group shadow-sm shadow-black/[0.04] dark:shadow-none"
              >
                <span>{hero.secondaryCta || 'Contact'}</span>
                <ArrowUpRight
                  size={13}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </a>
            </div>

            <div className="flex items-center gap-4 text-[10px] md:text-[11px] font-mono tracking-[0.12em] uppercase text-text-secondary">
              <a
                href={contact.githubUrl || 'https://github.com/Smith-Dhande'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent-blue transition-colors inline-flex items-center gap-1"
              >
                <span>GitHub</span>
                <ArrowUpRight size={11} />
              </a>
              <span className="text-border">/</span>
              <a
                href={contact.linkedinUrl || 'https://linkedin.com/in/sumit-dhande'}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent-blue transition-colors inline-flex items-center gap-1"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={11} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
