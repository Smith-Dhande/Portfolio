import { motion, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github } from 'lucide-react';
import { usePortfolioData } from '../../context/PortfolioDataContext';

/**
 * Sticky stacking horizontal project card.
 * Features increased editorial height, a smooth center-merged right-side image
 * via multi-stop CSS alpha masking, and side-by-side CTAs anchored in the bottom-right corner.
 */
export const ProjectCard = ({
  project,
  index,
  total,
  progress,
  range,
  targetScale,
  prefersReducedMotion,
  desktopStep,
}) => {
  const { trackEvent } = usePortfolioData();
  const shortName = (project.title || '').split(' ')[0];
  const scale = useTransform(progress, range, [1, targetScale]);
  const indexLabel = String(index + 1).padStart(2, '0');
  const surfaceClass =
    index % 2 === 0
      ? 'bg-bg-secondary'
      : 'bg-[#F8F6F0] dark:bg-[#0D0D0D]';

  return (
    <div
      className="sticky top-[var(--card-top-mobile)] md:top-[var(--card-top)] lg:top-[var(--card-top-lg)]"
      style={{
        '--card-top-mobile': `${198 + index * 6}px`,
        '--card-top': `${82 + index * Math.min(desktopStep, 10)}px`,
        '--card-top-lg': `${88 + index * desktopStep}px`,
        zIndex: index + 1,
      }}
    >
      <motion.article
        style={
          prefersReducedMotion || index === total - 1
            ? undefined
            : { scale, transformOrigin: 'top center' }
        }
        className={`group rounded-2xl border border-border ${surfaceClass} shadow-[0_14px_34px_-10px_rgba(24,22,18,0.14),0_-6px_18px_rgba(24,22,18,0.05)] dark:shadow-[0_-14px_38px_rgba(0,0,0,0.55)] overflow-hidden transition-colors duration-300`}
      >
        {/* Top Archival Index Strip — stays visible as cards fan above each other */}
        <div className="px-4 py-2 md:px-6 lg:px-8 md:py-3 border-b border-border flex items-center justify-between gap-4 text-[10px] md:text-[11px] font-mono uppercase tracking-[0.14em] text-text-secondary relative z-20">
          <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
            <span className="text-accent-blue font-semibold tabular-nums shrink-0">
              {indexLabel}
            </span>
            <span className="text-border shrink-0">—</span>
            <span className="text-text font-medium truncate">{project.title}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline">{project.category}</span>
            <span className="hidden sm:inline text-border">·</span>
            <span className="tabular-nums text-text">{project.year}</span>
          </div>
        </div>

        {/* Taller Horizontal Card Stage (desktop untouched; mobile compact so heading stays visible alongside cards) */}
        <div className="relative md:min-h-[370px] lg:min-h-[400px] flex flex-col justify-between overflow-hidden">
          {/* Mobile Top Visual Band (compact height on mobile) */}
          {project.image && (
            <div className="md:hidden relative w-full h-28 overflow-hidden">
              <img
                src={project.image}
                alt={`${project.title} preview`}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 38%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 38%, transparent 100%)',
                }}
              />
            </div>
          )}

          {/* Desktop Right-Side Image (smooth gradient merge across the middle into card surface) */}
          {project.image && (
            <div
              className="hidden md:block absolute inset-y-0 right-0 w-[68%] lg:w-[66%] pointer-events-none overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, transparent 5%, rgba(0,0,0,0.12) 18%, rgba(0,0,0,0.46) 36%, rgba(0,0,0,0.84) 56%, black 80%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, transparent 5%, rgba(0,0,0,0.12) 18%, rgba(0,0,0,0.46) 36%, rgba(0,0,0,0.84) 56%, black 80%)',
              }}
            >
              <img
                src={project.image}
                alt={`${project.title} preview`}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              {/* Bottom scrim strictly inside the masked image layer so light-mode card surfaces stay clean */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
              />
            </div>
          )}

          {/* Left Editorial Content Column */}
          <div className="relative z-20 w-full md:w-[56%] lg:w-[52%] p-4 sm:p-5 md:p-8 lg:p-10 flex-1 flex flex-col justify-between gap-3.5 md:gap-8">
            <div className="space-y-1 md:space-y-2.5">
              <div className="text-[9px] md:text-[10px] font-mono uppercase tracking-[0.16em] text-accent-blue font-semibold">
                {project.role}
              </div>

              <h3 className="text-lg sm:text-xl md:text-3xl lg:text-4xl font-editorial-headline font-normal text-text tracking-tight leading-tight">
                {project.title}
              </h3>
            </div>

            {/* Description positioned cleanly at the bottom just above the tech stack */}
            <div className="space-y-2.5 md:space-y-4">
              <p className="text-xs sm:text-sm md:text-base text-text-secondary font-sans leading-relaxed max-w-md line-clamp-2 md:line-clamp-none">
                {project.tagline}
              </p>

              {/* Tech Stack Pills */}
              <div className="flex flex-wrap gap-1 md:gap-1.5">
                {project.technologies.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] md:text-[11px] font-mono px-2 py-0.5 md:px-2.5 md:py-1 rounded-md border border-border bg-bg-tertiary text-text-secondary"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 5 && (
                  <span className="text-[10px] md:text-[11px] font-mono px-2 py-0.5 md:px-2.5 md:py-1 rounded-md border border-border bg-bg-tertiary text-text-muted">
                    +{project.technologies.length - 5}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom-Right Corner: Side-by-Side CTAs */}
          <div className="relative z-20 px-4 pb-4 pt-0.5 md:p-0 md:absolute md:bottom-7 md:right-8 lg:bottom-9 lg:right-10 flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    type: 'click',
                    label: 'Live Preview',
                    projectId: project.id,
                    projectName: shortName,
                  })
                }
                className="px-3.5 py-1.5 md:px-5 md:py-2.5 rounded-full bg-accent-blue text-white font-mono text-[10px] md:text-xs font-semibold tracking-[0.1em] md:tracking-[0.12em] uppercase hover:bg-accent-blue-hover active:scale-[0.97] transition-all duration-200 inline-flex items-center gap-1.5 md:gap-2 group/btn shadow-lg shadow-black/25 whitespace-nowrap"
              >
                <span>Live Preview</span>
                <ArrowUpRight
                  size={14}
                  className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform"
                />
              </a>
            )}

            {!project.liveUrl && project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    type: 'click',
                    label: 'GitHub Link',
                    projectId: project.id,
                    projectName: shortName,
                  })
                }
                className="px-3.5 py-1.5 md:px-5 md:py-2.5 rounded-full bg-accent-blue text-white font-mono text-[10px] md:text-xs font-semibold tracking-[0.1em] md:tracking-[0.12em] uppercase hover:bg-accent-blue-hover active:scale-[0.97] transition-all duration-200 inline-flex items-center gap-1.5 md:gap-2 group/btn shadow-lg shadow-black/25 whitespace-nowrap"
              >
                <Github size={14} />
                <span>Source Code</span>
                <ArrowUpRight
                  size={14}
                  className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform"
                />
              </a>
            )}

            {project.liveUrl && project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    type: 'click',
                    label: 'GitHub Link',
                    projectId: project.id,
                    projectName: shortName,
                  })
                }
                aria-label={`${project.title} GitHub repository`}
                className="p-1.5 md:p-2.5 rounded-full border border-border bg-bg-secondary dark:bg-bg text-text hover:text-accent-blue hover:border-accent-blue transition-colors shadow-md"
              >
                <Github size={14} />
              </a>
            )}

            <Link
              to={`/project/${project.id}`}
              onClick={() =>
                trackEvent({
                  type: 'click',
                  label: 'Case Study Open',
                  projectId: project.id,
                  projectName: shortName,
                })
              }
              className={`px-3.5 py-1.5 md:px-5 md:py-2.5 rounded-full font-mono text-[10px] md:text-xs font-semibold tracking-[0.1em] md:tracking-[0.12em] uppercase transition-all duration-200 inline-flex items-center gap-1.5 group/case shadow-lg shadow-black/20 whitespace-nowrap ${
                !project.liveUrl && !project.githubUrl
                  ? 'bg-accent-blue text-white hover:bg-accent-blue-hover'
                  : 'border border-border bg-bg-secondary dark:bg-bg text-text hover:border-accent-blue hover:text-accent-blue'
              }`}
            >
              <span>Case Study</span>
              <ArrowUpRight
                size={14}
                className="group-hover/case:translate-x-0.5 group-hover/case:-translate-y-0.5 transition-transform"
              />
            </Link>
          </div>
        </div>
      </motion.article>
    </div>
  );
};
