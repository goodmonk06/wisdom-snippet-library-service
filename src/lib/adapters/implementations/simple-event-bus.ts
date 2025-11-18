import { IEventBus, EventHandler } from '../index'
import { logger } from '../../logger'

/**
 * Simple in-memory event bus
 * In production, replace with Redis Pub/Sub, RabbitMQ, or similar
 */
export class SimpleEventBus implements IEventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map()

  async publish<T>(eventName: string, data: T): Promise<void> {
    const handlers = this.handlers.get(eventName)

    if (!handlers || handlers.size === 0) {
      logger.debug({ eventName }, 'No handlers for event')
      return
    }

    logger.debug({ eventName, handlerCount: handlers.size }, 'Publishing event')

    // Execute all handlers
    const promises: Promise<void>[] = []
    for (const handler of handlers) {
      try {
        const result = handler(data)
        if (result instanceof Promise) {
          promises.push(result)
        }
      } catch (error) {
        logger.error({ error, eventName }, 'Error in event handler')
      }
    }

    // Wait for all async handlers
    if (promises.length > 0) {
      await Promise.allSettled(promises)
    }
  }

  subscribe<T>(eventName: string, handler: EventHandler<T>): void {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, new Set())
    }

    this.handlers.get(eventName)!.add(handler)
    logger.debug({ eventName }, 'Handler subscribed to event')
  }

  unsubscribe(eventName: string, handler: EventHandler): void {
    const handlers = this.handlers.get(eventName)
    if (handlers) {
      handlers.delete(handler)
      logger.debug({ eventName }, 'Handler unsubscribed from event')
    }
  }
}
