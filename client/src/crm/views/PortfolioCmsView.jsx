import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Trash2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { InlineText, InlineSelectPill, InlineToggle } from '../components/InlineEdit';

const PROJECT_STATUSES = ['Completed', 'In Production', 'In Development', 'Experimental / Active'];
const ASPECT_OPTIONS = ['landscape', 'portrait', 'square'];

const PROJECT_STATUS_TONES = {
  Completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  'In Production': 'bg-accent-blue/15 text-accent-blue border-accent-blue/35',
  'In Development': 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  'Experimental / Active': 'bg-bg-tertiary text-text border-border',
};

export const PortfolioCmsView = ({ initialTab = 'projects', initialSearch = '' }) => {
  const {
    store,
    notify,
    addProject,
    updateProject,
    deleteProject,
    addShowcaseClient,
    updateShowcaseClient,
    deleteShowcaseClient,
    addExperience,
    updateExperience,
    deleteExperience,
    addSkillCategory,
    updateSkillCategory,
    deleteSkillCategory,
    updateSiteConfig,
  } = useCrm();

  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState(initialSearch);
  const [expandedProjectId, setExpandedProjectId] = useState(null);
  const [expandedExpId, setExpandedExpId] = useState(null);
  const [techInputByProject, setTechInputByProject] = useState({});
  const [highlightInputByProject, setHighlightInputByProject] = useState({});
  const [respInputByExp, setRespInputByExp] = useState({});
  const [newSkillByCat, setNewSkillByCat] = useState({});
  const [newMarqueeItem, setNewMarqueeItem] = useState('');

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return store.projects;
    return store.projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [store.projects, search]);

  const handleExportCmsJson = () => {
    const payload = {
      projectsData: store.projects,
      clientCollaborationsData: store.clientCollaborations,
      experienceData: store.experience,
      skillsData: store.skills,
      siteConfig: store.siteConfig,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sumit-portfolio-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported Portfolio CMS JSON', 'success');
  };

  const addTechTag = (proj) => {
    const val = (techInputByProject[proj.id] || '').trim();
    if (!val) return;
    if (!(proj.technologies || []).includes(val)) {
      updateProject(proj.id, { technologies: [...(proj.technologies || []), val] });
    }
    setTechInputByProject((p) => ({ ...p, [proj.id]: '' }));
  };

  const addProjectHighlight = (proj) => {
    const val = (highlightInputByProject[proj.id] || '').trim();
    if (!val) return;
    updateProject(proj.id, { highlights: [...(proj.highlights || []), val] });
    setHighlightInputByProject((p) => ({ ...p, [proj.id]: '' }));
  };

  const addExpResponsibility = (exp) => {
    const val = (respInputByExp[exp.id] || '').trim();
    if (!val) return;
    updateExperience(exp.id, { responsibilities: [...(exp.responsibilities || []), val] });
    setRespInputByExp((p) => ({ ...p, [exp.id]: '' }));
  };

  const addSkillToCategory = (cat) => {
    const val = (newSkillByCat[cat.id] || '').trim();
    if (!val) return;
    const nextSkills = [
      ...(cat.skills || []),
      { id: `sk-${Date.now()}`, name: val, level: 'Applied', highlight: false },
    ];
    updateSkillCategory(cat.id, { skills: nextSkills });
    setNewSkillByCat((p) => ({ ...p, [cat.id]: '' }));
  };

  const moveMarquee = (index, dir) => {
    const items = [...store.siteConfig.marquee];
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    updateSiteConfig((cfg) => ({ ...cfg, marquee: items }));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            04 // Content Studio
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Portfolio Content Manager
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Inline-edit every project, showcase client, experience milestone, skill, and copy block.
            Public site stays untouched until you export or wire backend.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {tab === 'projects' && (
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="pl-8 pr-3 py-2 rounded-xl bg-bg-secondary border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue w-44 sm:w-52"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleExportCmsJson}
            className="px-3.5 py-2 rounded-xl border border-border bg-bg-secondary text-xs font-mono uppercase tracking-wider text-text hover:border-accent-blue transition-colors inline-flex items-center gap-1.5"
          >
            <Download size={14} />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* CMS Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border pb-3">
        {[
          { id: 'projects', label: `Projects (${store.projects.length})` },
          { id: 'showcase', label: `Client Showcase (${store.clientCollaborations.length})` },
          { id: 'experience', label: `Experience (${store.experience.length})` },
          { id: 'skills', label: `Skills (${store.skills.length})` },
          { id: 'site', label: 'Site Sections & Identity' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-colors ${
              tab === item.id
                ? 'bg-accent-blue text-white'
                : 'bg-bg-secondary text-text-secondary border border-border hover:text-text'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROJECTS */}
      {tab === 'projects' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                addProject({
                  title: 'New Portfolio Build',
                  tagline: 'Click to edit tagline and project scope.',
                  category: 'Full-Stack Web App',
                  status: 'In Development',
                  year: '2026',
                  isFeatured: false,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add Project</span>
            </button>
          </div>

          {filteredProjects.map((proj) => {
            const isExpanded = expandedProjectId === proj.id;
            return (
              <div
                key={proj.id}
                className="rounded-2xl border border-border bg-bg-secondary overflow-hidden"
              >
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-5 min-w-0">
                    <div className="flex items-center gap-2">
                      <InlineText
                        value={proj.title}
                        onSave={(title) => updateProject(proj.id, { title })}
                        className="text-base font-semibold text-text"
                      />
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-text-muted hover:text-accent-blue"
                          title="Open live URL"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                    <InlineText
                      value={proj.tagline}
                      onSave={(tagline) => updateProject(proj.id, { tagline })}
                      className="text-xs text-text-secondary mt-0.5"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-[10px] font-mono uppercase text-text-muted">Category</div>
                    <InlineText
                      value={proj.category}
                      onSave={(category) => updateProject(proj.id, { category })}
                      className="text-xs text-text"
                    />
                  </div>

                  <div className="md:col-span-1">
                    <div className="text-[10px] font-mono uppercase text-text-muted">Year</div>
                    <InlineText
                      value={proj.year}
                      onSave={(year) => updateProject(proj.id, { year })}
                      className="text-xs font-mono tabular-nums text-text"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <InlineSelectPill
                      value={proj.status}
                      options={PROJECT_STATUSES}
                      toneMap={PROJECT_STATUS_TONES}
                      onChange={(status) => updateProject(proj.id, { status })}
                    />
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
                    <InlineToggle
                      checked={Boolean(proj.isFeatured)}
                      onChange={(isFeatured) => updateProject(proj.id, { isFeatured })}
                      labelTrue="Flagship"
                      labelFalse="Standard"
                    />
                    <button
                      type="button"
                      onClick={() => setExpandedProjectId(isExpanded ? null : proj.id)}
                      className="p-1.5 rounded-lg border border-border bg-bg text-text-secondary hover:text-text hover:border-accent-blue"
                      aria-label="Edit full project details"
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border bg-bg/60 p-4 sm:p-5 space-y-5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                          Role
                        </div>
                        <InlineText
                          value={proj.role}
                          onSave={(role) => updateProject(proj.id, { role })}
                          className="text-xs text-text"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                          Live URL
                        </div>
                        <InlineText
                          value={proj.liveUrl || ''}
                          onSave={(liveUrl) =>
                            updateProject(proj.id, { liveUrl: liveUrl.trim() || null })
                          }
                          emptyLabel="No live URL"
                          className="text-xs font-mono text-accent-blue"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                          GitHub URL
                        </div>
                        <InlineText
                          value={proj.githubUrl || ''}
                          onSave={(githubUrl) =>
                            updateProject(proj.id, { githubUrl: githubUrl.trim() || null })
                          }
                          emptyLabel="Private / none"
                          className="text-xs font-mono text-text-secondary"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                          Image Path &amp; Aspect
                        </div>
                        <div className="flex items-center gap-2">
                          <InlineText
                            value={proj.image}
                            onSave={(image) => updateProject(proj.id, { image })}
                            className="text-xs font-mono text-text-secondary"
                          />
                          <InlineSelectPill
                            value={proj.aspect || 'landscape'}
                            options={ASPECT_OPTIONS}
                            onChange={(aspect) => updateProject(proj.id, { aspect })}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                        Overview
                      </div>
                      <InlineText
                        multiline
                        rows={3}
                        value={proj.overview}
                        onSave={(overview) => updateProject(proj.id, { overview })}
                        emptyLabel="Add detailed case study overview..."
                        className="text-xs text-text-secondary leading-relaxed w-full"
                      />
                    </div>

                    {/* Tech Stack Tags */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-mono uppercase text-text-muted">
                        Technologies
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(proj.technologies || []).map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-bg-secondary border border-border font-mono text-[11px] text-text"
                          >
                            <span>{tech}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateProject(proj.id, {
                                  technologies: proj.technologies.filter((t) => t !== tech),
                                })
                              }
                              className="text-text-muted hover:text-red-500"
                              aria-label={`Remove ${tech}`}
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))}
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            value={techInputByProject[proj.id] || ''}
                            onChange={(e) =>
                              setTechInputByProject((p) => ({ ...p, [proj.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addTechTag(proj);
                              }
                            }}
                            placeholder="+ Add tech"
                            className="px-2.5 py-1 rounded-lg bg-bg-secondary border border-border text-[11px] font-mono text-text w-28 focus:outline-none focus:border-accent-blue"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-mono uppercase text-text-muted">
                        Key Engineering Highlights
                      </div>
                      <div className="space-y-1.5">
                        {(proj.highlights || []).map((hl, idx) => (
                          <div key={idx} className="flex items-start justify-between gap-2">
                            <InlineText
                              value={hl}
                              onSave={(nextVal) => {
                                const next = [...proj.highlights];
                                next[idx] = nextVal;
                                updateProject(proj.id, { highlights: next });
                              }}
                              className="text-xs text-text-secondary flex-1"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProject(proj.id, {
                                  highlights: proj.highlights.filter((_, i) => i !== idx),
                                })
                              }
                              className="text-text-muted hover:text-red-500 p-1"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            value={highlightInputByProject[proj.id] || ''}
                            onChange={(e) =>
                              setHighlightInputByProject((p) => ({
                                ...p,
                                [proj.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addProjectHighlight(proj);
                              }
                            }}
                            placeholder="Add engineering highlight..."
                            className="flex-1 px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                          />
                          <button
                            type="button"
                            onClick={() => addProjectHighlight(proj)}
                            className="px-3 py-1.5 rounded-xl bg-accent-blue text-white font-mono text-xs"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={() => deleteProject(proj.id)}
                        className="text-xs font-mono text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 size={13} />
                        <span>Delete Project</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CLIENT SHOWCASE */}
      {tab === 'showcase' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                addShowcaseClient({
                  name: 'New Client Partner',
                  category: 'Full-Stack Web App',
                  deliverable: 'Custom React portal and API architecture.',
                  year: '2026',
                  verified: true,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add Showcase Entry</span>
            </button>
          </div>

          <div className="rounded-2xl border border-border bg-bg-secondary overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-border text-[10px] font-mono uppercase tracking-wider text-text-muted">
                  <th className="py-3 px-4">Client Name</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Deliverable Summary</th>
                  <th className="py-3 px-3">Live Link</th>
                  <th className="py-3 px-3">Year</th>
                  <th className="py-3 px-3">Verified</th>
                  <th className="py-3 px-4 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {store.clientCollaborations.map((item) => (
                  <tr key={item.id} className="hover:bg-bg/50">
                    <td className="py-3 px-4 align-top">
                      <InlineText
                        value={item.name}
                        onSave={(name) => updateShowcaseClient(item.id, { name })}
                        className="font-semibold text-text text-sm"
                      />
                    </td>
                    <td className="py-3 px-3 align-top">
                      <InlineText
                        value={item.category}
                        onSave={(category) => updateShowcaseClient(item.id, { category })}
                        className="text-text-secondary"
                      />
                    </td>
                    <td className="py-3 px-3 align-top max-w-xs">
                      <InlineText
                        multiline
                        rows={2}
                        value={item.deliverable}
                        onSave={(deliverable) => updateShowcaseClient(item.id, { deliverable })}
                        className="text-text-secondary"
                      />
                    </td>
                    <td className="py-3 px-3 align-top">
                      <InlineText
                        value={item.link || ''}
                        onSave={(link) =>
                          updateShowcaseClient(item.id, { link: link.trim() || null })
                        }
                        emptyLabel="No URL"
                        className="font-mono text-accent-blue"
                      />
                    </td>
                    <td className="py-3 px-3 align-top">
                      <InlineText
                        value={item.year}
                        onSave={(year) => updateShowcaseClient(item.id, { year })}
                        className="font-mono tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-3 align-top">
                      <InlineToggle
                        checked={Boolean(item.verified)}
                        onChange={(verified) => updateShowcaseClient(item.id, { verified })}
                        labelTrue="Verified"
                        labelFalse="Draft"
                      />
                    </td>
                    <td className="py-3 px-4 align-top text-right">
                      <button
                        type="button"
                        onClick={() => deleteShowcaseClient(item.id)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-red-500"
                        aria-label="Delete showcase client"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: EXPERIENCE */}
      {tab === 'experience' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                addExperience({
                  role: 'New Role / Certification',
                  organization: 'Organization Name',
                  period: '2026',
                  location: 'India',
                  badge: 'Milestone',
                  description: 'Describe impact and outcomes.',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add Milestone</span>
            </button>
          </div>

          {store.experience.map((exp) => {
            const isExpanded = expandedExpId === exp.id;
            return (
              <div
                key={exp.id}
                className="rounded-2xl border border-border bg-bg-secondary overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <InlineText
                      value={exp.role}
                      onSave={(role) => updateExperience(exp.id, { role })}
                      className="text-base font-semibold text-text"
                    />
                    <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                      <InlineText
                        value={exp.organization}
                        onSave={(organization) => updateExperience(exp.id, { organization })}
                      />
                      <span>·</span>
                      <InlineText
                        value={exp.period}
                        onSave={(period) => updateExperience(exp.id, { period })}
                        className="font-mono"
                      />
                      <span>·</span>
                      <InlineText
                        value={exp.badge}
                        onSave={(badge) => updateExperience(exp.id, { badge })}
                        className="font-mono text-accent-blue"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedExpId(isExpanded ? null : exp.id)}
                      className="p-1.5 rounded-lg border border-border bg-bg text-text-secondary hover:text-text"
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExperience(exp.id)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border bg-bg/60 p-4 sm:p-5 space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                          Location
                        </div>
                        <InlineText
                          value={exp.location}
                          onSave={(location) => updateExperience(exp.id, { location })}
                        />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                          Technologies (comma-separated)
                        </div>
                        <InlineText
                          value={(exp.technologies || []).join(', ')}
                          onSave={(str) =>
                            updateExperience(exp.id, {
                              technologies: str
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                        Summary Description
                      </div>
                      <InlineText
                        multiline
                        rows={2}
                        value={exp.description}
                        onSave={(description) => updateExperience(exp.id, { description })}
                        className="w-full text-text-secondary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-mono uppercase text-text-muted">
                        Responsibilities &amp; Achievements
                      </div>
                      {(exp.responsibilities || []).map((r, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-2">
                          <InlineText
                            value={r}
                            onSave={(val) => {
                              const next = [...exp.responsibilities];
                              next[idx] = val;
                              updateExperience(exp.id, { responsibilities: next });
                            }}
                            className="flex-1 text-text-secondary"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateExperience(exp.id, {
                                responsibilities: exp.responsibilities.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-text-muted hover:text-red-500 p-1"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={respInputByExp[exp.id] || ''}
                          onChange={(e) =>
                            setRespInputByExp((p) => ({ ...p, [exp.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addExpResponsibility(exp);
                            }
                          }}
                          placeholder="Add responsibility bullet..."
                          className="flex-1 px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                        />
                        <button
                          type="button"
                          onClick={() => addExpResponsibility(exp)}
                          className="px-3 py-1.5 rounded-xl bg-accent-blue text-white font-mono text-xs"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: SKILLS */}
      {tab === 'skills' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                addSkillCategory({
                  category: 'New Skill Group',
                  description: 'Describe technical capabilities in this domain.',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add Skill Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {store.skills.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-border">
                  <div className="min-w-0 flex-1">
                    <InlineText
                      value={cat.category}
                      onSave={(category) => updateSkillCategory(cat.id, { category })}
                      className="text-base font-semibold text-text"
                    />
                    <InlineText
                      value={cat.description}
                      onSave={(description) => updateSkillCategory(cat.id, { description })}
                      className="text-xs text-text-secondary mt-0.5"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSkillCategory(cat.id)}
                    className="p-1.5 text-text-muted hover:text-red-500"
                    aria-label="Delete skill category"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {cat.skills.map((sk, idx) => (
                    <div
                      key={sk.id || sk.name}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs"
                    >
                      <InlineText
                        value={sk.name}
                        onSave={(name) => {
                          const next = cat.skills.map((s, i) => (i === idx ? { ...s, name } : s));
                          updateSkillCategory(cat.id, { skills: next });
                        }}
                        className="font-medium text-text"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <InlineText
                          value={sk.level}
                          onSave={(level) => {
                            const next = cat.skills.map((s, i) => (i === idx ? { ...s, level } : s));
                            updateSkillCategory(cat.id, { skills: next });
                          }}
                          className="font-mono text-[11px] text-text-secondary"
                        />
                        <InlineToggle
                          checked={Boolean(sk.highlight)}
                          onChange={(highlight) => {
                            const next = cat.skills.map((s, i) =>
                              i === idx ? { ...s, highlight } : s
                            );
                            updateSkillCategory(cat.id, { skills: next });
                          }}
                          labelTrue="Featured"
                          labelFalse="Standard"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSkillCategory(cat.id, {
                              skills: cat.skills.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-text-muted hover:text-red-500 p-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newSkillByCat[cat.id] || ''}
                    onChange={(e) =>
                      setNewSkillByCat((p) => ({ ...p, [cat.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkillToCategory(cat);
                      }
                    }}
                    placeholder="Add skill (e.g. TypeScript)..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                  />
                  <button
                    type="button"
                    onClick={() => addSkillToCategory(cat)}
                    className="px-3 py-1.5 rounded-xl bg-accent-blue text-white font-mono text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SITE SECTIONS & IDENTITY */}
      {tab === 'site' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hero Section */}
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-4">
            <div className="pb-2 border-b border-border">
              <h2 className="text-lg font-editorial-headline text-text">Hero &amp; Masthead</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                  First Name
                </div>
                <InlineText
                  value={store.siteConfig.hero.firstName}
                  onSave={(firstName) =>
                    updateSiteConfig((c) => ({ ...c, hero: { ...c.hero, firstName } }))
                  }
                />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                  Last Name
                </div>
                <InlineText
                  value={store.siteConfig.hero.lastName}
                  onSave={(lastName) =>
                    updateSiteConfig((c) => ({ ...c, hero: { ...c.hero, lastName } }))
                  }
                />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                  Role Title
                </div>
                <InlineText
                  value={store.siteConfig.hero.roleTitle}
                  onSave={(roleTitle) =>
                    updateSiteConfig((c) => ({ ...c, hero: { ...c.hero, roleTitle } }))
                  }
                />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                  Location Label
                </div>
                <InlineText
                  value={store.siteConfig.hero.locationLabel}
                  onSave={(locationLabel) =>
                    updateSiteConfig((c) => ({ ...c, hero: { ...c.hero, locationLabel } }))
                  }
                />
              </div>
            </div>
            <div className="text-xs">
              <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                Hero Deckline
              </div>
              <InlineText
                multiline
                rows={3}
                value={store.siteConfig.hero.deckline}
                onSave={(deckline) =>
                  updateSiteConfig((c) => ({ ...c, hero: { ...c.hero, deckline } }))
                }
                className="w-full text-text-secondary"
              />
            </div>
            <div className="text-xs">
              <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                Availability Status
              </div>
              <InlineText
                value={store.siteConfig.hero.availabilityStatus}
                onSave={(availabilityStatus) =>
                  updateSiteConfig((c) => ({ ...c, hero: { ...c.hero, availabilityStatus } }))
                }
                className="font-mono text-accent-blue"
              />
            </div>
          </section>

          {/* Contact Section */}
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-4">
            <div className="pb-2 border-b border-border">
              <h2 className="text-lg font-editorial-headline text-text">
                Contact &amp; Social Channels
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">Email</div>
                <InlineText
                  value={store.siteConfig.contact.email}
                  onSave={(email) =>
                    updateSiteConfig((c) => ({ ...c, contact: { ...c.contact, email } }))
                  }
                  className="font-mono"
                />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">Phone</div>
                <InlineText
                  value={store.siteConfig.contact.phone}
                  onSave={(phone) =>
                    updateSiteConfig((c) => ({ ...c, contact: { ...c.contact, phone } }))
                  }
                  className="font-mono"
                />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">GitHub</div>
                <InlineText
                  value={store.siteConfig.contact.githubUrl}
                  onSave={(githubUrl) =>
                    updateSiteConfig((c) => ({ ...c, contact: { ...c.contact, githubUrl } }))
                  }
                  className="font-mono text-accent-blue"
                />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                  LinkedIn
                </div>
                <InlineText
                  value={store.siteConfig.contact.linkedinUrl}
                  onSave={(linkedinUrl) =>
                    updateSiteConfig((c) => ({ ...c, contact: { ...c.contact, linkedinUrl } }))
                  }
                  className="font-mono text-accent-blue"
                />
              </div>
            </div>
            <div className="text-xs">
              <div className="text-[10px] font-mono uppercase text-text-muted mb-1">Location</div>
              <InlineText
                value={store.siteConfig.contact.location}
                onSave={(location) =>
                  updateSiteConfig((c) => ({ ...c, contact: { ...c.contact, location } }))
                }
              />
            </div>
            <div className="text-xs">
              <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                Contact Intro Copy
              </div>
              <InlineText
                multiline
                rows={2}
                value={store.siteConfig.contact.intro}
                onSave={(intro) =>
                  updateSiteConfig((c) => ({ ...c, contact: { ...c.contact, intro } }))
                }
                className="w-full text-text-secondary"
              />
            </div>
          </section>

          {/* Marquee Disciplines */}
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-3">
            <div className="pb-2 border-b border-border">
              <h2 className="text-lg font-editorial-headline text-text">Marquee Ticker Items</h2>
            </div>
            <div className="space-y-1.5">
              {store.siteConfig.marquee.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs font-mono"
                >
                  <InlineText
                    value={item}
                    onSave={(val) => {
                      const next = [...store.siteConfig.marquee];
                      next[idx] = val.toUpperCase();
                      updateSiteConfig((c) => ({ ...c, marquee: next }));
                    }}
                    className="uppercase"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveMarquee(idx, -1)}
                      className="p-1 text-text-muted hover:text-text"
                      aria-label="Move up"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMarquee(idx, 1)}
                      className="p-1 text-text-muted hover:text-text"
                      aria-label="Move down"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSiteConfig((c) => ({
                          ...c,
                          marquee: c.marquee.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1 text-text-muted hover:text-red-500"
                      aria-label="Delete marquee item"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMarqueeItem}
                onChange={(e) => setNewMarqueeItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newMarqueeItem.trim()) {
                    e.preventDefault();
                    updateSiteConfig((c) => ({
                      ...c,
                      marquee: [...c.marquee, newMarqueeItem.trim().toUpperCase()],
                    }));
                    setNewMarqueeItem('');
                  }
                }}
                placeholder="Add ticker discipline..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMarqueeItem.trim()) return;
                  updateSiteConfig((c) => ({
                    ...c,
                    marquee: [...c.marquee, newMarqueeItem.trim().toUpperCase()],
                  }));
                  setNewMarqueeItem('');
                }}
                className="px-3 py-1.5 rounded-xl bg-accent-blue text-white font-mono text-xs"
              >
                Add
              </button>
            </div>
          </section>

          {/* About Modes */}
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-4">
            <div className="pb-2 border-b border-border">
              <h2 className="text-lg font-editorial-headline text-text">
                About &amp; Philosophy (Day / Heart)
              </h2>
            </div>

            {['day', 'heart'].map((modeKey) => {
              const mode = store.siteConfig.about[modeKey];
              return (
                <div
                  key={modeKey}
                  className="p-3.5 rounded-xl bg-bg border border-border space-y-2.5 text-xs"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-accent-blue">
                    {mode.pillLabel}
                  </div>
                  <InlineText
                    multiline
                    rows={2}
                    value={mode.statement}
                    onSave={(statement) =>
                      updateSiteConfig((c) => ({
                        ...c,
                        about: {
                          ...c.about,
                          [modeKey]: { ...c.about[modeKey], statement },
                        },
                      }))
                    }
                    className="font-medium text-text w-full"
                  />
                  <InlineText
                    multiline
                    rows={3}
                    value={mode.summary}
                    onSave={(summary) =>
                      updateSiteConfig((c) => ({
                        ...c,
                        about: {
                          ...c.about,
                          [modeKey]: { ...c.about[modeKey], summary },
                        },
                      }))
                    }
                    className="text-text-secondary w-full"
                  />
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
};
