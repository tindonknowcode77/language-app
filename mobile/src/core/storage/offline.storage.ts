import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = '@language_app:';

export interface PendingSyncAction {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH';
  payload: Record<string, unknown>;
  createdAt: string;
}

class OfflineStorage {
  private memoryFallback = new Map<string, string>();

  private prefix(key: string): string {
    return `${STORAGE_PREFIX}${key}`;
  }

  async setItem<T>(key: string, value: T): Promise<void> {
    const serialized = JSON.stringify(value);
    const fullKey = this.prefix(key);
    try {
      await AsyncStorage.setItem(fullKey, serialized);
    } catch {
      this.memoryFallback.set(fullKey, serialized);
    }
  }

  async getItem<T>(key: string): Promise<T | null> {
    const fullKey = this.prefix(key);
    try {
      const raw = await AsyncStorage.getItem(fullKey);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {
      const fallback = this.memoryFallback.get(fullKey);
      if (fallback !== undefined) return JSON.parse(fallback) as T;
    }
    return null;
  }

  async removeItem(key: string): Promise<void> {
    const fullKey = this.prefix(key);
    this.memoryFallback.delete(fullKey);
    try {
      await AsyncStorage.removeItem(fullKey);
    } catch {
      // Ignore fallback error
    }
  }

  async enqueueSync(action: Omit<PendingSyncAction, 'id' | 'createdAt'>): Promise<void> {
    const queue = (await this.getItem<PendingSyncAction[]>('sync_queue')) ?? [];
    queue.push({
      ...action,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    });
    await this.setItem('sync_queue', queue);
  }

  async getPendingSyncQueue(): Promise<PendingSyncAction[]> {
    return (await this.getItem<PendingSyncAction[]>('sync_queue')) ?? [];
  }

  async clearSyncQueue(): Promise<void> {
    await this.removeItem('sync_queue');
  }
}

export const offlineStorage = new OfflineStorage();
