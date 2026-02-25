import { HttpService } from '@nestjs/axios';
import { SmsProvider } from '../interfaces/sms-provider.interface';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SendSMSRequestDto } from '../dto/send-sms-request.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class Bilisim3gSmsProvider implements SmsProvider {
  private readonly logger = new Logger(Bilisim3gSmsProvider.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async sendSms(sendSMSRequestDto: SendSMSRequestDto): Promise<{ status: string; message: string; person: string }> {
    try {
      const { phone, content } = sendSMSRequestDto;

      if (!this.isPhoneValid(phone)) {
        this.logger.error('Phone number is not valid.');
        return { status: 'error', message: 'Phone number is not valid', person: sendSMSRequestDto.person };
      }

      let phoneNumber = this.formatPhone(phone);

      if (phoneNumber.length !== 12) {
        this.logger.error('Phone number is not valid.');
        return { status: 'error', message: 'Phone number is not valid', person: sendSMSRequestDto.person };
      }

      const smsPostRequestDto = {
        Numbers: phoneNumber,
        UserName: this.configService.get('SMS_USERNAME'),
        PassWord: this.configService.get('SMS_PASSWORD'),
        CompanyCode: '',
        Type: '5',
        Developer: '',
        Originator: this.configService.get('SMS_ORIGINATOR'),
        Version: '',
        MessageBody: content,
        Sdate: '',
        Edate: '',
      };

      const baseUrl = this.configService.get('SMS_BASE_URL');
      const postUrl = this.configService.get('SMS_POST_URL');

      this.logger.log(`Sms gönderiliyor: ${JSON.stringify(smsPostRequestDto)}`);

      const response = await firstValueFrom(this.httpService.post(`${baseUrl}/${postUrl}`, smsPostRequestDto));

      if (response.status === 200 && response.data.d.startsWith('ID:')) {
        return { status: 'success', message: 'Message sent successfully', person: sendSMSRequestDto.person };
      } else {
        this.logger.error(`Sms Gönderilemedi: ${JSON.stringify(response.data)}`);
        return { status: 'error', message: 'Failed to send message', person: sendSMSRequestDto.person };
      }
    } catch (error) {
      this.logger.error(`Hata: ${error.message}`);
      return { status: 'error', message: `Failed to send message: ${error.message}`, person: sendSMSRequestDto.person };
    }
  }

  private isPhoneValid(phone: string): boolean {
    return /^[0-9\s()]+$/.test(phone);
  }

  private formatPhone(phone: string): string {
    const formattedPhone = phone.replace(/\D/g, '');

    if (formattedPhone.startsWith('905')) {
      return formattedPhone;
    } else if (formattedPhone.startsWith('0')) {
      return `9${formattedPhone}`;
    } else if (formattedPhone.startsWith('5')) {
      return `90${formattedPhone}`;
    } else {
      return '';
    }
  }
}
