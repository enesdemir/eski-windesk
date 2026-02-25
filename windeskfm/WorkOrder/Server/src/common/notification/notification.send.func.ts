import { NotificationTopic } from '../const/notification.enum';

type Payload = {
  task: {
    id: number;
    taskCode: string;
    [key: string]: any; // Allow additional keys
  };
};

type PayloadCall = {
  call: {
    id: number;
    callCode: string;
    [key: string]: any; // Allow additional keys
  };
};

type PayloadEmail = {
  taskCode: string;
  [key: string]: any;
}

export const sendTaskNotification = async (
  kafkaService,
  operationType: NotificationTopic,
  userReferenceIds: string[],
  notificationTemplateKey: string,
  payload: Payload & { title?: string; body?: string }, // Use the updated type
) => {
  kafkaService.producerSendMessage(
    `notification-${operationType}`,
    JSON.stringify({
      notificationTemplateKey,
      payload,
      userReferenceIds,
    }),
  );
};

export const sendTaskNotificationEmail = async (
  kafkaService,
  operationType: string = "sendEmail",
  realm: string,
  to: string[],
  templateKey: string,
  replacements: PayloadEmail,
  subject: string
) => {
  await kafkaService.producerSendMessage(
    operationType,
    JSON.stringify({
      to,
      subject,
      templateKey,
      realm,
      replacements
    }),
  );
};

export const sendCallNotification = async (
  kafkaService,
  operationType: NotificationTopic,
  userReferenceIds: string[],
  notificationTemplateKey: string,
  payload: PayloadCall, // Use the updated type
) => {
  kafkaService.producerSendMessage(
    `notification-${operationType}`,
    JSON.stringify({
      notificationTemplateKey,
      payload,
      userReferenceIds,
    }),
  );
};