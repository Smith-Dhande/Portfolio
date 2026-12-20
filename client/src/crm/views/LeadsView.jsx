import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Kanban,
  List,
  UserPlus,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { InlineText, InlineSelectPill } from '../components/InlineEdit';
import { LEAD_STAGES, formatINR } from '../utils/crmConstants';

const STAGE_TONES = {
  New: 'bg-bg-tertiary text-text border-border',
  Discovery: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30',
  'Proposal Sent': 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  Negotiating: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Won: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  Lost: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/30',
};

const SOURCE_OPTIONS = [
  'Portfolio Contact',
  'Referral',
  'LinkedIn',
  'GitHub',
  'Repeat Client',
  'Direct',
];

export const LeadsView = ({ initialSearch = '' }) => {
  const { store, addLead, updateLead, deleteLead, convertLeadToClient } = useCrm();
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [search, setSearch] = useState(initialSearch);
  const [stageFilter, setStageFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [draft, setDraft] = useState({
    title: '',
    contactName: '',
    company: '',
    email: '',
    budget: '45000',
    source: 'Portfolio Contact',
    stage: 'New',
  });

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.leads.filter((lead) => {
      if (stageFilter !== 'All' && lead.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        lead.title.toLowerCase().includes(q) ||
        lead.contactName.toLowerCase().includes(q) ||
        (lead.company || '').toLowerCase().includes(q) ||
        (lead.email || '').toLowerCase().includes(q)
      );
    });
  }, [store.leads, search, stageFilter]);

  const metrics = useMemo(() => {
    const open = store.leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
    const won = store.leads.filter((l) => l.stage === 'Won');
    const closed = store.leads.filter((l) => l.stage === 'Won' || l.stage === 'Lost');
    const totalValue = open.reduce((s, l) => s + (Number(l.budget) || 0), 0);
    const weighted = open.reduce(
      (s, l) => s + (Number(l.budget) || 0) * ((Number(l.probability) || 0) / 100),
      0
    );
    const winRate = closed.length ? Math.round((won.length / closed.length) * 100) : 0;
    return { totalValue, weighted, winRate, openCount: open.length };
  }, [store.leads]);

  const handleCreateLead = (e) => {
    e.preventDefault();
    if (!draft.title.trim() && !draft.contactName.trim()) return;
    addLead({
      ...draft,
      title: draft.title || `${draft.company || draft.contactName} Web Project`,
      probability: draft.stage === 'Won' ? 100 : draft.stage === 'Negotiating' ? 75 : 30,
    });
    setDraft({
      title: '',
      contactName: '',
      company: '',
      email: '',
      budget: '45000',
      source: 'Portfolio Contact',
      stage: 'New',
    });
    setShowQuickAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            02 // Inquiries &amp; Deals
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Leads Pipeline
          </h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-text-secondary">
            <span>
              Open: <strong className="text-text tabular-nums">{metrics.openCount}</strong>
            </span>
            <span>·</span>
            <span>
              Pipeline:{' '}
              <strong className="text-text tabular-nums">{formatINR(metrics.totalValue)}</strong>
            </span>
            <span>·</span>
            <span>
              Weighted:{' '}
              <strong className="text-text tabular-nums">{formatINR(metrics.weighted)}</strong>
            </span>
            <span>·</span>
            <span>
              Win Rate: <strong className="text-text tabular-nums">{metrics.winRate}%</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter leads..."
              className="pl-8 pr-3 py-2 rounded-xl bg-bg-secondary border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue w-44 sm:w-52"
            />
          </div>

          {/* Board / List Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-xl bg-bg-secondary border border-border">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'board'
                  ? 'bg-accent-blue text-white'
                  : 'text-text-secondary hover:text-text'
              }`}
            >
              <Kanban size={13} />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-accent-blue text-white'
                  : 'text-text-secondary hover:text-text'
              }`}
            >
              <List size={13} />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowQuickAdd((s) => !s)}
            className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover transition-colors inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* Inline Quick Add Drawer */}
      {showQuickAdd && (
        <form
          onSubmit={handleCreateLead}
          className="p-4 rounded-2xl border border-accent-blue/40 bg-bg-secondary grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Project / Inquiry Title *
            </label>
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Custom Real Estate Portal"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Contact Name *
            </label>
            <input
              type="text"
              required
              value={draft.contactName}
              onChange={(e) => setDraft((p) => ({ ...p, contactName: e.target.value }))}
              placeholder="e.g. Vikram Joshi"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Company
            </label>
            <input
              type="text"
              value={draft.company}
              onChange={(e) => setDraft((p) => ({ ...p, company: e.target.value }))}
              placeholder="Studio / Firm"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Budget (INR)
            </label>
            <input
              type="number"
              value={draft.budget}
              onChange={(e) => setDraft((p) => ({ ...p, budget: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Stage
            </label>
            <select
              value={draft.stage}
              onChange={(e) => setDraft((p) => ({ ...p, stage: e.target.value }))}
              className="w-full px-2.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
            >
              {LEAD_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-3 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase hover:bg-accent-blue-hover"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowQuickAdd(false)}
              className="py-2 px-3 rounded-xl border border-border text-xs font-mono text-text-secondary hover:text-text"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Stage Filter Pills (for List View) */}
      {viewMode === 'list' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...LEAD_STAGES].map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                stageFilter === stage
                  ? 'bg-accent-blue text-white border-accent-blue'
                  : 'bg-bg-secondary text-text-secondary border-border hover:text-text'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>
      )}

      {/* BOARD VIEW (Kanban with drag-and-drop + inline edit) */}
      {viewMode === 'board' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STAGES.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stage);
            const stageSum = stageLeads.reduce((s, l) => s + (Number(l.budget) || 0), 0);

            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedId) {
                    updateLead(draggedId, {
                      stage,
                      probability: stage === 'Won' ? 100 : stage === 'Lost' ? 0 : undefined,
                    });
                    setDraggedId(null);
                  }
                }}
                className="w-72 sm:w-80 shrink-0 rounded-2xl border border-border bg-bg-secondary/70 p-3 flex flex-col gap-3 min-h-[420px]"
              >
                <div className="flex items-center justify-between px-1 pb-2 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider font-semibold text-text">
                      {stage}
                    </span>
                    <span className="text-[11px] font-mono text-text-muted tabular-nums">
                      ({stageLeads.length})
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-text-secondary tabular-nums">
                    {formatINR(stageSum)}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageLeads.map((lead) => {
                    const isExpanded = expandedId === lead.id;
                    return (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => setDraggedId(lead.id)}
                        onDragEnd={() => setDraggedId(null)}
                        className="rounded-xl border border-border bg-bg p-3.5 space-y-2.5 cursor-grab active:cursor-grabbing hover:border-accent-blue/60 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <InlineText
                            value={lead.title}
                            onSave={(title) => updateLead(lead.id, { title })}
                            className="text-sm font-medium text-text leading-snug"
                          />
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : lead.id)}
                            className="p-1 text-text-muted hover:text-text shrink-0"
                            aria-label="Toggle lead details"
                          >
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>
                        </div>

                        <div className="text-xs text-text-secondary space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <InlineText
                              value={lead.contactName}
                              onSave={(contactName) => updateLead(lead.id, { contactName })}
                              className="text-xs font-medium text-text-secondary"
                            />
                            <span className="text-text-muted">·</span>
                            <InlineText
                              value={lead.company}
                              onSave={(company) => updateLead(lead.id, { company })}
                              emptyLabel="Company"
                              className="text-xs text-text-muted"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <InlineText
                            type="number"
                            value={lead.budget}
                            formatDisplay={(v) => formatINR(v)}
                            onSave={(budget) => updateLead(lead.id, { budget })}
                            className="text-xs font-mono font-semibold text-text tabular-nums"
                          />
                          <InlineSelectPill
                            value={lead.stage}
                            options={LEAD_STAGES}
                            toneMap={STAGE_TONES}
                            onChange={(nextStage) => updateLead(lead.id, { stage: nextStage })}
                          />
                        </div>

                        {isExpanded && (
                          <div className="pt-2.5 mt-2 border-t border-border space-y-2 text-xs">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <div className="text-[10px] font-mono uppercase text-text-muted">
                                  Email
                                </div>
                                <InlineText
                                  value={lead.email}
                                  onSave={(email) => updateLead(lead.id, { email })}
                                  className="text-xs text-text-secondary"
                                />
                              </div>
                              <div>
                                <div className="text-[10px] font-mono uppercase text-text-muted">
                                  Follow-up
                                </div>
                                <InlineText
                                  type="date"
                                  value={lead.nextFollowUp}
                                  onSave={(nextFollowUp) => updateLead(lead.id, { nextFollowUp })}
                                  className="text-xs font-mono text-text-secondary"
                                />
                              </div>
                            </div>

                            <div>
                              <div className="text-[10px] font-mono uppercase text-text-muted">
                                Notes
                              </div>
                              <InlineText
                                multiline
                                rows={2}
                                value={lead.notes}
                                onSave={(notes) => updateLead(lead.id, { notes })}
                                emptyLabel="Add discovery or scope notes..."
                                className="text-xs text-text-secondary w-full"
                              />
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <button
                                type="button"
                                onClick={() => convertLeadToClient(lead.id)}
                                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase text-accent-blue hover:underline"
                              >
                                <UserPlus size={12} />
                                <span>Convert to Client</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteLead(lead.id)}
                                className="p-1 text-text-muted hover:text-red-500"
                                aria-label="Delete lead"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE LIST VIEW (inline editable cells) */
        <div className="rounded-2xl border border-border bg-bg-secondary overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-border text-[10px] font-mono uppercase tracking-wider text-text-muted">
                <th className="py-3 px-4">Project / Opportunity</th>
                <th className="py-3 px-3">Contact &amp; Email</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Budget</th>
                <th className="py-3 px-3">Follow-up</th>
                <th className="py-3 px-3">Stage</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-bg/50 transition-colors group">
                  <td className="py-3 px-4 align-top">
                    <InlineText
                      value={lead.title}
                      onSave={(title) => updateLead(lead.id, { title })}
                      className="font-medium text-text"
                    />
                    <div className="mt-0.5">
                      <InlineText
                        value={lead.notes}
                        onSave={(notes) => updateLead(lead.id, { notes })}
                        emptyLabel="Add note..."
                        className="text-xs text-text-muted"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-3 align-top">
                    <InlineText
                      value={lead.contactName}
                      onSave={(contactName) => updateLead(lead.id, { contactName })}
                      className="text-xs font-medium text-text"
                    />
                    <div className="mt-0.5">
                      <InlineText
                        value={lead.email}
                        onSave={(email) => updateLead(lead.id, { email })}
                        emptyLabel="email"
                        className="text-xs text-text-secondary"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-3 align-top">
                    <InlineSelectPill
                      value={lead.source}
                      options={SOURCE_OPTIONS}
                      onChange={(source) => updateLead(lead.id, { source })}
                    />
                  </td>
                  <td className="py-3 px-3 align-top">
                    <InlineText
                      type="number"
                      value={lead.budget}
                      formatDisplay={(v) => formatINR(v)}
                      onSave={(budget) => updateLead(lead.id, { budget })}
                      className="text-xs font-mono font-semibold tabular-nums text-text"
                    />
                  </td>
                  <td className="py-3 px-3 align-top">
                    <InlineText
                      type="date"
                      value={lead.nextFollowUp}
                      onSave={(nextFollowUp) => updateLead(lead.id, { nextFollowUp })}
                      className="text-xs font-mono tabular-nums text-text-secondary"
                    />
                  </td>
                  <td className="py-3 px-3 align-top">
                    <InlineSelectPill
                      value={lead.stage}
                      options={LEAD_STAGES}
                      toneMap={STAGE_TONES}
                      onChange={(stage) => updateLead(lead.id, { stage })}
                    />
                  </td>
                  <td className="py-3 px-4 align-top text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => convertLeadToClient(lead.id)}
                        title="Convert to Client"
                        className="p-1.5 rounded-lg text-text-secondary hover:text-accent-blue hover:bg-accent-blue/10 transition-colors"
                      >
                        <UserPlus size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLead(lead.id)}
                        title="Delete lead"
                        className="p-1.5 rounded-lg text-text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
