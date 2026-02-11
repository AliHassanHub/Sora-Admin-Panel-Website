import type { SearchResult } from '../types';

export type SearchCategory = 'Users' | 'Videos' | 'Payments' | 'Generations';

export type CategorizedResult = SearchResult & {
  category: SearchCategory;
  icon: 'user' | 'video' | 'payment' | 'generation';
};

// Keep this intentionally lightweight and local (simulates a backend index)
export const searchIndex: CategorizedResult[] = [
  {
    type: 'user',
    id: 'u1',
    title: 'alex.smith@example.com',
    subtitle: 'Active user',
    category: 'Users',
    icon: 'user',
  },
  {
    type: 'user',
    id: 'u2',
    title: 'sarah.jones@example.com',
    subtitle: 'Active user',
    category: 'Users',
    icon: 'user',
  },
  {
    type: 'user',
    id: 'u3',
    title: 'mike.ross@law.com',
    subtitle: 'Blocked user',
    category: 'Users',
    icon: 'user',
  },
  {
    type: 'video',
    id: 'v1',
    title: 'Mountain Sunrise Drone.mp4',
    subtitle: 'Video • v1',
    category: 'Videos',
    icon: 'video',
  },
  {
    type: 'video',
    id: 'v3',
    title: 'Ocean Waves Slowmo.mp4',
    subtitle: 'Video • v3',
    category: 'Videos',
    icon: 'video',
  },
  {
    type: 'payment',
    id: 'p1',
    title: 'Payment #p1',
    subtitle: 'alex.smith@example.com',
    category: 'Payments',
    icon: 'payment',
  },
  {
    type: 'payment',
    id: 'p6',
    title: 'Payment #p6',
    subtitle: 'bruce.wayne@waynecorp.com',
    category: 'Payments',
    icon: 'payment',
  },
  {
    type: 'generation',
    id: 'gen_182341',
    title: 'Generation gen_182341',
    subtitle: 'user21@example.com',
    category: 'Generations',
    icon: 'generation',
  },
  {
    type: 'generation',
    id: 'gen_992104',
    title: 'Generation gen_992104',
    subtitle: 'user54@example.com',
    category: 'Generations',
    icon: 'generation',
  },
];

export const searchAll = (query: string, limit = 8): CategorizedResult[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = searchIndex
    .map((r) => {
      const hay = `${r.title} ${r.subtitle} ${r.id}`.toLowerCase();
      const idx = hay.indexOf(q);
      const score = idx === -1 ? -1 : idx;
      return { r, score };
    })
    .filter((x) => x.score !== -1)
    .sort((a, b) => a.score - b.score);

  return scored.slice(0, limit).map((x) => x.r);
};

export const groupByCategory = (results: CategorizedResult[]) => {
  const groups: Record<SearchCategory, CategorizedResult[]> = {
    Users: [],
    Videos: [],
    Payments: [],
    Generations: [],
  };

  for (const r of results) groups[r.category].push(r);
  return groups;
};

export const routeForResult = (r: CategorizedResult) => {
  // Match existing app routes
  if (r.type === 'user') return '/users';
  if (r.type === 'video') return '/videos';
  if (r.type === 'payment') return '/payments';
  // No generations page in this codebase yet
  return '/videos';
};
