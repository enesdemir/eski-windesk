import { CacheModule, Module } from '@nestjs/common';
import { SentryModule, SentryGlobalGraphQLFilter } from '@sentry/nestjs/setup';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ConnectionEnums } from './common/const/connection.enum';
import { I18nModule } from 'nestjs-i18n';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import * as Joi from 'joi';
import { MulterModule } from '@nestjs/platform-express';
import * as redisStore from 'cache-manager-redis-store';
import { i18nOptions } from './common/configs/i18n.options';
import { KeycloakModule } from './common/keycloak/keycloak.module';
import { HttpCacheInterceptor, KafkaModule, TransforLabelsInterceptor } from '@signumtte/ifmcommon';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jExcelModule } from 'sgnm-neo4j-excel/dist';
import { OrganizationModule } from './organization/organization.module';
import { InfraModule } from './infra/infra.module';

import { HealthModule } from './health/health.module';
//import { CronModule } from './cron/cron.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SapModule } from './sap/sap.module';
import { YYSModule } from './yys/yys.module';
import { ClassificationModule } from './classification/classification.module';
import { SiemensModule } from './siemens/siemens.module';
import { AnnouncemetModule } from './announcementListener/announcement.listener.module';
import { MetricModule } from './metrics/metric.module';
import { AxiosRetryModule } from 'nestjs-axios-retry';
import axiosRetry from 'axios-retry';
import * as dotenv from 'dotenv';
import { FacilityManagementModule } from './facilityManagement/facilityManagement.module';
import { WorkOrderModule } from './workorderListener/workorder.listener.module';
import { OGM } from '@neo4j/graphql-ogm';
import { OgmModule } from './ogm/ogm.module';
import { GraphqlModule } from './graphql/graphql.module';
import { GeneralGraphqlModule } from './graphql/general-graphql.module';
import { DesigoModule } from './desigoCC/desigo.module';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
// import { BullModule } from '@nestjs/bull';

import { RequestContextModule } from 'nestjs-request-context';
import { MigrationsModule } from './migrations/migrations.module';
import { NtlmHandlerModule } from './ntlm-handler/ntlm-handler.module';
dotenv.config();
@Module({
  imports: [
    FeatureFlagModule.forRoot({
      graphqlEndpoint: process.env.FEATURE_FLAG_URL, // Your GraphQL API endpoint
      redisOptions: { host: process.env.CACHE_HOST, port: process.env.CACHE_PORT },      // Redis configuration
      applicationName: 'CAFM',                            // Application name for feature flags
      stageName: process.env.FEATURE_FLAG_STAGE_NAME,                                    // Global stage configuration
      defaultCustomerInstance:process.env.FEATURE_FLAG_CUSTOMER,    // Optional for single-tenant mode
  }),
  
    RequestContextModule,
    SentryModule.forRoot(),
    AxiosRetryModule.forRoot({
      axiosRetryConfig: {
        retries: 5,
        retryDelay: axiosRetry.exponentialDelay,
        shouldResetTimeout: true,
        // retryCondition: (error) => error.response.status === 429, // use default retry condition for now
        onRetry: (retryCount, error, requestConfig) => {
          console.log(`Retrying request attempt ${retryCount}`);
        },
      },
    }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        ttl: configService.get('CACHE_TTL'), //time to keep in cache in seconds
        store: redisStore,
        host: configService.get('CACHE_HOST'),
        port: +configService.get('CACHE_PORT'),
        isGlobal: true,
        max: +configService.get('CACHE_MAX'), // maximum number of items in cache
      }),
      inject: [ConfigService],
    }),

    MulterModule.register({
      dest: './upload',
    }),

    KeycloakModule,

    I18nModule.forRoot(i18nOptions(__dirname)),
    MongooseModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        uri: config.get('DATABASE_LINK'),

        // dbName: config.get('INTEGRATION_DB_NAME'),
        dbName: "WindeskMongoDB",
        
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

    // BullModule.forRootAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    //   useFactory: (configService: ConfigService) => ({
    //     redis: {
    //       host: configService.get('CACHE_HOST'),
    //       port: configService.get('CACHE_PORT'),
    //     },
    //   }),
    // }),

    ScheduleModule.forRoot(),

    OrganizationModule,
    InfraModule,
    SapModule,
    DesigoModule,
    YYSModule,
    HealthModule,
    ClassificationModule,
    SiemensModule,
    AnnouncemetModule,
    WorkOrderModule,
    MetricModule,
    FacilityManagementModule,
    GeneralGraphqlModule,
    GraphqlModule,
    OgmModule,
    FeatureFlagModule.forRoot({
      graphqlEndpoint: process.env.FEATURE_FLAG_URL, // Your GraphQL API endpoint
      redisOptions: { host: process.env.CACHE_HOST, port: process.env.CACHE_PORT },      // Redis configuration
      applicationName: 'CAFM',                            // Application name for feature flags
      stageName: process.env.FEATURE_FLAG_STAGE_NAME,                                    // Global stage configuration
      defaultCustomerInstance:process.env.FEATURE_FLAG_CUSTOMER,    // Optional for single-tenant mode
  }),
  MigrationsModule.forRoot({
    autoRun: true, // Microservis başladığında otomatik çalıştır
    enableController: true, // REST API endpoint'lerini aktif et
  }), 
    ...([
      'production',
      // "signumdemo"
    ].includes(process.env.NODE_ENV)
      ? []
      : []), NtlmHandlerModule,
  ],
  providers: [
    //to cache all get request
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: HttpCacheInterceptor,
    // },
    { provide: APP_INTERCEPTOR, useClass: TransforLabelsInterceptor },
    {
      provide: APP_FILTER,
      useClass: SentryGlobalGraphQLFilter,
    },
  ],
})
export class AppModule {}
