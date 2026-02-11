import type { Payment, User, Video } from '../types';

export type StatKey = 'users' | 'videos' | 'generations' | 'revenue';

export type TrendPoint = {
  date: string; // ISO
  value: number;
};

export type SummaryItem = {
  label: string;
  value: string | number;
};

export type DrawerAction = {
  label: string;
  kind: 'primary' | 'secondary';
  href?: string;
  onClickToastMessage?: string;
};

export type DrawerSection = {
  title: string;
  summary: SummaryItem[];
  chart: {
    subtitle: string;
    points: TrendPoint[];
    yFormat: 'number' | 'currency' | 'compact';
  };
};

export type DrawerPayload = {
  title: string;
  tooltip: string;
  summary: SummaryItem[];
  chart: DrawerSection['chart'];
  actions: DrawerAction[];
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 24 * 60 * 60 * 1000);

const mulberry32 = (seed: number) => {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const makeLast7Days = (seed: number, base: number, step: number, noise: number) => {
  const rand = mulberry32(seed);
  const end = startOfDay(new Date());
  const start = addDays(end, -6);
  const pts: TrendPoint[] = [];
  let v = base;
  for (let i = 0; i < 7; i++) {
    v = Math.max(0, v + step + (rand() - 0.5) * noise);
    pts.push({ date: addDays(start, i).toISOString(), value: Math.round(v) });
  }
  return pts;
};

export const deriveUserSummary = (users: User[]) => {
  const total = users.length;
  const active = users.filter((u) => u.status === 'active').length;
  const blocked = users.filter((u) => u.status === 'blocked').length;

  // For realism without a full event stream: infer from join dates.
  const now = new Date();
  const startToday = startOfDay(now);
  const startWeek = addDays(startToday, -6);
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  const created = (iso: string) => new Date(iso);
  const newToday = users.filter((u) => created(u.createdAt) >= startToday).length;
  const newWeek = users.filter((u) => created(u.createdAt) >= startWeek).length;
  const newMonth = users.filter((u) => created(u.createdAt) >= startMonth).length;

  return { total, active, blocked, newToday, newWeek, newMonth };
};

export const deriveVideoSummary = (videos: Video[]) => {
  const total = videos.length;
  const completed = videos.filter((v) => v.status === 'completed').length;
  const processing = videos.filter((v) => v.status === 'processing').length;
  const failed = 0;
  return { total, completed, processing, failed };
};

export const deriveRevenueSummary = (payments: Payment[]) => {
  // Use payments where status is paid to infer totals
  const paid = payments.filter((p) => p.status === 'paid');
  const total = paid.reduce((s, p) => s + p.amount, 0);

  const now = new Date();
  const startToday = startOfDay(now);
  const startWeek = addDays(startToday, -6);
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  const revenueToday = paid.filter((p) => new Date(p.date) >= startToday).reduce((s, p) => s + p.amount, 0);
  const revenueWeek = paid.filter((p) => new Date(p.date) >= startWeek).reduce((s, p) => s + p.amount, 0);
  const revenueMonth = paid.filter((p) => new Date(p.date) >= startMonth).reduce((s, p) => s + p.amount, 0);

  return { total, revenueToday, revenueWeek, revenueMonth };
};

export const getStatDrawerPayload = (key: StatKey, input: {
  users: User[];
  videos: Video[];
  payments: Payment[];
}): DrawerPayload => {
  const { users, videos, payments } = input;

  switch (key) {
    case 'users': {
      const s = deriveUserSummary(users);
      return {
        title: 'User Analytics',
        tooltip: 'Total registered users and growth analytics',
        summary: [
          { label: 'Total Users', value: s.total },
          { label: 'Active Users', value: s.active },
          { label: 'Blocked Users', value: s.blocked },
          { label: 'New Users Today', value: s.newToday },
          { label: 'New Users This Week', value: s.newWeek },
          { label: 'New Users This Month', value: s.newMonth },
        ],
        chart: {
          subtitle: 'User registrations over the last 7 days',
          points: makeLast7Days(100, Math.max(1, Math.floor(s.total / 2)), 1, 2),
          yFormat: 'number',
        },
        actions: [
          { label: 'View All Users', kind: 'primary', href: '/users' },
          { label: 'Export Users', kind: 'secondary', onClickToastMessage: 'Preparing users export…' },
        ],
      };
    }

    case 'videos': {
      const s = deriveVideoSummary(videos);
      return {
        title: 'Video Analytics',
        tooltip: 'Video volume and processing health',
        summary: [
          { label: 'Total Videos', value: s.total },
          { label: 'Completed Videos', value: s.completed },
          { label: 'Processing Videos', value: s.processing },
          { label: 'Failed Videos', value: s.failed },
        ],
        chart: {
          subtitle: 'Videos generated over the last 7 days',
          points: makeLast7Days(200, Math.max(1, Math.floor(s.total / 3)), 1, 2),
          yFormat: 'number',
        },
        actions: [
          { label: 'View All Videos', kind: 'primary', href: '/videos' },
          { label: 'Export Videos', kind: 'secondary', onClickToastMessage: 'Preparing videos export…' },
        ],
      };
    }

    case 'generations': {
      // Your dashboard card is a compact KPI; keep it consistent.
      return {
        title: 'Generation Analytics',
        tooltip: 'Generation activity volume and usage patterns',
        summary: [
          { label: 'Total Generations', value: '45.9k' },
          { label: 'Generations Today', value: '1.2k' },
          { label: 'Generations This Week', value: '5.6k' },
          { label: 'Generations This Month', value: '18.3k' },
        ],
        chart: {
          subtitle: 'Generation activity over the last 7 days',
          points: makeLast7Days(300, 980, 90, 180),
          yFormat: 'compact',
        },
        actions: [
          { label: 'View All Generations', kind: 'primary', href: '/videos' },
          { label: 'Export Data', kind: 'secondary', onClickToastMessage: 'Preparing generations export…' },
        ],
      };
    }

    case 'revenue': {
      const s = deriveRevenueSummary(payments);
      return {
        title: 'Revenue Analytics',
        tooltip: 'Revenue totals and billing trends',
        summary: [
          { label: 'Total Revenue', value: '€12.8k' },
          { label: 'Revenue Today', value: '€320' },
          { label: 'Revenue This Week', value: '€1.8k' },
          { label: 'Revenue This Month', value: '€6.2k' },
        ],
        chart: {
          subtitle: 'Revenue trend over the last 7 days',
          points: makeLast7Days(400, Math.max(30, Math.floor(s.total / 10)), 25, 40),
          yFormat: 'currency',
        },
        actions: [
          { label: 'View All Payments', kind: 'primary', href: '/payments' },
          { label: 'Export Revenue Data', kind: 'secondary', onClickToastMessage: 'Preparing revenue export…' },
        ],
      };
    }

    default:
      return {
        title: 'Analytics',
        tooltip: 'Analytics summary',
        summary: [],
        chart: { subtitle: '', points: [], yFormat: 'number' },
        actions: [],
      };
  }
};

export const getRecentUsers = (users: User[], limit = 5) => {
  return [...users]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

export const getRecentVideos = (videos: Video[], users: User[], limit = 5) => {
  const userById = new Map(users.map((u) => [u.id, u] as const));
  return [...videos]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)
    .map((v) => ({
      ...v,
      createdByEmail: userById.get(v.createdBy)?.email ?? 'Unknown',
    }));
};

export const getRecentPayments = (payments: Payment[], limit = 5) => {
  return [...payments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
};

export type RecentGeneration = {
  id: string;
  userEmail: string;
  date: string;
  status: 'completed' | 'processing' | 'failed';
};

export const getRecentGenerations = (limit = 6): RecentGeneration[] => {
  const rand = mulberry32(900);
  const statuses: RecentGeneration['status'][] = ['completed', 'completed', 'completed', 'processing', 'failed'];
  const base = startOfDay(new Date());

  return Array.from({ length: limit }).map((_, i) => {
    const dayOffset = Math.floor(rand() * 6);
    const id = `gen_${Math.floor(rand() * 1_000_000).toString().padStart(6, '0')}`;
    const email = `user${Math.floor(rand() * 90) + 10}@example.com`;
    return {
      id,
      userEmail: email,
      date: addDays(base, -dayOffset).toISOString(),
      status: statuses[Math.floor(rand() * statuses.length)],
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
