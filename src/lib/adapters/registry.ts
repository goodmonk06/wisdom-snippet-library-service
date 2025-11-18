/**
 * Adapter registry - centralized place to configure adapters
 */

import { INotificationAdapter, IAnalyticsAdapter, ICacheAdapter, IEventBus } from './index'
import { InMemoryCacheAdapter } from './implementations/in-memory-cache'
import { ConsoleNotificationAdapter } from './implementations/console-notification'
import { SimpleEventBus } from './implementations/simple-event-bus'

class AdapterRegistry {
  private _cache?: ICacheAdapter
  private _notification?: INotificationAdapter
  private _analytics?: IAnalyticsAdapter
  private _eventBus?: IEventBus

  get cache(): ICacheAdapter {
    if (!this._cache) {
      this._cache = new InMemoryCacheAdapter()
      if (this._cache instanceof InMemoryCacheAdapter) {
        this._cache.startCleanupInterval()
      }
    }
    return this._cache
  }

  get notification(): INotificationAdapter {
    if (!this._notification) {
      this._notification = new ConsoleNotificationAdapter()
    }
    return this._notification
  }

  get analytics(): IAnalyticsAdapter | null {
    return this._analytics || null
  }

  get eventBus(): IEventBus {
    if (!this._eventBus) {
      this._eventBus = new SimpleEventBus()
    }
    return this._eventBus
  }

  // Allow external configuration
  setCache(adapter: ICacheAdapter) {
    this._cache = adapter
  }

  setNotification(adapter: INotificationAdapter) {
    this._notification = adapter
  }

  setAnalytics(adapter: IAnalyticsAdapter) {
    this._analytics = adapter
  }

  setEventBus(eventBus: IEventBus) {
    this._eventBus = eventBus
  }
}

// Singleton instance
export const adapters = new AdapterRegistry()
