import { Video, User, Payment, Settings } from '../types';
import { sampleVideos, sampleUsers, samplePayments } from '../data/sample-data';

const LATENCY_MIN = 200;
const LATENCY_MAX = 700;

const simulateNetworkDelay = (): Promise<void> => 
  new Promise(resolve => 
    setTimeout(
      resolve, 
      Math.floor(Math.random() * (LATENCY_MAX - LATENCY_MIN)) + LATENCY_MIN
    )
  );

const STORAGE_KEYS = {
  VIDEOS: 'sora_videos',
  USERS: 'sora_users',
  PAYMENTS: 'sora_payments',
  SETTINGS: 'sora_settings',
  API_KEY: 'sora_api_key'
} as const;

const DEFAULT_SETTINGS: Settings = {
  currency: 'EUR',
  pricePerSecond: 0.05,
  maxVideoLength: 300,
  theme: 'dark'
};

const getStoredData = <T,>(key: string, defaultData: T[]): T[] => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : defaultData;
    }
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error);
  }
  
  try {
    localStorage.setItem(key, JSON.stringify(defaultData));
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
  }
  
  return defaultData;
};

const saveToStorage = <T,>(key: string, data: T): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Error saving to localStorage key "${key}":`, error);
    return false;
  }
};

export const mockApi = {
  videos: {
    getAll: async (): Promise<Video[]> => {
      await simulateNetworkDelay();
      return getStoredData(STORAGE_KEYS.VIDEOS, sampleVideos);
    },

    getPaginated: async (options: { 
      page: number; 
      pageSize: number; 
      search?: string; 
      statusFilter?: string;
    }): Promise<{ data: Video[]; total: number }> => {
      await simulateNetworkDelay();
      
      const allVideos = getStoredData(STORAGE_KEYS.VIDEOS, sampleVideos);
      let filteredVideos = [...allVideos];

      if (options.search && options.search.trim()) {
        const searchLower = options.search.toLowerCase().trim();
        filteredVideos = filteredVideos.filter(video => 
          video.name.toLowerCase().includes(searchLower)
        );
      }

      if (options.statusFilter && options.statusFilter !== 'All') {
        const statusLower = options.statusFilter.toLowerCase();
        filteredVideos = filteredVideos.filter(video => 
          video.status === statusLower
        );
      }

      const total = filteredVideos.length;
      const startIndex = (options.page - 1) * options.pageSize;
      const endIndex = startIndex + options.pageSize;
      const paginatedData = filteredVideos.slice(startIndex, endIndex);

      return { data: paginatedData, total };
    },

    delete: async (id: string): Promise<void> => {
      await simulateNetworkDelay();
      
      const videos = getStoredData<Video>(STORAGE_KEYS.VIDEOS, sampleVideos);
      const updatedVideos = videos.filter(video => video.id !== id);
      
      const saveSuccess = saveToStorage(STORAGE_KEYS.VIDEOS, updatedVideos);
      if (!saveSuccess) {
        throw new Error('Failed to delete video from localStorage');
      }
    },

    restore: async (video: Video): Promise<void> => {
      await simulateNetworkDelay();
      
      const videos = getStoredData<Video>(STORAGE_KEYS.VIDEOS, sampleVideos);
      const updatedVideos = [...videos, video];
      
      const saveSuccess = saveToStorage(STORAGE_KEYS.VIDEOS, updatedVideos);
      if (!saveSuccess) {
        throw new Error('Failed to restore video to localStorage');
      }
    },

    updateStatus: async (ids: string[], status: Video['status']): Promise<void> => {
      await simulateNetworkDelay();
      
      const videos = getStoredData<Video>(STORAGE_KEYS.VIDEOS, sampleVideos);
      const updatedVideos = videos.map(video => {
        if (ids.includes(video.id)) {
          return {
            ...video,
            status,
            progress: status === 'completed' ? 100 : video.progress
          };
        }
        return video;
      });
      
      const saveSuccess = saveToStorage(STORAGE_KEYS.VIDEOS, updatedVideos);
      if (!saveSuccess) {
        throw new Error('Failed to update video status in localStorage');
      }
    }
  },

  users: {
    getAll: async (): Promise<User[]> => {
      await simulateNetworkDelay();
      return getStoredData(STORAGE_KEYS.USERS, sampleUsers);
    },

    getPaginated: async (options: { 
      page: number; 
      pageSize: number; 
      search?: string;
    }): Promise<{ data: User[]; total: number }> => {
      await simulateNetworkDelay();
      
      const allUsers = getStoredData(STORAGE_KEYS.USERS, sampleUsers);
      let filteredUsers = [...allUsers];

      if (options.search && options.search.trim()) {
        const searchLower = options.search.toLowerCase().trim();
        filteredUsers = filteredUsers.filter(user => 
          user.email.toLowerCase().includes(searchLower)
        );
      }

      const total = filteredUsers.length;
      const startIndex = (options.page - 1) * options.pageSize;
      const endIndex = startIndex + options.pageSize;
      const paginatedData = filteredUsers.slice(startIndex, endIndex);

      return { data: paginatedData, total };
    },

    toggleBlock: async (id: string): Promise<User> => {
      await simulateNetworkDelay();
      
      const users = getStoredData<User>(STORAGE_KEYS.USERS, sampleUsers);
      const userIndex = users.findIndex(user => user.id === id);
      
      if (userIndex === -1) {
        throw new Error(`User with id "${id}" not found`);
      }

      const currentUser = users[userIndex];
      const newStatus: 'active' | 'blocked' = currentUser.status === 'active' ? 'blocked' : 'active';
      const updatedUser = { ...currentUser, status: newStatus };
      
      const updatedUsers = users.map((user, index) => 
        index === userIndex ? updatedUser : user
      );
      
      const saveSuccess = saveToStorage(STORAGE_KEYS.USERS, updatedUsers);
      
      if (!saveSuccess) {
        throw new Error('Failed to update user status in localStorage');
      }
      
      return updatedUser;
    }
  },

  payments: {
    getAll: async (): Promise<Payment[]> => {
      await simulateNetworkDelay();
      return getStoredData(STORAGE_KEYS.PAYMENTS, samplePayments);
    },

    getPaginated: async (options: { 
      page: number; 
      pageSize: number; 
      search?: string; 
      statusFilter?: string; 
      dateRange?: { start: string; end: string };
    }): Promise<{ data: Payment[]; total: number }> => {
      await simulateNetworkDelay();
      
      const allPayments = getStoredData(STORAGE_KEYS.PAYMENTS, samplePayments);
      let filteredPayments = [...allPayments];

      if (options.search && options.search.trim()) {
        const searchLower = options.search.toLowerCase().trim();
        filteredPayments = filteredPayments.filter(payment => 
          payment.userEmail.toLowerCase().includes(searchLower)
        );
      }

      if (options.statusFilter && options.statusFilter !== 'All') {
        const statusLower = options.statusFilter.toLowerCase();
        filteredPayments = filteredPayments.filter(payment => 
          payment.status === statusLower
        );
      }

      if (options.dateRange) {
        if (options.dateRange.start) {
          const startDate = new Date(options.dateRange.start);
          filteredPayments = filteredPayments.filter(payment => 
            new Date(payment.date) >= startDate
          );
        }
        if (options.dateRange.end) {
          const endDate = new Date(options.dateRange.end);
          filteredPayments = filteredPayments.filter(payment => 
            new Date(payment.date) <= endDate
          );
        }
      }

      const total = filteredPayments.length;
      const startIndex = (options.page - 1) * options.pageSize;
      const endIndex = startIndex + options.pageSize;
      const paginatedData = filteredPayments.slice(startIndex, endIndex);

      return { data: paginatedData, total };
    },

    refund: async (id: string): Promise<void> => {
      await simulateNetworkDelay();
      
      const payments = getStoredData<Payment>(STORAGE_KEYS.PAYMENTS, samplePayments);
      const paymentIndex = payments.findIndex(payment => payment.id === id);
      
      if (paymentIndex === -1) {
        throw new Error(`Payment with id "${id}" not found`);
      }

      payments[paymentIndex] = {
        ...payments[paymentIndex],
        status: 'refunded'
      };
      
      const saveSuccess = saveToStorage(STORAGE_KEYS.PAYMENTS, payments);
      if (!saveSuccess) {
        throw new Error('Failed to refund payment in localStorage');
      }
    }
  },

  settings: {
    get: async (): Promise<Settings> => {
      await simulateNetworkDelay();
      
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        
        if (stored) {
          const parsedSettings = JSON.parse(stored);
          
          return {
            currency: parsedSettings.currency || DEFAULT_SETTINGS.currency,
            pricePerSecond: typeof parsedSettings.pricePerSecond === 'number' 
              ? parsedSettings.pricePerSecond 
              : DEFAULT_SETTINGS.pricePerSecond,
            maxVideoLength: typeof parsedSettings.maxVideoLength === 'number' 
              ? parsedSettings.maxVideoLength 
              : DEFAULT_SETTINGS.maxVideoLength,
            theme: parsedSettings.theme || DEFAULT_SETTINGS.theme
          };
        }
      } catch (error) {
        console.error('Error reading settings from localStorage:', error);
      }
      
      saveToStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      return { ...DEFAULT_SETTINGS };
    },

    save: async (settings: Settings): Promise<void> => {
      await simulateNetworkDelay();
      
      const validatedSettings: Settings = {
        currency: settings.currency || DEFAULT_SETTINGS.currency,
        pricePerSecond: typeof settings.pricePerSecond === 'number' && settings.pricePerSecond >= 0
          ? settings.pricePerSecond
          : DEFAULT_SETTINGS.pricePerSecond,
        maxVideoLength: typeof settings.maxVideoLength === 'number' && settings.maxVideoLength > 0
          ? settings.maxVideoLength
          : DEFAULT_SETTINGS.maxVideoLength,
        theme: settings.theme || DEFAULT_SETTINGS.theme
      };
      
      const success = saveToStorage(STORAGE_KEYS.SETTINGS, validatedSettings);
      
      if (!success) {
        throw new Error('Failed to save settings to localStorage');
      }
    },

    getApiKey: async (): Promise<{ apiKey: string }> => {
      await simulateNetworkDelay();
      
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.API_KEY);
        if (stored) {
          return { apiKey: stored };
        }
      } catch (error) {
        console.error('Error reading API key from localStorage:', error);
      }
      
      const newApiKey = 'pk_live_' + Math.random().toString(36).substring(2, 34);
      try {
        localStorage.setItem(STORAGE_KEYS.API_KEY, newApiKey);
      } catch (error) {
        console.error('Error saving API key to localStorage:', error);
      }
      
      return { apiKey: newApiKey };
    },

    regenerateApiKey: async (): Promise<{ apiKey: string }> => {
      await simulateNetworkDelay();
      
      const newApiKey = 'pk_live_' + Math.random().toString(36).substring(2, 34);
      try {
        localStorage.setItem(STORAGE_KEYS.API_KEY, newApiKey);
      } catch (error) {
        throw new Error('Failed to save new API key to localStorage');
      }
      
      return { apiKey: newApiKey };
    },
  },
};