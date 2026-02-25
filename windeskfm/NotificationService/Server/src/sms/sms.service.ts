import { Injectable, Inject } from '@nestjs/common';
import { SmsProvider } from './interfaces/sms-provider.interface';
import { SendSMSRequestDto, SendSMSRequestExtendedDto } from './dto/send-sms-request.dto';
import { AuditLogService } from '@signumtte/audit-log';

@Injectable()
export class SmsService {
  constructor(
    @Inject('SMS_PROVIDER') private readonly smsProvider: SmsProvider,
    private readonly auditLogService: AuditLogService,
  ) {}

  async sendNotification(
    sendSMSRequestDto: SendSMSRequestDto | SendSMSRequestExtendedDto,
  ): Promise<{ status: string; message: string; person: string; periodUid?: string; personUid?: string }> {
    // Convert to base DTO for provider compatibility
    const baseDto: SendSMSRequestDto = {
      phone: sendSMSRequestDto.phone,
      content: sendSMSRequestDto.content,
      person: sendSMSRequestDto.person,
      periodUid: sendSMSRequestDto.periodUid,
      personUid: sendSMSRequestDto.personUid,
    };

    const result = await this.smsProvider.sendSms(baseDto);

    // audit log write (fire-and-forget, but await to ensure write order)
    const auditLogBody: any = {
      type: 'sms',
      to: sendSMSRequestDto.phone,
      content: sendSMSRequestDto.content,
      person: sendSMSRequestDto.person,
      status: result.status,
      message: result.message,
      createdAt: new Date().toISOString(),
      periodUid: sendSMSRequestDto.periodUid,
      personUid: sendSMSRequestDto.personUid,
    };

    // Add extended fields if available
    if ('periodUid' in sendSMSRequestDto) {
      auditLogBody.periodUid = sendSMSRequestDto.periodUid;
    }
    if ('personUid' in sendSMSRequestDto) {
      auditLogBody.personUid = sendSMSRequestDto.personUid;
    }

    await this.auditLogService.create({ body: auditLogBody });

    return {
      ...result,
      periodUid: 'periodUid' in sendSMSRequestDto ? sendSMSRequestDto.periodUid : undefined,
      personUid: 'personUid' in sendSMSRequestDto ? sendSMSRequestDto.personUid : undefined,
    };
  }
}
