import { ArrowUpRight, Github, CheckCircle2 } from 'lucide-react';

/**
 * Pixel-accurate live preview mirroring src/components/projects/ProjectCard.jsx
 * and the project detail overview — zero public files modified.
 */
export const ProjectLivePreview = ({ project, index = 0, mode = 'card', device = 'desktop' }) => {
  if (!project) return null;

  const indexLabel = String(index + 1).padStart(2, '0');
  const surfaceClass = index % 2 === 0 ? 'bg-bg-secondary' : 'bg-[#F8F6F0] dark:bg-[#0D0D0D]';
  const techs = project.technologies || [];
  const highlights = project.highlights || [];
  const isMobileFrame = device === 'mobile';

  if (mode === 'detail') {
    return (
      <div
        className={`mx-auto transition-all duration-300 ${
          isMobileFrame ? 'max-w-[360px]' : 'w-full'
        }`}
      >
        <div className="rounded-2xl border border-border bg-bg p-5 sm:p-7 space-y-5 shadow-md">
          <div className="space-y-2 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-accent-blue font-semibold">
              <span>{project.category || 'Category'}</span>
              <span className="text-border">·</span>
              <span className="text-text-secondary">{project.year || '2026'}</span>
              <span className="text-border">·</span>
              <span className="px-2 py-0.5 rounded-full border border-border bg-bg-secondary text-text">
                {project.status || 'Draft'}
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-editorial-headline font-normal text-text leading-tight">
              {project.title || 'Untitled Project'}
            </h3>
            <p className="text-sm text-text-secondary font-sans leading-relaxed">
              {project.tagline || 'Add a short tagline describing this build.'}
            </p>
          </div>

          {project.image && (
            <div className="rounded-xl overflow-hidden border border-border aspect-[16/9] bg-bg-secondary">
              <img
                src={project.image}
                alt={`${project.title} case study preview`}
                className="w-full h-full object-cover object-center"
              />
            </div>
          )}

          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted">
              Overview
            </div>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {project.overview || 'Add your detailed project overview and architecture context.'}
            </p>
          </div>

          {highlights.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted">
                Key Highlights
              </div>
              <div className="space-y-2">
                {highlights.map((hl, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-text-secondary">
                    <CheckCircle2 size={14} className="text-accent-blue shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {techs.map((tech) => (
              <span
                key={tech}
                className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-border bg-bg-tertiary text-text-secondary"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mx-auto transition-all duration-300 ${
        isMobileFrame ? 'max-w-[350px]' : 'w-full'
      }`}
    >
      <article
        className={`group rounded-2xl border border-border ${surfaceClass} shadow-[0_14px_34px_-10px_rgba(24,22,18,0.14),0_-6px_18px_rgba(24,22,18,0.05)] dark:shadow-[0_-14px_38px_rgba(0,0,0,0.55)] overflow-hidden`}
      >
        {/* Top Archival Index Strip — exact match */}
        <div className="px-4 py-2.5 sm:px-6 border-b border-border flex items-center justify-between gap-4 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.14em] text-text-secondary relative z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-accent-blue font-semibold tabular-nums shrink-0">
              {indexLabel}
            </span>
            <span className="text-border shrink-0">—</span>
            <span className="text-text font-medium truncate">
              {project.title || 'Untitled Project'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isMobileFrame && (
              <>
                <span className="hidden sm:inline">{project.category}</span>
                <span className="hidden sm:inline text-border">·</span>
              </>
            )}
            <span className="tabular-nums text-text">{project.year || '2026'}</span>
          </div>
        </div>

        {/* Horizontal Card Stage */}
        <div
          className={`relative flex flex-col justify-between overflow-hidden ${
            isMobileFrame ? '' : 'sm:min-h-[300px]'
          }`}
        >
          {/* Mobile Visual Band */}
          {project.image && isMobileFrame && (
            <div className="relative w-full h-32 overflow-hidden">
              <img
                src={project.image}
                alt={`${project.title} preview`}
                className="w-full h-full object-cover object-center"
                style={{
                  maskImage: 'linear-gradient(to bottom, black 38%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 38%, transparent 100%)',
                }}
              />
            </div>
          )}

          {/* Desktop Right-Side Alpha-Masked Image */}
          {project.image && !isMobileFrame && (
            <div
              className="hidden sm:block absolute inset-y-0 right-0 w-[64%] pointer-events-none overflow-hidden"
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
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
              />
            </div>
          )}

          {/* Left Editorial Content Column */}
          <div
            className={`relative z-20 p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5 ${
              isMobileFrame ? 'w-full' : 'sm:w-[56%]'
            }`}
          >
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-accent-blue font-semibold">
                {project.role || 'Full-Stack Developer'}
              </div>
              <h3 className="text-xl sm:text-2xl font-editorial-headline font-normal text-text tracking-tight leading-tight">
                {project.title || 'Untitled Project'}
              </h3>
            </div>

            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-text-secondary font-sans leading-relaxed max-w-md">
                {project.tagline || 'Short project tagline appears here.'}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {techs.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-border bg-bg-tertiary text-text-secondary"
                  >
                    {tech}
                  </span>
                ))}
                {techs.length > 5 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-border bg-bg-tertiary text-text-muted">
                    +{techs.length - 5}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom-Right CTAs */}
          <div
            className={`relative z-20 px-5 pb-4 pt-0.5 flex flex-wrap items-center justify-end gap-2 ${
              isMobileFrame ? '' : 'sm:p-0 sm:absolute sm:bottom-5 sm:right-6'
            }`}
          >
            {project.liveUrl && (
              <span className="px-3.5 py-1.5 rounded-full bg-accent-blue text-white font-mono text-[10px] font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1.5 shadow-lg shadow-black/25">
                <span>Live Preview</span>
                <ArrowUpRight size={12} />
              </span>
            )}
            {!project.liveUrl && project.githubUrl && (
              <span className="px-3.5 py-1.5 rounded-full bg-accent-blue text-white font-mono text-[10px] font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1.5 shadow-lg shadow-black/25">
                <Github size={12} />
                <span>Source Code</span>
                <ArrowUpRight size={12} />
              </span>
            )}
            {project.liveUrl && project.githubUrl && (
              <span className="p-1.5 rounded-full border border-border bg-bg-secondary dark:bg-bg text-text shadow-md">
                <Github size={13} />
              </span>
            )}
            <span
              className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1 shadow-lg shadow-black/20 ${
                !project.liveUrl && !project.githubUrl
                  ? 'bg-accent-blue text-white'
                  : 'border border-border bg-bg-secondary dark:bg-bg text-text'
              }`}
            >
              <span>Case Study</span>
              <ArrowUpRight size={12} />
            </span>
          </div>
        </div>
      </article>
    </div>
  );
};
