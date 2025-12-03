// Storage utilities with localStorage and IndexedDB fallback

export class StorageError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'StorageError';
  }
}

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
}

class LocalStorageAdapter implements StorageAdapter {
  async getItem(key: string): Promise<string | null> {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      throw new StorageError('Failed to get item from localStorage', error);
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new StorageError('Storage quota exceeded', error);
      }
      throw new StorageError('Failed to set item in localStorage', error);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      throw new StorageError('Failed to remove item from localStorage', error);
    }
  }

  async clear(): Promise<void> {
    try {
      localStorage.clear();
    } catch (error) {
      throw new StorageError('Failed to clear localStorage', error);
    }
  }
}

class IndexedDBAdapter implements StorageAdapter {
  private dbName = 'frankenstein-spirit-db';
  private storeName = 'spirit-storage';
  private db: IDBDatabase | null = null;

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(new StorageError('Failed to open IndexedDB'));

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
    });
  }

  async getItem(key: string): Promise<string | null> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readonly');
        const store = transaction.objectStore(this.storeName);
        const request = store.get(key);

        request.onsuccess = () => resolve(request.result ?? null);
        request.onerror = () => reject(new StorageError('Failed to get item from IndexedDB'));
      });
    } catch (error) {
      throw new StorageError('Failed to get item from IndexedDB', error);
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.put(value, key);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(new StorageError('Failed to set item in IndexedDB'));
      });
    } catch (error) {
      throw new StorageError('Failed to set item in IndexedDB', error);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.delete(key);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(new StorageError('Failed to remove item from IndexedDB'));
      });
    } catch (error) {
      throw new StorageError('Failed to remove item from IndexedDB', error);
    }
  }

  async clear(): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.clear();

        request.onsuccess = () => resolve();
        request.onerror = () => reject(new StorageError('Failed to clear IndexedDB'));
      });
    } catch (error) {
      throw new StorageError('Failed to clear IndexedDB', error);
    }
  }
}

class InMemoryAdapter implements StorageAdapter {
  private storage = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.storage.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.storage.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.storage.delete(key);
  }

  async clear(): Promise<void> {
    this.storage.clear();
  }
}

export class Storage {
  private adapter: StorageAdapter;
  private fallbackAdapter: StorageAdapter | null = null;
  private usingFallback = false;

  constructor() {
    this.adapter = this.createPrimaryAdapter();
  }

  private createPrimaryAdapter(): StorageAdapter {
    if (typeof window === 'undefined') {
      return new InMemoryAdapter();
    }

    try {
      // Test localStorage availability
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return new LocalStorageAdapter();
    } catch {
      // localStorage unavailable (private browsing, etc.)
      return new InMemoryAdapter();
    }
  }

  private async getFallbackAdapter(): Promise<StorageAdapter> {
    if (this.fallbackAdapter) return this.fallbackAdapter;

    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      this.fallbackAdapter = new IndexedDBAdapter();
    } else {
      this.fallbackAdapter = new InMemoryAdapter();
    }

    return this.fallbackAdapter;
  }

  async getItem(key: string): Promise<string | null> {
    try {
      return await this.adapter.getItem(key);
    } catch (error) {
      if (!this.usingFallback) {
        console.warn('Primary storage failed, switching to fallback', error);
        this.adapter = await this.getFallbackAdapter();
        this.usingFallback = true;
        return await this.adapter.getItem(key);
      }
      throw error;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await this.adapter.setItem(key, value);
    } catch (error) {
      if (error instanceof StorageError && error.message.includes('quota')) {
        // Handle quota exceeded by clearing old data
        await this.handleQuotaExceeded(key);
        await this.adapter.setItem(key, value);
      } else if (!this.usingFallback) {
        console.warn('Primary storage failed, switching to fallback', error);
        this.adapter = await this.getFallbackAdapter();
        this.usingFallback = true;
        await this.adapter.setItem(key, value);
      } else {
        throw error;
      }
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await this.adapter.removeItem(key);
    } catch (error) {
      if (!this.usingFallback) {
        this.adapter = await this.getFallbackAdapter();
        this.usingFallback = true;
        await this.adapter.removeItem(key);
      } else {
        throw error;
      }
    }
  }

  async clear(): Promise<void> {
    try {
      await this.adapter.clear();
    } catch (error) {
      if (!this.usingFallback) {
        this.adapter = await this.getFallbackAdapter();
        this.usingFallback = true;
        await this.adapter.clear();
      } else {
        throw error;
      }
    }
  }

  private async handleQuotaExceeded(currentKey: string): Promise<void> {
    // Clear oldest sessions except the current one
    const sessionPrefix = 'spirit-session-';
    const keys: string[] = [];

    // Get all session keys
    if (typeof window !== 'undefined' && localStorage) {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(sessionPrefix) && key !== currentKey) {
          keys.push(key);
        }
      }
    }

    // Sort by timestamp (assuming keys include timestamps)
    keys.sort();

    // Remove oldest half
    const toRemove = Math.ceil(keys.length / 2);
    for (let i = 0; i < toRemove; i++) {
      await this.removeItem(keys[i]);
    }
  }

  isUsingFallback(): boolean {
    return this.usingFallback;
  }
}

// Singleton instance
export const storage = new Storage();
