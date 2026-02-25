import { forwardRef, Module } from '@nestjs/common';
import { EmailTemplateController } from './controller/email-template.controller';
import { EmailTemplateService } from './service/email-template.service';
import { OgmModule } from 'src/ogm/ogm.module';
import { EmailTemplateResolver } from './resolver/email-template.resolver';
import { EmailTemplateRepository } from './repository/email-template.repository';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [OgmModule,forwardRef(() => MailModule)],
  controllers: [EmailTemplateController],
  providers: [EmailTemplateService, EmailTemplateResolver,EmailTemplateRepository],
  exports:[EmailTemplateService,EmailTemplateRepository]
})
export class EmailTemplateModule {}
