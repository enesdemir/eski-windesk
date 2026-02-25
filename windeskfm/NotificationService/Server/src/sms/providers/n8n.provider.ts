import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { SmsProvider } from '../interfaces/sms-provider.interface';
import { SendSMSRequestDto } from '../dto/send-sms-request.dto';

@Injectable()
export class N8nSmsProvider implements SmsProvider {
  private readonly logger = new Logger(N8nSmsProvider.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async sendSms(sendSMSRequestDto: SendSMSRequestDto): Promise<{ status: string; message: string; person: string }> {
    try {
      const webhookUrl = this.configService.get<string>('N8N_SMS_WEBHOOK_URL');
      if (!webhookUrl) {
        this.logger.error('N8N_SMS_WEBHOOK_URL is not configured');
        return { status: 'error', message: 'Webhook url missing', person: sendSMSRequestDto.person };
      }

      const payload = {
        phoneNumber: sendSMSRequestDto.phone,
        content: sendSMSRequestDto.content,
        person: sendSMSRequestDto.person,
      };

      this.logger.log(`Triggering n8n webhook: ${webhookUrl} payload=${JSON.stringify(payload)}`);

      const response = await firstValueFrom(this.httpService.post(webhookUrl, payload, { validateStatus: () => true }));

      if (response.status === 200) {
        return { status: 'success', message: 'Message sent successfully', person: sendSMSRequestDto.person };
      }

      this.logger.error(`n8n webhook failed with status ${response.status}`);
      return { status: 'error', message: `Failed with status ${response.status}`, person: sendSMSRequestDto.person };
    } catch (error) {
      this.logger.error(`Error calling n8n webhook: ${error?.message}`);
      return {
        status: 'error',
        message: `Failed to send message: ${error?.message}`,
        person: sendSMSRequestDto.person,
      };
    }
  }
}
