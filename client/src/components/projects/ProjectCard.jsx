import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github, ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ProjectCard = ({ project, index }) => {
  const isLandscape = project.aspect === 'landscape';
  const isPortrait = project.aspect === 'portrait';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative rounded-3xl bg-bg-secondary/60 border border-border hover:border-accent-blue/40 transition-all duration-500 overflow-hidden flex flex-col justify-between ${
        isLandscape ? 'md:col-span-2' : ''
      }`}
    >
      {/* Top Media / Abstract Editorial Visualizer Canvas */}
      <div className={`relative w-full overflow-hidden bg-bg-tertiary border-b border-border/60 ${
        isPortrait ? 'h-64 sm:h-72' : isLandscape ? 'h-56 sm:h-64' : 'h-52 sm:h-60'
      }`}>
        {/* Dynamic Editorial Visual Pattern tailored for each project */}
        <div className="absolute inset-0 p-6 flex flex-col justify-between transition-transform duration-700 group-hover:scale-105">
          {/* Top Bar inside image */}
          <div className="flex items-center justify-between text-xs font-mono text-text-secondary z-10">
            <span className="px-2.5 py-1 rounded-full bg-accent-blue/10 backdrop-blur-md border border-accent-blue/30 text-accent-blue text-[10px] tracking-wider uppercase font-semibold">
              {project.category}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-bg/80 backdrop-blur-md border border-border/80 text-[10px] font-mono">
              {project.year}
            </span>
          </div>

          {/* Central Large Graphic Lettermark / Identifier */}
          <div className="my-auto flex flex-col items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
            <div className="text-4xl sm:text-5xl md:text-6xl font-editorial-impact text-text/20 group-hover:text-text/40 transition-colors uppercase tracking-widest text-center">
              {project.title}
            </div>
            {project.isFeatured && (
              <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 mt-2">
                <Sparkles size={12} />
                <span>Featured Project</span>
              </div>
            )}
          </div>

          {/* Bottom Tech Pills inside preview */}
          <div className="flex flex-wrap gap-1.5 z-10">
            {project.technologies.slice(0, 3).map((tech) => (
              <span 
                key={tech} 
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg/90 backdrop-blur-sm border border-border/60 text-text-secondary"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 3 && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg/90 border border-border/60 text-text-secondary">
                +{project.technologies.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Subtle grid texture overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      </div>

      {/* Content Area */}
      <div className="p-6 sm:p-7 flex flex-col justify-between flex-grow">
        <div>
          {/* Status Indicator */}
          <div className="flex items-center gap-2 mb-3">
            <span className={`w-2 h-2 rounded-full ${
              project.status === 'Completed' ? 'bg-emerald-500' :
              project.status === 'In Production' ? 'bg-accent-blue' :
              project.status === 'In Development' ? 'bg-amber-500' : 'bg-purple-500'
            }`} />
            <span className="text-[11px] font-mono tracking-wider uppercase text-text-secondary">
              {project.status}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-xl sm:text-2xl font-editorial-headline font-normal text-text group-hover:text-text-secondary transition-colors mb-2">
            {project.title}
          </h3>

          {/* Tagline */}
          <p className="text-sm text-text-secondary leading-relaxed mb-6 font-sans">
            {project.tagline}
          </p>
        </div>

        {/* Bottom Actions Cluster */}
        <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-3">
          {/* Case Study Router Link */}
          <Link
            to={`/project/${project.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase text-accent-blue font-semibold hover:text-accent-blue-hover transition-colors group/link"
          >
            <span>Read Case Study</span>
            <ArrowUpRight size={14} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
          </Link>

          {/* External Links */}
          <div className="flex items-center gap-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-bg border border-border text-text-secondary hover:text-accent-blue hover:border-accent-blue/50 transition-colors"
                title="View GitHub Repository"
                aria-label={`View GitHub repository for ${project.title}`}
              >
                <Github size={15} />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-bg border border-border text-text-secondary hover:text-accent-blue hover:border-accent-blue/50 transition-colors flex items-center gap-1"
                title="Visit Live Website"
                aria-label={`Visit live website for ${project.title}`}
              >
                <ExternalLink size={15} />
                <span className="text-[10px] font-mono hidden sm:inline">Live</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
