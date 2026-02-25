// import trace from './tracing';
import { Logger, LogLevel, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { kafkaOptions } from './common/configs/message.broker.options';
import { WorkOrderTopics } from './common/const/kafta.topic.enum';
import { LoggingInterceptor, MongoExceptionFilter } from '@signumtte/ifmcommon';
import { WinstonModule } from 'nest-winston';
import { i18nValidationErrorFactory, I18nValidationExceptionFilter } from 'nestjs-i18n';
import { kafkaConf } from './common/const/kafka.conf';
import { Neo4jErrorFilter } from '@signumtte/sgnm-neo4j';
import { ConfigService } from '@nestjs/config';
import { json } from 'body-parser';
import { HttpExceptionFilter } from './common/exception filters/exception.filter';
import { RealmInterceptor } from './common/interceptors/realm.interceptor';
declare const module: any;
import * as dotenv from 'dotenv';
dotenv.config();

async function bootstrap() {
  try {

    // if (process.env.NODE_ENV === 'production') trace.start();
    console.log('NODE_ENV:', process.env.NODE_ENV);

    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      require('./instrument');
    }
    // const customLoggerService = new CustomLogger();
    const app = await NestFactory.create(AppModule, {
      abortOnError: false,
      cors: true,
      bufferLogs: true,
      // logger: WinstonModule.createLogger(customLoggerService.createLoggerConfig),
    });
    const configService = app.get<ConfigService>(ConfigService);
    if (module.hot) {
      module.hot.accept();
      module.hot.dispose(() => app.close());
    }
    app.connectMicroservice(kafkaOptions);
    app.use(json({ limit: '15mb' }));

    const config = new DocumentBuilder()
      .setTitle('WorkOrder Microservice Endpoints')
      .setDescription('Workorder Transactions')
      .setVersion('1.0')
      .addTag('workorder')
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
      new Neo4jErrorFilter(),
      new I18nValidationExceptionFilter(),
      // new RpcExceptionFilter()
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
