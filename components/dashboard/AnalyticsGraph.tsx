import React, { memo, useCallback, useEffect, useMemo, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ChevronDown, Users as UsersIcon, Video as VideoIcon, Zap as ZapIcon, DollarSign as DollarSignIcon } from 'lucide-react';
import Skeleton from '../ui/Skeleton';
import type { AnalyticsPoint, AnalyticsRange } from '../../data/analyticsData';
import { fetchAnalytics } from '../../data/analyticsData';

export type AnalyticsMetric = 'users' | 'videos' | 'generations' | 'revenue';

export type AnalyticsGraphHandle = {
  refresh: () => void;
};

type Props = {
  onToast?: (message: string, type?: any, opts?: any) => void;
};

const RANGE_OPTIONS: { value: AnalyticsRange; label: string }[] = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '3m', label: 'Last 3 months' },
  { value: '12m', label: 'Last 12 months' },
];

const METRIC_TABS: { value: AnalyticsMetric; label: string }[] = [
  { value: 'users', label: 'Users' },
  { value: 'videos', label: 'Videos' },
  { value: 'generations', label: 'Generations' },
  { value: 'revenue', label: 'Revenue' },
];

const formatCompactNumber = (value: number) => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}b`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${value}`;
};

const formatCurrencyCompact = (value: number) => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `€${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (abs >= 1_000) return `€${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return `€${Math.round(value)}`;
};

const formatTooltipDate = (iso: string) => {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit', year: 'numeric' }).format(d);
};

const formatXAxisTick = (iso: string, range: AnalyticsRange) => {
  const d = new Date(iso);

  switch (range) {
    case '24h':
      return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    case '7d':
      return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(d);
    case '30d':
      return new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short' }).format(d);
    case '3m':
      return new Intl.DateTimeFormat(undefined, { month: 'short' }).format(d);
    case '12m':
      return new Intl.DateTimeFormat(undefined, { month: 'short' }).format(d);
    default:
      return new Intl.DateTimeFormat(undefined, { month: 'short', day: '2-digit' }).format(d);
  }
};

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();

    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
    else mq.addListener(onChange);

    return () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  return isMobile;
};

const buildCsv = (rows: AnalyticsPoint[]) => {
  const header = ['date', 'users', 'videos', 'generations', 'revenue'];
  const lines = [header.join(',')];
  for (const r of rows) {
    lines.push([
      new Date(r.date).toISOString(),
      r.users,
      r.videos,
      r.generations,
      r.revenue,
    ].join(','));
  }
  return lines.join('\n');
};

const downloadBlob = (filename: string, blob: Blob) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const exportChartPng = async (container: HTMLDivElement | null, filename: string) => {
  if (!container) return;
  const svg = container.querySelector('svg');
  if (!svg) return;

  const svgText = new XMLSerializer().serializeToString(svg);
  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.decoding = 'async';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to render chart')); 
    img.src = svgUrl;
  });

  const rect = svg.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));

  const canvas = document.createElement('canvas');
  canvas.width = w * 2;
  canvas.height = h * 2;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(2, 2);
  ctx.fillStyle = 'transparent';
  ctx.drawImage(img, 0, 0, w, h);

  URL.revokeObjectURL(svgUrl);

  const pngUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = pngUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
};

const CustomTooltip = memo(function CustomTooltip({
  active,
  payload,
  label,
  activeMetric,
}: any) {
  if (!active || !payload?.length || !label) return null;

  const row = payload[0]?.payload as AnalyticsPoint;

  const items: { key: AnalyticsMetric; label: string; color: string; value: string }[] = [
    { key: 'users', label: 'Users', color: '#06c4f9', value: formatCompactNumber(row.users) },
    { key: 'videos', label: 'Videos', color: '#10B981', value: formatCompactNumber(row.videos) },
    { key: 'generations', label: 'Generations', color: '#F59E0B', value: formatCompactNumber(row.generations) },
    { key: 'revenue', label: 'Revenue', color: '#EF4444', value: formatCurrencyCompact(row.revenue) },
  ];

  return (
    <div className="bg-white dark:bg-navy-800 rounded-2xl shadow-2xl px-3.5 py-2.5 border border-gray-100 dark:border-navy-700 min-w-[190px]">
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-muted">
        {formatTooltipDate(row.date)}
        </div>
        <div className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-muted">{String(activeMetric).toUpperCase()}</div>
      </div>

      <div className="space-y-1.5">
        {items.map((it) => {
          const isActive = it.key === activeMetric;
          return (
            <div
              key={it.key}
              className={`flex items-center justify-between gap-6 rounded-xl px-2.5 py-1.5 transition-colors ${
                isActive
                  ? 'bg-gray-50 dark:bg-navy-900/50'
                  : 'bg-transparent'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: it.color }} />
                <span className={`text-[11px] font-bold ${isActive ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-muted'}`}>{it.label}</span>
              </div>
              <span className={`text-[11px] font-extrabold ${isActive ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-white/90'}`}>{it.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

const AnalyticsGraph = forwardRef<AnalyticsGraphHandle, Props>(function AnalyticsGraph({ onToast }, ref) {
  const isMobile = useIsMobile();

  const [range, setRange] = useState<AnalyticsRange>('3m');
  const [metric, setMetric] = useState<AnalyticsMetric>('generations');

  const [data, setData] = useState<AnalyticsPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLDivElement>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const [chartKey, setChartKey] = useState(0);

  const metricMeta = useMemo(() => {
    const map: Record<AnalyticsMetric, { color: string; fill: string }> = {
      users: { color: '#06c4f9', fill: 'url(#colorUsers)' },
      videos: { color: '#10B981', fill: 'url(#colorVideos)' },
      generations: { color: '#F59E0B', fill: 'url(#colorGenerations)' },
      revenue: { color: '#EF4444', fill: 'url(#colorRevenue)' },
    };
    return map;
  }, []);

  const activeColor = metricMeta[metric].color;

  const load = useCallback(async (r: AnalyticsRange) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const res = await fetchAnalytics(r);
      setData(res.points);
    } catch (e: any) {
      setFetchError(e?.message ?? 'Failed to load analytics');
      setData([]);
    } finally {
      setIsLoading(false);
      setChartKey((k) => k + 1);
    }
  }, []);

  useEffect(() => {
    load(range);
  }, [load, range]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
      if (rangeRef.current && !rangeRef.current.contains(e.target as Node)) {
        setRangeOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useImperativeHandle(ref, () => ({
    refresh: () => {
      // simulate refresh: reload (cached data can still update because fetch has jitter + rare empty)
      load(range);
      onToast?.('Analytics refreshed successfully', 'success');
    }
  }), [load, onToast, range]);

  const activeMetric = metric;

  const tickInterval = useMemo(() => {
    const target = isMobile ? 4 : 7;
    const len = data.length || 1;
    const every = Math.ceil(len / target);
    return Math.max(0, every - 1);
  }, [data.length, isMobile]);

  const xTickFormatter = useCallback((value: any, index: number) => {
    const iso = String(value);

    if (range === '3m') {
      const currentMonth = new Date(iso).getMonth();
      const prev = data[index - 1];
      if (!prev) return formatXAxisTick(iso, range);

      const prevMonth = new Date(prev.date).getMonth();
      return currentMonth !== prevMonth ? formatXAxisTick(iso, range) : '';
    }

    return formatXAxisTick(iso, range);
  }, [data, range]);

  const yTickFormatter = useCallback((v: any) => {
    const n = typeof v === 'number' ? v : Number(v);
    if (Number.isNaN(n)) return '';

    if (metric === 'revenue') return formatCurrencyCompact(n);
    return formatCompactNumber(n);
  }, [metric]);

  const exportCsv = useCallback(() => {
    const csv = buildCsv(data);
    downloadBlob(`analytics-${range}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    setExportOpen(false);
    onToast?.('Exported CSV successfully', 'success');
  }, [data, onToast, range]);

  const exportPng = useCallback(async () => {
    try {
      await exportChartPng(chartContainerRef.current, `analytics-${range}.png`);
      onToast?.('Exported PNG successfully', 'success');
    } catch {
      onToast?.('PNG export failed', 'error');
    } finally {
      setExportOpen(false);
    }
  }, [onToast, range]);

  const showEmpty = !isLoading && !fetchError && data.length === 0;

  const [rangeOpen, setRangeOpen] = useState(false);
  const rangeLabel = useMemo(() => RANGE_OPTIONS.find((o) => o.value === range)?.label ?? 'Time range', [range]);

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Analytics Overview</h2>
          <p className="text-sm text-gray-400 dark:text-muted">Demand trends across key performance metrics.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 sm:justify-end">
          <div className="relative" ref={rangeRef}>
            <button
              onClick={() => setRangeOpen((v) => !v)}
              className="flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 text-[11px] sm:text-xs font-bold rounded-2xl text-gray-700 dark:text-white shadow-sm hover:shadow-lg hover:bg-gray-100 dark:hover:bg-navy-900 hover:ring-2 hover:ring-primary/20 transition-all"
            >
              <span className="whitespace-nowrap">{rangeLabel}</span>
              <ChevronDown size={14} className="text-gray-400" />
            </button>

            <AnimatePresence>
              {rangeOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2 w-52 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl z-50 py-2 overflow-hidden"
                >
                  {RANGE_OPTIONS.map((o) => {
                    const active = o.value === range;
                    return (
                      <button
                        key={o.value}
                        onClick={() => { setRange(o.value); setRangeOpen(false); }}
                        className={`w-full px-4 py-2.5 text-left text-xs font-bold transition-colors ${
                          active
                            ? 'bg-gray-50 dark:bg-navy-900/40 text-gray-900 dark:text-white'
                            : 'text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-navy-900'
                        }`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={exportRef}>
            <button
              onClick={() => setExportOpen((v) => !v)}
              className="flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 text-[11px] sm:text-xs font-bold rounded-2xl text-gray-700 dark:text-white shadow-sm hover:shadow-lg hover:bg-gray-100 dark:hover:bg-navy-900 hover:ring-2 hover:ring-primary/20 transition-all"
            >
              <Download size={14} className="text-primary" /> Export
            </button>

            <AnimatePresence>
              {exportOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2 w-44 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl z-50 py-2 overflow-hidden"
                >
                  <button onClick={exportPng} className="w-full px-4 py-2.5 text-left text-xs font-bold text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-navy-900 transition-colors">Export as PNG</button>
                  <button onClick={exportCsv} className="w-full px-4 py-2.5 text-left text-xs font-bold text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-navy-900 transition-colors">Export as CSV</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 mb-6">
        {METRIC_TABS.map((t) => {
          const active = metric === t.value;
          const Icon = t.value === 'users' ? UsersIcon : t.value === 'videos' ? VideoIcon : t.value === 'generations' ? ZapIcon : DollarSignIcon;
          return (
            <button
              key={t.value}
              onClick={() => { setMetric(t.value); setChartKey((k) => k + 1); }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all border shadow-sm flex items-center gap-2 ${
                active
                  ? 'bg-primary text-white border-primary shadow-primary/20'
                  : 'bg-white/90 dark:bg-navy-800 text-gray-700 dark:text-white border-gray-200 dark:border-navy-700 hover:shadow-lg hover:bg-gray-100 dark:hover:bg-navy-700 hover:ring-2 hover:ring-primary/20'
              }`}
            >
              <Icon size={14} className={active ? 'text-white' : 'text-gray-400'} />
              <span
                className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-white/90' : ''}`}
                style={{ backgroundColor: active ? 'rgba(255,255,255,0.9)' : metricMeta[t.value].color }}
              />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="h-[320px] w-full" ref={chartContainerRef}>
        {isLoading ? (
          <div className="h-full w-full rounded-3xl">
            <div className="h-full w-full p-6">
              <Skeleton className="h-full w-full rounded-3xl" />
            </div>
          </div>
        ) : showEmpty ? (
          <div className="h-full w-full flex items-center justify-center">
            <div className="text-sm font-bold text-gray-400 dark:text-muted">No analytics data available</div>
          </div>
        ) : fetchError ? (
          <div className="h-full w-full flex items-center justify-center">
            <div className="text-sm font-bold text-gray-400 dark:text-muted">{fetchError}</div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={chartKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>

                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06c4f9" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#06c4f9" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorVideos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorGenerations" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.10} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-navy-700" />

                  <XAxis
                    dataKey="date"
                    stroke="#94A3B8"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    interval={tickInterval}
                    tickMargin={10}
                    tickFormatter={xTickFormatter}
                    minTickGap={12}
                  />

                  <YAxis
                    stroke="#94A3B8"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={yTickFormatter}
                    width={40}
                  />

                  <Tooltip
                    cursor={{ stroke: activeColor, strokeWidth: 1.5 }}
                    content={<CustomTooltip activeMetric={metric} />}
                    wrapperStyle={{ outline: 'none' }}
                  />

                  {activeMetric === 'users' && (
                    <Area
                      type="monotone"
                      dataKey="users"
                      stroke="#06c4f9"
                      strokeWidth={3}
                      fill="url(#colorUsers)"
                      isAnimationActive
                      animationDuration={900}
                      animationEasing="ease-out"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#06c4f9', strokeWidth: 3, fill: 'white', filter: 'url(#glow)' }}
                    />
                  )}

                  {activeMetric === 'videos' && (
                    <Area
                      type="monotone"
                      dataKey="videos"
                      stroke="#10B981"
                      strokeWidth={3}
                      fill="url(#colorVideos)"
                      isAnimationActive
                      animationDuration={900}
                      animationEasing="ease-out"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#10B981', strokeWidth: 3, fill: 'white', filter: 'url(#glow)' }}
                    />
                  )}

                  {activeMetric === 'generations' && (
                    <Area
                      type="monotone"
                      dataKey="generations"
                      stroke="#F59E0B"
                      strokeWidth={3}
                      fill="url(#colorGenerations)"
                      isAnimationActive
                      animationDuration={900}
                      animationEasing="ease-out"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#F59E0B', strokeWidth: 3, fill: 'white', filter: 'url(#glow)' }}
                    />
                  )}

                  {activeMetric === 'revenue' && (
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#EF4444"
                      strokeWidth={3}
                      fill="url(#colorRevenue)"
                      isAnimationActive
                      animationDuration={900}
                      animationEasing="ease-out"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#EF4444', strokeWidth: 3, fill: 'white', filter: 'url(#glow)' }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
});

export default memo(AnalyticsGraph);
