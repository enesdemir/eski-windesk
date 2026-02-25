// import trace from './tracing';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/exceptionFilters/exception.filter';
import { I18nService } from 'nestjs-i18n';
import { AppModule } from './app.module';
import { kafkaOptions } from './common/configs/message.broker.options';
import { kafkaConf } from './common/const/kafka.conf';
import { MinioTopis } from './common/const/kafta.topic.enum';
import { LoggingInterceptor } from './common/interceptors/logger.interceptor';
import { RealmInterceptor } from './common/interceptors/realm.interceptor';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';
dotenv.config();


async function bootstrap() {

  // if(process.env.NODE_ENV === 'production') trace.start();
  console.log('NODE_ENV:', process.env.NODE_ENV);

  if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
    require('./instrument');
  }
  
  
  const app = await NestFactory.create(AppModule);

  //to get i18nService from app module
  const i18NService = app.get<I18nService>(I18nService);
  const configService = app.get<ConfigService>(ConfigService);
  app.connectMicroservice(kafkaOptions);
  const config = new DocumentBuilder()
    .setTitle('Minio File Microservice Endpoints')
    .setDescription('Minio File Storage Microservice Endpoints')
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
      'JWT-auth', // This name here is important for matching up with @ApiBearerAuth() in controller!!!
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  app.enableCors({
    origin: '*',
  });
  app.useGlobalInterceptors(new RealmInterceptor());
  // app.useGlobalInterceptors(new LoggingInterceptor());
  // app.useGlobalFilters(new HttpExceptionFilter(i18NService, kafkaConf as any, MinioTopis.MINIO_EXCEPTIONS));
  app.useGlobalFilters(new HttpExceptionFilter(kafkaConf, MinioTopis.MINIO_EXCEPTIONS));
  await app.startAllMicroservices();
  await app.listen(configService.get('APP_PORT'));
}
bootstrap();
