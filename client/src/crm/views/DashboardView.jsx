import { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Eye,
  Users,
  MousePointerClick,
  Percent,
  Clock,
  Mail,
  TrendingUp,
} from 'lucide-react';
import { formatCompact } from '../utils/crmConstants';
import { useTheme } from '../../context/ThemeContext';
import { apiRequest } from '../../lib/apiClient';

const RANGES = ['7D', '30D', '90D', '1Y'];

const EMPTY_SUMMARY = {
  kpis: {
    views: 0,
    viewsDelta: 'Live',
    uniqueVisitors: 0,
    visitorsDelta: 'Live',
    clicks: 0,
    clicksDelta: 'Live',
    ctr: '0.0%',
    ctrDelta: 'CTR',
    avgSession: '0m 00s',
    sessionDelta: 'Avg',
    inquiries: 0,
    inquiriesDelta: 'DB',
  },
  traffic: [],
  projectClicks: [],
  sources: [],
  devices: [
    { name: 'Desktop', value: 0 },
    { name: 'Mobile', value: 0 },
    { name: 'Tablet', value: 0 },
  ],
  ctaBreakdown: [],
  bounceTrend: [],
};

const CustomTooltip = ({ active, payload, label, suffix = '' }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-border bg-bg-secondary/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs">
      {label && (
        <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted pb-1.5 mb-1.5 border-b border-border">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.payload?.fill }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-text tabular-nums">
              {typeof entry.value === 'number'
                ? `${entry.value.toLocaleString('en-IN')}${suffix}`
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DashboardView = () => {
  const { theme } = useTheme();
  const [range, setRange] = useState('30D');
  const [showVisitors, setShowVisitors] = useState(true);
  const [showClicks, setShowClicks] = useState(true);
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest(`/analytics/summary?range=${range}`)
      .then((res) => {
        if (active && res) setLiveData(res);
      })
      .catch(() => {
        if (active) setLiveData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  const data = liveData || EMPTY_SUMMARY;

  const palette = useMemo(() => {
    const isDark = theme === 'dark';
    return {
      blue: isDark ? '#2563FF' : '#1D4ED8',
      blueSoft: isDark ? '#60A5FA' : '#3B82F6',
      emerald: isDark ? '#10B981' : '#059669',
      amber: isDark ? '#F59E0B' : '#D97706',
      slate: isDark ? '#71717A' : '#52525B',
      muted: isDark ? '#3F3F46' : '#A1A1AA',
      grid: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(17,17,17,0.08)',
      axis: isDark ? '#8A8A8A' : '#5C574F',
      donut: isDark
        ? ['#2563FF', '#60A5FA', '#10B981', '#F59E0B', '#52525B']
        : ['#1D4ED8', '#3B82F6', '#059669', '#D97706', '#78716C'],
    };
  }, [theme]);

  const kpiCards = [
    {
      label: 'Total Views',
      value: data.kpis.views.toLocaleString('en-IN'),
      delta: data.kpis.viewsDelta,
      icon: Eye,
    },
    {
      label: 'Unique Visitors',
      value: data.kpis.uniqueVisitors.toLocaleString('en-IN'),
      delta: data.kpis.visitorsDelta,
      icon: Users,
    },
    {
      label: 'Total Clicks',
      value: data.kpis.clicks.toLocaleString('en-IN'),
      delta: data.kpis.clicksDelta,
      icon: MousePointerClick,
    },
    {
      label: 'Click-Through Rate',
      value: data.kpis.ctr,
      delta: data.kpis.ctrDelta,
      icon: Percent,
    },
    {
      label: 'Avg. Time on Site',
      value: data.kpis.avgSession,
      delta: data.kpis.sessionDelta,
      icon: Clock,
    },
    {
      label: 'Contact Inquiries',
      value: String(data.kpis.inquiries),
      delta: data.kpis.inquiriesDelta,
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Range Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent-blue mb-1">
            01 // Live Overview
          </div>
          <h1 className="text-2xl sm:text-3xl font-editorial-headline text-text">
            Portfolio Analytics Dashboard
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {loading
              ? 'Loading live analytics from MongoDB...'
              : '100% real-time telemetry aggregated directly from MongoDB.'}
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-xl bg-bg-secondary border border-border self-start sm:self-auto"
          role="tablist"
          aria-label="Analytics time window"
        >
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={range === r}
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors ${
                range === r
                  ? 'bg-accent-blue text-white shadow-sm'
                  : 'text-text-secondary hover:text-text'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Crisp KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-bg-secondary p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-accent-blue/60 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-secondary truncate">
                  {card.label}
                </span>
                <Icon size={14} className="text-accent-blue shrink-0" />
              </div>
              <div className="space-y-1">
                <div className="text-xl sm:text-2xl font-semibold text-text tabular-nums leading-none">
                  {card.value}
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  <TrendingUp size={11} />
                  <span>{card.delta}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Primary Wide Area Chart: Views, Visitors & Clicks */}
      <section className="rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-editorial-headline text-text">
              Traffic &amp; Engagement Velocity
            </h2>
            <p className="text-xs text-text-secondary">
              Views, unique visitors, and interaction clicks over the last {range}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-bg border border-border text-text">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: palette.blue }} />
              Views
            </span>
            <button
              type="button"
              onClick={() => setShowVisitors((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors ${
                showVisitors
                  ? 'bg-bg border-border text-text'
                  : 'border-border/50 text-text-muted opacity-55'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: palette.blueSoft }}
              />
              Visitors
            </button>
            <button
              type="button"
              onClick={() => setShowClicks((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors ${
                showClicks
                  ? 'bg-bg border-border text-text'
                  : 'border-border/50 text-text-muted opacity-55'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: palette.emerald }}
              />
              Clicks
            </button>
          </div>
        </div>

        <div className="h-[260px] sm:h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.traffic} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.blue} stopOpacity={0.34} />
                  <stop offset="100%" stopColor={palette.blue} stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="gradVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.blueSoft} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={palette.blueSoft} stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="gradClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.emerald} stopOpacity={0.26} />
                  <stop offset="100%" stopColor={palette.emerald} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke={palette.axis}
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke={palette.axis}
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCompact}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="views"
                name="Views"
                stroke={palette.blue}
                strokeWidth={2.5}
                fill="url(#gradViews)"
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
              {showVisitors && (
                <Area
                  type="monotone"
                  dataKey="visitors"
                  name="Unique Visitors"
                  stroke={palette.blueSoft}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  fill="url(#gradVisitors)"
                />
              )}
              {showClicks && (
                <Area
                  type="monotone"
                  dataKey="clicks"
                  name="Clicks"
                  stroke={palette.emerald}
                  strokeWidth={2}
                  fill="url(#gradClicks)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Secondary Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Project Views vs Clicks Bar Chart */}
        <section className="lg:col-span-7 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="text-lg font-editorial-headline text-text">
              Top Project Performance
            </h2>
            <p className="text-xs text-text-secondary">
              Card views vs case study / live preview clicks per project.
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.projectClicks}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke={palette.axis}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke={palette.axis}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatCompact}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: palette.grid }} />
                <Bar
                  dataKey="views"
                  name="Views"
                  fill={palette.muted}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={24}
                />
                <Bar
                  dataKey="clicks"
                  name="Clicks"
                  fill={palette.blue}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Traffic Sources Donut Chart */}
        <section className="lg:col-span-5 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-editorial-headline text-text">Traffic Sources</h2>
            <p className="text-xs text-text-secondary">Where visitors discover your portfolio.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-[210px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.sources}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="86%"
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {data.sources.map((entry, idx) => (
                      <Cell key={entry.name} fill={palette.donut[idx % palette.donut.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip suffix="%" />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[10px] uppercase text-text-muted">Sources</span>
                <span className="font-semibold text-lg text-text tabular-nums">100%</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              {data.sources.map((src, idx) => (
                <div key={src.name} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-text-secondary truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: palette.donut[idx % palette.donut.length] }}
                    />
                    <span className="truncate">{src.name}</span>
                  </span>
                  <span className="font-mono font-semibold text-text tabular-nums">
                    {src.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom 3 Graphs Grid: CTA Actions + Device Split + Bounce Rate Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* CTA Click Breakdown */}
        <section className="lg:col-span-5 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="text-lg font-editorial-headline text-text">Interaction Clicks</h2>
            <p className="text-xs text-text-secondary">
              Most clicked buttons across the portfolio.
            </p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.ctaBreakdown}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  stroke={palette.axis}
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  stroke={palette.axis}
                  fontSize={11}
                  width={108}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: palette.grid }} />
                <Bar
                  dataKey="clicks"
                  name="Clicks"
                  fill={palette.blue}
                  radius={[0, 6, 6, 0]}
                  barSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Device Breakdown */}
        <section className="lg:col-span-3 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-editorial-headline text-text">Device Split</h2>
            <p className="text-xs text-text-secondary">Desktop vs mobile visitors.</p>
          </div>

          <div className="h-[140px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.devices}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="88%"
                  paddingAngle={4}
                  strokeWidth={0}
                >
                  {data.devices.map((d, idx) => (
                    <Cell
                      key={d.name}
                      fill={[palette.blue, palette.emerald, palette.amber][idx % 3]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip suffix="%" />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border text-center">
            {data.devices.map((d, idx) => (
              <div key={d.name}>
                <div className="text-[10px] font-mono uppercase text-text-muted">{d.name}</div>
                <div
                  className="text-sm font-mono font-semibold tabular-nums"
                  style={{ color: [palette.blue, palette.emerald, palette.amber][idx % 3] }}
                >
                  {d.value}%
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bounce Rate Trend */}
        <section className="lg:col-span-4 rounded-2xl border border-border bg-bg-secondary p-4 sm:p-6 space-y-4">
          <div>
            <h2 className="text-lg font-editorial-headline text-text">Bounce Rate Trend</h2>
            <p className="text-xs text-text-secondary">Lower % means stronger reader retention.</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data.bounceTrend}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={palette.axis}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke={palette.axis}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                  domain={[0, 50]}
                />
                <Tooltip content={<CustomTooltip suffix="%" />} />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="Bounce Rate"
                  stroke={palette.amber}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: palette.amber, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
