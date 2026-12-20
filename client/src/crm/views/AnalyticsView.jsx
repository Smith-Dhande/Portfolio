import { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { InlineText, InlineSelectPill } from '../components/InlineEdit';
import { LEAD_STAGES, formatINR } from '../utils/crmConstants';

const PAYMENT_STATUSES = ['Paid', 'Pending', 'Overdue'];

const PAYMENT_TONES = {
  Paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  Pending: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Overdue: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/30',
};

const PAYMENT_METHODS = ['Bank Transfer', 'UPI / NEFT', 'Card / Stripe', 'Cash', 'Other'];

export const AnalyticsView = () => {
  const {
    store,
    addRevenueEntry,
    updateRevenueEntry,
    deleteRevenueEntry,
    updateMonthlyTarget,
  } = useCrm();

  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [showNewRow, setShowNewRow] = useState(false);
  const [draft, setDraft] = useState({
    date: new Date().toISOString().slice(0, 10),
    title: '',
    clientName: store.clients[0]?.name || '',
    category: 'Full-Stack Web App',
    amount: '25000',
    status: 'Pending',
    method: 'Bank Transfer',
  });

  const summary = useMemo(() => {
    const paid = store.revenueEntries
      .filter((r) => r.status === 'Paid')
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const pending = store.revenueEntries
      .filter((r) => r.status === 'Pending' || r.status === 'Overdue')
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const wonLeads = store.leads.filter((l) => l.stage === 'Won').length;
    const closedLeads = store.leads.filter((l) => l.stage === 'Won' || l.stage === 'Lost').length;
    const conversion = closedLeads ? Math.round((wonLeads / closedLeads) * 100) : 0;
    const avgDeal =
      store.clients.length > 0
        ? Math.round(
            store.clients.reduce((s, c) => s + (Number(c.contractValue) || 0), 0) /
              store.clients.length
          )
        : 0;

    return { paid, pending, conversion, avgDeal };
  }, [store.revenueEntries, store.leads, store.clients]);

  // Group last 6 months by YYYY-MM
  const monthlySeries = useMemo(() => {
    const map = new Map();
    store.revenueEntries.forEach((entry) => {
      const ym = (entry.date || '').slice(0, 7);
      if (!ym) return;
      const cur = map.get(ym) || { paid: 0, pending: 0 };
      const amt = Number(entry.amount) || 0;
      if (entry.status === 'Paid') cur.paid += amt;
      else cur.pending += amt;
      map.set(ym, cur);
    });

    const keys = Array.from(map.keys()).sort().slice(-6);
    const maxVal = Math.max(
      store.monthlyTarget || 50000,
      ...keys.map((k) => map.get(k).paid + map.get(k).pending),
      1
    );

    return {
      maxVal,
      bars: keys.map((ym) => {
        const [y, m] = ym.split('-');
        const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit',
        });
        const vals = map.get(ym);
        return { ym, label, ...vals, total: vals.paid + vals.pending };
      }),
    };
  }, [store.revenueEntries, store.monthlyTarget]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map();
    store.revenueEntries.forEach((r) => {
      const cat = r.category || 'General';
      map.set(cat, (map.get(cat) || 0) + (Number(r.amount) || 0));
    });
    const total = Array.from(map.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        pct: Math.round((amount / total) * 100),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [store.revenueEntries]);

  const pipelineDistribution = useMemo(() => {
    const maxCount = Math.max(
      ...LEAD_STAGES.map((st) => store.leads.filter((l) => l.stage === st).length),
      1
    );
    return LEAD_STAGES.map((stage) => {
      const items = store.leads.filter((l) => l.stage === stage);
      const value = items.reduce((s, l) => s + (Number(l.budget) || 0), 0);
      return {
        stage,
        count: items.length,
        value,
        widthPct: Math.round((items.length / maxCount) * 100),
      };
    });
  }, [store.leads]);

  const handleAddLedger = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    addRevenueEntry(draft);
    setDraft((p) => ({ ...p, title: '', amount: '25000' }));
    setShowNewRow(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            05 // Financials &amp; Velocity
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Revenue Ledger &amp; Analytics
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="text-text-secondary">Monthly Target:</span>
          <InlineText
            type="number"
            value={store.monthlyTarget}
            formatDisplay={(v) => formatINR(v)}
            onSave={updateMonthlyTarget}
            className="font-semibold text-text tabular-nums"
          />
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-bg-secondary">
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Collected (Paid)
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {formatINR(summary.paid)}
          </div>
          <div className="text-xs font-mono text-text-muted mt-1">Cleared studio milestones</div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-bg-secondary">
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Outstanding Receivables
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {formatINR(summary.pending)}
          </div>
          <div className="text-xs font-mono text-text-muted mt-1">Pending &amp; overdue</div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-bg-secondary">
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Average Account Value
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {formatINR(summary.avgDeal)}
          </div>
          <div className="text-xs font-mono text-text-muted mt-1">
            Across {store.clients.length} clients
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-bg-secondary">
          <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary">
            Close Rate
          </div>
          <div className="text-2xl font-semibold text-text tabular-nums mt-2">
            {summary.conversion}%
          </div>
          <div className="text-xs font-mono text-text-muted mt-1">Won vs Closed deals</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue SVG Chart */}
        <section className="lg:col-span-7 rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-editorial-headline text-text">
                Monthly Revenue vs Target
              </h2>
              <p className="text-xs text-text-secondary">
                Solid blue = Paid · Subtle slate = Pending · Dashed line = Monthly target
              </p>
            </div>
            {hoveredMonth && (
              <div className="text-xs font-mono px-2.5 py-1 rounded-lg bg-bg border border-border tabular-nums">
                {hoveredMonth.label}: {formatINR(hoveredMonth.total)}
              </div>
            )}
          </div>

          {monthlySeries.bars.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs font-mono text-text-muted">
              Add payment entries below to chart monthly revenue.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 560 220"
                className="w-full h-56 min-w-[420px]"
                role="img"
                aria-label="Monthly revenue bar chart"
              >
                {/* Target dashed line */}
                {(() => {
                  const targetY =
                    180 - Math.min(1, (store.monthlyTarget || 0) / monthlySeries.maxVal) * 150;
                  return (
                    <g>
                      <line
                        x1="32"
                        y1={targetY}
                        x2="540"
                        y2={targetY}
                        stroke="currentColor"
                        className="text-accent-blue/50"
                        strokeDasharray="4 4"
                        strokeWidth="1.2"
                      />
                      <text
                        x="540"
                        y={targetY - 5}
                        textAnchor="end"
                        className="fill-current text-accent-blue text-[10px] font-mono"
                      >
                        Target {formatINR(store.monthlyTarget)}
                      </text>
                    </g>
                  );
                })()}

                {/* Baseline */}
                <line
                  x1="32"
                  y1="180"
                  x2="540"
                  y2="180"
                  stroke="currentColor"
                  className="text-border"
                  strokeWidth="1"
                />

                {monthlySeries.bars.map((bar, idx) => {
                  const colW = 500 / monthlySeries.bars.length;
                  const barW = Math.min(44, colW * 0.56);
                  const x = 36 + idx * colW + (colW - barW) / 2;
                  const paidH = (bar.paid / monthlySeries.maxVal) * 150;
                  const pendingH = (bar.pending / monthlySeries.maxVal) * 150;
                  const paidY = 180 - paidH;
                  const pendingY = paidY - pendingH;

                  return (
                    <g
                      key={bar.ym}
                      onMouseEnter={() => setHoveredMonth(bar)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      className="cursor-pointer"
                    >
                      {pendingH > 0 && (
                        <rect
                          x={x}
                          y={pendingY}
                          width={barW}
                          height={pendingH}
                          rx="4"
                          className="fill-current text-text-muted/35"
                        />
                      )}
                      {paidH > 0 && (
                        <rect
                          x={x}
                          y={paidY}
                          width={barW}
                          height={paidH}
                          rx="4"
                          className="fill-current text-accent-blue"
                        />
                      )}
                      <text
                        x={x + barW / 2}
                        y="198"
                        textAnchor="middle"
                        className="fill-current text-text-secondary text-[10px] font-mono"
                      >
                        {bar.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </section>

        {/* Funnel & Category Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-3">
            <h2 className="text-lg font-editorial-headline text-text">Pipeline Stage Funnel</h2>
            <div className="space-y-2.5">
              {pipelineDistribution.map((row) => (
                <div key={row.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-text">{row.stage}</span>
                    <span className="text-text-secondary tabular-nums">
                      {row.count} · {formatINR(row.value)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-bg border border-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-blue transition-all"
                      style={{ width: `${row.widthPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-bg-secondary p-5 space-y-3">
            <h2 className="text-lg font-editorial-headline text-text">Revenue by Service</h2>
            <div className="space-y-2">
              {categoryBreakdown.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between text-xs py-1 border-b border-border/60 last:border-b-0"
                >
                  <span className="text-text font-medium">{item.category}</span>
                  <span className="font-mono text-text-secondary tabular-nums">
                    {formatINR(item.amount)} ({item.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Inline Editable Revenue Ledger */}
      <section className="rounded-2xl border border-border bg-bg-secondary overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-editorial-headline text-text">
              Revenue &amp; Payment Ledger
            </h2>
            <p className="text-xs text-text-secondary">
              Track project deposits, milestone payments, and retainers. Click any field to edit.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewRow((s) => !s)}
            className="px-3.5 py-2 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase tracking-wider hover:bg-accent-blue-hover inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Log Payment</span>
          </button>
        </div>

        {showNewRow && (
          <form
            onSubmit={handleAddLedger}
            className="p-4 border-b border-border bg-bg/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 items-end"
          >
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Date
              </label>
              <input
                type="date"
                value={draft.date}
                onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                className="w-full px-2.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Milestone / Description *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Phase 1 Deposit"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Client
              </label>
              <input
                type="text"
                value={draft.clientName}
                onChange={(e) => setDraft((p) => ({ ...p, clientName: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                value={draft.amount}
                onChange={(e) => setDraft((p) => ({ ...p, amount: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                Status
              </label>
              <select
                value={draft.status}
                onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                className="w-full px-2.5 py-2 rounded-xl bg-bg border border-border text-xs font-mono text-text"
              >
                {PAYMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-xl bg-accent-blue text-white text-xs font-mono uppercase"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowNewRow(false)}
                className="py-2 px-3 rounded-xl border border-border text-xs font-mono text-text-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-border text-[10px] font-mono uppercase tracking-wider text-text-muted">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-3">Milestone / Item</th>
                <th className="py-3 px-3">Client</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {store.revenueEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-bg/50">
                  <td className="py-3 px-4">
                    <InlineText
                      type="date"
                      value={entry.date}
                      onSave={(date) => updateRevenueEntry(entry.id, { date })}
                      className="font-mono tabular-nums text-text-secondary"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <InlineText
                      value={entry.title}
                      onSave={(title) => updateRevenueEntry(entry.id, { title })}
                      className="font-medium text-text"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <InlineText
                      value={entry.clientName}
                      onSave={(clientName) => updateRevenueEntry(entry.id, { clientName })}
                      className="text-text-secondary"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <InlineText
                      value={entry.category}
                      onSave={(category) => updateRevenueEntry(entry.id, { category })}
                      className="text-text-secondary"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <InlineSelectPill
                      value={entry.method}
                      options={PAYMENT_METHODS}
                      onChange={(method) => updateRevenueEntry(entry.id, { method })}
                    />
                  </td>
                  <td className="py-3 px-3">
                    <InlineText
                      type="number"
                      value={entry.amount}
                      formatDisplay={(v) => formatINR(v)}
                      onSave={(amount) => updateRevenueEntry(entry.id, { amount })}
                      className="font-mono font-semibold tabular-nums text-text"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <InlineSelectPill
                      value={entry.status}
                      options={PAYMENT_STATUSES}
                      toneMap={PAYMENT_TONES}
                      onChange={(status) => updateRevenueEntry(entry.id, { status })}
                    />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteRevenueEntry(entry.id)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-red-500"
                      aria-label="Delete ledger entry"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
