import React from 'react';
import { motion } from 'framer-motion';
import { InteractiveCharacter } from '../../components/character/InteractiveCharacter';
import { ArrowDown, Code2, Sparkles, MapPin } from 'lucide-react';

export const HeroSection = () => {
  return (
    <section className="relative min-h-[92vh] flex flex-col justify-between pt-28 md:pt-36 pb-12 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Background Subtle Editorial Grid lines */}
      <div className="absolute inset-0 -z-10 grid grid-cols-2 md:grid-cols-4 pointer-events-none opacity-40">
        <div className="border-r border-border/20 h-full" />
        <div className="border-r border-border/20 h-full hidden md:block" />
        <div className="border-r border-border/20 h-full hidden md:block" />
        <div className="h-full" />
      </div>

      {/* Top Hero Row: Eyebrow + Status */}


      {/* Main Hero Visual & Typographic Composition */}
      <div className="my-auto py-8 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Bold Editorial Headline & Philosophy (7 Cols) */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 flex flex-col gap-6"
        >
          {/* Eyebrow Label */}
          {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-bg-secondary/70 border border-border w-fit text-xs font-mono text-text-secondary">
            <Sparkles size={12} className="text-amber-400" />
            <span>Sumit Vijay Dhande</span>
          </div> */}

          {/* Editorial Headline with Hybrid Typography */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.08] tracking-tight">
            <span className="font-editorial-headline italic block text-text">
              Sumit Vijay Dhande
            </span>
            <span className="font-editorial-impact tracking-wider uppercase text-text block">
              Full Stack Developer.
            </span>
          </h1>

          {/* Concise Philosophy Description */}
          <p className="text-base sm:text-lg text-text-secondary max-w-xl font-sans font-normal leading-relaxed">
            I build purposeful digital experiences that solve real-world problems through thoughtful design and intuitive user experiences.
          </p>
          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="px-6 py-3 rounded-full bg-text text-bg font-mono text-xs font-semibold tracking-wider uppercase hover:opacity-90 transition-opacity flex items-center gap-2 group"
            >
              <span>Explore Selected Work</span>
              <span className="group-hover:translate-x-0.5 transition-transform">→</span>
            </a>
            <a
              href="#contact"
              className="px-6 py-3 rounded-full bg-bg-secondary border border-border text-text font-mono text-xs font-semibold tracking-wider uppercase hover:bg-bg-tertiary transition-colors"
            >
              Initiate Collaboration
            </a>
          </div>
        </motion.div>

        {/* Right Column: Interactive Character (Central Visual Personality, 5 Cols) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex flex-col items-center justify-center relative w-full"
        >
          {/* Mascot directly integrated into hero without box or labels */}
          <div className="w-full flex items-center justify-center py-2">
            <InteractiveCharacter size={480} />
          </div>
        </motion.div>
      </div>

      {/* Bottom Hero Bar: Quick Stats & Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="pt-6 border-t border-border/40 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-text-secondary"
      >
        <div className="flex items-center gap-6">
          <div>
            <span className="text-text font-bold">10+</span> Production & Client Projects
          </div>
          <div className="hidden sm:block text-border">/</div>
          <div className="hidden sm:block">
            <span className="text-text font-bold">MERN</span> Stack Specialist
          </div>
          <div className="hidden md:block text-border">/</div>
          <div className="hidden md:block">
            <span className="text-text font-bold">100/100</span> Lighthouse Audits
          </div>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#marquee"
          className="flex items-center gap-2 hover:text-text transition-colors group"
        >
          <span>Scroll down</span>
          <ArrowDown size={13} className="animate-bounce" />
        </a>
      </motion.div>
    </section>
  );
};
