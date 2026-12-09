import React from 'react';
import { experienceData } from '../../data/experienceData';
import { motion } from 'framer-motion';
import { Briefcase, Calendar, MapPin, Award, CheckCircle2 } from 'lucide-react';

export const ExperienceSection = () => {
  return (
    <section id="experience" className="py-24 px-4 md:px-8 max-w-7xl mx-auto border-t border-border/80">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 mb-16 border-b border-border/80 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-accent-blue mb-3">
            <Briefcase size={13} />
            <span>03 // Timeline & Trajectory</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial-headline font-normal text-text">
            Experience & <span className="text-accent-blue">milestones.</span>
          </h2>
        </div>
        <p className="text-sm text-text-secondary max-w-md font-sans leading-relaxed">
          A track record of shipping production code, developing client platforms, participating in hackathons, and pursuing continuous academic excellence.
        </p>
      </div>

      {/* Editorial Timeline */}
      <div className="relative border-l border-accent-blue/45 dark:border-accent-blue/30 ml-3 sm:ml-6 pl-6 sm:pl-10 space-y-14">
        {experienceData.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="relative group"
          >
            {/* Timeline Dot Marker */}
            <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-3.5 h-3.5 rounded-full bg-bg border-2 border-accent-blue group-hover:scale-125 transition-transform" />

            {/* Content Container */}
            <div className="rounded-3xl bg-bg-secondary/90 dark:bg-bg-secondary/40 border border-border p-6 sm:p-8 hover:border-accent-blue/50 transition-colors shadow-sm shadow-black/[0.04] dark:shadow-none">
              {/* Meta Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono px-3 py-1 rounded-full bg-bg border border-border text-text font-semibold flex items-center gap-1.5">
                    <Calendar size={12} className="text-text-secondary" />
                    {item.period}
                  </span>
                  {item.badge && (
                    <span className="text-xs font-mono px-3 py-1 rounded-full bg-amber-500/15 dark:bg-amber-500/10 border border-amber-600/35 dark:border-amber-500/30 text-amber-800 dark:text-amber-400 font-medium flex items-center gap-1.5">
                      <Award size={12} />
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs font-mono text-text-secondary">
                  <MapPin size={12} />
                  <span>{item.location}</span>
                </div>
              </div>

              {/* Role & Org */}
              <h3 className="text-2xl sm:text-3xl font-editorial-headline font-normal text-text mb-1">
                {item.role}
              </h3>
              <div className="text-sm font-editorial-impact tracking-wider uppercase text-accent-blue mb-4">
                {item.organization}
              </div>

              {/* Overview Description */}
              <p className="text-sm text-text-secondary font-sans leading-relaxed mb-6">
                {item.description}
              </p>

              {/* Responsibilities List */}
              <div className="space-y-2 mb-6">
                {item.responsibilities.map((resp, rIdx) => (
                  <div key={rIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-text-secondary leading-relaxed font-sans">
                    <CheckCircle2 size={15} className="text-accent-blue shrink-0 mt-0.5" />
                    <span>{resp}</span>
                  </div>
                ))}
              </div>

              {/* Tech Tags */}
              <div className="pt-4 border-t border-border/40 flex flex-wrap gap-2">
                {item.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-bg border border-border/80 text-text-secondary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
