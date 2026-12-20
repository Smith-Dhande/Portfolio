import { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Monitor,
  Smartphone,
  Eye,
  Pencil,
  X,
  ArrowUp,
  ArrowDown,
  Upload,
  CheckCircle2,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { InlineText, InlineToggle } from '../components/InlineEdit';
import { ProjectLivePreview } from '../components/ProjectLivePreview';
import { JourneyChapterPreview } from '../components/JourneyChapterPreview';
import { uploadImageToCloudinaryApi, uploadHeroMascotApi } from '../../lib/apiClient';

const SECTION_TABS = [
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'hero', label: 'Hero' },
  { id: 'marquee', label: 'Marquee' },
  { id: 'skills', label: 'Skills' },
  { id: 'clients', label: 'Clients' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

const PROJECT_STATUSES = ['Completed', 'In Production', 'In Development', 'Experimental / Active'];

export const ManageContentView = ({ initialTab = 'projects', initialSelectId = null }) => {
  const {
    store,
    notify,
    addProject,
    updateProject,
    deleteProject,
    addJourneyChapter,
    updateJourneyChapter,
    moveJourneyChapter,
    deleteJourneyChapter,
    addShowcaseClient,
    updateShowcaseClient,
    deleteShowcaseClient,
    addSkillCategory,
    updateSkillCategory,
    deleteSkillCategory,
    updateSiteConfig,
    saveSiteConfigNow,
  } = useCrm();

  const [tab, setTab] = useState(initialTab);

  // Projects state
  const [projectScope, setProjectScope] = useState('all'); // 'flagship' | 'all'
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingAtlas, setUploadingAtlas] = useState(false);

  const flagshipCount = useMemo(
    () => store.projects.filter((p) => p.isFeatured).length,
    [store.projects]
  );

  const visibleProjects = useMemo(
    () =>
      projectScope === 'flagship'
        ? store.projects.filter((p) => p.isFeatured)
        : store.projects,
    [store.projects, projectScope]
  );

  const [selectedProjectId, setSelectedProjectId] = useState(
    initialTab === 'projects' && initialSelectId
      ? initialSelectId
      : store.projects[0]?.id || null
  );
  const [projectPreviewMode, setProjectPreviewMode] = useState('card'); // 'card' | 'detail'
  const [projectDevice, setProjectDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [projectMobilePane, setProjectMobilePane] = useState('edit'); // 'edit' | 'preview'
  const [newTech, setNewTech] = useState('');
  const [newHighlight, setNewHighlight] = useState('');

  // Journey state
  const chapters = useMemo(() => store.journeyChapters || [], [store.journeyChapters]);
  const [selectedChapterId, setSelectedChapterId] = useState(
    initialTab === 'journey' && initialSelectId
      ? initialSelectId
      : chapters[0]?.id || null
  );
  const [newTakeaway, setNewTakeaway] = useState('');
  const [newChapterStack, setNewChapterStack] = useState('');

  // Marquee / Skills / About helpers
  const [newMarquee, setNewMarquee] = useState('');
  const [newSkillByCat, setNewSkillByCat] = useState({});
  const [aboutPreviewMode, setAboutPreviewMode] = useState('day');

  const selectedProject = useMemo(
    () =>
      visibleProjects.find((p) => p.id === selectedProjectId) ||
      visibleProjects[0] ||
      store.projects[0] ||
      null,
    [visibleProjects, store.projects, selectedProjectId]
  );
  const selectedProjectIndex = store.projects.findIndex((p) => p.id === selectedProject?.id);

  const selectedChapterIndex = Math.max(
    0,
    chapters.findIndex((c) => c.id === selectedChapterId)
  );
  const selectedChapter = chapters[selectedChapterIndex] || chapters[0] || null;

  const handleExportAll = () => {
    const payload = {
      projectsData: store.projects,
      journeyChaptersData: store.journeyChapters,
      clientCollaborationsData: store.clientCollaborations,
      skillsData: store.skills,
      siteConfig: store.siteConfig,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-content-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported website content JSON', 'success');
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProject) return;
    setUploadingImage(true);
    try {
      const uploaded = await uploadImageToCloudinaryApi(file, {
        subfolder: 'projects',
        oldPublicId: selectedProject.imagePublicId || undefined,
      });
      updateProject(selectedProject.id, {
        image: uploaded.url,
        imagePublicId: uploaded.publicId,
      });
      notify('Image uploaded to Cloudinary & saved', 'success');
    } catch (err) {
      notify(err.message || 'Cloudinary upload failed', 'error');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleMascotAtlasUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAtlas(true);
    try {
      const res = await uploadHeroMascotApi(file);
      updateSiteConfig((c) => ({
        ...c,
        hero: {
          ...c.hero,
          mascotAtlasUrl: res.mascotAtlasUrl,
          mascotAtlasPublicId: res.mascotAtlasPublicId,
        },
      }));
      notify('Hero mascot atlas uploaded to Cloudinary (dimensions preserved)', 'success');
    } catch (err) {
      notify(err.message || 'Mascot atlas upload failed', 'error');
    } finally {
      setUploadingAtlas(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            02 // Website CMS
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Manage Content
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Every section of your portfolio in one workspace — with live website-matched previews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {(tab === 'hero' || tab === 'marquee' || tab === 'about' || tab === 'contact') && (
            <button
              type="button"
              onClick={saveSiteConfigNow}
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover transition-colors inline-flex items-center gap-1.5"
            >
              <CheckCircle2 size={14} />
              <span>Save Changes</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportAll}
            className="px-3.5 py-2 rounded-xl border border-border bg-bg-secondary text-xs font-mono uppercase tracking-wider text-text hover:border-accent-blue transition-colors inline-flex items-center gap-1.5"
          >
            <Download size={14} />
            <span>Export Content JSON</span>
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Section Sub-Tabs (great on mobile!) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {SECTION_TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono whitespace-nowrap transition-colors shrink-0 ${
                active
                  ? 'bg-accent-blue text-white shadow-sm'
                  : 'bg-bg-secondary border border-border text-text-secondary hover:text-text'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ═══════════════ SUB-TAB 1: PROJECTS (EDITOR + EXACT LIVE PREVIEW) ═══════════════ */}
      {tab === 'projects' && (
        <div className="space-y-4">
          {/* Flagship / All Projects Toggle + Add Project */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex items-center p-1 rounded-full bg-bg-secondary border border-border"
              role="tablist"
              aria-label="Filter projects by Flagship or All"
            >
              {[
                { id: 'flagship', label: 'Flagship', count: flagshipCount },
                { id: 'all', label: 'All Projects', count: store.projects.length },
              ].map((scopeTab) => {
                const active = projectScope === scopeTab.id;
                return (
                  <button
                    key={scopeTab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setProjectScope(scopeTab.id);
                      const pool =
                        scopeTab.id === 'flagship'
                          ? store.projects.filter((p) => p.isFeatured)
                          : store.projects;
                      if (pool.length > 0 && !pool.some((p) => p.id === selectedProjectId)) {
                        setSelectedProjectId(pool[0].id);
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 ${
                      active ? 'bg-accent-blue text-white' : 'text-text-secondary hover:text-text'
                    }`}
                  >
                    <span>{scopeTab.label}</span>
                    <span className="tabular-nums opacity-80">
                      {String(scopeTab.count).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={async () => {
                const newId = await addProject({
                  title: 'New Project',
                  tagline: 'Crafted web application designed for clarity and speed.',
                  category: 'Full-Stack Web App',
                  year: '2026',
                  status: 'In Development',
                  isFeatured: projectScope === 'flagship',
                });
                if (newId) setSelectedProjectId(newId);
              }}
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5 shrink-0"
            >
              <Plus size={14} />
              <span>Add Project</span>
            </button>
          </div>

          {/* Filtered project selector strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
            {visibleProjects.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProjectId(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap border transition-colors shrink-0 inline-flex items-center gap-1.5 ${
                  selectedProject?.id === p.id
                    ? 'bg-bg-tertiary border-accent-blue text-text font-semibold'
                    : 'bg-bg-secondary border-border text-text-secondary hover:text-text'
                }`}
              >
                <span className="text-accent-blue">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{p.title}</span>
                {p.isFeatured && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-blue shrink-0" title="Flagship" />
                )}
              </button>
            ))}
          </div>

          {/* Mobile Edit / Preview toggle */}
          <div className="flex xl:hidden items-center p-1 rounded-xl bg-bg-secondary border border-border w-fit">
            <button
              type="button"
              onClick={() => setProjectMobilePane('edit')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono inline-flex items-center gap-1.5 ${
                projectMobilePane === 'edit' ? 'bg-accent-blue text-white' : 'text-text-secondary'
              }`}
            >
              <Pencil size={12} />
              Edit Fields
            </button>
            <button
              type="button"
              onClick={() => setProjectMobilePane('preview')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono inline-flex items-center gap-1.5 ${
                projectMobilePane === 'preview'
                  ? 'bg-accent-blue text-white'
                  : 'text-text-secondary'
              }`}
            >
              <Eye size={12} />
              Live Preview
            </button>
          </div>

          {selectedProject && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Editor Column */}
              <div
                className={`xl:col-span-5 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-5 space-y-4 ${
                  projectMobilePane === 'preview' ? 'hidden xl:block' : 'block'
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                    Editing Project Details
                  </div>
                  <div className="flex items-center gap-2">
                    <InlineToggle
                      checked={Boolean(selectedProject.isFeatured)}
                      onChange={(isFeatured) =>
                        updateProject(selectedProject.id, { isFeatured })
                      }
                      labelTrue="Flagship"
                      labelFalse="Standard"
                    />
                    <button
                      type="button"
                      onClick={() => deleteProject(selectedProject.id)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-red-500 hover:bg-red-500/10"
                      aria-label="Delete project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Project Title
                    </label>
                    <input
                      type="text"
                      value={selectedProject.title}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { title: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Role
                    </label>
                    <input
                      type="text"
                      value={selectedProject.role || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { role: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={selectedProject.category || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { category: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Year
                    </label>
                    <input
                      type="text"
                      value={selectedProject.year || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { year: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Status
                    </label>
                    <select
                      value={selectedProject.status}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { status: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Tagline (Shown on Card)
                    </label>
                    <textarea
                      rows={2}
                      value={selectedProject.tagline || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Live URL
                    </label>
                    <input
                      type="url"
                      value={selectedProject.liveUrl || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, {
                          liveUrl: e.target.value.trim() || null,
                        })
                      }
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      GitHub URL
                    </label>
                    <input
                      type="url"
                      value={selectedProject.githubUrl || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, {
                          githubUrl: e.target.value.trim() || null,
                        })
                      }
                      placeholder="https://github.com/..."
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Cover Image (URL/Path or Upload)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={selectedProject.image || ''}
                        onChange={(e) =>
                          updateProject(selectedProject.id, { image: e.target.value })
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                      />
                      <label className="px-3 py-2 rounded-xl border border-border bg-bg text-xs font-mono text-text-secondary hover:text-text hover:border-accent-blue cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                        <Upload size={13} />
                        <span className="hidden sm:inline">
                          {uploadingImage ? 'Uploading...' : 'Cloudinary'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImage}
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Tech Stack */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="text-[10px] font-mono uppercase text-text-muted">
                    Tech Stack Pills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedProject.technologies || []).map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-bg border border-border font-mono text-[11px] text-text"
                      >
                        <span>{t}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(selectedProject.id, {
                              technologies: selectedProject.technologies.filter((x) => x !== t),
                            })
                          }
                          className="text-text-muted hover:text-red-500"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTech}
                      onChange={(e) => setNewTech(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newTech.trim()) {
                          e.preventDefault();
                          updateProject(selectedProject.id, {
                            technologies: [...(selectedProject.technologies || []), newTech.trim()],
                          });
                          setNewTech('');
                        }
                      }}
                      placeholder="Add technology..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newTech.trim()) return;
                        updateProject(selectedProject.id, {
                          technologies: [...(selectedProject.technologies || []), newTech.trim()],
                        });
                        setNewTech('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Overview & Highlights */}
                <div className="space-y-3 pt-2 border-t border-border">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Case Study Overview
                    </label>
                    <textarea
                      rows={3}
                      value={selectedProject.overview || ''}
                      onChange={(e) =>
                        updateProject(selectedProject.id, { overview: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase text-text-muted">
                      Highlights
                    </div>
                    {(selectedProject.highlights || []).map((hl, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs">
                        <InlineText
                          value={hl}
                          onSave={(val) => {
                            const next = [...selectedProject.highlights];
                            next[i] = val;
                            updateProject(selectedProject.id, { highlights: next });
                          }}
                          className="flex-1 text-text-secondary"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(selectedProject.id, {
                              highlights: selectedProject.highlights.filter((_, idx) => idx !== i),
                            })
                          }
                          className="text-text-muted hover:text-red-500 p-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newHighlight}
                        onChange={(e) => setNewHighlight(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newHighlight.trim()) {
                            e.preventDefault();
                            updateProject(selectedProject.id, {
                              highlights: [
                                ...(selectedProject.highlights || []),
                                newHighlight.trim(),
                              ],
                            });
                            setNewHighlight('');
                          }
                        }}
                        placeholder="Add key highlight..."
                        className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newHighlight.trim()) return;
                          updateProject(selectedProject.id, {
                            highlights: [
                              ...(selectedProject.highlights || []),
                              newHighlight.trim(),
                            ],
                          });
                          setNewHighlight('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exact Website Preview Column */}
              <div
                className={`xl:col-span-7 space-y-3 xl:sticky xl:top-6 ${
                  projectMobilePane === 'edit' ? 'hidden xl:block' : 'block'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl border border-border bg-bg-secondary">
                  <div className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                    Exact Website Preview
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex p-0.5 rounded-lg bg-bg border border-border text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => setProjectPreviewMode('card')}
                        className={`px-2.5 py-1 rounded-md ${
                          projectPreviewMode === 'card'
                            ? 'bg-accent-blue text-white'
                            : 'text-text-secondary'
                        }`}
                      >
                        Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjectPreviewMode('detail')}
                        className={`px-2.5 py-1 rounded-md ${
                          projectPreviewMode === 'detail'
                            ? 'bg-accent-blue text-white'
                            : 'text-text-secondary'
                        }`}
                      >
                        Case Study
                      </button>
                    </div>

                    <div className="hidden sm:inline-flex p-0.5 rounded-lg bg-bg border border-border">
                      <button
                        type="button"
                        onClick={() => setProjectDevice('desktop')}
                        title="Desktop width"
                        className={`p-1.5 rounded-md ${
                          projectDevice === 'desktop'
                            ? 'bg-bg-tertiary text-text'
                            : 'text-text-muted'
                        }`}
                      >
                        <Monitor size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjectDevice('mobile')}
                        title="Mobile width"
                        className={`p-1.5 rounded-md ${
                          projectDevice === 'mobile'
                            ? 'bg-bg-tertiary text-text'
                            : 'text-text-muted'
                        }`}
                      >
                        <Smartphone size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-6 rounded-2xl border border-dashed border-border bg-bg">
                  <ProjectLivePreview
                    project={selectedProject}
                    index={Math.max(0, selectedProjectIndex)}
                    mode={projectPreviewMode}
                    device={projectDevice}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════ SUB-TAB 2: JOURNEY BOOK CHAPTERS ═══════════════ */}
      {tab === 'journey' && (
        <div className="space-y-5">
          {/* Chapter Selector Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full py-0.5">
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapterId(ch.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap border transition-colors shrink-0 inline-flex items-center gap-1.5 ${
                    selectedChapter?.id === ch.id
                      ? 'bg-bg-tertiary border-accent-blue text-text font-semibold'
                      : 'bg-bg-secondary border-border text-text-secondary hover:text-text'
                  }`}
                >
                  <BookOpen size={12} className="text-accent-blue" />
                  <span>Ch {ch.roman}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={async () => {
                const newId = await addJourneyChapter();
                if (newId) setSelectedChapterId(newId);
              }}
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5 shrink-0"
            >
              <Plus size={14} />
              <span>Add Next Chapter</span>
            </button>
          </div>

          {selectedChapter && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* Chapter Editor */}
              <div className="xl:col-span-5 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                    Chapter {selectedChapter.roman} · p. {selectedChapter.leftPageNum}–
                    {selectedChapter.rightPageNum}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveJourneyChapter(selectedChapter.id, -1)}
                      disabled={selectedChapterIndex === 0}
                      className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-text disabled:opacity-30"
                      title="Move chapter earlier"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveJourneyChapter(selectedChapter.id, 1)}
                      disabled={selectedChapterIndex === chapters.length - 1}
                      className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-text disabled:opacity-30"
                      title="Move chapter later"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteJourneyChapter(selectedChapter.id)}
                      disabled={chapters.length <= 1}
                      className="p-1.5 rounded-lg text-text-muted hover:text-red-500 disabled:opacity-30"
                      title="Delete chapter"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Chapter Title
                    </label>
                    <input
                      type="text"
                      value={selectedChapter.title}
                      onChange={(e) =>
                        updateJourneyChapter(selectedChapter.id, { title: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Organization / Subtitle
                    </label>
                    <input
                      type="text"
                      value={selectedChapter.organization}
                      onChange={(e) =>
                        updateJourneyChapter(selectedChapter.id, {
                          organization: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Period
                    </label>
                    <input
                      type="text"
                      value={selectedChapter.period}
                      onChange={(e) =>
                        updateJourneyChapter(selectedChapter.id, { period: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={selectedChapter.location}
                      onChange={(e) =>
                        updateJourneyChapter(selectedChapter.id, { location: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Right Page Badge
                    </label>
                    <input
                      type="text"
                      value={selectedChapter.badge}
                      onChange={(e) =>
                        updateJourneyChapter(selectedChapter.id, { badge: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Left Page Narrative
                    </label>
                    <textarea
                      rows={3}
                      value={selectedChapter.narrative}
                      onChange={(e) =>
                        updateJourneyChapter(selectedChapter.id, { narrative: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                  </div>
                </div>

                {/* Takeaways */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="text-[10px] font-mono uppercase text-text-muted">
                    Right Page Field Notes (Takeaways)
                  </div>
                  {(selectedChapter.takeaways || []).map((note, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs">
                      <span className="font-mono text-accent-blue mt-1">0{idx + 1}</span>
                      <InlineText
                        value={note}
                        onSave={(val) => {
                          const next = [...selectedChapter.takeaways];
                          next[idx] = val;
                          updateJourneyChapter(selectedChapter.id, { takeaways: next });
                        }}
                        className="flex-1 text-text-secondary"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateJourneyChapter(selectedChapter.id, {
                            takeaways: selectedChapter.takeaways.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-text-muted hover:text-red-500 p-1"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTakeaway}
                      onChange={(e) => setNewTakeaway(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newTakeaway.trim()) {
                          e.preventDefault();
                          updateJourneyChapter(selectedChapter.id, {
                            takeaways: [
                              ...(selectedChapter.takeaways || []),
                              newTakeaway.trim(),
                            ],
                          });
                          setNewTakeaway('');
                        }
                      }}
                      placeholder="Add chapter takeaway..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newTakeaway.trim()) return;
                        updateJourneyChapter(selectedChapter.id, {
                          takeaways: [
                            ...(selectedChapter.takeaways || []),
                            newTakeaway.trim(),
                          ],
                        });
                        setNewTakeaway('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Focus Stack */}
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="text-[10px] font-mono uppercase text-text-muted">
                    Core Focus Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedChapter.stack || []).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-bg border border-border font-mono text-[11px] text-text"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateJourneyChapter(selectedChapter.id, {
                              stack: selectedChapter.stack.filter((s) => s !== tag),
                            })
                          }
                          className="text-text-muted hover:text-red-500"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newChapterStack}
                      onChange={(e) => setNewChapterStack(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newChapterStack.trim()) {
                          e.preventDefault();
                          updateJourneyChapter(selectedChapter.id, {
                            stack: [...(selectedChapter.stack || []), newChapterStack.trim()],
                          });
                          setNewChapterStack('');
                        }
                      }}
                      placeholder="Add focus skill..."
                      className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newChapterStack.trim()) return;
                        updateJourneyChapter(selectedChapter.id, {
                          stack: [...(selectedChapter.stack || []), newChapterStack.trim()],
                        });
                        setNewChapterStack('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Exact Open-Book Spread Preview */}
              <div className="xl:col-span-7 space-y-3 xl:sticky xl:top-6">
                <div className="px-4 py-3 rounded-2xl border border-border bg-bg-secondary flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                    Live Journey Book Spread Preview
                  </span>
                  <span className="text-[11px] font-mono text-text-muted tabular-nums">
                    {selectedChapterIndex + 1} / {chapters.length}
                  </span>
                </div>
                <JourneyChapterPreview
                  chapter={selectedChapter}
                  chapterIndex={selectedChapterIndex}
                  totalChapters={chapters.length}
                  onPrev={() =>
                    setSelectedChapterId(chapters[Math.max(0, selectedChapterIndex - 1)].id)
                  }
                  onNext={() =>
                    setSelectedChapterId(
                      chapters[Math.min(chapters.length - 1, selectedChapterIndex + 1)].id
                    )
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════ SUB-TAB 3: HERO ═══════════════ */}
      {tab === 'hero' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-5 rounded-2xl border border-border bg-bg-secondary p-5 space-y-3 text-xs">
            {[
              { key: 'locationLabel', label: 'Top Bar Location' },
              { key: 'issueLabel', label: 'Issue Tag' },
              { key: 'roleTitle', label: 'Role Label' },
              { key: 'firstName', label: 'First Name (Serif)' },
              { key: 'lastName', label: 'Last Name (Impact)' },
              { key: 'eyebrow', label: 'Deck Eyebrow' },
              { key: 'primaryCta', label: 'Primary Button' },
              { key: 'secondaryCta', label: 'Secondary Button' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={store.siteConfig.hero[field.key] || ''}
                  onChange={(e) =>
                    updateSiteConfig((c) => ({
                      ...c,
                      hero: { ...c.hero, [field.key]: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                />
              </div>
            ))}
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Deckline Paragraph
              </label>
              <textarea
                rows={3}
                value={store.siteConfig.hero.deckline || ''}
                onChange={(e) =>
                  updateSiteConfig((c) => ({
                    ...c,
                    hero: { ...c.hero, deckline: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
              />
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              <div className="text-[10px] font-mono uppercase text-text-muted">
                Cursor-Tracking Mascot Sprite Atlas (Cloudinary)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-2 rounded-xl border border-border bg-bg text-xs font-mono text-text hover:border-accent-blue cursor-pointer inline-flex items-center gap-1.5">
                  <Upload size={13} />
                  <span>{uploadingAtlas ? 'Uploading Atlas...' : 'Upload Mascot Atlas'}</span>
                  <input
                    type="file"
                    accept="image/webp,image/png"
                    disabled={uploadingAtlas}
                    onChange={handleMascotAtlasUpload}
                    className="hidden"
                  />
                </label>
                {store.siteConfig.hero.mascotAtlasUrl && (
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                    Synced to Cloudinary
                  </span>
                )}
              </div>
              <p className="text-[10px] text-text-muted">
                Uploaded with exact original pixel dimensions so cursor gaze &amp; blink frames stay aligned.
              </p>
            </div>
          </div>

          <div className="xl:col-span-7 rounded-2xl border border-dashed border-border bg-bg p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-border text-[10px] font-mono uppercase tracking-[0.14em] text-text-secondary">
              <span>{store.siteConfig.hero.locationLabel}</span>
              <span>
                {store.siteConfig.hero.issueLabel} /{' '}
                <strong className="text-accent-blue">{store.siteConfig.hero.roleTitle}</strong>
              </span>
            </div>
            <div className="text-center py-6 select-none">
              <div className="font-editorial-headline italic text-5xl sm:text-7xl text-text leading-[0.85]">
                {store.siteConfig.hero.firstName}
              </div>
              <div className="font-editorial-impact uppercase text-6xl sm:text-8xl text-accent-blue leading-[0.88] -mt-1">
                {store.siteConfig.hero.lastName}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-border">
              <div className="max-w-xs space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-widest text-accent-blue font-semibold">
                  {store.siteConfig.hero.eyebrow}
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {store.siteConfig.hero.deckline}
                </p>
              </div>
              <div className="flex gap-2">
                <span className="px-4 py-2 rounded-full bg-accent-blue text-white font-mono text-[10px] uppercase tracking-wider">
                  {store.siteConfig.hero.primaryCta}
                </span>
                <span className="px-4 py-2 rounded-full border border-border bg-bg-secondary text-text font-mono text-[10px] uppercase tracking-wider">
                  {store.siteConfig.hero.secondaryCta}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ SUB-TAB 4: MARQUEE ═══════════════ */}
      {tab === 'marquee' && (
        <div className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-5">
          <div className="overflow-hidden rounded-xl border border-border bg-bg py-5 px-4 flex items-center gap-6">
            {store.siteConfig.marquee.map((item, i) => (
              <div key={`${item}-${i}`} className="flex items-center gap-6 shrink-0">
                <span className="font-editorial-impact text-xl sm:text-2xl uppercase tracking-wider text-text whitespace-nowrap">
                  {item}
                </span>
                <span className="w-2 h-2 rounded-full bg-accent-blue" />
              </div>
            ))}
          </div>

          <div className="space-y-2 max-w-2xl">
            {store.siteConfig.marquee.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono"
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
                    onClick={() => {
                      if (idx === 0) return;
                      const items = [...store.siteConfig.marquee];
                      [items[idx], items[idx - 1]] = [items[idx - 1], items[idx]];
                      updateSiteConfig((c) => ({ ...c, marquee: items }));
                    }}
                    className="p-1 text-text-muted hover:text-text"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (idx === store.siteConfig.marquee.length - 1) return;
                      const items = [...store.siteConfig.marquee];
                      [items[idx], items[idx + 1]] = [items[idx + 1], items[idx]];
                      updateSiteConfig((c) => ({ ...c, marquee: items }));
                    }}
                    className="p-1 text-text-muted hover:text-text"
                  >
                    <ArrowDown size={13} />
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
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newMarquee}
                onChange={(e) => setNewMarquee(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newMarquee.trim()) {
                    e.preventDefault();
                    updateSiteConfig((c) => ({
                      ...c,
                      marquee: [...c.marquee, newMarquee.trim().toUpperCase()],
                    }));
                    setNewMarquee('');
                  }
                }}
                placeholder="Add marquee ticker item..."
                className="flex-1 px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMarquee.trim()) return;
                  updateSiteConfig((c) => ({
                    ...c,
                    marquee: [...c.marquee, newMarquee.trim().toUpperCase()],
                  }));
                  setNewMarquee('');
                }}
                className="px-4 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ SUB-TAB 5: SKILLS ═══════════════ */}
      {tab === 'skills' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                addSkillCategory({
                  category: 'New Discipline',
                  description: 'Describe your expertise here.',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              Add Category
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
                      <div className="flex items-center gap-2">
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
                          labelTrue="Core"
                          labelFalse="Std"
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
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkillByCat[cat.id] || ''}
                    onChange={(e) =>
                      setNewSkillByCat((p) => ({ ...p, [cat.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (newSkillByCat[cat.id] || '').trim()) {
                        e.preventDefault();
                        updateSkillCategory(cat.id, {
                          skills: [
                            ...cat.skills,
                            {
                              id: `sk-${Date.now()}`,
                              name: newSkillByCat[cat.id].trim(),
                              level: 'Applied',
                              highlight: false,
                            },
                          ],
                        });
                        setNewSkillByCat((p) => ({ ...p, [cat.id]: '' }));
                      }
                    }}
                    placeholder="Add skill..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = (newSkillByCat[cat.id] || '').trim();
                      if (!val) return;
                      updateSkillCategory(cat.id, {
                        skills: [
                          ...cat.skills,
                          { id: `sk-${Date.now()}`, name: val, level: 'Applied', highlight: false },
                        ],
                      });
                      setNewSkillByCat((p) => ({ ...p, [cat.id]: '' }));
                    }}
                    className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════ SUB-TAB 6: CLIENTS SHOWCASE ═══════════════ */}
      {tab === 'clients' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                addShowcaseClient({
                  name: 'New Client Partner',
                  category: 'Full-Stack Web App',
                  deliverable: 'Custom web portal and backend API.',
                  year: '2026',
                  verified: true,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              Add Client Showcase
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {store.clientCollaborations.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <InlineText
                      value={c.name}
                      onSave={(name) => updateShowcaseClient(c.id, { name })}
                      className="text-base font-semibold text-text"
                    />
                    <div className="flex items-center gap-2 text-xs text-text-secondary">
                      <InlineText
                        value={c.category}
                        onSave={(category) => updateShowcaseClient(c.id, { category })}
                      />
                      <span>·</span>
                      <InlineText
                        value={c.year}
                        onSave={(year) => updateShowcaseClient(c.id, { year })}
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {c.verified && <CheckCircle2 size={14} className="text-accent-blue" />}
                    <InlineToggle
                      checked={Boolean(c.verified)}
                      onChange={(verified) => updateShowcaseClient(c.id, { verified })}
                      labelTrue="Verified"
                      labelFalse="Draft"
                    />
                    <button
                      type="button"
                      onClick={() => deleteShowcaseClient(c.id)}
                      className="p-1 text-text-muted hover:text-red-500"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <InlineText
                  multiline
                  rows={2}
                  value={c.deliverable}
                  onSave={(deliverable) => updateShowcaseClient(c.id, { deliverable })}
                  className="text-xs text-text-secondary w-full"
                />
                <div className="flex items-center gap-2 text-xs pt-2 border-t border-border">
                  <ExternalLink size={12} className="text-text-muted shrink-0" />
                  <InlineText
                    value={c.link || ''}
                    onSave={(link) => updateShowcaseClient(c.id, { link: link.trim() || null })}
                    emptyLabel="Add live client link"
                    className="font-mono text-accent-blue"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════ SUB-TAB 7: ABOUT (DAY / HEART) ═══════════════ */}
      {tab === 'about' && (
        <div className="space-y-4">
          <div className="inline-flex p-1 rounded-xl bg-bg-secondary border border-border">
            {['day', 'heart'].map((modeKey) => (
              <button
                key={modeKey}
                type="button"
                onClick={() => setAboutPreviewMode(modeKey)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                  aboutPreviewMode === modeKey
                    ? 'bg-accent-blue text-white'
                    : 'text-text-secondary hover:text-text'
                }`}
              >
                {store.siteConfig.about[modeKey].pillLabel}
              </button>
            ))}
          </div>

          {(() => {
            const active = store.siteConfig.about[aboutPreviewMode];
            return (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-5 rounded-2xl border border-border bg-bg-secondary p-5 space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      value={active.eyebrow}
                      onChange={(e) =>
                        updateSiteConfig((c) => ({
                          ...c,
                          about: {
                            ...c.about,
                            [aboutPreviewMode]: { ...active, eyebrow: e.target.value },
                          },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Headline Statement
                    </label>
                    <textarea
                      rows={3}
                      value={active.statement}
                      onChange={(e) =>
                        updateSiteConfig((c) => ({
                          ...c,
                          about: {
                            ...c.about,
                            [aboutPreviewMode]: { ...active, statement: e.target.value },
                          },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                      Body Summary
                    </label>
                    <textarea
                      rows={4}
                      value={active.summary}
                      onChange={(e) =>
                        updateSiteConfig((c) => ({
                          ...c,
                          about: {
                            ...c.about,
                            [aboutPreviewMode]: { ...active, summary: e.target.value },
                          },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
                    />
                  </div>
                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="text-[10px] font-mono uppercase text-text-muted">
                      3 Spec Rows
                    </div>
                    {(active.specs || []).map((sp, idx) => (
                      <div key={idx} className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={sp.key}
                          onChange={(e) => {
                            const nextSpecs = active.specs.map((item, i) =>
                              i === idx ? { ...item, key: e.target.value } : item
                            );
                            updateSiteConfig((c) => ({
                              ...c,
                              about: {
                                ...c.about,
                                [aboutPreviewMode]: { ...active, specs: nextSpecs },
                              },
                            }));
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-bg border border-border text-[11px] font-mono text-text"
                        />
                        <input
                          type="text"
                          value={sp.value}
                          onChange={(e) => {
                            const nextSpecs = active.specs.map((item, i) =>
                              i === idx ? { ...item, value: e.target.value } : item
                            );
                            updateSiteConfig((c) => ({
                              ...c,
                              about: {
                                ...c.about,
                                [aboutPreviewMode]: { ...active, specs: nextSpecs },
                              },
                            }));
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-bg border border-border text-[11px] text-text"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 pt-2 border-t border-border">
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                        Footer Quote
                      </label>
                      <input
                        type="text"
                        value={store.siteConfig.about.quote || ''}
                        onChange={(e) =>
                          updateSiteConfig((c) => ({
                            ...c,
                            about: { ...c.about, quote: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-bg border border-border text-xs text-text"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                        Credential Tag
                      </label>
                      <input
                        type="text"
                        value={store.siteConfig.about.credentialTag || ''}
                        onChange={(e) =>
                          updateSiteConfig((c) => ({
                            ...c,
                            about: { ...c.about, credentialTag: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-xl bg-bg border border-border text-xs font-mono text-text"
                      />
                    </div>
                  </div>
                </div>

                <div className="xl:col-span-7 rounded-2xl border border-dashed border-border bg-bg p-6 sm:p-8 space-y-5 relative overflow-hidden">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-blue">
                    {active.eyebrow}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-editorial-headline text-text leading-snug">
                    {active.statement}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{active.summary}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border">
                    {(active.specs || []).map((sp, i) => (
                      <div key={i} className="space-y-1">
                        <div className="text-[10px] font-mono uppercase text-text-muted">
                          {sp.key}
                        </div>
                        <div className="text-xs font-medium text-text">{sp.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ═══════════════ SUB-TAB 8: CONTACT COPY ═══════════════ */}
      {tab === 'contact' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-5 rounded-2xl border border-border bg-bg-secondary p-5 space-y-3 text-xs">
            {[
              { key: 'headlinePrefix', label: 'Headline Prefix' },
              { key: 'headlineHighlight', label: 'Blue Highlight Text' },
              { key: 'responseWindow', label: 'Response Badge' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={store.siteConfig.contact[field.key] || ''}
                  onChange={(e) =>
                    updateSiteConfig((c) => ({
                      ...c,
                      contact: { ...c.contact, [field.key]: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
                />
              </div>
            ))}
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Intro Paragraph
              </label>
              <textarea
                rows={3}
                value={store.siteConfig.contact.intro || ''}
                onChange={(e) =>
                  updateSiteConfig((c) => ({
                    ...c,
                    contact: { ...c.contact, intro: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
              />
            </div>
            <p className="text-[11px] font-mono text-text-muted pt-2 border-t border-border">
              Edit email, phone, location, and social URLs from the Personal Info tab so they stay
              synced across the entire site.
            </p>
          </div>

          <div className="xl:col-span-7 rounded-2xl border border-dashed border-border bg-bg p-6 sm:p-8 space-y-5">
            <div className="space-y-2 pb-5 border-b border-border">
              <div className="text-[10px] font-mono uppercase tracking-widest text-accent-blue">
                06 // Let&apos;s Connect
              </div>
              <h3 className="text-3xl sm:text-4xl font-editorial-headline text-text leading-tight">
                {store.siteConfig.contact.headlinePrefix}{' '}
                <span className="text-accent-blue">
                  {store.siteConfig.contact.headlineHighlight}
                </span>
              </h3>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              {store.siteConfig.contact.intro}
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-text">
                {store.siteConfig.contact.email}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-text">
                {store.siteConfig.contact.phone}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-emerald-600 dark:text-emerald-400">
                {store.siteConfig.contact.responseWindow}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
