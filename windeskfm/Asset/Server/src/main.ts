import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { kafkaOptions } from './common/configs/message.broker.options';
import { LoggingInterceptor, MongoExceptionFilter } from '@signumtte/ifmcommon';
import { i18nValidationErrorFactory, I18nValidationExceptionFilter } from 'nestjs-i18n';

import { Neo4jErrorFilter } from '@signumtte/sgnm-neo4j';
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './common/exception filters/exception.filter';
import { RealmInterceptor } from './common/interceptors/realm.interceptor';
//import { CustomLogger } from './customLogger/CustomLogger';
//import { WinstonModule } from 'nest-winston';

var boolParser = require('express-query-boolean');
import * as dotenv from 'dotenv';
dotenv.config();

async function bootstrap() {
  try {
    console.log('NODE_ENV:', process.env.NODE_ENV);

    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      require('./instrument');
    }

    // const customLoggerService = new CustomLogger();

    // const options = {
    //   key: fs.readFileSync('src/certificates/key.pem'),
    //   cert: fs.readFileSync('src/certificates/cert.pem'),
    // };
    const app = await NestFactory.create(AppModule, {
      abortOnError: false,
      //logger: WinstonModule.createLogger(customLoggerService.createLoggerConfig),
    });

    app.use(boolParser());

    const configService = app.get<ConfigService>(ConfigService);
    app.connectMicroservice(kafkaOptions);
    app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,PATCH,DELETE');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Accept');
      next();
    });

    app.enableCors({
      allowedHeaders: '*',
      origin: '*',
    });

    const config = new DocumentBuilder()
      .setTitle('Asset Microservice Endpoints')
      .setDescription('Asset Transactions')
      .setVersion('1.0')
      .addTag('asset')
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
      new HttpExceptionFilter(
        { brokers: [configService.get('KAFKA_BROKER')], clientId: configService.get('KAFKA_CLIENT_ID') },
        'ASSET_EXCEPTIONS',
      ),
      new MongoExceptionFilter(
        { brokers: [configService.get('KAFKA_BROKER')], clientId: configService.get('KAFKA_CLIENT_ID') },
        'ASSET_EXCEPTIONS',
      ),
      new Neo4jErrorFilter(),
      new I18nValidationExceptionFilter(),
    );
    app.useGlobalInterceptors(
      new RealmInterceptor(),
    );
    // app.useGlobalInterceptors(
    //   new LoggingInterceptor(
    //     { brokers: [configService.get('KAFKA_BROKER')], clientId: configService.get('KAFKA_CLIENT_ID') },
    //     'ASSET_LOGGER',
    //     'ASSET_OPERATION',
    //   ),
    //   //new TimeoutInterceptor(),
    // );
    // app.enableCors({
    //   origin: '*',
    // });
    await app.startAllMicroservices();
    await app.listen(configService.get('APP_PORT'));
  } catch (error) {
    console.log(error);
  }
}
bootstrap();
