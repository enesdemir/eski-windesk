import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { replaceKeysInJson } from 'src/common/func/common.func';
import { renderToStaticMarkup } from '@usewaypoint/email-builder';
import { EmailTemplateService } from '../email-template/service/email-template.service';
import { ElasticsearchLogService } from 'src/elasticsearch-log/elasticsearch-log.service';
import { EmailLogDocument, StatusNameEnum } from 'src/elasticsearch-log/types/log-document.interface';
import { LogIndex } from 'src/elasticsearch-log/types/log-index.enum';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly configService = new ConfigService();
  private transporter;

  constructor(
    private readonly emailTemplateService: EmailTemplateService,
    // private readonly elasticsearchLogService: ElasticsearchLogService
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAILER_HOST'), // SMTP host
      port: this.configService.get<string>('MAILER_PORT'), // SMTP port
      secure: this.configService.get<string>('MAILER_SECURE') ?? false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('MAILER_USER'), // SMTP username
        pass: this.configService.get<string>('MAILER_PASSWORD'), // SMTP password
      },
    })
  }

  async sendEmail({ to, subject, templateKey, replacements, realm }: {
    to: string[],
    subject: string,
    templateKey?: string,
    replacements?: any,
    realm?: string,
    text?: string,
    html?: string
  }): Promise<void> {
    let emailHtml = '';
    let template;
    
    if (templateKey && realm) {
       template = await this.emailTemplateService.getEmailTemplateByKey({ key: templateKey }, { realm });
      const templateJson = JSON.parse(template[0]?.templateJson);
      replaceKeysInJson(templateJson, replacements);
      emailHtml = renderToStaticMarkup(templateJson, { rootBlockId: 'root' });
    }

    const mailOptions = {
      from: this.configService.get<string>('MAILER_FROM'), // sender address
      to, // list of receivers
      subject, // Subject line
      html: emailHtml
    };
 
    try {
      await this.transporter.sendMail(mailOptions);

      //  await this.elasticsearchLogService.log<EmailLogDocument>(LogIndex.EMAIL, {
      //       to,
      //       from: process.env.MAIL_FROM || 'default@sender.com',
      //       subject,
      //       replacements,
      //       status: StatusNameEnum.DELIVERED,
      //       provider: process.env.MAILER_HOST || 'smtp',
      //       templateName: template[0]?.name,
      //       templateKey,
      //       realm,
      //       error: null,
      //       timestamp: new Date()
      //     });


      this.logger.log(`Mail sent to ${to}`);
    } catch (error) {
      // await this.elasticsearchLogService.log<EmailLogDocument>(LogIndex.EMAIL, {
      //       to,
      //       from: process.env.MAIL_FROM || 'default@sender.com',
      //       subject,
      //       replacements,
      //       status: StatusNameEnum.FAILED,
      //       provider: process.env.MAILER_HOST || 'smtp',
      //       templateName: template[0]?.name,
      //       templateKey,
      //       realm,
      //       error,
      //       timestamp: new Date()
      //     }); 

      this.logger.error(`Failed to send mail to ${to}`, error.stack);
      throw error;
    }
  }
}
