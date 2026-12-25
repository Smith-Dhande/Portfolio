import { useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { ArrowLeft, ExternalLink, Github, CheckCircle2, Calendar, ShieldCheck } from 'lucide-react';
import { Footer } from '../components/footer/Footer';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects: projectsData, trackEvent } = usePortfolioData();
  const project = projectsData.find((p) => p.id === id || p.mongoId === id);
  const trackedRef = useRef(null);

  useDocumentMeta({
    title: project
      ? `${project.title} — Case Study | Sumit Dhande`
      : 'Project Not Found | Sumit Dhande',
    description: project
      ? `${project.tagline} Built by Sumit Dhande (${project.category}, ${project.year}).`
      : 'Case study from the portfolio of Sumit Vijay Dhande.',
    canonical: `https://sumitdhande.tech/project/${id}`,
    robots: project ? 'index, follow' : 'noindex, follow',
    ogImage: project?.image?.startsWith('http')
      ? project.image
      : project?.image
        ? `https://sumitdhande.tech${project.image}`
        : 'https://sumitdhande.tech/og-image.png',
    ogType: 'article',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (project && trackedRef.current !== project.id) {
      trackedRef.current = project.id;
      trackEvent({
        type: 'view',
        label: 'Case Study View',
        projectId: project.id,
        projectName: project.title.split(' ')[0],
      });
    }
  }, [project, trackEvent]);

  if (!project) {
    return (
      <div className="min-h-screen pt-36 px-4 max-w-4xl mx-auto flex flex-col items-center justify-center text-center">
        <h1 className="text-3xl font-editorial-headline text-text mb-4">Project Not Found</h1>
        <p className="text-text-secondary text-sm mb-6">The requested case study could not be located.</p>
        <Link to="/" className="px-6 py-2.5 rounded-full bg-accent-blue text-white text-xs font-mono font-semibold hover:bg-accent-blue-hover transition-colors">
          Return to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 md:px-8 max-w-5xl mx-auto">
      {/* Back Button */}
      <div className="mb-10">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-mono tracking-wider uppercase text-text-secondary hover:text-accent-blue transition-colors p-2 rounded-xl bg-bg-secondary border border-border"
        >
          <ArrowLeft size={14} />
          <span>Back to All Projects</span>
        </button>
      </div>

      {/* Header Info */}
      <div className="border-b border-border pb-10 mb-12">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-text-secondary mb-4">
          <span className="px-3 py-1 rounded-full accent-icon-badge font-semibold">
            {project.category}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Calendar size={12} />
            {project.year}
          </span>
          <span>•</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
            <ShieldCheck size={13} />
            {project.status}
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-editorial-headline font-normal text-text mb-4 leading-tight">
          {project.title}
        </h1>

        <p className="text-lg sm:text-xl text-text-secondary font-sans leading-relaxed max-w-3xl">
          {project.tagline}
        </p>

        {/* Action Links */}
        <div className="pt-6 flex flex-wrap items-center gap-4">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-accent-blue text-white font-mono text-xs font-semibold tracking-wider uppercase flex items-center gap-2 hover:bg-accent-blue-hover active:scale-[0.97] transition-all duration-200 shadow-md shadow-accent-blue-glow"
            >
              <span>Visit Live Website</span>
              <ExternalLink size={14} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-full bg-bg-secondary border border-accent-blue/40 text-accent-blue font-mono text-xs font-semibold tracking-wider uppercase flex items-center gap-2 hover:bg-accent-blue hover:text-white active:scale-[0.97] transition-all duration-200"
            >
              <Github size={14} />
              <span>Source Code on GitHub</span>
            </a>
          )}
        </div>
      </div>

      {/* Project Banner Display Canvas */}
      <div className="rounded-3xl bg-bg-secondary border border-border p-8 sm:p-14 mb-14 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
        <div className="text-4xl sm:text-6xl md:text-7xl font-editorial-impact text-bg-tertiary dark:text-[#252525] uppercase tracking-widest text-center select-none py-12">
          {project.title}
        </div>
        <div className="absolute top-4 right-4 text-[10px] font-mono px-3 py-1 rounded-full accent-icon-badge">
          ROLE // {project.role}
        </div>
      </div>

      {/* Main Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start mb-16">
        {/* Left Column: Overview & Highlights (8 Cols) */}
        <div className="md:col-span-8 space-y-8">
          <div>
            <h2 className="text-2xl font-editorial-headline text-text mb-4">
              Project Architecture & Overview
            </h2>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans">
              {project.overview}
            </p>
          </div>

          <div>
            <h3 className="text-xl font-editorial-headline text-text mb-4">
              Key Engineering Highlights
            </h3>
            <div className="space-y-3">
              {project.highlights.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 rounded-2xl bg-bg-secondary border border-border shadow-[0_4px_14px_rgba(17,17,17,0.04)] dark:shadow-none">
                  <CheckCircle2 size={16} className="text-accent-blue shrink-0 mt-0.5" />
                  <span className="text-sm text-text font-sans leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Meta & Technologies (4 Cols) */}
        <div className="md:col-span-4 rounded-3xl bg-bg-secondary border border-border p-6 sm:p-7 space-y-6 shadow-[0_6px_18px_rgba(17,17,17,0.05)] dark:shadow-none">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-accent-blue block mb-1">
              My Role
            </span>
            <div className="text-sm font-semibold text-text">
              {project.role}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-accent-blue block mb-1">
              Project Status
            </span>
            <div className="text-sm text-text font-mono">
              {project.status}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-accent-blue block mb-2">
              Technology Stack
            </span>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-mono px-2.5 py-1 rounded-lg bg-bg border border-border text-text-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
