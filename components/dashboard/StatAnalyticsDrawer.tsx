import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import Skeleton from '../ui/Skeleton';
import type { Payment, User, Video } from '../../types';
import {
  type StatKey,
  getRecentGenerations,
  getRecentPayments,
  getRecentUsers,
  getRecentVideos,
  getStatDrawerPayload,
} from '../../data/statDrawerData';

type Props = {
  open: boolean;
  statKey: StatKey | null;
  users: User[];
  videos: Video[];
  payments: Payment[];
  onClose: () => void;
  onNavigate: (href: string) => void;
  onToast?: (message: string, type?: any, opts?: any) => void;
};

const formatXAxis = (iso: string) => {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(d);
};

const formatCompact = (value: number) => {
  const abs = Math.abs(value);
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

const DrawerChartTooltip = memo(function DrawerChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.value;

  return (
    <div className="bg-white dark:bg-navy-800 rounded-2xl shadow-2xl px-3.5 py-2.5 border border-gray-100 dark:border-navy-700">
      <div className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-muted mb-1">
        {label}
      </div>
      <div className="text-sm font-extrabold text-gray-900 dark:text-white">{formatCompact(Number(v))}</div>
    </div>
  );
});

const StatAnalyticsDrawer: React.FC<Props> = ({
  open,
  statKey,
  users,
  videos,
  payments,
  onClose,
  onNavigate,
  onToast,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [isLoading, setIsLoading] = useState(false);

  const payload = useMemo(() => {
    if (!statKey) return null;
    return getStatDrawerPayload(statKey, { users, videos, payments });
  }, [payments, statKey, users, videos]);

  const recentUsers = useMemo(() => getRecentUsers(users, 5), [users]);
  const recentVideos = useMemo(() => getRecentVideos(videos, users, 5), [videos, users]);
  const recentPayments = useMemo(() => getRecentPayments(payments, 5), [payments]);
  const recentGenerations = useMemo(() => getRecentGenerations(6), []);

  useEffect(() => {
    if (!open) return;

    setIsLoading(true);
    const t = window.setTimeout(() => setIsLoading(false), 450);
    return () => window.clearTimeout(t);
  }, [open, statKey]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => closeButtonRef.current?.focus(), 0);
  }, [open]);

  const onOverlayMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    // close only when clicking on overlay itself
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  const yTickFormatter = useCallback((v: any) => {
    if (!payload) return '';
    const n = typeof v === 'number' ? v : Number(v);
    if (Number.isNaN(n)) return '';

    if (payload.chart.yFormat === 'currency') return formatCurrencyCompact(n);
    if (payload.chart.yFormat === 'compact') return formatCompact(n);
    return formatCompact(n);
  }, [payload]);

  const chartColor = useMemo(() => {
    if (!statKey) return '#06c4f9';
    if (statKey === 'users') return '#06c4f9';
    if (statKey === 'videos') return '#10B981';
    if (statKey === 'generations') return '#F59E0B';
    return '#EF4444';
  }, [statKey]);

  const showEmpty = !isLoading && payload && payload.chart.points.length === 0;

  return (
    <AnimatePresence>
      {open && statKey && (
        <div className="fixed inset-0 z-[150] flex justify-end" onMouseDown={onOverlayMouseDown}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/10 backdrop-blur-sm"
          />

          <motion.div
            ref={drawerRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="relative w-full max-w-lg h-full bg-white dark:bg-navy-800 border-l border-gray-200 dark:border-navy-700 shadow-2xl overflow-hidden flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label={payload?.title ?? 'Analytics Drawer'}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="p-8 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between bg-gray-50/50 dark:bg-navy-900/30">
              <div>
                <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">{payload?.title}</h3>
                <p className="text-sm text-gray-400 dark:text-muted">{payload?.chart.subtitle}</p>
              </div>
              <button
                ref={closeButtonRef}
                onClick={onClose}
                className="p-2.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-navy-700 rounded-xl transition-all shadow-sm active:scale-90"
                aria-label="Close drawer"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 p-8 overflow-y-auto space-y-8">
              {isLoading ? (
                <div className="space-y-6">
                  <Skeleton className="h-24 w-full rounded-3xl" />
                  <Skeleton className="h-64 w-full rounded-3xl" />
                  <Skeleton className="h-40 w-full rounded-3xl" />
                </div>
              ) : !payload ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="text-sm font-bold text-gray-400 dark:text-muted">No data available</div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    {payload.summary.map((m) => (
                      <div key={m.label} className="p-5 bg-gray-50 dark:bg-navy-900/50 rounded-3xl border border-gray-100 dark:border-navy-700">
                        <p className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest mb-1">{m.label}</p>
                        <p className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">{m.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-6 bg-white dark:bg-navy-800 rounded-3xl border border-gray-200 dark:border-navy-700 shadow-sm">
                    <div className="h-[220px] w-full">
                      {showEmpty ? (
                        <div className="h-full w-full flex items-center justify-center">
                          <div className="text-sm font-bold text-gray-400 dark:text-muted">No data available</div>
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={payload.chart.points} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="drawerGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={chartColor} stopOpacity={0.14} />
                                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-navy-700" />
                            <XAxis dataKey="date" tickFormatter={(v) => formatXAxis(String(v))} stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis tickFormatter={yTickFormatter} stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} width={42} />
                            <Tooltip content={<DrawerChartTooltip />} />
                            <Area type="monotone" dataKey="value" stroke={chartColor} strokeWidth={3} fill="url(#drawerGradient)" dot={false} isAnimationActive animationDuration={900} animationEasing="ease-out" />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  <div className="p-6 bg-gray-50 dark:bg-navy-900/40 rounded-3xl border border-gray-100 dark:border-navy-700">
                    <p className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest mb-4">Recent Activity</p>

                    {statKey === 'users' && (
                      <div className="space-y-3">
                        {recentUsers.length === 0 ? (
                          <div className="text-sm font-bold text-gray-400 dark:text-muted">No data available</div>
                        ) : (
                          recentUsers.map((u) => (
                            <div key={u.id} className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900 dark:text-white">{u.email}</span>
                                <span className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest">Joined {new Date(u.createdAt).toLocaleDateString()}</span>
                              </div>
                              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-widest ${u.status === 'active' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>{u.status}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {statKey === 'videos' && (
                      <div className="space-y-3">
                        {recentVideos.length === 0 ? (
                          <div className="text-sm font-bold text-gray-400 dark:text-muted">No data available</div>
                        ) : (
                          recentVideos.map((v) => (
                            <div key={v.id} className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{v.name}</span>
                                <span className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest">{v.createdByEmail} • {new Date(v.createdAt).toLocaleDateString()}</span>
                              </div>
                              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-widest ${v.status === 'completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>{v.status}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {statKey === 'generations' && (
                      <div className="space-y-3">
                        {recentGenerations.length === 0 ? (
                          <div className="text-sm font-bold text-gray-400 dark:text-muted">No data available</div>
                        ) : (
                          recentGenerations.map((g) => (
                            <div key={g.id} className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900 dark:text-white font-mono">{g.id}</span>
                                <span className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest">{g.userEmail} • {new Date(g.date).toLocaleDateString()}</span>
                              </div>
                              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-widest ${g.status === 'completed' ? 'bg-success/10 text-success' : g.status === 'processing' ? 'bg-primary/10 text-primary' : 'bg-danger/10 text-danger'}`}>{g.status}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {statKey === 'revenue' && (
                      <div className="space-y-3">
                        {recentPayments.length === 0 ? (
                          <div className="text-sm font-bold text-gray-400 dark:text-muted">No data available</div>
                        ) : (
                          recentPayments.map((p) => (
                            <div key={p.id} className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900 dark:text-white">{p.userEmail}</span>
                                <span className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest">{new Date(p.date).toLocaleDateString()} • {p.status}</span>
                              </div>
                              <span className="text-sm font-extrabold text-gray-900 dark:text-white">€{p.amount.toFixed(2)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="p-8 bg-gray-50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 flex gap-4">
              {payload ? (
                <>
                  {payload.actions.map((a) => (
                    <button
                      key={a.label}
                      onClick={() => {
                        if (a.href) onNavigate(a.href);
                        if (a.onClickToastMessage) onToast?.(a.onClickToastMessage, 'info');
                      }}
                      className={a.kind === 'primary'
                        ? 'flex-1 py-4 bg-primary text-white text-xs font-bold rounded-2xl shadow-xl shadow-primary/20 hover:bg-primary-600 transition-all active:scale-95'
                        : 'flex-1 py-4 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 text-gray-700 dark:text-white text-xs font-bold rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95'
                      }
                    >
                      {a.kind === 'secondary' ? (
                        <span className="inline-flex items-center justify-center gap-2"><Download size={14} className="text-primary" /> {a.label}</span>
                      ) : a.label}
                    </button>
                  ))}
                </>
              ) : (
                <button onClick={onClose} className="flex-1 py-4 bg-primary text-white text-xs font-bold rounded-2xl shadow-xl shadow-primary/20 hover:bg-indigo-600 transition-all active:scale-95">Dismiss</button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default memo(StatAnalyticsDrawer);
