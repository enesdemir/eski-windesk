import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Queues } from 'src/common/const/queue.enum';
import { NotificationService } from '../notification.service';
import { Logger, Inject, forwardRef } from '@nestjs/common';

@Processor(Queues.NOTIFICATION_CLEANUP)
export class NotificationCleanupProcessor {
  private readonly logger = new Logger(NotificationCleanupProcessor.name);

  constructor(
    @Inject(forwardRef(() => NotificationService))
    private readonly notificationService: NotificationService,
  ) {}

  @Process('cleanup-notifications')
  async handleCleanup(job: Job) {
    this.logger.log(`[handleCleanup] Processing notification cleanup job ${job.id}`);
    try {
      await this.notificationService.cleanupOldNotifications();
      this.logger.log(`[handleCleanup] Notification cleanup job ${job.id} completed successfully`);
    } catch (error) {
      this.logger.error(`[handleCleanup] Error processing cleanup job ${job.id}:`, error);
      throw error;
    }
  }
}

