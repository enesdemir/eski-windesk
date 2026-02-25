// import * as winston from 'winston';
// import DailyRotateFile = require('winston-daily-rotate-file');
// import { utilities as nestWinstonModuleUtilities } from 'nest-winston';
// import * as dotenv from 'dotenv';
// import { Injectable, LoggerService } from '@nestjs/common';
// dotenv.config();

// @Injectable()
// export class CustomLogger implements LoggerService {
//   dailyRotateFileTransport: any = null;
//   createLoggerConfig: winston.LoggerOptions = null;
//   private logger: winston.Logger

//   constructor() {
//     // A transport for winston which logs to a rotating file based on date
//     this.dailyRotateFileTransport = new DailyRotateFile({
//       filename: `logs/app_log-%DATE%.log`,
//       zippedArchive: false,
//       maxSize: '20m',
//       maxFiles: '1d',
//     });

//     this.createLoggerConfig = {
//       level: process.env.LOGGER_LEVELS || 'info',
//       format: winston.format.combine(
//         //winston.format.colorize({ all: true }),
//         winston.format.label({
//           label: '🪵',
//         }),
//         winston.format.timestamp({
//           format: 'DD-MM-YYYY HH:mm:ss',
//         }),
//         winston.format.ms(),
//         winston.format.printf(({ level, message, timestamp, label }) => {
//           return `${String(label).padEnd(3)} [${timestamp}] [${level.toUpperCase()}]: ${message}`;
//         }),
//         winston.format.colorize({ all: true }),
//       ),

//       transports: [
//         new winston.transports.Console({
//           level: process.env.LOGGER_LEVELS,
//         }),
//         //Uncomment the line below to enable logging files
//         //this.dailyRotateFileTransport,
//       ],
//     };
//     this.logger = winston.createLogger(this.createLoggerConfig);

//     console.log = (message: any, params?: any) => {
//       this.logger.debug(message, params);
//     };
//   }
//   log(message: string) {
//     this.logger.info(message);
//   }
//   error(message: string, trace: string) {
//     this.logger.error(message, trace);
//   }
//   warn(message: string) {
//     this.logger.warning(message);
//   }
//   debug(message: string) {
//     this.logger.debug(message);
//   }
//   verbose(message: string) {
//     this.logger.verbose(message);
//   }
// }
