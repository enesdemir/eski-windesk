import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { kafkaOptions } from './common/configs/message.broker.options';
import {
  Topics,
  LoggingInterceptor,
  TimeoutInterceptor,
  MongoExceptionFilter,
  CustomRpcExceptionFilter,
} from '@signumtte/ifmcommon';
import { i18nValidationErrorFactory, I18nValidationExceptionFilter } from 'nestjs-i18n';
import { kafkaConf } from './common/const/kafka.conf';
import { Neo4jErrorFilter } from '@signumtte/sgnm-neo4j';
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './common/exception filters/exception.filter';
import { RealmInterceptor } from './common/interceptors/realm.interceptor';
// import { CustomLogger } from './customLogger/CustomLogger';
// import { WinstonModule } from 'nest-winston';
import * as bodyParser from 'body-parser';
import * as dotenv from 'dotenv';

dotenv.config();

async function bootstrap() {
  try {
    console.log('NODE_ENV:', process.env.NODE_ENV);

    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      require('./instrument');
    }

    const app = await NestFactory.create(AppModule, {
      abortOnError: false,
      cors: true,
      //logger: WinstonModule.createLogger(customLoggerService.createLoggerConfig),
    });
    // app.use(express.json({ limit: '10000mb' }));
    app.use(bodyParser.json({ limit: '100mb' }));
    const configService = app.get<ConfigService>(ConfigService);
    app.connectMicroservice(kafkaOptions);

    const config = new DocumentBuilder()
      .setTitle('USER Microservice Endpoints')
      .setDescription('USER Transactions')
      .setVersion('1.0')
      .addTag('user')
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
      new HttpExceptionFilter(kafkaConf, Topics.USER_EXCEPTIONS),
      new MongoExceptionFilter(kafkaConf, Topics.USER_EXCEPTIONS),
      new Neo4jErrorFilter(),
      new I18nValidationExceptionFilter(),
    );
    app.useGlobalInterceptors(
      new RealmInterceptor(),
    );
    // app.useGlobalInterceptors(
    //   new LoggingInterceptor(kafkaConf, Topics.USER_LOGGER, Topics.USER_OPERATION),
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
