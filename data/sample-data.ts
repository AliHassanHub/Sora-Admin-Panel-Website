
import { Video, User, Payment } from '../types';

export const sampleVideos: Video[] = [
  {
    id: 'v1',
    name: 'Mountain Sunrise Drone.mp4',
    durationSeconds: 45,
    thumbnail: 'https://picsum.photos/seed/v1/400/225',
    status: 'completed',
    createdAt: '2023-11-20T10:00:00Z',
    // Added missing createdBy property
    createdBy: 'u1',
    metadata: { resolution: '4K', bitrate: '60Mbps', fps: 60 }
  },
  {
    id: 'v2',
    name: 'City Streets Night.mp4',
    durationSeconds: 30,
    thumbnail: 'https://picsum.photos/seed/v2/400/225',
    status: 'completed',
    createdAt: '2023-11-21T14:30:00Z',
    // Added missing createdBy property
    createdBy: 'u2',
    metadata: { resolution: '1080p', bitrate: '20Mbps', fps: 30 }
  },
  {
    id: 'v3',
    name: 'Ocean Waves Slowmo.mp4',
    durationSeconds: 120,
    thumbnail: 'https://picsum.photos/seed/v3/400/225',
    status: 'processing',
    createdAt: '2023-11-22T09:15:00Z',
    // Added missing createdBy property
    createdBy: 'u3',
    metadata: { resolution: '4K', bitrate: '80Mbps', fps: 120 }
  },
  {
    id: 'v4',
    name: 'Cyberpunk Aesthetic.mp4',
    durationSeconds: 15,
    thumbnail: 'https://picsum.photos/seed/v4/400/225',
    status: 'completed',
    createdAt: '2023-11-22T11:45:00Z',
    // Added missing createdBy property
    createdBy: 'u4',
    metadata: { resolution: '1080p', bitrate: '15Mbps', fps: 24 }
  },
  {
    id: 'v5',
    name: 'Forest Rain Ambience.mp4',
    durationSeconds: 60,
    thumbnail: 'https://picsum.photos/seed/v5/400/225',
    status: 'completed',
    createdAt: '2023-11-23T16:20:00Z',
    // Added missing createdBy property
    createdBy: 'u1',
    metadata: { resolution: '1440p', bitrate: '40Mbps', fps: 60 }
  },
  {
    id: 'v6',
    name: 'Desert Dunes Flyover.mp4',
    durationSeconds: 300,
    thumbnail: 'https://picsum.photos/seed/v6/400/225',
    status: 'processing',
    createdAt: '2023-11-24T08:00:00Z',
    // Added missing createdBy property
    createdBy: 'u2',
    metadata: { resolution: '4K', bitrate: '100Mbps', fps: 60 }
  },
  {
    id: 'v7',
    name: 'Macro Flower Bloom.mp4',
    durationSeconds: 10,
    thumbnail: 'https://picsum.photos/seed/v7/400/225',
    status: 'completed',
    createdAt: '2023-11-24T12:00:00Z',
    // Added missing createdBy property
    createdBy: 'u4',
    metadata: { resolution: '1080p', bitrate: '10Mbps', fps: 30 }
  },
  {
    id: 'v8',
    name: 'Architecture Geometry.mp4',
    durationSeconds: 50,
    thumbnail: 'https://picsum.photos/seed/v8/400/225',
    status: 'completed',
    createdAt: '2023-11-25T14:10:00Z',
    // Added missing createdBy property
    createdBy: 'u6',
    metadata: { resolution: '4K', bitrate: '55Mbps', fps: 60 }
  },
  {
    id: 'v9',
    name: 'Abstract Particles.mp4',
    durationSeconds: 20,
    thumbnail: 'https://picsum.photos/seed/v9/400/225',
    status: 'completed',
    createdAt: '2023-11-25T18:50:00Z',
    // Added missing createdBy property
    createdBy: 'u7',
    metadata: { resolution: '1080p', bitrate: '12Mbps', fps: 24 }
  },
  {
    id: 'v10',
    name: 'Snowy Peak Vista.mp4',
    durationSeconds: 180,
    thumbnail: 'https://picsum.photos/seed/v10/400/225',
    status: 'completed',
    createdAt: '2023-11-26T10:30:00Z',
    // Added missing createdBy property
    createdBy: 'u6',
    metadata: { resolution: '4K', bitrate: '65Mbps', fps: 60 }
  },
  {
    id: 'v11',
    name: 'Retro Car Drive.mp4',
    durationSeconds: 35,
    thumbnail: 'https://picsum.photos/seed/v11/400/225',
    status: 'processing',
    createdAt: '2023-11-26T15:20:00Z',
    // Added missing createdBy property
    createdBy: 'u1',
    metadata: { resolution: '1080p', bitrate: '18Mbps', fps: 30 }
  },
  {
    id: 'v12',
    name: 'Undersea Coral Reef.mp4',
    durationSeconds: 90,
    thumbnail: 'https://picsum.photos/seed/v12/400/225',
    status: 'completed',
    createdAt: '2023-11-27T11:00:00Z',
    // Added missing createdBy property
    createdBy: 'u2',
    metadata: { resolution: '1080p', bitrate: '25Mbps', fps: 60 }
  }
];

export const sampleUsers: User[] = [
  { id: 'u1', email: 'alex.smith@example.com', status: 'active', totalVideos: 24, createdAt: '2023-01-12T08:00:00Z', isPremium: true, role: 'user', lastLogin: '2023-11-28T10:00:00Z', storageUsed: 2.5 },
  { id: 'u2', email: 'sarah.jones@example.com', status: 'active', totalVideos: 12, createdAt: '2023-02-15T11:30:00Z', isPremium: false, role: 'user', lastLogin: '2023-11-27T14:30:00Z', storageUsed: 0.8 },
  { id: 'u3', email: 'mike.ross@law.com', status: 'blocked', totalVideos: 5, createdAt: '2023-03-10T14:20:00Z', isPremium: false, role: 'user', lastLogin: '2023-11-20T09:15:00Z', storageUsed: 0.2 },
  { id: 'u4', email: 'emma.watson@cinema.co', status: 'active', totalVideos: 45, createdAt: '2023-04-20T10:15:00Z', isPremium: true, role: 'user', lastLogin: '2023-11-29T16:45:00Z', storageUsed: 5.1 },
  { id: 'u5', email: 'james.bond@mi6.uk', status: 'active', totalVideos: 0, createdAt: '2023-05-05T16:00:00Z', isPremium: false, role: 'admin', lastLogin: '2023-11-30T08:00:00Z', storageUsed: 0 },
  { id: 'u6', email: 'clark.kent@dailyplanet.com', status: 'active', totalVideos: 89, createdAt: '2023-06-18T09:45:00Z', isPremium: true, role: 'user', lastLogin: '2023-11-29T12:30:00Z', storageUsed: 12.7 },
  { id: 'u7', email: 'bruce.wayne@waynecorp.com', status: 'active', totalVideos: 132, createdAt: '2023-07-22T21:00:00Z', isPremium: true, role: 'user', lastLogin: '2023-11-30T19:20:00Z', storageUsed: 18.9 },
  { id: 'u8', email: 'diana.prince@themiscira.gov', status: 'blocked', totalVideos: 3, createdAt: '2023-08-30T13:10:00Z', isPremium: false, role: 'user', lastLogin: '2023-11-25T11:10:00Z', storageUsed: 0.1 }
];

export const samplePayments: Payment[] = [
  { id: 'p1', userEmail: 'alex.smith@example.com', amount: 49.99, date: '2023-11-01T10:00:00Z', status: 'paid' },
  { id: 'p2', userEmail: 'sarah.jones@example.com', amount: 19.99, date: '2023-11-03T14:30:00Z', status: 'paid' },
  { id: 'p3', userEmail: 'emma.watson@cinema.co', amount: 99.99, date: '2023-11-05T09:15:00Z', status: 'paid' },
  { id: 'p4', userEmail: 'mike.ross@law.com', amount: 25.00, date: '2023-11-08T11:45:00Z', status: 'failed' },
  { id: 'p5', userEmail: 'clark.kent@dailyplanet.com', amount: 149.99, date: '2023-11-10T16:20:00Z', status: 'paid' },
  { id: 'p6', userEmail: 'bruce.wayne@waynecorp.com', amount: 999.99, date: '2023-11-12T08:00:00Z', status: 'paid' },
  { id: 'p7', userEmail: 'james.bond@mi6.uk', amount: 9.99, date: '2023-11-15T12:00:00Z', status: 'pending' },
  { id: 'p8', userEmail: 'alex.smith@example.com', amount: 49.99, date: '2023-11-18T14:10:00Z', status: 'paid' },
  { id: 'p9', userEmail: 'sarah.jones@example.com', amount: 19.99, date: '2023-11-20T18:50:00Z', status: 'paid' },
  { id: 'p10', userEmail: 'emma.watson@cinema.co', amount: 99.99, date: '2023-11-25T10:30:00Z', status: 'paid' }
];

export const generationsData = [
  { name: 'W1', value: 400 },
  { name: 'W2', value: 300 },
  { name: 'W3', value: 600 },
  { name: 'W4', value: 800 },
  { name: 'W5', value: 500 },
  { name: 'W6', value: 900 },
  { name: 'W7', value: 1100 },
  { name: 'W8', value: 950 },
  { name: 'W9', value: 1300 },
  { name: 'W10', value: 1500 },
  { name: 'W11', value: 1400 },
  { name: 'W12', value: 1700 },
];
