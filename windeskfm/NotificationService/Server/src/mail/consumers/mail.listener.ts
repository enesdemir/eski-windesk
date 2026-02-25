// import { Controller, InternalServerErrorException, Logger } from '@nestjs/common';
// import { MailService } from './mail.service';
// import { ConfigService } from '@nestjs/config';
// import { EventPattern } from '@nestjs/microservices';
// import { Unprotected } from 'nest-keycloak-connect';

// @Controller('MailListener')
// @Unprotected()
// export class MailListener{
//     private readonly logger = new Logger(MailListener.name);
//     constructor(
//         private readonly mailService: MailService,
//         private readonly configService: ConfigService
//     ) {}

//     @EventPattern('mail_topic')
//     async handleMessage(messages: any) {
//         await Promise.all(messages.map(async (message: any) => {
//         const { userMails, subject, text, html } = message;
//         try {
//             if (userMails && userMails.length > 0) {
//             await Promise.all(userMails.map(async (email: string) => {
//                 await this.mailService.sendEmail({ to: email, subject, text, html });
//             }));
//             }
//         } catch (error) {
//             this.logger.error('Failed to send mail', error.stack);
//             throw new InternalServerErrorException('Failed to send mail');
//         }
//         }));
//         return { message: 'Mail(s) sent successfully' };
//     }
// }
