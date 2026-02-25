import { Module } from '@nestjs/common';
import { SentryModule, SentryGlobalGraphQLFilter } from '@sentry/nestjs/setup';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { I18nModule } from 'nestjs-i18n';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { redisStore } from 'cache-manager-redis-yet';
import { i18nOptions } from './common/configs/i18n.options';
import { KeycloakModule } from './common/keycloak/keycloak.module';
import { HttpCacheInterceptor, KafkaModule, TransforLabelsInterceptor } from '@signumtte/ifmcommon';
import { HealthModule } from './health/health.module';
import { CacheModule, CacheStore } from '@nestjs/cache-manager';
import { AxiosRetryModule } from 'nestjs-axios-retry';
import axiosRetry from 'axios-retry';
import { MailModule } from './mail/mail.module';
import { SmsModule } from './sms/sms.module';
import { SocketModule } from './socket/socket.module';
import { NotificationModule } from './notification/notification.module';
import { BullModule } from '@nestjs/bull';
import { InfraModule } from './infra/infra.module';
import { OrganizationModule } from './organization/organization.module';
import { OgmModule } from './ogm/ogm.module';
import { GraphqlModule } from './graphql/graphql.module';
import { EmailTemplateModule } from './email-template/email-template.module';
import { GeneralGraphqlModule } from './graphql/general-graphql.module';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { MobileNotificationTemplateModule } from './mobile-notification-template/mobile-notification-template.module';
//import { ElasticsearchLogModule } from './elasticsearch-log/elasticsearch-log.module';
import { RequestContextModule } from 'nestjs-request-context';
import { LogAuditModule } from '@signumtte/audit-log';
import { FeatureFlagModule } from '@signumtte/flag-sdk';
import { ScheduleModule } from '@nestjs/schedule';
import { MigrationsModule } from './migrations/migrations.module';
import * as dotenv from 'dotenv';
dotenv.config();

@Module({
  imports: [
    ScheduleModule.forRoot(), // Enables cron jobs for automatic synchronization
    FeatureFlagModule.forRoot({
      graphqlEndpoint: process.env.FEATURE_FLAG_URL, // Your GraphQL API endpoint
      redisOptions: { 
        host: process.env.CACHE_HOST, 
        port: process.env.CACHE_PORT,
        retryStrategy: (times: number) => {
          if (times > 20) {
            console.error('Redis FeatureFlag: Too many reconnection attempts, stopping...');
            return null;
          }
          const delay = Math.min(times * 50, 2000);
          console.log(`Redis FeatureFlag: Reconnecting in ${delay}ms (attempt ${times})`);
          return delay;
        },
      }, // Redis configuration
      applicationName: 'CAFM', // Application name for feature flags
      stageName: process.env.FEATURE_FLAG_STAGE_NAME, // Global stage configuration
      defaultCustomerInstance: process.env.FEATURE_FLAG_CUSTOMER, // Optional for single-tenant mode
    }),
    RequestContextModule,
    SentryModule.forRoot(),
    ConfigModule.forRoot({
      envFilePath:
        process.env.NODE_ENV == 'signumdemo' || process.env.NODE_ENV == 'production'
          ? `.env.${process.env.NODE_ENV}`
          : `.env`,
      isGlobal: true,
    }),
    LogAuditModule.forRoot(),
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
      isGlobal: true,
      useFactory: async (configService: ConfigService) => {
        const store = await redisStore({
          socket: {
            host: configService.get<string>('CACHE_HOST') ?? 'localhost', // Dinamik olarak alınan host
            port: Number(configService.get<number>('CACHE_PORT')) ?? 6379, // Dinamik olarak alınan port
            reconnectStrategy: (retries: number) => {
              if (retries > 20) {
                console.error('Redis Cache: Too many reconnection attempts, stopping...');
                return new Error('Redis Cache: Too many retries.');
              }
              const delay = Math.min(retries * 50, 2000);
              console.log(`Redis Cache: Reconnecting in ${delay}ms (attempt ${retries})`);
              return delay;
            },
          },
          ttl: Number(configService.get<number>('CACHE_TTL')) ?? 3 * 60000, // Dinamik olarak alınan TTL, 3 dakika varsayılan
        });

        // Handle Redis connection errors gracefully
        const redisClient = (store as any).client;
        if (redisClient) {
          redisClient.on('error', (err: Error) => {
            console.error('Redis Cache connection error:', err.message);
          });
          redisClient.on('reconnecting', () => {
            console.log('Redis Cache: Reconnecting...');
          });
          redisClient.on('ready', () => {
            console.log('Redis Cache: Connection ready');
          });
        }

        return {
          store: store as unknown as CacheStore,
          ttl: Number(configService.get<number>('CACHE_TTL')) ?? 3 * 60000, // Dinamik TTL
        };
      },
      inject: [ConfigService], // ConfigService'in enjekte edilmesi
    }),

    KeycloakModule,

    I18nModule.forRoot(i18nOptions(__dirname)),
    MongooseModule.forRootAsync({
      // connectionName: 'User',
      useFactory: (config: ConfigService) => ({
        uri: config.get('DATABASE_LINK'),
        dbName: config.get('DB_NAME'),
        user: config.get('DB_USER'),
        pass: config.get('DB_PASS'),
      }),
      inject: [ConfigService],
    }),

    KafkaModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        brokers: [configService.get('KAFKA_BROKER')],
        clientId: configService.get('KAFKA_CLIENT_ID'),
      }),
    }),
    MailModule,
    HealthModule,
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
    SmsModule.forRoot(),
    SocketModule,
    NotificationModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get('CACHE_HOST'),
          port: configService.get('CACHE_PORT'),
          retryStrategy: (times: number) => {
            if (times > 20) {
              console.error('Redis Bull: Too many reconnection attempts, stopping...');
              return null; // Stop retrying
            }
            const delay = Math.min(times * 50, 2000);
            console.log(`Redis Bull: Reconnecting in ${delay}ms (attempt ${times})`);
            return delay;
          },
          enableOfflineQueue: true,
          maxRetriesPerRequest: 3,
        },
      }),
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
    InfraModule,
    OrganizationModule,
    OgmModule,
    GraphqlModule,
    GeneralGraphqlModule,
    EmailTemplateModule,
    MobileNotificationTemplateModule,
    //ElasticsearchLogModule
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpCacheInterceptor,
    },
    { provide: APP_INTERCEPTOR, useClass: TransforLabelsInterceptor },
    {
      provide: APP_FILTER,
      useClass: SentryGlobalGraphQLFilter,
    },
  ],
})
export class AppModule {}
