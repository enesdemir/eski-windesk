import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationService } from './notification.service';
import { Notification, NotificationSchema } from './entities/notification.entity';
import { NotificationController } from './notification.controller';
import { SocketGateway } from 'src/socket/events.gateway';
import { NotificationConsumer } from './notification.consumer';
import { NotificationRepository } from './notification.repository';
import { OgmModule } from 'src/ogm/ogm.module';
import { MobileNotificationTemplateService } from 'src/mobile-notification-template/service/mobile-notification-template.service';
import { MobileNotificationTemplateRepository } from 'src/mobile-notification-template/repository/mobile-notification-template.repository';
import { BullModule } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { NotificationCleanupProcessor } from './processors/notification-cleanup.processor';
import { RedisModule } from 'src/redis/redis.module';
// import { ElasticsearchLogModule } from 'src/elasticsearch-log/elasticsearch-log.module';

@Module({
  imports: [
    OgmModule,
    MongooseModule.forFeature([{ name: Notification.name, schema: NotificationSchema }]),
    BullModule.registerQueueAsync({
      name: Queues.NOTIFICATION_CLEANUP,
    }),
    RedisModule,
    // ElasticsearchLogModule
  ],
  providers: [
    NotificationService,
    SocketGateway,
    NotificationRepository,
    MobileNotificationTemplateService,
    MobileNotificationTemplateRepository,
    NotificationCleanupProcessor,
  ],
  controllers: [NotificationController, NotificationConsumer],
})
export class NotificationModule {}
