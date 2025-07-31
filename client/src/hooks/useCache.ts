import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient, QueryKey } from '@tanstack/react-query';
import { db } from '@/db/indexedDB';
import { PerformanceMonitor } from '@/utils/performance';

interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
  staleTime?: number;
  cacheTime?: number;
  enablePersistence?: boolean;
  enableCompression?: boolean;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  compressed?: boolean;
}

// In-memory cache with LRU eviction
class LRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private accessOrder = new Map<string, number>();
  private accessCounter = 0;
  private maxSize: number;

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize;
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.delete(key);
      return null;
    }

    // Update access order
    this.accessOrder.set(key, ++this.accessCounter);
    return entry.data;
  }

  set(key: string, data: T, ttl: number = 300000): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl
    };

    this.cache.set(key, entry);
    this.accessOrder.set(key, ++this.accessCounter);
  }

  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    this.accessOrder.delete(key);
    return deleted;
  }

  clear(): void {
    this.cache.clear();
    this.accessOrder.clear();
    this.accessCounter = 0;
  }

  size(): number {
    return this.cache.size;
  }

  private evictLRU(): void {
    let oldestKey = '';
    let oldestAccess = Infinity;

    this.accessOrder.forEach((access, key) => {
      if (access < oldestAccess) {
        oldestAccess = access;
        oldestKey = key;
      }
    });

    if (oldestKey) {
      this.delete(oldestKey);
    }
  }

  // Get cache statistics
  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    entries: Array<{ key: string; age: number; size: number }>;
  } {
    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      age: Date.now() - entry.timestamp,
      size: JSON.stringify(entry.data).length
    }));

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: 0, // Would need to track hits/misses
      entries
    };
  }
}

// Global cache instances
const memoryCache = new LRUCache(1000);
const performanceMonitor = PerformanceMonitor.getInstance();

// Hook for caching with multiple storage layers
export function useCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
) {
  const {
    ttl = 300000, // 5 minutes default
    staleTime = 60000, // 1 minute
    cacheTime = 600000, // 10 minutes
    enablePersistence = true,
    enableCompression = false
  } = options;

  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Create a stable query key
  const queryKey: QueryKey = ['cache', key];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      performanceMonitor.startMeasure(`cache-fetch-${key}`);
      setIsLoading(true);
      setError(null);

      try {
        // Try memory cache first
        let data = memoryCache.get(key);
        if (data) {
          performanceMonitor.endMeasure(`cache-fetch-${key}`);
          return data;
        }

        // Try IndexedDB cache if persistence is enabled
        if (enablePersistence) {
          const cached = await db.getCachedSearch(key);
          if (cached && cached.results && cached.results.length > 0) {
            // Reconstruct data from cached results
            try {
              data = JSON.parse(cached.results[0]) as T;
              if (data) {
                memoryCache.set(key, data, ttl);
                performanceMonitor.endMeasure(`cache-fetch-${key}`);
                return data;
              }
            } catch (e) {
              console.warn('Failed to parse cached data:', e);
            }
          }
        }

        // Fetch fresh data
        data = await fetcher();

        // Store in memory cache
        memoryCache.set(key, data, ttl);

        // Store in IndexedDB if persistence is enabled
        if (enablePersistence) {
          try {
            await db.setCachedSearch(key, [JSON.stringify(data)], ttl);
          } catch (e) {
            console.warn('Failed to persist cache:', e);
          }
        }

        performanceMonitor.endMeasure(`cache-fetch-${key}`);
        return data;

      } catch (err) {
        const error = err instanceof Error ? err : new Error('Cache fetch failed');
        setError(error);
        performanceMonitor.endMeasure(`cache-fetch-${key}`);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    staleTime,
    gcTime: cacheTime,
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const invalidate = useCallback(() => {
    memoryCache.delete(key);
    queryClient.invalidateQueries({ queryKey });
  }, [key, queryClient, queryKey]);

  const refresh = useCallback(() => {
    invalidate();
    return query.refetch();
  }, [invalidate, query]);

  const prefetch = useCallback(async () => {
    await queryClient.prefetchQuery({
      queryKey,
      queryFn: async () => {
        const data = await fetcher();
        memoryCache.set(key, data, ttl);
        return data;
      },
      staleTime
    });
  }, [queryClient, queryKey, fetcher, key, ttl, staleTime]);

  const preload = useCallback(() => {
    // Preload data without triggering React updates
    if (!memoryCache.get(key)) {
      prefetch().catch(console.error);
    }
  }, [key, prefetch]);

  return {
    data: query.data,
    isLoading: query.isLoading || isLoading,
    error: query.error || error,
    isStale: query.isStale,
    isFetching: query.isFetching,
    invalidate,
    refresh,
    prefetch,
    preload
  };
}

// Hook for batch caching operations
export function useBatchCache() {
  const queryClient = useQueryClient();

  const batchInvalidate = useCallback((keys: string[]) => {
    keys.forEach(key => {
      memoryCache.delete(key);
      queryClient.invalidateQueries({ queryKey: ['cache', key] });
    });
  }, [queryClient]);

  const batchPrefetch = useCallback(async (
    operations: Array<{ key: string; fetcher: () => Promise<any>; options?: CacheOptions }>
  ) => {
    const promises = operations.map(async ({ key, fetcher, options = {} }) => {
      const { ttl = 300000, staleTime = 60000 } = options;
      
      return queryClient.prefetchQuery({
        queryKey: ['cache', key],
        queryFn: async () => {
          const data = await fetcher();
          memoryCache.set(key, data, ttl);
          return data;
        },
        staleTime
      });
    });

    await Promise.allSettled(promises);
  }, [queryClient]);

  const clearAll = useCallback(() => {
    memoryCache.clear();
    queryClient.clear();
  }, [queryClient]);

  return {
    batchInvalidate,
    batchPrefetch,
    clearAll
  };
}

// Hook for cache analytics
export function useCacheAnalytics() {
  const [analytics, setAnalytics] = useState({
    memoryCache: { size: 0, maxSize: 0, hitRate: 0, totalSize: 0 },
    queryCache: { size: 0, totalSize: 0 },
    indexedDBSize: 0
  });

  const queryClient = useQueryClient();

  const updateAnalytics = useCallback(async () => {
    const memoryCacheStats = memoryCache.getStats();
    const queryCache = queryClient.getQueryCache();
    
    // Calculate IndexedDB size
    let indexedDBSize = 0;
    try {
      const storageInfo = await db.getStorageInfo();
      indexedDBSize = storageInfo.usedSize;
    } catch (e) {
      console.warn('Failed to get IndexedDB size:', e);
    }

    // Calculate total memory cache size
    const totalMemorySize = memoryCacheStats.entries.reduce(
      (total, entry) => total + entry.size, 
      0
    );

    setAnalytics({
      memoryCache: {
        ...memoryCacheStats,
        totalSize: totalMemorySize
      },
      queryCache: {
        size: queryCache.getAll().length,
        totalSize: 0 // Would need to calculate actual size
      },
      indexedDBSize
    });
  }, [queryClient]);

  useEffect(() => {
    updateAnalytics();
    const interval = setInterval(updateAnalytics, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, [updateAnalytics]);

  return {
    analytics,
    updateAnalytics
  };
}

// Hook for request deduplication
export function useRequestDeduplication() {
  const activeRequests = useRef<Map<string, Promise<any>>>(new Map());

  const deduplicate = useCallback(async <T>(
    key: string,
    fetcher: () => Promise<T>
  ): Promise<T> => {
    // Check if request is already in progress
    const existingRequest = activeRequests.current.get(key);
    if (existingRequest) {
      return existingRequest;
    }

    // Start new request
    const promise = fetcher()
      .finally(() => {
        activeRequests.current.delete(key);
      });

    activeRequests.current.set(key, promise);
    return promise;
  }, []);

  const clear = useCallback(() => {
    activeRequests.current.clear();
  }, []);

  const getActiveRequests = useCallback(() => {
    return Array.from(activeRequests.current.keys());
  }, []);

  return {
    deduplicate,
    clear,
    getActiveRequests
  };
}

// Advanced caching hook with intelligent preloading
export function useSmartCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions & {
    preloadCondition?: () => boolean;
    dependencies?: any[];
    background?: boolean;
  } = {}
) {
  const {
    preloadCondition,
    dependencies = [],
    background = false,
    ...cacheOptions
  } = options;

  const cache = useCache(key, fetcher, cacheOptions);
  const { deduplicate } = useRequestDeduplication();

  // Smart preloading based on conditions
  useEffect(() => {
    if (preloadCondition && preloadCondition()) {
      cache.preload();
    }
  }, [preloadCondition, cache.preload, ...dependencies]);

  // Background refresh for stale data
  useEffect(() => {
    if (background && cache.isStale && !cache.isFetching) {
      cache.refresh().catch(console.error);
    }
  }, [background, cache.isStale, cache.isFetching, cache.refresh]);

  // Deduplicated fetcher
  const deferredFetch = useCallback(async () => {
    return deduplicate(key, fetcher);
  }, [deduplicate, key, fetcher]);

  return {
    ...cache,
    deferredFetch
  };
}