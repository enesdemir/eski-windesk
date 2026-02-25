import * as dotenv from 'dotenv';
dotenv.config();

export const Queues = {
  // MAINTENANCE = 'Maintenance' + process.env.NEO4J_DATABASE,
  MAINTENANCE: `${process.env.NEO4J_DATABASE}-${process.env.QUEUE_NAME}-Maintenance`,
  SUPPORT: `${process.env.NEO4J_DATABASE}-${process.env.QUEUE_NAME}-Support`,
};
