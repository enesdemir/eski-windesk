import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { MobileNotificationTemplateModelClass } from '../model/mobile-notification-template.model';

@Injectable()
export class MobileNotificationTemplateRepository extends MobileNotificationTemplateModelClass {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
}
