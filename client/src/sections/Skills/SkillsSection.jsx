import React, { useState } from 'react';
import { skillsData } from '../../data/skillsData';
import { motion } from 'framer-motion';
import { Terminal, Cpu, Database, Wrench, ShieldCheck } from 'lucide-react';

export const SkillsSection = () => {
  const [selectedCategory, setSelectedCategory] = useState(0);

  const getCategoryIcon = (index) => {
    switch (index) {
      case 0: return <Cpu size={16} />;
      case 1: return <Terminal size={16} />;
      case 2: return <Database size={16} />;
      case 3: return <Wrench size={16} />;
      default: return <ShieldCheck size={16} />;
    }
  };

  return (
    <section id="skills" className="py-24 px-4 md:px-8 max-w-7xl mx-auto border-t border-border/80">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-12 border-b border-border/80 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <Terminal size={13} />
            <span>02 // Capabilities & Stack</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            Technical <span className="text-accent-blue">repertoire.</span>
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          Grounded in foundational computer science principles, hands-on full-stack engineering, and verified real-world project deployments.
        </p>
      </div>

      {/* Grid: Left Category Navigation, Right Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Category Selector Pills (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {skillsData.map((cat, idx) => {
            const isSelected = selectedCategory === idx;
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => setSelectedCategory(idx)}
                className={`p-5 rounded-2xl border text-left transition-all duration-300 flex items-center justify-between group ${
                  isSelected
                    ? 'bg-bg-secondary border-accent-blue/70 shadow-lg shadow-accent-blue-glow'
                    : 'bg-bg-secondary/80 dark:bg-bg-secondary/40 border-border/90 dark:border-border/60 hover:border-accent-blue/50 hover:bg-bg-secondary shadow-sm shadow-black/[0.03] dark:shadow-none'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-xl transition-colors ${
                    isSelected ? 'bg-accent-blue text-white' : 'bg-bg text-text-secondary group-hover:text-accent-blue'
                  }`}>
                    {getCategoryIcon(idx)}
                  </div>
                  <div>
                    <h3 className={`text-base font-editorial-impact tracking-wider uppercase ${
                      isSelected ? 'text-text' : 'text-text-secondary group-hover:text-text'
                    }`}>
                      {cat.category}
                    </h3>
                    <p className="text-xs text-text-secondary font-mono mt-0.5">
                      {cat.skills.length} competencies
                    </p>
                  </div>
                </div>
                <div className={`text-xs font-mono transition-transform duration-200 ${
                  isSelected ? 'translate-x-0 text-text font-bold' : '-translate-x-1 text-text-muted group-hover:translate-x-0'
                }`}>
                  →
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Active Category Detail Canvas (7 Cols) */}
        <div className="lg:col-span-7 rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/50 border border-border p-8 sm:p-10 relative overflow-hidden backdrop-blur-sm shadow-sm shadow-black/[0.04] dark:shadow-none">
          {/* Subtle Corner watermark */}
          <div className="absolute top-4 right-6 text-6xl font-editorial-impact text-text/[0.08] dark:text-text/[0.04] select-none pointer-events-none">
            0{selectedCategory + 1}
          </div>

          <div className="mb-6">
            <span className="text-xs font-mono uppercase tracking-widest text-accent-blue block mb-1">
              Category Focus
            </span>
            <h3 className="text-2xl sm:text-3xl font-editorial-headline text-text mb-3">
              {skillsData[selectedCategory].category}
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed font-sans max-w-xl">
              {skillsData[selectedCategory].description}
            </p>
          </div>

          {/* Skill Pills Matrix */}
          <div className="pt-6 border-t border-border/60">
            <span className="text-xs font-mono uppercase tracking-widest text-accent-blue block mb-4">
              Technologies & Frameworks
            </span>
            <div className="flex flex-wrap gap-2.5">
              {skillsData[selectedCategory].skills.map((skill) => (
                <div
                  key={skill.name}
                  className={`px-4 py-2 rounded-xl border transition-all duration-200 flex items-center gap-2 ${
                    skill.highlight
                      ? 'bg-bg text-text border-accent-blue/55 dark:border-accent-blue/40 shadow-sm shadow-accent-blue-glow'
                      : 'bg-bg dark:bg-bg/60 text-text dark:text-text-secondary border-border hover:border-accent-blue/40 hover:text-text'
                  }`}
                >
                  <span className="text-xs font-medium">{skill.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-bg-tertiary dark:bg-bg-secondary text-text-secondary dark:text-text-muted">
                    {skill.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
