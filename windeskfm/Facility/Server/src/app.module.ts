import { Module } from '@nestjs/common';
import { SentryModule, SentryGlobalGraphQLFilter } from '@sentry/nestjs/setup';
import { MongooseModule } from '@nestjs/mongoose';
import { FacilityModule } from './facility/facility.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ConnectionEnums } from './common/const/connection.enum';
import { I18nModule } from 'nestjs-i18n';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { MessagebrokerModule } from './messagebroker/messagebroker.module';
import * as Joi from 'joi';
import { MulterModule } from '@nestjs/platform-express';
import { StructureModule } from './facility-structures/structure.module';
// import { HistoryModule } from './kiramenKatibin/history.module';
import * as redisStore from 'cache-manager-redis-store';
//import { Neo4jModule } from '@signumtte/sgnm-neo4j';
import { i18nOptions } from './common/configs/i18n.options';
import { KeycloakModule } from './common/keycloak/keycloak.module';
import { ClassificationModule } from './classification/classification.module';
import { HttpCacheInterceptor, KafkaModule } from '@signumtte/ifmcommon';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jExcelModule } from 'sgnm-neo4j-excel/dist';
import { JointSpaceModule } from './jointspace/jointspace.module';
import { ZoneModule } from './zone/zone.module';
import { ContactModule } from './contact/contact.module';
import { OrganizationModule } from './organization/organization.module';
import { InfraModule } from './infra/infra.module';
import { LazyLoadingModule } from './lazyLoading/lazyLoading.module';
import { HealthModule } from './health/health.module';
import { TransforLabelsInterceptor } from './common/transform.labels.interceptor';
import { WareHouseModule } from './warehouse/warehouse.module';
import { CommonListener } from './common/listeners/common.listener';
import { AllStructureModule } from './allStructure/allStructure.module';
import { MigrationsModule } from './migrations/migrations.module';
import { GraphqlModule } from './graphql/graphql.module';
import { GeneralGraphqlModule } from './graphql/general-graphql.module';
import { CacheModule } from '@nestjs/cache-manager';
import { MetricModule } from './metrics/metric.module';
import { FileUploadModule } from './fileUpload/fileUpload.module';
import { AxiosRetryModule } from 'nestjs-axios-retry';
import axiosRetry from 'axios-retry';
import { OgmModule } from './ogm/ogm.module';
import { FloorPlanModule } from './floor-plan/floor-plan.module';
import { FacilityOperationsModule } from './facility-operations/facility-operations.module';
import { RequestContextModule } from 'nestjs-request-context';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
    
import { ScheduleModule } from '@nestjs/schedule';
import * as dotenv from 'dotenv';
import { RedisModule } from './redis/redis.module';
dotenv.config();

@Module({
  controllers: [CommonListener],
  imports: [
    RedisModule,
    ScheduleModule.forRoot(), // Enables cron jobs for automatic synchronization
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
    FacilityModule,

    KeycloakModule,

    I18nModule.forRoot(i18nOptions(__dirname)),
    MongooseModule.forRootAsync({
      connectionName: ConnectionEnums.FACILITY,
      useFactory: (config: ConfigService) => ({
        uri: config.get('DATABASE_LINK'),

        dbName: config.get('FACILITY_DB_NAME'),
        user: config.get('DB_USER'),
        pass: config.get('DB_PASS'),
      }),
      inject: [ConfigService],
    }),

    MongooseModule.forRootAsync({
      connectionName: ConnectionEnums.CLASSIFICATION,
      useFactory: (config: ConfigService) => ({
        uri: config.get('DATABASE_LINK'),
        dbName: config.get('CLASSIFICATION_DB_NAME'),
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

    MessagebrokerModule,

    StructureModule,

    // HistoryModule,

    ClassificationModule,

    ContactModule,

    OrganizationModule,
    InfraModule,

    JointSpaceModule,

    ZoneModule,
    FloorPlanModule,
    FacilityOperationsModule,

    LazyLoadingModule,
    HealthModule,
    WareHouseModule,
    AllStructureModule,
    GraphqlModule,
    GeneralGraphqlModule,
    MetricModule,
    FileUploadModule,
    OgmModule,
    MigrationsModule.forRoot({
     autoRun: true, // Microservis başladığında otomatik çalıştır
     enableController: true, // REST API endpoint'lerini aktif et
    }), // Add migrations module
    ...([
      'production',
      // "signumdemo"
    ].includes(process.env.NODE_ENV)
      ? []
      : []),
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
