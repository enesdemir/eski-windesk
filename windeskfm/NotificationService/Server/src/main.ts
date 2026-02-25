import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { kafkaOptions } from './common/configs/message.broker.options';
import { WorkOrderTopics } from './common/const/kafta.topic.enum';
import { LoggingInterceptor, MongoExceptionFilter } from '@signumtte/ifmcommon';
import { i18nValidationErrorFactory, I18nValidationExceptionFilter } from 'nestjs-i18n';
import { kafkaConf } from './common/const/kafka.conf';
import { ConfigService } from '@nestjs/config';
import { json } from 'body-parser';
import { HttpExceptionFilter } from './common/exception filters/exception.filter';
import { RealmInterceptor } from './common/interceptors/realm.interceptor';
import * as dotenv from 'dotenv';
dotenv.config();

async function bootstrap() {
  try {
    console.log('NODE_ENV:', process.env.NODE_ENV);

    // Handle unhandled errors globally to prevent crashes
    process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
      // Don't exit the process, just log the error
    });

    process.on('uncaughtException', (error: Error) => {
      console.error('Uncaught Exception:', error);
      // For Redis socket errors, don't crash the app
      if (error.message && error.message.includes('Socket closed unexpectedly')) {
        console.log('Redis socket error detected, continuing...');
        return;
      }
      // For other critical errors, you might want to exit gracefully
      // process.exit(1);
    });

    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      require('./instrument');
    }

    const app = await NestFactory.create(AppModule, { abortOnError: false, cors: true });
    const configService = app.get<ConfigService>(ConfigService);
    app.connectMicroservice(kafkaOptions);
    app.use(json({ limit: '15mb' }));

    //app.use(graphqlUploadExpress({maxFileSize: 1000000, maxFiles: 10}));

    const config = new DocumentBuilder()
      .setTitle('Notification Microservice Endpoints')
      .setDescription('Notification Transactions')
      .setVersion('1.0')
      .addTag('notification')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth', // This name here is important for matching up with @ApiBearerAuth() in your controller!
      )
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    app.useGlobalPipes(new ValidationPipe({ whitelist: true, exceptionFactory: i18nValidationErrorFactory }));
    app.useGlobalFilters(
      new HttpExceptionFilter(kafkaConf, WorkOrderTopics.WORKORDER_EXCEPTIONS),
      new MongoExceptionFilter(kafkaConf, WorkOrderTopics.WORKORDER_EXCEPTIONS),
      new I18nValidationExceptionFilter(),
    );
    app.useGlobalInterceptors(
      new RealmInterceptor(),
    );
    // app.useGlobalInterceptors(
    //   new LoggingInterceptor(kafkaConf, WorkOrderTopics.WORKORDER_LOGGER, WorkOrderTopics.WORKORDER_OPERATION),
    //   //new TimeoutInterceptor(),
    // );
    app.enableCors({
      origin: '*',
    });
    await app.startAllMicroservices();
    await app.listen(configService.get('APP_PORT'));
  
  } catch (error) {
    console.log(error);
  }
}
bootstrap();
