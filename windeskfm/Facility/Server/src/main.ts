import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { kafkaOptions } from './common/configs/message.broker.options';
import { Topics, LoggingInterceptor, MongoExceptionFilter } from '@signumtte/ifmcommon';
import { i18nValidationErrorFactory, I18nValidationExceptionFilter } from 'nestjs-i18n';
import { kafkaConf } from './common/const/kafka.conf';
import { Neo4jErrorFilter } from '@signumtte/sgnm-neo4j';
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './common/exception filters/exception.filter';
import { RealmInterceptor } from './common/interceptors/realm.interceptor';
import * as dotenv from 'dotenv';
dotenv.config();

async function bootstrap() {
  try {

    // if node_env is production, import instrument
    console.log('NODE_ENV:', process.env.NODE_ENV);

    if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
      require('./instrument');
    }

    // const options = {
    //   key: fs.readFileSync('src/certificates/key.pem'),
    //   cert: fs.readFileSync('src/certificates/cert.pem'),
    // };
    // process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';
    // process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

    const app = await NestFactory.create(AppModule, {
      abortOnError: false,
      //httpsOptions: { key: options.key, cert: options.cert, },
    });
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
      .setTitle('Facility Microservice Endpoints')
      .setDescription('Facility Transactions')
      .setVersion('1.0')
      .addTag('facility')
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
      new HttpExceptionFilter(kafkaConf, Topics.FACILITY_EXCEPTIONS),
      new MongoExceptionFilter(kafkaConf, Topics.FACILITY_EXCEPTIONS),
      new Neo4jErrorFilter(),
      new I18nValidationExceptionFilter(),
    );
    app.useGlobalInterceptors(
      new RealmInterceptor(),
      new LoggingInterceptor(kafkaConf, Topics.FACILITY_LOGGER, Topics.FACILITY_OPERATION),
      //new TimeoutInterceptor(),
    );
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
