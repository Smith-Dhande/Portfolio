import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  CheckSquare,
  Square,
  Trash2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquarePlus,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { InlineText, InlineSelectPill } from '../components/InlineEdit';
import { formatINR } from '../utils/crmConstants';

const CLIENT_STATUSES = ['Active', 'Retainer', 'Completed', 'Paused'];

const CLIENT_STATUS_TONES = {
  Active: 'bg-accent-blue/15 text-accent-blue border-accent-blue/35',
  Retainer: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  Completed: 'bg-bg-tertiary text-text-secondary border-border',
  Paused: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
};

const COMM_CHANNELS = ['Call', 'Email', 'WhatsApp', 'Meeting', 'Note'];

export const ClientsView = ({ initialSearch = '' }) => {
  const { store, addClient, updateClient, deleteClient } = useCrm();
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedId, setExpandedId] = useState(store.clients[0]?.id || null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    contractValue: '50000',
    status: 'Active',
  });
  const [newDeliverableByClient, setNewDeliverableByClient] = useState({});
  const [newCommByClient, setNewCommByClient] = useState({});

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.clients.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.contactPerson || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
      );
    });
  }, [store.clients, search, statusFilter]);

  const totalContractValue = useMemo(
    () => store.clients.reduce((sum, c) => sum + (Number(c.contractValue) || 0), 0),
    [store.clients]
  );

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;
    addClient(newClient);
    setNewClient({
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      contractValue: '50000',
      status: 'Active',
    });
    setShowNewForm(false);
  };

  const addDeliverable = (client) => {
    const title = (newDeliverableByClient[client.id] || '').trim();
    if (!title) return;
    const next = [
      ...(client.deliverables || []),
      { id: `del-${Date.now()}`, title, done: false },
    ];
    updateClient(client.id, { deliverables: next });
    setNewDeliverableByClient((prev) => ({ ...prev, [client.id]: '' }));
  };

  const toggleDeliverable = (client, delId) => {
    const next = (client.deliverables || []).map((d) =>
      d.id === delId ? { ...d, done: !d.done } : d
    );
    updateClient(client.id, { deliverables: next });
  };

  const removeDeliverable = (client, delId) => {
    const next = (client.deliverables || []).filter((d) => d.id !== delId);
    updateClient(client.id, { deliverables: next });
  };

  const addCommEntry = (client) => {
    const draft = newCommByClient[client.id] || { channel: 'Call', summary: '' };
    if (!draft.summary?.trim()) return;
    const entry = {
      id: `comm-${Date.now()}`,
      channel: draft.channel || 'Call',
      date: new Date().toISOString().slice(0, 10),
      summary: draft.summary.trim(),
    };
    updateClient(client.id, { commsLog: [entry, ...(client.commsLog || [])] });
    setNewCommByClient((prev) => ({
      ...prev,
      [client.id]: { channel: draft.channel || 'Call', summary: '' },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            03 // Accounts &amp; Delivery
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Clients &amp; Deliverables Hub
          </h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-text-secondary">
            <span>
              Total Accounts:{' '}
              <strong className="text-text tabular-nums">{store.clients.length}</strong>
            </span>
            <span>·</span>
            <span>
              Combined Contract Value:{' '}
              <strong className="text-text tabular-nums">{formatINR(totalContractValue)}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients..."
              className="pl-8 pr-3 py-2 rounded-xl bg-bg-secondary border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue w-44 sm:w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowNewForm((s) => !s)}
            className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover transition-colors inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {['All', ...CLIENT_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-colors ${
              statusFilter === status
                ? 'bg-accent-blue text-white border-accent-blue'
                : 'bg-bg-secondary text-text-secondary border-border hover:text-text'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* New Client Quick Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateClient}
          className="p-4 rounded-2xl border border-accent-blue/40 bg-bg-secondary grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end"
        >
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Client / Brand *
            </label>
            <input
              type="text"
              required
              value={newClient.name}
              onChange={(e) => setNewClient((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Apex Jewels"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Primary Contact
            </label>
            <input
              type="text"
              value={newClient.contactPerson}
              onChange={(e) => setNewClient((p) => ({ ...p, contactPerson: e.target.value }))}
              placeholder="Name"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Email
            </label>
            <input
              type="email"
              value={newClient.email}
              onChange={(e) => setNewClient((p) => ({ ...p, email: e.target.value }))}
              placeholder="client@brand.com"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Phone
            </label>
            <input
              type="text"
              value={newClient.phone}
              onChange={(e) => setNewClient((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 ..."
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
              Value (INR)
            </label>
            <input
              type="number"
              value={newClient.contractValue}
              onChange={(e) => setNewClient((p) => ({ ...p, contractValue: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-3 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase hover:bg-accent-blue-hover"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="py-2 px-3 rounded-xl border border-border text-xs font-mono text-text-secondary hover:text-text"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Client Cards (Inline Editable + Expandable Workspace) */}
      <div className="space-y-3">
        {filteredClients.length === 0 ? (
          <div className="py-14 text-center rounded-2xl border border-border bg-bg-secondary text-xs font-mono text-text-muted">
            No matching clients found.
          </div>
        ) : (
          filteredClients.map((client) => {
            const isExpanded = expandedId === client.id;
            const totalDel = (client.deliverables || []).length;
            const doneDel = (client.deliverables || []).filter((d) => d.done).length;
            const commDraft = newCommByClient[client.id] || { channel: 'Call', summary: '' };

            return (
              <div
                key={client.id}
                className="rounded-2xl border border-border bg-bg-secondary overflow-hidden transition-colors"
              >
                {/* Top Summary Row (All Inline Editable) */}
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-4 min-w-0">
                    <div className="flex items-center gap-2">
                      <InlineText
                        value={client.name}
                        onSave={(name) => updateClient(client.id, { name })}
                        className="text-base font-semibold text-text"
                      />
                      {client.website && (
                        <a
                          href={client.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-text-muted hover:text-accent-blue transition-colors"
                          title="Visit client website"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-text-secondary mt-0.5">
                      <InlineText
                        value={client.contactPerson}
                        onSave={(contactPerson) => updateClient(client.id, { contactPerson })}
                        emptyLabel="Contact person"
                      />
                      <span>·</span>
                      <InlineText
                        value={client.email}
                        onSave={(email) => updateClient(client.id, { email })}
                        emptyLabel="Email"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-[10px] font-mono uppercase text-text-muted">Phone</div>
                    <InlineText
                      value={client.phone}
                      onSave={(phone) => updateClient(client.id, { phone })}
                      emptyLabel="Add phone"
                      className="text-xs font-mono text-text-secondary"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-[10px] font-mono uppercase text-text-muted">
                      Contract Value
                    </div>
                    <InlineText
                      type="number"
                      value={client.contractValue}
                      formatDisplay={(v) => formatINR(v)}
                      onSave={(contractValue) => updateClient(client.id, { contractValue })}
                      className="text-sm font-mono font-semibold tabular-nums text-text"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-[10px] font-mono uppercase text-text-muted mb-1">
                      Deliverables
                    </div>
                    <div className="text-xs font-mono text-text-secondary tabular-nums">
                      {doneDel} / {totalDel} complete
                    </div>
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
                    <InlineSelectPill
                      value={client.status}
                      options={CLIENT_STATUSES}
                      toneMap={CLIENT_STATUS_TONES}
                      onChange={(status) => updateClient(client.id, { status })}
                    />
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : client.id)}
                      className="p-1.5 rounded-lg border border-border bg-bg text-text-secondary hover:text-text hover:border-accent-blue transition-colors"
                      aria-label={isExpanded ? 'Collapse client details' : 'Expand client details'}
                    >
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                </div>

                {/* Expandable Workspace: Linked Project + Deliverables + Comms Log */}
                {isExpanded && (
                  <div className="border-t border-border bg-bg/60 p-4 sm:p-5 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-border">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                          Client Website URL
                        </label>
                        <InlineText
                          value={client.website}
                          onSave={(website) => updateClient(client.id, { website })}
                          emptyLabel="https://..."
                          className="text-xs font-mono text-accent-blue"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                          Linked Portfolio Project
                        </label>
                        <select
                          value={client.linkedProjectId || ''}
                          onChange={(e) =>
                            updateClient(client.id, { linkedProjectId: e.target.value })
                          }
                          className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs text-text focus:outline-none focus:border-accent-blue"
                        >
                          <option value="">None linked</option>
                          {store.projects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} ({p.year})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Deliverables Checklist */}
                      <div className="space-y-3">
                        <div className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                          Deliverables Checklist
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newDeliverableByClient[client.id] || ''}
                            onChange={(e) =>
                              setNewDeliverableByClient((prev) => ({
                                ...prev,
                                [client.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addDeliverable(client);
                              }
                            }}
                            placeholder="Add deliverable milestone..."
                            className="flex-1 px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue"
                          />
                          <button
                            type="button"
                            onClick={() => addDeliverable(client)}
                            className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono hover:bg-accent-blue-hover"
                          >
                            Add
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {(client.deliverables || []).map((del) => (
                            <div
                              key={del.id}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-bg-secondary border border-border"
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => toggleDeliverable(client, del.id)}
                                  className="text-text-secondary hover:text-accent-blue shrink-0"
                                >
                                  {del.done ? (
                                    <CheckSquare size={15} className="text-accent-blue" />
                                  ) : (
                                    <Square size={15} />
                                  )}
                                </button>
                                <InlineText
                                  value={del.title}
                                  onSave={(title) => {
                                    const next = client.deliverables.map((d) =>
                                      d.id === del.id ? { ...d, title } : d
                                    );
                                    updateClient(client.id, { deliverables: next });
                                  }}
                                  className={`text-xs ${
                                    del.done ? 'line-through text-text-muted' : 'text-text'
                                  }`}
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => removeDeliverable(client, del.id)}
                                className="text-text-muted hover:text-red-500 p-1"
                                aria-label="Remove deliverable"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Communication Log */}
                      <div className="space-y-3">
                        <div className="text-xs font-mono uppercase tracking-wider text-text-secondary">
                          Communication Log
                        </div>
                        <div className="flex gap-2">
                          <select
                            value={commDraft.channel}
                            onChange={(e) =>
                              setNewCommByClient((prev) => ({
                                ...prev,
                                [client.id]: { ...commDraft, channel: e.target.value },
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
                          >
                            {COMM_CHANNELS.map((ch) => (
                              <option key={ch} value={ch}>
                                {ch}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={commDraft.summary}
                            onChange={(e) =>
                              setNewCommByClient((prev) => ({
                                ...prev,
                                [client.id]: { ...commDraft, summary: e.target.value },
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addCommEntry(client);
                              }
                            }}
                            placeholder="Log call, email, or meeting summary..."
                            className="flex-1 px-3 py-1.5 rounded-xl bg-bg-secondary border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue"
                          />
                          <button
                            type="button"
                            onClick={() => addCommEntry(client)}
                            className="px-3 py-1.5 rounded-xl bg-accent-blue text-white text-xs font-mono hover:bg-accent-blue-hover inline-flex items-center gap-1"
                          >
                            <MessageSquarePlus size={13} />
                            <span>Log</span>
                          </button>
                        </div>

                        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                          {(client.commsLog || []).map((entry) => (
                            <div
                              key={entry.id}
                              className="p-2.5 rounded-xl bg-bg-secondary border border-border text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between text-[10px] font-mono text-text-muted">
                                <span className="uppercase text-accent-blue">{entry.channel}</span>
                                <span>{entry.date}</span>
                              </div>
                              <div className="text-text-secondary leading-relaxed">
                                {entry.summary}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={() => deleteClient(client.id)}
                        className="text-xs font-mono text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1.5"
                      >
                        <Trash2 size={13} />
                        <span>Remove Client Account</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
