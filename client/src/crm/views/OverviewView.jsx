import { useState, useMemo } from 'react';
import {
  Plus,
  CheckSquare,
  Square,
  Trash2,
  ArrowRight,
  Clock,
  Calendar,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { InlineText, InlineSelectPill } from '../components/InlineEdit';
import { formatINR } from '../utils/crmConstants';

const PRIORITY_TONES = {
  High: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/30',
  Medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Low: 'bg-bg-tertiary text-text-secondary border-border',
};

export const OverviewView = ({ onNavigate }) => {
  const { store, addTask, updateTask, deleteTask } = useCrm();
  const [taskFilter, setTaskFilter] = useState('open'); // 'open' | 'all' | 'high' | 'done'
  const [newTitle, setNewTitle] = useState('');
  const [newDue, setNewDue] = useState(() => new Date().toISOString().slice(0, 10));
  const [newPriority, setNewPriority] = useState('Medium');
  const [newLinked, setNewLinked] = useState('Studio');

  const stats = useMemo(() => {
    const activeLeads = store.leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
    const pipelineTotal = activeLeads.reduce((sum, l) => sum + (Number(l.budget) || 0), 0);
    const activeClients = store.clients.filter(
      (c) => c.status === 'Active' || c.status === 'Retainer'
    ).length;
    const openTasks = store.tasks.filter((t) => !t.done).length;
    const paidRevenue = store.revenueEntries
      .filter((r) => r.status === 'Paid')
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

    return {
      activeLeadsCount: activeLeads.length,
      pipelineTotal,
      activeClients,
      totalClients: store.clients.length,
      openTasks,
      paidRevenue,
      projectsCount: store.projects.length,
      featuredCount: store.projects.filter((p) => p.isFeatured).length,
    };
  }, [store]);

  const filteredTasks = useMemo(() => {
    return store.tasks.filter((t) => {
      if (taskFilter === 'open') return !t.done;
      if (taskFilter === 'done') return t.done;
      if (taskFilter === 'high') return !t.done && t.priority === 'High';
      return true;
    });
  }, [store.tasks, taskFilter]);

  const upcomingFollowUps = useMemo(() => {
    return [...store.leads]
      .filter((l) => l.stage !== 'Won' && l.stage !== 'Lost' && l.nextFollowUp)
      .sort((a, b) => a.nextFollowUp.localeCompare(b.nextFollowUp))
      .slice(0, 4);
  }, [store.leads]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask({
      title: newTitle,
      dueDate: newDue,
      priority: newPriority,
      linkedLabel: newLinked,
    });
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            01 // Studio Pulse
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Overview &amp; Daily Follow-ups
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="px-3.5 py-2 rounded-xl border border-border bg-bg-secondary text-xs font-mono uppercase tracking-wider text-text hover:border-accent-blue transition-colors inline-flex items-center gap-1.5"
          >
            <span>Open Pipeline</span>
            <ArrowRight size={13} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('cms')}
            className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover transition-colors inline-flex items-center gap-1.5"
          >
            <span>Edit Portfolio</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('leads')}
          className="text-left p-5 rounded-2xl border border-border bg-bg-secondary hover:border-accent-blue transition-colors"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Active Pipeline
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {formatINR(stats.pipelineTotal)}
          </div>
          <div className="text-xs text-text-muted mt-1 font-mono">
            {stats.activeLeadsCount} open inquiries
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('clients')}
          className="text-left p-5 rounded-2xl border border-border bg-bg-secondary hover:border-accent-blue transition-colors"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Active &amp; Retainer Clients
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {stats.activeClients}
          </div>
          <div className="text-xs text-text-muted mt-1 font-mono">
            {stats.totalClients} total accounts
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('analytics')}
          className="text-left p-5 rounded-2xl border border-border bg-bg-secondary hover:border-accent-blue transition-colors"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Collected Revenue
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {formatINR(stats.paidRevenue)}
          </div>
          <div className="text-xs text-text-muted mt-1 font-mono">
            Logged paid milestones
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('cms')}
          className="text-left p-5 rounded-2xl border border-border bg-bg-secondary hover:border-accent-blue transition-colors"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Portfolio Catalog
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {stats.projectsCount} Builds
          </div>
          <div className="text-xs text-text-muted mt-1 font-mono">
            {stats.featuredCount} flagship featured
          </div>
        </button>
      </div>

      {/* Main Split: Tasks Workspace (7 cols) + Follow-ups & Activity (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tasks Panel */}
        <section className="lg:col-span-7 rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
            <div>
              <h2 className="text-lg font-editorial-headline text-text">
                Action Queue &amp; Tasks
              </h2>
              <p className="text-xs text-text-secondary">
                Click any task title, date, or priority to edit inline.
              </p>
            </div>

            <div className="inline-flex items-center p-0.5 rounded-xl bg-bg border border-border text-[11px] font-mono">
              {[
                { id: 'open', label: `Open (${stats.openTasks})` },
                { id: 'high', label: 'High' },
                { id: 'done', label: 'Done' },
                { id: 'all', label: 'All' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTaskFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${
                    taskFilter === tab.id
                      ? 'bg-accent-blue text-white'
                      : 'text-text-secondary hover:text-text'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Inline Quick-Add Form */}
          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add a follow-up or deliverable task..."
              className="sm:col-span-6 px-3 py-2 rounded-xl bg-bg border border-border text-sm text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue"
            />
            <input
              type="text"
              value={newLinked}
              onChange={(e) => setNewLinked(e.target.value)}
              placeholder="Client / Tag"
              className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-bg border border-border text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-accent-blue"
            />
            <input
              type="date"
              value={newDue}
              onChange={(e) => setNewDue(e.target.value)}
              className="sm:col-span-2 px-2 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
            />
            <div className="sm:col-span-2 flex gap-1.5">
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                aria-label="New task priority"
                className="flex-1 px-2 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text focus:outline-none focus:border-accent-blue"
              >
                <option value="High">High</option>
                <option value="Medium">Med</option>
                <option value="Low">Low</option>
              </select>
              <button
                type="submit"
                aria-label="Add task"
                className="px-3 py-2 rounded-xl bg-accent-blue text-white hover:bg-accent-blue-hover transition-colors shrink-0"
              >
                <Plus size={16} />
              </button>
            </div>
          </form>

          {/* Task Rows */}
          <div className="divide-y divide-border">
            {filteredTasks.length === 0 ? (
              <div className="py-10 text-center text-xs font-mono text-text-muted">
                No tasks in this view.
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 group"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => updateTask(task.id, { done: !task.done })}
                      className="mt-0.5 text-text-secondary hover:text-accent-blue transition-colors shrink-0"
                      aria-label={task.done ? 'Mark task incomplete' : 'Mark task complete'}
                    >
                      {task.done ? (
                        <CheckSquare size={17} className="text-accent-blue" />
                      ) : (
                        <Square size={17} />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <InlineText
                        value={task.title}
                        onSave={(title) => updateTask(task.id, { title })}
                        className={`text-sm ${
                          task.done ? 'line-through text-text-muted' : 'text-text font-medium'
                        }`}
                      />
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <InlineText
                          value={task.linkedLabel}
                          onSave={(linkedLabel) => updateTask(task.id, { linkedLabel })}
                          className="text-[11px] font-mono text-text-secondary"
                          emptyLabel="Tag"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
                    <InlineText
                      type="date"
                      value={task.dueDate}
                      onSave={(dueDate) => updateTask(task.id, { dueDate })}
                      className="text-[11px] font-mono text-text-secondary tabular-nums"
                    />
                    <InlineSelectPill
                      value={task.priority}
                      options={['High', 'Medium', 'Low']}
                      toneMap={PRIORITY_TONES}
                      onChange={(priority) => updateTask(task.id, { priority })}
                      ariaLabel="Task priority"
                    />
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-red-500 hover:bg-red-500/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                      aria-label="Delete task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Column: Follow-ups + Studio Activity */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-editorial-headline text-text">
                Upcoming Lead Follow-ups
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="text-[11px] font-mono uppercase tracking-wider text-accent-blue hover:underline"
              >
                View All
              </button>
            </div>

            {upcomingFollowUps.length === 0 ? (
              <p className="text-xs font-mono text-text-muted py-4">
                No scheduled lead follow-ups.
              </p>
            ) : (
              <div className="space-y-2.5">
                {upcomingFollowUps.map((lead) => (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => onNavigate('leads', { search: lead.title })}
                    className="w-full text-left p-3 rounded-xl bg-bg border border-border hover:border-accent-blue transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-text truncate">{lead.title}</div>
                      <div className="text-xs text-text-secondary truncate">
                        {lead.contactName} · {lead.stage}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 text-[11px] font-mono text-accent-blue tabular-nums">
                        <Calendar size={11} />
                        <span>{lead.nextFollowUp}</span>
                      </div>
                      <div className="text-[11px] font-mono text-text-muted tabular-nums">
                        {formatINR(lead.budget)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-lg font-editorial-headline text-text">Recent Activity</h2>
              <Clock size={14} className="text-text-muted" />
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {(store.activities || []).slice(0, 8).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-bg border border-border font-mono text-[10px] uppercase text-text-secondary shrink-0 mt-0.5">
                    {act.type}
                  </span>
                  <div className="min-w-0">
                    <div className="text-text leading-snug">{act.message}</div>
                    <div className="text-[10px] font-mono text-text-muted mt-0.5">
                      {act.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
