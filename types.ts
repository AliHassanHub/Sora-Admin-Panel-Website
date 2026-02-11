
export interface VideoMetadata {
  resolution: string;
  bitrate: string;
  fps: number;
}

export interface Video {
  id: string;
  name: string;
  durationSeconds: number;
  thumbnail: string;
  status: 'completed' | 'processing';
  progress?: number;
  createdAt: string;
  createdBy: string;
  metadata: VideoMetadata;
}

export interface User {
  id: string;
  email: string;
  avatar?: string;
  status: 'active' | 'blocked';
  totalVideos: number;
  createdAt: string;
  isPremium: boolean;
  role: 'user' | 'admin';
  lastLogin?: string;
  storageUsed: number; // in GB
}

export interface Payment {
  id: string;
  userEmail: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
}

export interface Settings {
  currency: string;
  pricePerSecond: number;
  maxVideoLength: number;
  theme: 'dark' | 'light';
}

export type SearchResult = {
  type: 'video' | 'user' | 'payment' | 'generation';
  id: string;
  title: string;
  subtitle: string;
};
