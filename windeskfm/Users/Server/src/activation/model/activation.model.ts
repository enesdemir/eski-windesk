import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { ActivationKeyModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class ActivationModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly typeName = ['ActivationKey'];
  protected readonly modulePath = 'ActivationKey';

  // Bu satırı ekleyin - abstract nodeLabels property'sini implemente ediyor
  protected readonly nodeLabels = ['ActivationKey'];

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }

  get ActivationKeyModel() {
    return this.getModel<ActivationKeyModel>('ActivationKey');
  }
}
