import { useState } from 'react';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu, Database, Wrench, ShieldCheck, ChevronDown } from 'lucide-react';

export const SkillsSection = () => {
  const { skills: skillsData } = usePortfolioData();
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [mobileOpenIndex, setMobileOpenIndex] = useState(0);
  const activeCat = skillsData[selectedCategory] || skillsData[0];

  const getCategoryIcon = (index) => {
    switch (index) {
      case 0:
        return <Cpu size={16} />;
      case 1:
        return <Terminal size={16} />;
      case 2:
        return <Database size={16} />;
      case 3:
        return <Wrench size={16} />;
      default:
        return <ShieldCheck size={16} />;
    }
  };

  return (
    <section
      id="skills"
      className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto border-t border-border scroll-mt-20"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-8 md:mb-10 border-b border-border gap-4 md:gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <Terminal size={13} />
            <span>02 // Capabilities &amp; Stack</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            Technical <span className="text-accent-blue">repertoire.</span>
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          Grounded in foundational computer science principles, hands-on full-stack engineering,
          and verified real-world project deployments.
        </p>
      </div>

      {/* Mobile Only (< md): Inline Expandable Accordion so visitors read & switch categories cleanly downward */}
      <div className="md:hidden flex flex-col gap-3">
        {skillsData.map((cat, idx) => {
          const isOpen = mobileOpenIndex === idx;
          return (
            <div
              key={cat.category}
              className={`rounded-2xl border overflow-hidden transition-colors duration-200 ${
                isOpen
                  ? 'bg-bg-secondary border-accent-blue'
                  : 'bg-bg-secondary border-border'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setMobileOpenIndex(isOpen ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-xl border shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-accent-blue border-accent-blue text-white'
                        : 'bg-bg-tertiary dark:bg-bg border-border text-text-secondary'
                    }`}
                  >
                    {getCategoryIcon(idx)}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`text-sm font-editorial-impact tracking-wider uppercase truncate ${
                        isOpen ? 'text-text' : 'text-text-secondary'
                      }`}
                    >
                      {cat.category}
                    </h3>
                    <p className="text-[11px] text-text-muted font-mono">
                      {cat.skills.length} competencies
                    </p>
                  </div>
                </div>
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-text-secondary transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-accent-blue' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-3 border-t border-border space-y-3.5">
                      <p className="text-xs text-text-secondary leading-relaxed font-sans">
                        {cat.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.skills.map((skill) => (
                          <div
                            key={skill.name}
                            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                              skill.highlight
                                ? 'bg-bg text-text border-accent-blue'
                                : 'bg-bg text-text border-border'
                            }`}
                          >
                            <span className="text-[11px] font-medium">{skill.name}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-bg-tertiary text-text-secondary">
                              {skill.level}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Desktop (>= md): Original Split Navigation & Canvas Untouched */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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
                    ? 'bg-bg-secondary border-accent-blue border-l-4 dark:border dark:border-accent-blue dark:shadow-lg dark:shadow-accent-blue-glow'
                    : 'bg-bg-secondary border-border hover:border-accent-blue'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`p-2 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-accent-blue border-accent-blue text-white'
                        : 'bg-bg-tertiary dark:bg-bg border-border text-text-secondary group-hover:text-accent-blue'
                    }`}
                  >
                    {getCategoryIcon(idx)}
                  </div>
                  <div>
                    <h3
                      className={`text-base font-editorial-impact tracking-wider uppercase ${
                        isSelected ? 'text-text' : 'text-text-secondary group-hover:text-text'
                      }`}
                    >
                      {cat.category}
                    </h3>
                    <p className="text-xs text-text-secondary font-mono mt-0.5">
                      {cat.skills.length} competencies
                    </p>
                  </div>
                </div>
                <div
                  className={`text-xs font-mono transition-transform duration-200 ${
                    isSelected
                      ? 'translate-x-0 text-text font-bold'
                      : '-translate-x-1 text-text-muted group-hover:translate-x-0'
                  }`}
                >
                  →
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Active Category Detail Canvas (7 Cols) */}
        {activeCat && (
          <div className="lg:col-span-7 rounded-3xl bg-bg-secondary border border-border p-8 sm:p-10 relative overflow-hidden">
            {/* Subtle Corner watermark */}
            <div className="absolute top-4 right-6 text-6xl font-editorial-impact text-bg-tertiary dark:text-[#252525] select-none pointer-events-none">
              0{selectedCategory + 1}
            </div>

            <div className="mb-6">
              <span className="text-xs font-mono uppercase tracking-widest text-accent-blue block mb-1">
                Category Focus
              </span>
              <h3 className="text-2xl sm:text-3xl font-editorial-headline text-text mb-3">
                {activeCat.category}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed font-sans max-w-xl">
                {activeCat.description}
              </p>
            </div>

            {/* Skill Pills Matrix */}
            <div className="pt-6 border-t border-border">
              <span className="text-xs font-mono uppercase tracking-widest text-accent-blue block mb-4">
                Technologies &amp; Frameworks
              </span>
              <div className="flex flex-wrap gap-2.5">
                {activeCat.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className={`px-4 py-2 rounded-xl border transition-all duration-200 flex items-center gap-2 ${
                      skill.highlight
                        ? 'bg-bg text-text border-accent-blue shadow-sm'
                        : 'bg-bg text-text border-border hover:border-accent-blue'
                    }`}
                  >
                    <span className="text-xs font-medium">{skill.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-bg-tertiary text-text-secondary font-medium">
                      {skill.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
