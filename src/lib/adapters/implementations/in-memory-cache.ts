import { ICacheAdapter } from '../index'
import { logger } from '../../logger'

interface CacheEntry {
  value: any
  expiresAt?: number
}

/**
 * Simple in-memory cache adapter
 * In production, replace with Redis or similar
 */
export class InMemoryCacheAdapter implements ICacheAdapter {
  private store: Map<string, CacheEntry> = new Map()

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key)

    if (!entry) {
      return null
    }

    // Check if expired
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.store.delete(key)
      return null
    }

    logger.debug({ key }, 'Cache hit')
    return entry.value as T
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const entry: CacheEntry = {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
    }

    this.store.set(key, entry)
    logger.debug({ key, ttl: ttlSeconds }, 'Cache set')
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key)
    logger.debug({ key }, 'Cache deleted')
  }

  async clear(pattern?: string): Promise<void> {
    if (!pattern) {
      this.store.clear()
      logger.debug('Cache cleared')
      return
    }

    const regex = new RegExp(pattern)
    const keysToDelete: string[] = []

    for (const key of this.store.keys()) {
      if (regex.test(key)) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach((key) => this.store.delete(key))
    logger.debug({ pattern, count: keysToDelete.length }, 'Cache cleared by pattern')
  }

  // Cleanup expired entries periodically
  startCleanupInterval(intervalMs: number = 60000) {
    setInterval(() => {
      const now = Date.now()
      let cleaned = 0

      for (const [key, entry] of this.store.entries()) {
        if (entry.expiresAt && entry.expiresAt < now) {
          this.store.delete(key)
          cleaned++
        }
      }

      if (cleaned > 0) {
        logger.debug({ count: cleaned }, 'Cleaned up expired cache entries')
      }
    }, intervalMs)
  }
}
