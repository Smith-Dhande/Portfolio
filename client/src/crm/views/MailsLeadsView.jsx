import { useState, useMemo } from 'react';
import {
  Mail,
  Kanban,
  Star,
  Trash2,
  ArrowLeft,
  ArrowUpRight,
  Search,
  Plus,
  UserPlus,
  CheckCircle2,
  List,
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

export const MailsLeadsView = ({
  initialMode = 'mails',
  initialSelectId = null,
  initialSearch = '',
}) => {
  const {
    store,
    updateMail,
    deleteMail,
    convertMailToLead,
    addLead,
    updateLead,
    deleteLead,
  } = useCrm();

  const [mode, setMode] = useState(initialMode); // 'mails' | 'leads'
  const [search, setSearch] = useState(initialSearch);

  // Mails state
  const [mailFilter, setMailFilter] = useState('all'); // 'all' | 'unread' | 'starred'
  const [selectedMailId, setSelectedMailId] = useState(
    initialMode === 'mails' && initialSelectId
      ? initialSelectId
      : store.mails?.[0]?.id || null
  );
  const [mobileShowReader, setMobileShowReader] = useState(false);

  // Leads state
  const [leadsLayout, setLeadsLayout] = useState('board'); // 'board' | 'table'
  const [draggedId, setDraggedId] = useState(null);
  const [showAddLead, setShowAddLead] = useState(false);
  const [leadDraft, setLeadDraft] = useState({
    title: '',
    contactName: '',
    email: '',
    budget: '45000',
    stage: 'New',
  });

  const mails = useMemo(() => store.mails || [], [store.mails]);
  const unreadCount = useMemo(() => mails.filter((m) => !m.read).length, [mails]);

  const filteredMails = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mails.filter((m) => {
      if (mailFilter === 'unread' && m.read) return false;
      if (mailFilter === 'starred' && !m.starred) return false;
      if (!q) return true;
      return (
        m.subject.toLowerCase().includes(q) ||
        m.fromName.toLowerCase().includes(q) ||
        m.fromEmail.toLowerCase().includes(q) ||
        (m.body || '').toLowerCase().includes(q)
      );
    });
  }, [mails, mailFilter, search]);

  const selectedMail = useMemo(
    () => mails.find((m) => m.id === selectedMailId) || filteredMails[0] || null,
    [mails, selectedMailId, filteredMails]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (store.leads || []).filter((l) => {
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        (l.company || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q)
      );
    });
  }, [store.leads, search]);

  const handleOpenMail = (mail) => {
    setSelectedMailId(mail.id);
    if (!mail.read) updateMail(mail.id, { read: true });
    setMobileShowReader(true);
  };

  const handleAddLead = (e) => {
    e.preventDefault();
    if (!leadDraft.title.trim() && !leadDraft.contactName.trim()) return;
    addLead({
      ...leadDraft,
      title: leadDraft.title || `${leadDraft.contactName} Inquiry`,
    });
    setLeadDraft({ title: '', contactName: '', email: '', budget: '45000', stage: 'New' });
    setShowAddLead(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            03 // Conversations &amp; Pipeline
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Mails &amp; Leads
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {unreadCount} unread message{unreadCount === 1 ? '' : 's'} ·{' '}
            {(store.leads || []).length} tracked leads
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative flex-1 sm:flex-none">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={mode === 'mails' ? 'Search mails...' : 'Search leads...'}
              className="pl-8 pr-3 py-2 rounded-xl bg-bg-secondary border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue w-full sm:w-52"
            />
          </div>

          {/* Primary Switch: Mails vs Leads */}
          <div className="inline-flex p-1 rounded-xl bg-bg-secondary border border-border">
            <button
              type="button"
              onClick={() => setMode('mails')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                mode === 'mails' ? 'bg-accent-blue text-white' : 'text-text-secondary'
              }`}
            >
              <Mail size={13} />
              <span>Mails</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMode('leads')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                mode === 'leads' ? 'bg-accent-blue text-white' : 'text-text-secondary'
              }`}
            >
              <Kanban size={13} />
              <span>Leads</span>
            </button>
          </div>
        </div>
      </div>

      {/* ═══════════════ MAILS INBOX ═══════════════ */}
      {mode === 'mails' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: `All (${mails.length})` },
              { id: 'unread', label: `Unread (${unreadCount})` },
              { id: 'starred', label: 'Starred' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMailFilter(f.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                  mailFilter === f.id
                    ? 'bg-accent-blue text-white border-accent-blue'
                    : 'bg-bg-secondary text-text-secondary border-border hover:text-text'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Mail List */}
            <div
              className={`lg:col-span-5 rounded-2xl border border-border bg-bg-secondary overflow-hidden divide-y divide-border ${
                mobileShowReader ? 'hidden lg:block' : 'block'
              }`}
            >
              {filteredMails.length === 0 ? (
                <div className="py-12 text-center text-xs font-mono text-text-muted">
                  No messages match this filter.
                </div>
              ) : (
                filteredMails.map((mail) => {
                  const active = selectedMail?.id === mail.id;
                  return (
                    <button
                      key={mail.id}
                      type="button"
                      onClick={() => handleOpenMail(mail)}
                      className={`w-full text-left p-4 transition-colors space-y-1.5 ${
                        active ? 'bg-bg-tertiary/90' : 'hover:bg-bg/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {!mail.read && (
                            <span className="w-2 h-2 rounded-full bg-accent-blue shrink-0" />
                          )}
                          <span
                            className={`text-sm truncate ${
                              mail.read ? 'text-text-secondary' : 'text-text font-semibold'
                            }`}
                          >
                            {mail.fromName}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-text-muted shrink-0 tabular-nums">
                          {(mail.date || '').slice(5, 10)}
                        </span>
                      </div>
                      <div
                        className={`text-xs truncate ${
                          mail.read ? 'text-text-secondary' : 'text-text font-medium'
                        }`}
                      >
                        {mail.subject}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-text-muted truncate">{mail.preview}</p>
                        {mail.starred && (
                          <Star
                            size={12}
                            className="text-amber-500 fill-amber-500 shrink-0"
                          />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Mail Reader Pane */}
            <div
              className={`lg:col-span-7 rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 min-h-[380px] flex flex-col justify-between ${
                mobileShowReader ? 'block' : 'hidden lg:flex'
              }`}
            >
              {!selectedMail ? (
                <div className="flex-1 flex items-center justify-center text-xs font-mono text-text-muted">
                  Select a message to read.
                </div>
              ) : (
                <>
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border">
                      <div className="space-y-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => setMobileShowReader(false)}
                          className="lg:hidden inline-flex items-center gap-1 text-xs font-mono text-accent-blue mb-2"
                        >
                          <ArrowLeft size={13} />
                          Back to Inbox
                        </button>
                        <h2 className="text-xl font-editorial-headline text-text leading-snug">
                          {selectedMail.subject}
                        </h2>
                        <div className="text-xs text-text-secondary">
                          <strong className="text-text">{selectedMail.fromName}</strong>{' '}
                          &lt;{selectedMail.fromEmail}&gt;
                        </div>
                        <div className="text-[10px] font-mono text-text-muted tabular-nums">
                          {selectedMail.date}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateMail(selectedMail.id, { starred: !selectedMail.starred })
                          }
                          className="p-2 rounded-xl border border-border bg-bg text-text-secondary hover:text-amber-500"
                          aria-label="Toggle star"
                        >
                          <Star
                            size={14}
                            className={
                              selectedMail.starred ? 'text-amber-500 fill-amber-500' : ''
                            }
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteMail(selectedMail.id);
                            setMobileShowReader(false);
                          }}
                          className="p-2 rounded-xl border border-border bg-bg text-text-secondary hover:text-red-500"
                          aria-label="Delete message"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="text-sm text-text leading-relaxed whitespace-pre-line font-sans">
                      {selectedMail.body}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-5 mt-6 border-t border-border">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${selectedMail.fromEmail}?subject=${encodeURIComponent(
                          `Re: ${selectedMail.subject}`
                        )}`}
                        className="px-4 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5"
                      >
                        <span>Reply by Mail</span>
                        <ArrowUpRight size={13} />
                      </a>

                      {selectedMail.linkedLeadId ? (
                        <button
                          type="button"
                          onClick={() => setMode('leads')}
                          className="px-3.5 py-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-mono inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 size={13} />
                          <span>Linked in Leads</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => convertMailToLead(selectedMail.id)}
                          className="px-3.5 py-2 rounded-xl border border-border bg-bg text-text text-xs font-mono hover:border-accent-blue inline-flex items-center gap-1.5"
                        >
                          <UserPlus size={13} />
                          <span>Add to Leads</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => updateMail(selectedMail.id, { read: !selectedMail.read })}
                      className="text-xs font-mono text-text-secondary hover:text-text"
                    >
                      Mark as {selectedMail.read ? 'unread' : 'read'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ LEADS PIPELINE ═══════════════ */}
      {mode === 'leads' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-0.5 rounded-xl bg-bg-secondary border border-border text-xs font-mono">
              <button
                type="button"
                onClick={() => setLeadsLayout('board')}
                className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 ${
                  leadsLayout === 'board' ? 'bg-bg-tertiary text-text' : 'text-text-secondary'
                }`}
              >
                <Kanban size={13} />
                Board
              </button>
              <button
                type="button"
                onClick={() => setLeadsLayout('table')}
                className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 ${
                  leadsLayout === 'table' ? 'bg-bg-tertiary text-text' : 'text-text-secondary'
                }`}
              >
                <List size={13} />
                Table
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddLead((s) => !s)}
              className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              New Lead
            </button>
          </div>

          {showAddLead && (
            <form
              onSubmit={handleAddLead}
              className="p-4 rounded-2xl border border-accent-blue/40 bg-bg-secondary grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-end"
            >
              <input
                type="text"
                required
                placeholder="Inquiry title *"
                value={leadDraft.title}
                onChange={(e) => setLeadDraft((p) => ({ ...p, title: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
              />
              <input
                type="text"
                required
                placeholder="Contact name *"
                value={leadDraft.contactName}
                onChange={(e) => setLeadDraft((p) => ({ ...p, contactName: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
              />
              <input
                type="email"
                placeholder="Email"
                value={leadDraft.email}
                onChange={(e) => setLeadDraft((p) => ({ ...p, email: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
              />
              <input
                type="number"
                placeholder="Budget (INR)"
                value={leadDraft.budget}
                onChange={(e) => setLeadDraft((p) => ({ ...p, budget: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text"
              />
              <button
                type="submit"
                className="py-2 px-4 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase"
              >
                Save Lead
              </button>
            </form>
          )}

          {leadsLayout === 'board' ? (
            <div className="flex gap-4 overflow-x-auto pb-3">
              {LEAD_STAGES.map((stage) => {
                const items = filteredLeads.filter((l) => l.stage === stage);
                return (
                  <div
                    key={stage}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedId) {
                        updateLead(draggedId, { stage });
                        setDraggedId(null);
                      }
                    }}
                    className="w-72 shrink-0 rounded-2xl border border-border bg-bg-secondary/75 p-3 space-y-2.5 min-h-[360px]"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-border text-xs font-mono uppercase">
                      <span className="font-semibold text-text">{stage}</span>
                      <span className="text-text-muted tabular-nums">{items.length}</span>
                    </div>
                    {items.map((lead) => (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => setDraggedId(lead.id)}
                        className="rounded-xl border border-border bg-bg p-3.5 space-y-2 cursor-grab active:cursor-grabbing"
                      >
                        <InlineText
                          value={lead.title}
                          onSave={(title) => updateLead(lead.id, { title })}
                          className="text-sm font-medium text-text leading-snug"
                        />
                        <div className="text-xs text-text-secondary">
                          {lead.contactName}
                          {lead.company ? ` · ${lead.company}` : ''}
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <InlineText
                            type="number"
                            value={lead.budget}
                            formatDisplay={(v) => formatINR(v)}
                            onSave={(budget) => updateLead(lead.id, { budget })}
                            className="text-xs font-mono font-semibold tabular-nums text-text"
                          />
                          <div className="flex items-center gap-1">
                            <InlineSelectPill
                              value={lead.stage}
                              options={LEAD_STAGES}
                              toneMap={STAGE_TONES}
                              onChange={(st) => updateLead(lead.id, { stage: st })}
                            />
                            <button
                              type="button"
                              onClick={() => deleteLead(lead.id)}
                              className="p-1 text-text-muted hover:text-red-500"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-bg-secondary overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-border text-[10px] font-mono uppercase text-text-muted">
                    <th className="py-3 px-4">Opportunity</th>
                    <th className="py-3 px-3">Contact</th>
                    <th className="py-3 px-3">Budget</th>
                    <th className="py-3 px-3">Stage</th>
                    <th className="py-3 px-4 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-xs">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-bg/50">
                      <td className="py-3 px-4">
                        <InlineText
                          value={lead.title}
                          onSave={(title) => updateLead(lead.id, { title })}
                          className="font-medium text-text text-sm"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <InlineText
                          value={lead.contactName}
                          onSave={(contactName) => updateLead(lead.id, { contactName })}
                          className="text-text"
                        />
                        <div className="text-text-muted">{lead.email}</div>
                      </td>
                      <td className="py-3 px-3">
                        <InlineText
                          type="number"
                          value={lead.budget}
                          formatDisplay={(v) => formatINR(v)}
                          onSave={(budget) => updateLead(lead.id, { budget })}
                          className="font-mono font-semibold tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-3">
                        <InlineSelectPill
                          value={lead.stage}
                          options={LEAD_STAGES}
                          toneMap={STAGE_TONES}
                          onChange={(stage) => updateLead(lead.id, { stage })}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => deleteLead(lead.id)}
                          className="p-1.5 text-text-muted hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
