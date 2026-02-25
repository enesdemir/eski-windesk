import { Module } from '@nestjs/common';
import { SentryModule,SentryGlobalGraphQLFilter } from '@sentry/nestjs/setup';
import { MinioClientModule } from './minio-client/minio-client.module';
import { FileUploadModule } from './file-upload/file-upload.module';
import { ConfigModule } from '@nestjs/config';
import { I18nModule } from 'nestjs-i18n';
import { i18nOptions } from './common/configs/i18n.options';
import { HealthModule } from './health/health.module';
import { MetricModule } from './metrics/metric.module';
import { AxiosRetryModule } from 'nestjs-axios-retry';
import axiosRetry from 'axios-retry';
import * as dotenv from 'dotenv';
import { APP_FILTER } from '@nestjs/core';
import { ImageProcessingModule } from './image-processing/image-processing.module';
import { RequestContextModule } from 'nestjs-request-context';

dotenv.config();



@Module({
  imports: [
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
    MinioClientModule,
    FileUploadModule,
    I18nModule.forRoot(i18nOptions(__dirname)),
    ConfigModule.forRoot({
      envFilePath:
        process.env.NODE_ENV == 'signumdemo' || process.env.NODE_ENV == 'production'
          ? `.env.${process.env.NODE_ENV}`
          : `.env`,
      isGlobal: true,
      cache: true,
    }),
    HealthModule,
    MetricModule,
    ImageProcessingModule,
    ...([
      'production',
    // "signumdemo"
  ].includes(process.env.NODE_ENV) ? [] : []),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalGraphQLFilter,
    },
  ],
})
export class AppModule {}