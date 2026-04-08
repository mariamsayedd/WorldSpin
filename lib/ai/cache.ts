import 'server-only';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class AICache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private maxAgeMs: number;

  constructor(maxAgeMinutes: number) {
    this.maxAgeMs = maxAgeMinutes * 60 * 1000;
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const expired = Date.now() - entry.timestamp > this.maxAgeMs;
    if (expired) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  set(key: string, data: T) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  clear() {
    this.cache.clear();
  }
}

export const weaknessCache = new AICache<string>(60);

export function getWeaknessCacheKey(input: {
  weakRegions: Array<{ region: string; accuracy: number }>;
  confusionPairs: Array<[string, string]>;
  totalQuizzes: number;
}) {
  return `weakness:${JSON.stringify(input)}`;
}