import { Logger, Module } from '@nestjs/common';
import { SentryModule, SentryGlobalGraphQLFilter } from '@sentry/nestjs/setup';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ConnectionEnums } from './common/const/connection.enum';
import { I18nModule } from 'nestjs-i18n';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import * as Joi from 'joi';
import { MulterModule } from '@nestjs/platform-express';
import * as redisStore from 'cache-manager-redis-store';
import { AxiosRetryModule } from 'nestjs-axios-retry';
import axiosRetry from 'axios-retry';

import { i18nOptions } from './common/configs/i18n.options';
import { KeycloakModule } from './common/keycloak/keycloak.module';
import { HttpCacheInterceptor, KafkaModule, TransforLabelsInterceptor } from '@signumtte/ifmcommon';
import { Neo4jModule } from 'sgnm-neo4j/dist';
import { Neo4jExcelModule } from 'sgnm-neo4j-excel/dist';

import { ScheduleModule } from '@nestjs/schedule';

import { CommonListener } from './common/listeners/common.listener';
import { HealthModule } from './health/health.module';
import { GeneralGraphqlModule } from './graphql/general-graphql.module';
import { GraphqlModule } from './graphql/graphql.module';

import { CacheModule } from '@nestjs/cache-manager';
// import { BullModule } from '@nestjs/bull';
import { OgmModule } from './ogm/ogm.module';

import * as dotenv from 'dotenv';
import { RedisModule } from './redis/redis.module';
import { LoggerModule } from 'nestjs-pino';
import { FileUploadModule } from './fileUpload/fileUpload.module';
import { RequestContextModule } from 'nestjs-request-context';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
import { SiteController } from './site/controller/site.controller';
import { SiteService } from './site/services/site.service';
import { SiteRepository } from './site/repositories/site.repository';
import { MigrationsModule } from './migrations/migrations.module';
import { DocumentRepository } from './document/repositories/document.repository';
import { DocumentService } from './document/services/document.service';
import { DocumentController } from './document/controller/document.controller';
import { HttpRequestHandler } from './common/class/http.request.helper.class';
import { http } from 'winston';
import { HttpModule } from '@nestjs/axios';
import { DocumentModule } from './document/document.module';
import { PeriodModule } from './period/period.module';
import { PeriodService } from './period/services/period.service';
import { PeriodRepository } from './period/repositories/period.repository';
import { PersonService } from './person/services/person.service';
import { PersonResolver } from './person/person.resolver';
import { PersonRepository } from './person/repositories/person.repository';
import { PersonModule } from './person/person.module';
import { DebtRepository } from './debt/repositories/debt.repository';
import { DebtService } from './debt/services/debt.service';
import { DebtModule } from './debt/debt.module';
import { BudgetTreeService } from './budgetTree/services/budgetTree.service';
import { BudgetTreeRepository } from './budgetTree/repositories/budgetTree.repository';
import { BudgetTreeModule } from './budgetTree/budgetTree.module';
import { BudgetModule } from './budget/budget.module';
import { BudgetService } from './budget/services/budget.service';
import { BudgetRepository } from './budget/repositories/budget.repository';
import { LimeSurveyModule } from './limeSurvey/limeSurvey.module';
import { LimeSurveyService } from './limeSurvey/services/limeSurvey.service';
import { LimeSurveyRepository } from './limeSurvey/repositories/limeSurvey.repository';
import { ExpenseModule } from './expense/expense.module';
import { ExpenseService } from './expense/services/expense.service';
import { ExpenseRepository } from './expense/repositories/expense.repository';
import { SiteModule } from './site/site.module';
import { AnnouncementModule } from './announcement/announcement.module';
import { AnnouncementService } from './announcement/services/announcement.service';
import { CompanyModule } from './company/company.module';
import { EquationModule } from './equation/equation.module';
dotenv.config();

@Module({
  controllers: [CommonListener, SiteController, DocumentController],
  imports: [
    HttpModule,
    DocumentModule,
    PeriodModule,
    PersonModule,
    SiteModule,
    DebtModule,
    LimeSurveyModule,
    BudgetTreeModule,
    BudgetModule,
    ExpenseModule,
    AnnouncementModule,
    CompanyModule,
    EquationModule,
    FeatureFlagModule.forRoot({
      graphqlEndpoint: process.env.FEATURE_FLAG_URL, // Your GraphQL API endpoint
      redisOptions: { host: process.env.CACHE_HOST, port: process.env.CACHE_PORT }, // Redis configuration
      applicationName: 'CAFM', // Application name for feature flags
      stageName: process.env.FEATURE_FLAG_STAGE_NAME, // Global stage configuration
      defaultCustomerInstance: process.env.FEATURE_FLAG_CUSTOMER, // Optional for single-tenant mode
    }),
    RequestContextModule,
    SentryModule.forRoot(),
    AxiosRetryModule.forRoot({
      axiosRetryConfig: {
        retries: 5,
        retryDelay: axiosRetry.exponentialDelay,
        shouldResetTimeout: true,
        onRetry: (retryCount, error, requestConfig) => {
          console.log(`Retrying request attempt ${retryCount}`);
        },
      },
    }),
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
      newListener: false,
      removeListener: false,
      maxListeners: 10,
      verboseMemoryLeak: true,
      ignoreErrors: false,
    }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      isGlobal: true,
      useFactory: async (configService: ConfigService) => ({
        ttl: configService.get('CACHE_TTL'), //time to keep in cache in seconds
        store: redisStore,
        host: configService.get('CACHE_HOST'),
        port: +configService.get('CACHE_PORT'),
        max: +configService.get('CACHE_MAX'), // maximum number of items in cache
      }),
      inject: [ConfigService],
    }),

    MulterModule.register({
      dest: './upload',
    }),
    ScheduleModule.forRoot(),

    KeycloakModule,

    I18nModule.forRoot(i18nOptions(__dirname)),
    MongooseModule.forRootAsync({
      connectionName: ConnectionEnums.USER,
      useFactory: (config: ConfigService) => ({
        uri: config.get('DATABASE_LINK'),

        dbName: config.get('USER_DB_NAME'),
        user: config.get('DB_USER'),
        pass: config.get('DB_PASS'),
      }),
      inject: [ConfigService],
    }),

    Neo4jModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        host: configService.get('NEO4J_HOST'),
        password: configService.get('NEO4J_PASSWORD'),
        port: configService.get('NEO4J_PORT'),
        scheme: configService.get('NEO4J_SCHEME'),
        username: configService.get('NEO4J_USERNAME'),
        database: configService.get('NEO4J_DATABASE'),
      }),
    }),

    Neo4jExcelModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        host: configService.get('NEO4J_HOST'),
        password: configService.get('NEO4J_PASSWORD'),
        port: configService.get('NEO4J_PORT'),
        scheme: configService.get('NEO4J_SCHEME'),
        username: configService.get('NEO4J_USERNAME'),
        database: configService.get('NEO4J_DATABASE'),
      }),
    }),

    KafkaModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        brokers: [configService.get('KAFKA_BROKER')],
        clientId: configService.get('KAFKA_CLIENT_ID'),
      }),
    }),

    ConfigModule.forRoot({
      envFilePath:
        process.env.NODE_ENV == 'signumdemo' || process.env.NODE_ENV == 'production'
          ? `.env.${process.env.NODE_ENV}`
          : `.env`,
      isGlobal: true,
      validationSchema: Joi.object({
        DATABASE_LINK: Joi.string().required(),
        CACHE_HOST: Joi.string().required(),
        CACHE_PORT: Joi.string().required(),
      }),
    }),
    HealthModule,
    GeneralGraphqlModule,
    GraphqlModule,
    FileUploadModule,
    OgmModule,
    RedisModule,
    MigrationsModule.forRoot({
      autoRun: true, // Microservis başladığında otomatik çalıştır
      enableController: true, // REST API endpoint'lerini aktif et
    }),
    ...([
      'production',
      // "signumdemo"
    ].includes(process.env.NODE_ENV)
      ? [LoggerModule]
      : []),
  ],
  providers: [
    SiteService,
    SiteRepository,
    DocumentService,
    DocumentRepository,
    PeriodService,
    PeriodRepository,
    PersonService,
    PersonRepository,
    DebtService,
    DebtRepository,
    BudgetTreeService,
    BudgetTreeRepository,
    BudgetService,
    BudgetRepository,
    LimeSurveyService,
    LimeSurveyRepository,
    ExpenseService,
    ExpenseRepository,
    SiteService,
    SiteRepository,

    { provide: APP_INTERCEPTOR, useClass: TransforLabelsInterceptor },
    Logger,
    {
      provide: APP_FILTER,
      useClass: SentryGlobalGraphQLFilter,
    },
  ],
})
export class AppModule {}
