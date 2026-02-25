import { Controller, Post, Body, InternalServerErrorException } from '@nestjs/common';
import { SendEmailRequestDto } from './dto/send-email-request.dto';
import { ApiBody } from '@nestjs/swagger';
import { Unprotected } from 'nest-keycloak-connect';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { MailService } from './mail.service';

@Controller('mail')
export class MailController {
  constructor(
    // private readonly kafkaMailProducerService: NestKafkaService,
    private readonly emailService:MailService
  ) {}

  // @ApiBody({ type: [SendEmailRequestDto] })
  @Unprotected()
  @Post('sendEmail')
   async sendMail(@Body() body: {sendEmailRequestDto: SendEmailRequestDto}) {


    //return await this.emailService.sendEmail({to:"hadi.alizadeh@signumtte.com",subject:"deneme",html:"<p>Merhaba, {{name}} </p>"})
    //await this.kafkaMailProducerService.producerSendMessage('mail_topic', JSON.stringify(body));
  }
}
