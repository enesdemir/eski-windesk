import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { kafkaOptions } from './common/configs/message.broker.options';
import { EmployeeTopics } from './common/const/kafta.topic.enum';
import { LoggingInterceptor, MongoExceptionFilter } from '@signumtte/ifmcommon';
import {
  i18nValidationErrorFactory,
  I18nValidationExceptionFilter,
} from 'nestjs-i18n';
import { kafkaConf } from './common/const/kafka.conf';
import { Neo4jErrorFilter } from 'sgnm-neo4j';
import { ConfigService } from '@nestjs/config';
import { json } from 'body-parser';
import { HttpExceptionFilter } from './common/exception filters/exception.filter';
declare const module: any;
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
      bufferLogs: true,
    });
    const configService = app.get<ConfigService>(ConfigService);
    if (module.hot) {
      module.hot.accept();
      module.hot.dispose(() => app.close());
    }
    app.connectMicroservice(kafkaOptions);
    app.use(json({ limit: '15mb' }));

    const config = new DocumentBuilder()
      .setTitle('Warehouse Microservice Endpoints')
      .setDescription('Warehouse Transactions')
      .setVersion('1.0')
      .addTag('warehouse')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        exceptionFactory: i18nValidationErrorFactory,
      }),
    );
    app.useGlobalFilters(
      new HttpExceptionFilter(kafkaConf, EmployeeTopics.EMPLOYEE_EXCEPTIONS),
      new MongoExceptionFilter(kafkaConf, EmployeeTopics.EMPLOYEE_EXCEPTIONS),
      new Neo4jErrorFilter(),
      new I18nValidationExceptionFilter(),
    );
    app.useGlobalInterceptors(
      new LoggingInterceptor(
        kafkaConf,
        EmployeeTopics.EMPLOYEE_LOGGER,
        EmployeeTopics.EMPLOYEE_OPERATION,
      ),
    );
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
