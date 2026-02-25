import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { EmailTemplateModelClass } from '../model/email-template.model';
import { CreateEmailTemplateInput } from 'src/graphql/gql-types';

@Injectable()
export class EmailTemplateRepository extends EmailTemplateModelClass {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }




}
