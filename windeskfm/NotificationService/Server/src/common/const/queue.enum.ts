import * as dotenv from 'dotenv';
dotenv.config();

export const Queues = {
  EMAIL: `${process.env.NEO4J_DATABASE}-${process.env.QUEUE_NAME}`,
  NOTIFICATION_CLEANUP: `${process.env.NEO4J_DATABASE}-notification-cleanup`,
};
