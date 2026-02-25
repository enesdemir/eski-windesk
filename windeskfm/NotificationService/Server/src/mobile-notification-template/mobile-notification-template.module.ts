import {
  // forwardRef,
  Module,
} from '@nestjs/common';
import { MobileNotificationTemplateService } from './service/mobile-notification-template.service';
import { OgmModule } from 'src/ogm/ogm.module';
import { MobileNotificationTemplateResolver } from './resolver/mobile-notification-template.resolver';
// import { MailModule } from 'src/mail/mail.module';
import { MobileNotificationTemplateRepository } from './repository/mobile-notification-template.repository';

@Module({
  imports: [
    OgmModule,
    // ,forwardRef(() => MailModule)
  ],
  controllers: [],
  providers: [
    MobileNotificationTemplateService,
    MobileNotificationTemplateResolver,
    MobileNotificationTemplateRepository,
  ],
  exports: [MobileNotificationTemplateService, MobileNotificationTemplateRepository],
})
export class MobileNotificationTemplateModule {}
