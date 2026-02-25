import { SendSMSRequestDto } from '../dto/send-sms-request.dto';

export interface SmsProvider {
  sendSms(sendSMSRequestDto: SendSMSRequestDto): Promise<{ status: string; message: string; person: string }>;
}
