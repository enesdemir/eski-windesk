import { HttpException, Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Expo } from 'expo-server-sdk';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto, CreateNotificationWithUserIdDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { NotificationStatus } from './entities/status.enum';
import { SubmitPushNotificationTokenDto } from './dto/submit-push-notification-token.dto';
import { NotificationRepository } from './notification.repository';
import neo4j from 'neo4j-driver';
import { ConfigService } from '@nestjs/config';
import * as moment from 'moment-timezone';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Queues } from 'src/common/const/queue.enum';
import { Cron } from '@nestjs/schedule';
import { RedisService } from 'src/redis/service/redis.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class NotificationService implements OnApplicationBootstrap {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<Notification>,
    private notificationRepository: NotificationRepository,
    private configService: ConfigService,
    @InjectQueue(Queues.NOTIFICATION_CLEANUP) private readonly cleanupQueue: Queue,
    private readonly redisService: RedisService,
  ) {}

  private logger = new Logger(NotificationService.name);

  async create(createNotificationDto: CreateNotificationDto, header): Promise<Notification> {
    try {
      const { userId } = header;
      const createdNotification = new this.notificationModel({
        ...createNotificationDto,
        user_id: userId,
      });
      return createdNotification.save();
    } catch (error) {
      throw error;
    }
  }

  async createMultiple(createNotificationDtos: CreateNotificationWithUserIdDto[]): Promise<Notification[]> {
    try {
      const notifications = createNotificationDtos.map((notification) => {
        const { userId, ...rest } = notification;
        return {
          ...rest,
          user_id: userId,
        };
      });
      return this.notificationModel.insertMany(notifications);
    } catch (error) {
      throw error;
    }
  }

  async findByUserId(
    page: number,
    limit: number,
    status: NotificationStatus,
    header,
  ): Promise<{ totalCount: number; notifications: Notification[] }> {
    try {
      const { userId } = header;

      let is_read: boolean | null;
      switch (status) {
        case NotificationStatus.ALL:
          is_read = null;
          break;
        case NotificationStatus.READ:
          is_read = true;
          break;
        case NotificationStatus.UNREAD:
          is_read = false;
          break;
        default:
          throw new HttpException('Invalid status', 400);
      }

      let skip = (page - 1) * limit;
      if (skip < 0) {
        skip = 0;
      }

      let searchQuery = { user_id: userId, is_deleted: false };
      if (is_read !== null) {
        searchQuery['is_read'] = is_read;
      }

      let totalCount = await this.notificationModel.countDocuments(searchQuery).exec();

      const notifications = await this.notificationModel
        .find(searchQuery)
        .sort({ created_at: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec();

      return { totalCount, notifications };
    } catch (error) {
      // throw new HttpException(error.message, 500);
      throw error;
    }
  }

  async updateNotification(
    notificationId: string,
    updateNotificationDto: UpdateNotificationDto,
    header,
  ): Promise<Notification> {
    try {
      const { userId } = header;
      const notification = await this.notificationModel.findById(notificationId).exec();
      if (notification.user_id !== userId) {
        throw new HttpException('You are not authorized to read this notification', 403);
      }

      return this.notificationModel
        .findByIdAndUpdate(
          notificationId,
          { is_read: updateNotificationDto.is_read, updated_at: new Date().toISOString() },
          { new: true },
        )
        .exec();
    } catch (error) {
      throw error;
    }
  }

  async deleteNotification(notificationId: string, header): Promise<Notification> {
    try {
      const { userId } = header;
      const notification = await this.notificationModel.findById(notificationId).exec();
      if (notification.user_id !== userId) {
        throw new HttpException('You are not authorized to delete this notification', 403);
      }

      return this.notificationModel
        .findByIdAndUpdate(notificationId, { is_deleted: true, updated_at: new Date().toISOString() }, { new: true })
        .exec();
    } catch (error) {
      throw error;
    }
  }

  async deleteAllNotifications(header): Promise<any> {
    try {
      const { userId } = header;
      return this.notificationModel
        .updateMany({ user_id: userId, is_deleted: false }, { is_deleted: true, updated_at: new Date().toISOString() })
        .exec();
    } catch (error) {
      throw error;
    }
  }

  async readAllNotifications(header): Promise<any> {
    try {
      const { userId } = header;
      return this.notificationModel
        .updateMany(
          { user_id: userId, is_deleted: false, is_read: false },
          { is_read: true, updated_at: new Date().toISOString() },
        )
        .exec();
    } catch (error) {
      throw error;
    }
  }

  async sendMobileNotification(pushTokens, payload): Promise<{ success: boolean; details: any }> {
    // check push tokens is valid
    pushTokens = pushTokens.filter((pushToken) => Expo.isExpoPushToken(pushToken));

    let messages = [];
    for (let pushToken of pushTokens) {
      messages.push({
        to: pushToken,
        sound: 'default',
        title: payload.title,
        body: payload.body,
        data: payload.data,
      });
    }

    let expo = new Expo({
      accessToken: this.configService.get('EXPO_ACCESS_TOKEN'),
      useFcmV1: true,
    });

    let chunks = expo.chunkPushNotifications(messages);
    let tickets = [];
    let success = true;
    let errorDetails = [];

    for (let chunk of chunks) {
      try {
        let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        if (error?.code === 'PUSH_TOO_MANY_EXPERIENCE_IDS' && error?.details) {
          this.logger.warn('[sendMobileNotification] Multiple Expo projects detected, retrying per project.');
          const groupedMessages = this.groupMessagesByExperience(error.details, chunk);
          for (let [experienceId, groupedChunk] of Object.entries(groupedMessages)) {
            if (!groupedChunk.length) {
              continue;
            }
            try {
              const retryChunks = expo.chunkPushNotifications(groupedChunk);
              for (let retryChunk of retryChunks) {
                let retryTicketChunk = await expo.sendPushNotificationsAsync(retryChunk);
                tickets.push(...retryTicketChunk);
              }
            } catch (retryError) {
              this.logger.error(
                `[sendMobileNotification] Fallback send failed for experience ${experienceId}:`,
                retryError,
              );
              success = false;
              errorDetails.push({
                error: retryError.message || 'Fallback send error',
                stack: retryError.stack,
                experienceId,
                fallback: true,
              });
            }
          }
          continue;
        }
        this.logger.error('[sendMobileNotification] Error sending notifications:', error);
        success = false;
        errorDetails.push({
          error: error.message || 'Unknown error',
          stack: error.stack,
        });
      }
    }

    // Check tickets for errors
    for (let ticket of tickets) {
      if (ticket.status !== 'ok') {
        success = false;
        errorDetails.push({
          ticket: ticket.id,
          error: ticket.message || 'Unknown error',
          details: ticket.details,
        });
      }
    }

    let receiptIds = [];
    for (let ticket of tickets) {
      if (ticket.status === 'ok') {
        receiptIds.push(ticket.id);
      }
    }

    return {
      success,
      details: {
        totalTokens: pushTokens.length,
        successfulTickets: receiptIds.length,
        errors: errorDetails,
        recipientTokens: pushTokens,
        payload: {
          title: payload.title,
          body: payload.body,
          // Exclude large data payloads
          dataSize: payload.data ? JSON.stringify(payload.data).length : 0,
        },
      },
    };
  }

  private groupMessagesByExperience(
    details: Record<string, string[]>,
    chunkMessages: Array<{ to: string | string[] }>,
  ): Record<string, any[]> {
    const grouped: Record<string, any[]> = {};
    const assignedTokens = new Set<string>();

    for (let [experienceId, tokens] of Object.entries(details || {})) {
      const relatedMessages = chunkMessages.filter((message) => {
        const destinations = Array.isArray(message.to) ? message.to : [message.to];
        return destinations.some((token) => tokens.includes(token));
      });
      if (relatedMessages.length) {
        grouped[experienceId] = relatedMessages;
        relatedMessages.forEach((message) => {
          const destinations = Array.isArray(message.to) ? message.to : [message.to];
          destinations.forEach((token) => assignedTokens.add(token));
        });
      }
    }

    const leftoverMessages = chunkMessages.filter((message) => {
      const destinations = Array.isArray(message.to) ? message.to : [message.to];
      return !destinations.some((token) => assignedTokens.has(token));
    });
    if (leftoverMessages.length) {
      grouped['__unknown__'] = leftoverMessages;
    }

    return grouped;
  }

  async submitPushNotificationToken(
    {
      deviceToken,
      device_model,
      device_brand,
      device_os,
      device_os_version,
      app_version,
    }: SubmitPushNotificationTokenDto,
    header,
  ): Promise<any> {
    const { userId } = header;
    const referenceId = userId;
    const device_ip = header['x-forwarded-for'] || header['x-real-ip'] || header['remoteAddress'];
    try {
      // add user node
      await this.notificationRepository.VirtualUserMainModel.update({
        where: {
          isDeleted: false,
        },
        update: {
          User: [
            {
              connectOrCreate: [
                {
                  where: {
                    node: {
                      referenceId: `${referenceId}`,
                    },
                  },
                  onCreate: {
                    node: {
                      referenceId: `${referenceId}`,
                      targetServiceName: 'User',
                      targetNodeType: 'User',
                      isDeleted: false,
                      // createdAt: this.convertStringToLocalDateTime(this.getUTCCurrentDate()),
                      // updatedAt: this.convertStringToLocalDateTime(this.getUTCCurrentDate()),
                      createdAt: this.getUTCCurrentDate(),
                      updatedAt: this.getUTCCurrentDate(),
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },
                },
              ],
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
    try {
      // add device node
      await this.notificationRepository.DeviceMainModel.update({
        where: {
          isDeleted: false,
        },
        update: {
          Device: [
            {
              connectOrCreate: [
                {
                  where: {
                    node: {
                      push_token: `${deviceToken}`,
                    },
                  },
                  onCreate: {
                    node: {
                      push_token: `${deviceToken}`,
                      device_model: device_model,
                      device_brand: device_brand,
                      device_ip: device_ip,
                      device_os: device_os,
                      device_os_version: device_os_version,
                      app_version: app_version,
                      isDeleted: false,
                      // createdAt: this.convertStringToLocalDateTime(this.getUTCCurrentDate()),
                      // updatedAt: this.convertStringToLocalDateTime(this.getUTCCurrentDate()),
                      createdAt: this.getUTCCurrentDate(),
                      updatedAt: this.getUTCCurrentDate(),
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },
                },
              ],
            },
          ],
        },
      });
      // update Device
      await this.notificationRepository.DeviceModel.update({
        where: {
          push_token: `${deviceToken}`,
        },
        update: {
          device_model: device_model,
          device_brand: device_brand,
          device_ip: device_ip,
          device_os: device_os,
          device_os_version: device_os_version,
          app_version: app_version,
          updatedAt: this.getUTCCurrentDate(),
        },
      });
    } catch (e) {
      throw e;
    }

    try {
      // connect device to user

      // delete if device already exist connection
      await this.notificationRepository.UserModel.update({
        where: {
          isDeleted: false,
        },
        update: {
          Device: [
            {
              where: {
                node: {
                  isDeleted: false,
                  push_token: `${deviceToken}`,
                },
                edge: {
                  isDeleted: false,
                },
              },
              update: {
                edge: {
                  isDeleted: true,
                },
              },
            },
          ],
        },
      });

      // connect device to user
      await this.notificationRepository.UserModel.update({
        where: {
          isDeleted: false,
          referenceId: `${referenceId}`,
        },
        update: {
          Device: [
            {
              where: {
                node: {
                  isDeleted: false,
                  push_token: `${deviceToken}`,
                },
                edge: {
                  isDeleted: false,
                },
              },
              connect: [
                {
                  where: {
                    node: {
                      isDeleted: false,
                      push_token: `${deviceToken}`,
                    },
                  },
                  edge: {
                    isDeleted: false,
                  },
                },
              ],
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async deletePushNotificationTokenFromUser({ deviceToken }, header) {
    try {
      const { userId } = header;
      const referenceId = userId;
      await this.notificationRepository.UserModel.update({
        where: {
          isDeleted: false,
          referenceId: `${referenceId}`,
        },
        update: {
          Device: [
            {
              where: {
                node: {
                  isDeleted: false,
                  push_token: `${deviceToken}`,
                },
                edge: {
                  isDeleted: false,
                },
              },
              update: {
                edge: {
                  isDeleted: true,
                },
              },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async getDevicesByUserReferenceIds({ referenceIds }) {
    try {

      if(!referenceIds || !referenceIds?.length) {
        this.logger.error(`[getDevicesByUserReferenceIds]Reference ids are not valid. Args: ${JSON.stringify({
          referenceIds
        }, null, 2)}`);
        return [];
      }

      const devices = await this.notificationRepository.DeviceModel.find({
        where: {
          isDeleted: false,
          UserConnection: {
            node: {
              isDeleted: false,
              referenceId_IN: referenceIds,
            },
            edge: {
              isDeleted: false,
            },
          },
        },
      });
      return devices;
    } catch (e) {
      throw e;
    }
  }

  convertStringToLocalDateTime(localDateTime: string) {
    return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
  }

  getUTCCurrentDate() {
    let currentDate = moment.tz(moment(), 'UTC').toISOString(true).slice(0, -6);

    return currentDate;
  }

  async onApplicationBootstrap() {
    this.logger.log('Notification service started with Bull Queue support');
  }

  // Distributed lock helper methods
  private async acquireLock(lockKey: string, ttlSeconds: number = 30): Promise<boolean> {
    try {
      const lockValue = uuidv4();
      // Redis SET NX EX komutu ile atomic lock acquisition
      const lockAcquired = await this.redisService.setWithExpiryNX(lockKey, lockValue, ttlSeconds);
      return lockAcquired;
    } catch (error) {
      this.logger.error(`Failed to acquire lock for ${lockKey}:`, error);
      return false;
    }
  }

  private async releaseLock(lockKey: string): Promise<void> {
    try {
      await this.redisService.delete(lockKey);
    } catch (error) {
      this.logger.error(`Failed to release lock for ${lockKey}:`, error);
    }
  }

  // Schedule notification cleanup job to run daily at 2 AM
  @Cron('0 2 * * *')
  async scheduleNotificationCleanup() {
    const lockKey = 'cron:notification-cleanup:lock';
    
    try {
      // Distributed lock kontrolü
      const lockAcquired = await this.acquireLock(lockKey, 30);
      if (!lockAcquired) {
        this.logger.log('Notification cleanup job lock not acquired, skipping...');
        return;
      }

      await this.cleanupQueue.add('cleanup-notifications', {}, {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        jobId: `notification-cleanup-${uuidv4()}`, // Unique job ID with UUID
      });
      this.logger.log('Notification cleanup job scheduled');
    } catch (error) {
      this.logger.error('Failed to schedule notification cleanup job:', error);
    } finally {
      // Lock'u serbest bırak
      await this.releaseLock(lockKey);
    }
  }

  /**
   * Cleanup old notifications based on two rules per user:
   * 1. Delete notifications older than 60 days (both read and unread) per user
   * 2. If a user's notifications exceed 1000, keep only the most recent 1000 for that user
   */
  async cleanupOldNotifications() {
    try {
      this.logger.log('[cleanupOldNotifications] Starting notification cleanup process');

      // Get all unique user_ids that have notifications
      const distinctUserIds = await this.notificationModel.distinct('user_id', { is_deleted: false }).exec();
      this.logger.log(`[cleanupOldNotifications] Found ${distinctUserIds.length} users with notifications`);

      const sixtyDaysAgo = moment().subtract(60, 'days').toISOString();
      const maxNotifications = 1000;
      let totalDeletedOld = 0;
      let totalDeletedExcess = 0;

      // Process each user separately
      for (const userId of distinctUserIds) {
        try {
          // Rule 1: Delete notifications older than 60 days for this user
          const deleteOldResult = await this.notificationModel
            .deleteMany({
              user_id: userId,
              created_at: { $lt: sixtyDaysAgo },
              is_deleted: false,
            })
            .exec();

          totalDeletedOld += deleteOldResult.deletedCount;

          // Rule 2: If user's notifications exceed 1000, keep only the most recent 1000
          const userNotificationCount = await this.notificationModel
            .countDocuments({ user_id: userId, is_deleted: false })
            .exec();

          if (userNotificationCount > maxNotifications) {
            // Get the 1000th most recent notification's created_at timestamp for this user
            const notificationsToKeep = await this.notificationModel
              .find({ user_id: userId, is_deleted: false })
              .sort({ created_at: -1 })
              .limit(maxNotifications)
              .select('created_at')
              .exec();

            if (notificationsToKeep.length > 0) {
              // Get the oldest notification in the "keep" list
              const oldestKeptNotification = notificationsToKeep[notificationsToKeep.length - 1];
              const cutoffDate = oldestKeptNotification.created_at;

              // Delete all notifications older than the cutoff date for this user
              const deleteExcessResult = await this.notificationModel
                .deleteMany({
                  user_id: userId,
                  created_at: { $lt: cutoffDate },
                  is_deleted: false,
                })
                .exec();

              totalDeletedExcess += deleteExcessResult.deletedCount;
            }
          }
        } catch (userError) {
          this.logger.error(
            `[cleanupOldNotifications] Error processing user ${userId}:`,
            userError,
          );
          // Continue with next user even if one fails
        }
      }

      this.logger.log(
        `[cleanupOldNotifications] Deleted ${totalDeletedOld} notifications older than 60 days across all users`,
      );
      this.logger.log(
        `[cleanupOldNotifications] Deleted ${totalDeletedExcess} excess notifications to maintain limit of ${maxNotifications} per user`,
      );
      this.logger.log('[cleanupOldNotifications] Notification cleanup process completed successfully');
    } catch (error) {
      this.logger.error('[cleanupOldNotifications] Error during notification cleanup:', error);
      throw error;
    }
  }
}
