// Simple in-memory cache for API responses

type CacheRecord = {
  data: any
  expiresAt: number
}

const cache: Record<string, CacheRecord> = {}

// Default cache TTL (Time To Live)
const DEFAULT_TTL = 60 * 60 * 1000 // 1 hour

export function getCachedData<T>(key: string): T | null {
  const now = Date.now()

  // Check if cache exists and is not expired
  if (cache[key] && cache[key].expiresAt > now) {
    return cache[key].data as T
  }

  // Remove expired cache
  if (cache[key]) {
    delete cache[key]
  }

  return null
}

export function setCachedData(key: string, data: any, ttl = DEFAULT_TTL): void {
  const now = Date.now()

  cache[key] = {
    data,
    expiresAt: now + ttl,
  }
}

export function clearCache(keyPrefix?: string): void {
  if (keyPrefix) {
    // Clear all cache entries that start with the prefix
    Object.keys(cache).forEach((key) => {
      if (key.startsWith(keyPrefix)) {
        delete cache[key]
      }
    })
  } else {
    // Clear all cache
    Object.keys(cache).forEach((key) => {
      delete cache[key]
    })
  }
}

