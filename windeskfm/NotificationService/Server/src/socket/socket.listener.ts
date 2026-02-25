import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { UseFilters } from '@nestjs/common';
import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { SocketGateway } from './events.gateway';
import { MailService } from '../mail/mail.service';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('socketListener')
export class SocketListener {
  constructor(private readonly mailService: MailService, private socketGateWay: SocketGateway) {}

  @EventPattern('socket-event')
  async notificationEventListener(@Payload() message) {
    console.log('socket-event', message);
    const { userId, type, payload } = message;
    await this.socketGateWay.emitEventToUser(userId, type, payload);
  }

  @EventPattern('sendEmail')
  async emailListener(@Payload() message) {
    console.log('listened from email listener');
    const x = await this.mailService.sendEmail(message);
    console.log('test');
  }
}
