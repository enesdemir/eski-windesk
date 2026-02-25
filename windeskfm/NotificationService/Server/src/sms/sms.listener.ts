import { Injectable, OnModuleInit, Inject, Controller } from '@nestjs/common';
import { SmsService } from './sms.service';
import { ConfigService } from '@nestjs/config';
import { EventPattern } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';

@Controller('SmsListener')
@Unprotected()
export class SmsListener {
  constructor(
    private readonly smsService: SmsService,
    private readonly configService: ConfigService,
  ) {}

  @EventPattern('sms_topic')
  async handleMessage(messages: any) {
    await Promise.all(
      messages.map(async (message: any) => {
        const { phone, content, person, periodUid, personUid } = message;
        const sendSMSRequestDto = {
          phone: phone,
          content: content,
          person: person,
          periodUid: periodUid,
          personUid: personUid,
        };
        await this.smsService.sendNotification(sendSMSRequestDto);
      }),
    );
  }
}
