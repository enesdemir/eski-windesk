import { Module, DynamicModule, Provider } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { KafkaConfig } from 'kafkajs';
import { KAFKA_OPTIONS, KAFKA_SERVICE } from './kafka.constants';
import { NestKafkaService } from './kafka.service';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({})
export class KafkaModule {
  static forRootAsync(configProvider: any): DynamicModule {
    return {
      module: KafkaModule,
      global: true,
      imports: [
        ConfigModule,
        ClientsModule.registerAsync([
          {
            name: KAFKA_SERVICE,
            imports: [ConfigModule],
            inject: [KAFKA_OPTIONS],
            extraProviders: [
              {
                provide: KAFKA_OPTIONS,
                ...configProvider,
              } as Provider<any>,
            ],
            useFactory: async (config: KafkaConfig) => ({
              transport: Transport.KAFKA,
              options: {
                client: {
                  brokers: config.brokers,
                  clientId: config.clientId,
                },
              },
            }),
          },
        ]),
      ],
      providers: [
        {
          provide: KAFKA_OPTIONS,
          ...configProvider,
        } as Provider<any>,
        NestKafkaService,
      ],
      exports: [NestKafkaService],
    };
  }
}
