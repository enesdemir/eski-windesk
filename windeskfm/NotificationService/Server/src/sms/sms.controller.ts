import { Controller, Post, Body } from '@nestjs/common';
import { ApiBody } from '@nestjs/swagger';
import { Unprotected } from 'nest-keycloak-connect';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

@Controller('sms')
export class SmsController {
  constructor(
    private readonly kafkaSmsProducerService: NestKafkaService
  ) {}

  @ApiBody({
    description: 'Send SMS via Kafka',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          phone: { type: 'string', example: '905333333333' },
          content: { type: 'string', example: 'Hello, this is a test message' }
        },
        required: ['phone', 'content']
      }
    }
  })
  @Unprotected()
  @Post('sendSms')
  async sendMessage(@Body() body: { phone: string; content: string }[]) {
    await this.kafkaSmsProducerService.producerSendMessage('sms_topic', JSON.stringify(body));
  }
}
