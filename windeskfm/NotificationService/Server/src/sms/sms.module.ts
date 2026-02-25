import { Module, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SmsService } from './sms.service';
import { SmsProvider } from './interfaces/sms-provider.interface';
import { Bilisim3gSmsProvider } from './providers/3gbilisim.provider';
import { N8nSmsProvider } from './providers/n8n.provider';
import { SmsController } from './sms.controller';
import { HttpModule, HttpService } from '@nestjs/axios';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { SmsListener } from './sms.listener';
import { LogAuditModule, AuditLogSchema } from '@signumtte/audit-log';
import { SmsResolver } from './sms.resolver';
import { MongooseModule } from '@nestjs/mongoose';
import { SmsLogService } from './sms-log.service';

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    LogAuditModule,
    MongooseModule.forFeature([{ name: 'AuditLog', schema: AuditLogSchema }]),
  ],
  controllers: [SmsController, SmsListener],
  providers: [SmsService, SmsResolver, SmsLogService],
  exports: [SmsService],
})
export class SmsModule {
  static forRoot(): DynamicModule {
    return {
      module: SmsModule,
      providers: [
        {
          provide: 'SMS_PROVIDER',
          useFactory: (configService: ConfigService, httpService: HttpService) => {
            const providers = {
              bilisim3g: Bilisim3gSmsProvider,
              n8n: N8nSmsProvider,
            };
            const providerName = configService.get<string>('SMS_PROVIDER');
            const provider = providers[providerName];
            if (!provider) {
              throw new Error(`Unsupported SMS provider: ${providerName}`);
            }
            if (provider === Bilisim3gSmsProvider) {
              return new Bilisim3gSmsProvider(configService, httpService);
            }
            if (provider === N8nSmsProvider) {
              return new N8nSmsProvider(configService, httpService);
            }
            return new provider(configService, httpService);
          },
          inject: [ConfigService, HttpService],
        },
        SmsService,
      ],
      exports: ['SMS_PROVIDER', SmsService],
    };
  }
}
