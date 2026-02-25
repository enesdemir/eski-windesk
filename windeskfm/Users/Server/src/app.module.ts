import { Module } from '@nestjs/common';
import { SentryModule, SentryGlobalFilter } from '@sentry/nestjs/setup';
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
import { UsersModule } from './users/users.module';
import { CronModule } from './cron/cron.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CommonListener } from './common/listeners/common.listener';
import { GraphqlModule } from './graphql/graphql.module';
import { InventoryModule } from './inventory/inventory.module';
import { GeneralGraphqlModule } from './graphql/general-graphql.module';
import { RoleModule } from './role/role.module';
import { MetricModule } from './metrics/metric.module';
import { CacheModule, CacheStore } from '@nestjs/cache-manager';
import { AxiosRetryModule } from 'nestjs-axios-retry';
import axiosRetry from 'axios-retry';
import { BullModule } from '@nestjs/bull';

import { DeleteTimeStampsModifier } from './common/genericBodyInterceptor/modifiers/delete_timeStamps.modifier';
import { GenericBodyInterceptor } from './common/genericBodyInterceptor/generic.body.interceptor';
import { OgmModule } from './ogm/ogm.module';
import { ClassificationModule } from './classification/classification.module';
import { LazyLoadingModule } from './lazyLoading/lazyLoading.module';
import { EmployeeOperationsModule } from './employee-operations/employee-operations.module';
import { UtilsModule } from './utils/utils.module';

import { RequestContextModule } from 'nestjs-request-context';
import { ActivationModule } from './activation/activation.module';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
import { MigrationsModule } from './migrations/migrations.module';
import { AuditLogModule } from './audit-log/audit-log.module';

    
import * as dotenv from 'dotenv';
dotenv.config();

@Module({
  controllers: [CommonListener],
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
    ScheduleModule.forRoot(),

    OrganizationModule,
    InfraModule,
    UsersModule,
    ClassificationModule,
    LazyLoadingModule,
    EmployeeOperationsModule,
    HealthModule,
    CronModule,
    InventoryModule,
    OgmModule,
    GraphqlModule,
    GeneralGraphqlModule,
    RoleModule,
    MetricModule,
    UtilsModule,
    ActivationModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get('CACHE_HOST'),
          port: configService.get('CACHE_PORT'),
        },
      }),
    }),
    MigrationsModule.forRoot({
     autoRun: true, // Microservis başladığında otomatik çalıştır
     enableController: true, // REST API endpoint'lerini aktif et
    }), 
    AuditLogModule,
    ...([
      'production',
      // "signumdemo"
    ].includes(process.env.NODE_ENV)
      ? []
      : []),
      AuditLogModule,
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
      useClass: SentryGlobalFilter,
    },
  ],
})
export class AppModule {}
