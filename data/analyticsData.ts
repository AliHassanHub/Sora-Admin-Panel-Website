export type AnalyticsPoint = {
  date: string; // ISO
  users: number;
  videos: number;
  generations: number;
  revenue: number;
};

export type AnalyticsRange = '24h' | '7d' | '30d' | '3m' | '12m';

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

const mulberry32 = (seed: number) => {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const startOfHour = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), 0, 0, 0);
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);

const addHours = (d: Date, h: number) => new Date(d.getTime() + h * 60 * 60 * 1000);
const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 24 * 60 * 60 * 1000);

const round2 = (n: number) => Math.round(n * 100) / 100;

const makeSeries = (opts: {
  points: number;
  step: (i: number) => Date;
  seed: number;
  baseline: {
    users: number;
    videos: number;
    generations: number;
    revenue: number;
  };
  trendPerPoint: {
    users: number;
    videos: number;
    generations: number;
    revenue: number;
  };
  noise: {
    users: number;
    videos: number;
    generations: number;
    revenue: number;
  };
}) => {
  const rand = mulberry32(opts.seed);

  const data: AnalyticsPoint[] = [];

  let u = opts.baseline.users;
  let v = opts.baseline.videos;
  let g = opts.baseline.generations;
  let r = opts.baseline.revenue;

  for (let i = 0; i < opts.points; i++) {
    // Smooth random walk with small occasional dips
    const dip = rand() < 0.08 ? -1 : 1;

    u = clamp(u + opts.trendPerPoint.users + (rand() - 0.5) * opts.noise.users * dip, 0, 10_000_000);
    v = clamp(v + opts.trendPerPoint.videos + (rand() - 0.5) * opts.noise.videos * dip, 0, 10_000_000);
    g = clamp(g + opts.trendPerPoint.generations + (rand() - 0.5) * opts.noise.generations * dip, 0, 10_000_000);
    r = clamp(r + opts.trendPerPoint.revenue + (rand() - 0.5) * opts.noise.revenue * dip, 0, 10_000_000);

    data.push({
      date: opts.step(i).toISOString(),
      users: Math.round(u),
      videos: Math.round(v),
      generations: Math.round(g),
      revenue: round2(r)
    });
  }

  // Ensure chronological sort
  data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return data;
};

const now = () => new Date();

export const analyticsData = {
  daily: (() => {
    // 24 hours: hourly points
    const end = startOfHour(now());
    const start = addHours(end, -23);
    return makeSeries({
      points: 24,
      seed: 42,
      step: (i) => addHours(start, i),
      baseline: { users: 12000, videos: 3200, generations: 38000, revenue: 2400 },
      trendPerPoint: { users: 18, videos: 6, generations: 120, revenue: 12 },
      noise: { users: 40, videos: 18, generations: 300, revenue: 50 }
    });
  })(),

  weekly: (() => {
    // 7 days: daily points
    const end = startOfDay(now());
    const start = addDays(end, -6);
    return makeSeries({
      points: 7,
      seed: 43,
      step: (i) => addDays(start, i),
      baseline: { users: 11800, videos: 3150, generations: 36500, revenue: 2250 },
      trendPerPoint: { users: 110, videos: 35, generations: 900, revenue: 140 },
      noise: { users: 180, videos: 90, generations: 1600, revenue: 260 }
    });
  })(),

  monthly: (() => {
    // 30 days: daily points
    const end = startOfDay(now());
    const start = addDays(end, -29);
    return makeSeries({
      points: 30,
      seed: 44,
      step: (i) => addDays(start, i),
      baseline: { users: 9500, videos: 2400, generations: 28500, revenue: 1680 },
      trendPerPoint: { users: 95, videos: 24, generations: 780, revenue: 105 },
      noise: { users: 260, videos: 120, generations: 2100, revenue: 330 }
    });
  })(),

  yearly: (() => {
    // 12 months: monthly points
    const d = now();
    const end = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
    const start = new Date(end.getFullYear(), end.getMonth() - 11, 1, 0, 0, 0, 0);

    const addMonths = (dt: Date, months: number) => new Date(dt.getFullYear(), dt.getMonth() + months, 1, 0, 0, 0, 0);

    return makeSeries({
      points: 12,
      seed: 45,
      step: (i) => addMonths(start, i),
      baseline: { users: 3800, videos: 900, generations: 11000, revenue: 520 },
      trendPerPoint: { users: 780, videos: 160, generations: 4200, revenue: 680 },
      noise: { users: 680, videos: 160, generations: 2600, revenue: 520 }
    });
  })(),
};

export type FetchAnalyticsResult = {
  range: AnalyticsRange;
  points: AnalyticsPoint[];
};

const STORAGE_KEY_PREFIX = 'sora_analytics_v1';

const delay = (minMs = 300, maxMs = 900) =>
  new Promise<void>((resolve) => setTimeout(resolve, Math.floor(Math.random() * (maxMs - minMs)) + minMs));

export const fetchAnalytics = async (range: AnalyticsRange): Promise<FetchAnalyticsResult> => {
  await delay();

  // Simulate occasional empty state for UX validation (rare)
  const emptyRoll = Math.random();
  if (emptyRoll < 0.02) {
    return { range, points: [] };
  }

  const key = `${STORAGE_KEY_PREFIX}:${range}`;
  const stored = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
  if (stored) {
    try {
      return { range, points: JSON.parse(stored) } as FetchAnalyticsResult;
    } catch {
      // ignore and regenerate
    }
  }

  let points: AnalyticsPoint[];
  switch (range) {
    case '24h':
      points = analyticsData.daily;
      break;
    case '7d':
      points = analyticsData.weekly;
      break;
    case '30d':
      points = analyticsData.monthly;
      break;
    case '12m':
      points = analyticsData.yearly;
      break;
    case '3m': {
      // 3 months should NOT be daily. Use weekly buckets (~13 points).
      const end = startOfDay(now());
      const start = addDays(end, -7 * 12);

      const weeklyBuckets = makeSeries({
        points: 13,
        seed: 46,
        step: (i) => addDays(start, i * 7),
        baseline: { users: 7200, videos: 1700, generations: 21000, revenue: 980 },
        trendPerPoint: { users: 220, videos: 55, generations: 1800, revenue: 240 },
        noise: { users: 520, videos: 180, generations: 3800, revenue: 520 }
      });
      points = weeklyBuckets;
      break;
    }
    default:
      points = analyticsData.monthly;
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(points));
  }

  return { range, points };
};
