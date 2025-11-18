import { INotificationAdapter } from '../index'
import { logger } from '../../logger'

/**
 * Console notification adapter for development
 * In production, replace with actual notification service
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async sendNotification(params: {
    userId?: string
    communityId?: string
    title: string
    body: string
    data?: Record<string, any>
  }): Promise<void> {
    logger.info(
      {
        userId: params.userId,
        communityId: params.communityId,
        title: params.title,
        body: params.body,
        data: params.data,
      },
      'Notification sent'
    )

    // In production, this would actually send a notification
    // via push notification service, email, SMS, etc.
  }
}
