import { Controller, Logger, UseFilters } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { NotificationChannel, NotificationTopic } from 'src/common/const/notification.enum';
import { MobileNotificationTemplateService } from 'src/mobile-notification-template/service/mobile-notification-template.service';
import { SocketGateway } from 'src/socket/events.gateway';
import { NotificationType } from './entities/type.enum';
import { formatText } from './helper/notification.helper';
import { NotificationService } from './notification.service';
import { AuditLogService } from '@signumtte/audit-log';
import { isUUID } from 'class-validator';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('notificationConsumer')
export class NotificationConsumer {
  constructor(
    private notificationService: NotificationService,
    private socketGateWay: SocketGateway,
    private mobileNotificationTemplateService: MobileNotificationTemplateService,
    private readonly auditLogService: AuditLogService,
  ) {}

  private logger = new Logger(NotificationConsumer.name);

  private async handleTaskNotification(operationType: NotificationTopic, message: any) {
    const { userReferenceIds, notificationTemplateKey, payload } = message;

    if (payload?.task?.channel == NotificationChannel.MOBILE && isUUID(notificationTemplateKey)) {
      const mobileNotificationTemplate = await this.mobileNotificationTemplateService.getMobileNotificationTemplate({
        key: notificationTemplateKey,
      });

      if (
        !mobileNotificationTemplate ||
        !mobileNotificationTemplate?.title ||
        !mobileNotificationTemplate?.description
      ) {
        this.logger.error(
          `Mobile notification template not found for key: ${notificationTemplateKey}. Args: ${JSON.stringify(
            {
              operationType,
              message,
            },
            null,
            2,
          )}`,
        );
        return;
      }

      let { title, description } = mobileNotificationTemplate;

      if (payload?.title) {
        title = payload?.title;
      } else {
        title = formatText(title, payload);
      }
      if (payload?.body) {
        description = payload?.body;
      } else {
        description = formatText(description, payload);
      }

      const devices = await this.notificationService.getDevicesByUserReferenceIds({
        referenceIds: userReferenceIds,
      });

      // Store the result from sending the notification
      const notificationResult = await this.notificationService.sendMobileNotification(
        devices.map((device) => device.push_token),
        {
          title: title,
          body: description,
          data: payload,
        },
      );

      this.notificationService
        .createMultiple(
          userReferenceIds.map((referenceId) => ({
            name: title,
            description: description,
            type: NotificationType.TASK,
            operationType: operationType,
            payload: {
              taskId: payload?.task?.id,
            },
            userId: referenceId,
          })),
        )
        .catch((error) => {
          this.logger.error('Error in creating notification', error);
        });

      const auditLogDto = {
        body: {
          userReferenceIds,
          name: title,
          description: description,
          type: NotificationType.TASK,
          operationType: operationType,
          payload: {
            taskId: payload?.task?.id,
          },
          notificationResult: {
            success: notificationResult.success,
            totalDevices: devices.length,
            successfulDeliveries: notificationResult.details.successfulTickets,
            failureCount: notificationResult.details.errors.length,
          },
        },
        status: notificationResult.success ? 'success' : 'failure',
        timestamp: new Date().toISOString(),
      };

      this.auditLogService.create(auditLogDto).catch((error) => {
        this.logger.error('Error in creating audit log', error);
      });

      this.sendMessageWithSocket(userReferenceIds, {
        name: title,
        description: description,
        type: NotificationType.TASK,
        operationType: operationType,
        payload,
      }).catch((error) => {
        this.logger.error('Error in sending message with socket', error);
      });
    } else {
      return;
    }
  }
  private async handleWarehouseNotification(operationType: NotificationTopic, message: any) {
    const { userReferenceIds, payload } = message;
    const title = payload?.title;

    const description = payload?.body;

    const devices = await this.notificationService.getDevicesByUserReferenceIds({
      referenceIds: userReferenceIds,
    });

    const notificationResult = await this.notificationService.sendMobileNotification(
      devices.map((device) => device.push_token),
      {
        title: title,
        body: description,
        data: payload,
      },
    );

    this.notificationService
      .createMultiple(
        userReferenceIds.map((referenceId) => ({
          name: title,
          description: description,
          type: NotificationType.TASK,
          operationType: operationType,
          payload: {
            taskId: payload?.task?.id,
          },
          userId: referenceId,
        })),
      )
      .catch((error) => {
        this.logger.error('Error in creating notification', error);
      });

    const auditLogDto = {
      body: {
        userReferenceIds,
        name: title,
        description: description,
        type: NotificationType.TASK,
        operationType: operationType,
        payload: {
          taskId: payload?.task?.id,
        },
        notificationResult: {
          success: notificationResult.success,
          totalDevices: devices.length,
          successfulDeliveries: notificationResult.details.successfulTickets,
          failureCount: notificationResult.details.errors.length,
        },
      },
      status: notificationResult.success ? 'success' : 'failure',
      timestamp: new Date().toISOString(),
    };

    this.auditLogService.create(auditLogDto).catch((error) => {
      this.logger.error('Error in creating audit log', error);
    });

    this.sendMessageWithSocket(userReferenceIds, {
      name: title,
      description: description,
      type: 'warehouse',
      operationType: operationType,
      payload,
    }).catch((error) => {
      this.logger.error('Error in sending message with socket', error);
    });
  }

  async sendMessageWithSocket(userIds: string[], payload: any) {
    await this.socketGateWay.emitEventToMultipleUsers(userIds, 'notification', payload);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_CREATED}`)
  async taskCreatedNotification(@Payload() message) {
    console.log(
      'Task Created Notification Consumer triggered',
      'NotificationConsumer',
      JSON.stringify(message, null, 2),
    );
    this.handleTaskNotification(NotificationTopic.TASK_CREATED, message).catch((error) => {
      console.error('Error in task created notification', error);
    });
    this.sendTaskCreatedToSpecificChannel(message).catch((error) => {
      console.error('Error in sending task created to specific channel', error);
    });
  }

  @EventPattern(`notification-${NotificationTopic.TASK_UPDATED}`)
  async taskUpdatedNotification(@Payload() message) {
    console.log(
      'Task Updated Notification Consumer triggered',
      'NotificationConsumer',
      JSON.stringify(message, null, 2),
    );
    this.handleTaskNotification(NotificationTopic.TASK_UPDATED, message).catch((error) => {
      console.error('Error in task updated notification', error);
    });
    this.sendTaskUpdatedToSpecificChannel(message).catch((error) => {
      console.error('Error in sending task updated to specific channel', error);
    });
  }

  @EventPattern(`notification-${NotificationTopic.TASK_STATE_CHANGED}`)
  async taskStateChangeNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_STATE_CHANGED, message);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_ASSIGNED_TO_GROUP}`)
  async taskAssignedToGroupNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_ASSIGNED_TO_GROUP, message);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_ASSIGNED_TO_USER}`)
  async taskAssignedToUserNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_ASSIGNED_TO_USER, message);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_NOTE_ADDED}`)
  async taskNoteAddedNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_NOTE_ADDED, message);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_REJECTED}`)
  async taskRejectNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_REJECTED, message);
  }

  @EventPattern(`notification-${NotificationTopic.CALL_CREATED}`)
  async callCreatedNotification(@Payload() message) {
    console.log(
      'Call Created Notification Consumer triggered',
      'NotificationConsumer',
      JSON.stringify(message, null, 2),
    );
    await this.sendCallCreatedToSpecificChannel(message);
  }

  @EventPattern(`notification-${NotificationTopic.CALL_ASSIGNED}`)
  async callAssignedNotification(@Payload() message) {
    console.log(
      'Call Assigned Notification Consumer triggered',
      'NotificationConsumer',
      JSON.stringify(message, null, 2),
    );
    await this.sendCallAssignedToSpecificChannel(message);
  }

  @EventPattern(`notification-${NotificationTopic.CALL_STATUS_UPDATED}`)
  async callStatusUpdatedNotification(@Payload() message) {
    console.log(
      'Call Status Updated Notification Consumer triggered',
      'NotificationConsumer',
      JSON.stringify(message, null, 2),
    );
    await this.sendCallStatusUpdatedToSpecificChannel(message);
  }

  @EventPattern(`notification-${NotificationTopic.USER_SESSION_DELETED}`)
  async userSessionDeletedNotification(@Payload() message) {
    console.log(
      'User Session Deleted Notification Consumer triggered',
      'NotificationConsumer',
      JSON.stringify(message, null, 2),
    );
    this.socketGateWay.emitEventToUser(message?.userId, NotificationTopic.USER_SESSION_DELETED, message);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_IN_APPROVE}`)
  async taskInApproveNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_IN_APPROVE, message);
  }

  @EventPattern(`notification-${NotificationTopic.TASK_CLOSED}`)
  async taskClosedNotification(@Payload() message) {
    await this.handleTaskNotification(NotificationTopic.TASK_CLOSED, message);
  }

  @EventPattern(`notification-${NotificationTopic.WAREHOUSE}`)
  async warehouseNotification(@Payload() message) {
    await this.handleWarehouseNotification(NotificationTopic.WAREHOUSE, message);
  }

  private async sendCallCreatedToSpecificChannel(message: any) {
    const { payload } = message;

    const channelName = 'call-list';

    const notificationPayload = {
      type: 'CALL_CREATED',
      operationType: NotificationTopic.CALL_CREATED,
      payload,
      timestamp: new Date().toISOString(),
    };

    this.socketGateWay.emitEventToChannel(channelName, 'call-created', notificationPayload);
  }

  private async sendCallAssignedToSpecificChannel(message: any) {
    const { payload } = message;

    const channelName = 'call-list';

    const notificationPayload = {
      type: 'CALL_ASSIGNED',
      operationType: NotificationTopic.CALL_ASSIGNED,
      payload,
      timestamp: new Date().toISOString(),
    };

    this.socketGateWay.emitEventToChannel(channelName, 'call-assigned', notificationPayload);
  }

  private async sendCallStatusUpdatedToSpecificChannel(message: any) {
    const { payload } = message;

    const channelName = 'call-list';

    const notificationPayload = {
      type: 'CALL_STATUS_UPDATED',
      operationType: NotificationTopic.CALL_STATUS_UPDATED,
      payload,
      timestamp: new Date().toISOString(),
    };

    this.socketGateWay.emitEventToChannel(channelName, 'call-status-updated', notificationPayload);
  }

  private async sendTaskCreatedToSpecificChannel(message: any) {
    const { payload } = message;

    const channelName = 'task-list';

    const notificationPayload = {
      type: 'TASK_CREATED',
      operationType: NotificationTopic.TASK_CREATED,
      payload,
      timestamp: new Date().toISOString(),
    };

    this.socketGateWay.emitEventToChannel(channelName, 'task-created', notificationPayload);
  }

  private async sendTaskUpdatedToSpecificChannel(message: any) {
    const { payload } = message;

    const channelName = 'task-list';

    const notificationPayload = {
      type: 'TASK_UPDATED',
      operationType: NotificationTopic.TASK_UPDATED,
      payload,
      timestamp: new Date().toISOString(),
    };

    this.socketGateWay.emitEventToChannel(channelName, 'task-updated', notificationPayload);
  }
}
