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
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jExcelModule } from 'sgnm-neo4j-excel/dist';
import { OrganizationModule } from './organization/organization.module';
import { InfraModule } from './infra/infra.module';
import { WorkSpaceModule } from './workspace/workSpace.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CronModule } from './cron/cron.module';
import { TaskTypeModule } from './task-type/task-type.module';
import { TaskModule } from './task/task.module';
import { CommonListener } from './common/listeners/common.listener';
import { WorkFlowModule } from './workflow/workflow.module';
import { ClassificationModule } from './classification/classification.module';
import { ResourcesModule } from './resources/resources.module';
import { HealthModule } from './health/health.module';
import { TaskEntegratorModule } from './taskEntregrator/task.entegrator.module';
import { GeneralGraphqlModule } from './graphql/general-graphql.module';
import { GraphqlModule } from './graphql/graphql.module';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { CheckItemsModule } from './checkitems/checkitems.module';
import { CheckListsModule } from './checkLists/checklists.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { DmnModule } from './dmn/dmn.module';
import { CacheModule } from '@nestjs/cache-manager';
import { BullModule } from '@nestjs/bull';
// import { SLAModule } from './sla/sla.module';
import { OgmModule } from './ogm/ogm.module';
import { RegulationModule } from './regulations/regulation.module';
import { MetricModule } from './metrics/metric.module';
import { SupportModule } from './support/support.module';
import { SlaModule } from './sla/sla.module';
import { SlaCalendarModule } from './slaCalendar/sla.calendar.module';
import { FileUploadModule } from './fileUpload/fileUpload.module';
import * as dotenv from 'dotenv';
import { RedisModule } from './redis/redis.module';
import { LazyLoadingModule } from './lazyLoading/lazyLoading.module';
import { FormModule } from '@signumtte/backend-sdk';
import { FormTypes } from './form-types';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
import { MigrationsModule } from './migrations/migrations.module';
import { CallModule } from './call/call.module';

dotenv.config();
@Module({
  controllers: [CommonListener],
  imports: [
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
      //connectionName: ConnectionEnums.USER,
      useFactory: (config: ConfigService) => ({
        uri: config.get('DATABASE_LINK'),

        //dbName: config.get('USER_DB_NAME'),
        //dbName: config.get('INTEGRATION_DB_NAME'),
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
    OrganizationModule,
    InfraModule,
    WorkSpaceModule,
    CronModule,
    TaskModule,
    WorkFlowModule,
    ClassificationModule,
    ResourcesModule,
    HealthModule,
    TaskEntegratorModule,
    TaskTypeModule,
    DmnModule,
    CallModule,

    GeneralGraphqlModule,
    GraphqlModule,
    MaintenanceModule,
    CheckItemsModule,
    CheckListsModule,
    SchedulerModule,
    RegulationModule,
    MetricModule,
    SupportModule,
    SlaModule,
    SlaCalendarModule,
    OgmModule,
    FileUploadModule,
    RedisModule,
    LazyLoadingModule,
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
      : []),
    FormModule.forRootAsync({
      formTypes: FormTypes, // merve
      // formTypes: ['create-workspace', 'create-organization', 'deneme1'], //MERVE

      OGM: {
        OGM_MODULE: OgmModule,
      },
      Neo4jModule: {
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
      },
    }),
  ],
  providers: [
    //to cache all get request
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: HttpCacheInterceptor,
    // },
    { provide: APP_INTERCEPTOR, useClass: TransforLabelsInterceptor },
    // DeleteTimeStampsModifier,
    // {
    //   provide: APP_INTERCEPTOR,
    //   useFactory: (deleteTimeStampsModifier: DeleteTimeStampsModifier) => {
    //     return new GenericBodyInterceptor([deleteTimeStampsModifier]);
    //   },
    //   inject: [DeleteTimeStampsModifier],
    // },
    Logger,
    {
      provide: APP_FILTER,
      useClass: SentryGlobalGraphQLFilter,
    },
  ],
})
export class AppModule {}
