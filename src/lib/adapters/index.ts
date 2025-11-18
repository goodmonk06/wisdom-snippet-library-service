/**
 * Adapter interfaces for external integrations
 * These allow the service to be extended without modifying core logic
 */

// Notification adapter for sending alerts/messages
export interface INotificationAdapter {
  sendNotification(params: {
    userId?: string
    communityId?: string
    title: string
    body: string
    data?: Record<string, any>
  }): Promise<void>
}

// Analytics adapter for tracking metrics
export interface IAnalyticsAdapter {
  trackEvent(params: {
    event: string
    userId?: string
    properties?: Record<string, any>
  }): Promise<void>

  trackPageView(params: { path: string; userId?: string }): Promise<void>
}

// Cache adapter for storing temporary data
export interface ICacheAdapter {
  get<T>(key: string): Promise<T | null>
  set(key: string, value: any, ttlSeconds?: number): Promise<void>
  delete(key: string): Promise<void>
  clear(pattern?: string): Promise<void>
}

// Search adapter for enhanced search capabilities
export interface ISearchAdapter {
  indexSnippet(snippet: {
    id: string
    text: string
    tags: string[]
    metadata: Record<string, any>
  }): Promise<void>

  search(query: string, filters?: Record<string, any>): Promise<{
    id: string
    score: number
  }[]>

  deleteSnippet(id: string): Promise<void>
}

// Event handler for domain events
export type EventHandler<T = any> = (event: T) => Promise<void> | void

export interface IEventBus {
  publish<T>(eventName: string, data: T): Promise<void>
  subscribe<T>(eventName: string, handler: EventHandler<T>): void
  unsubscribe(eventName: string, handler: EventHandler): void
}
