import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { DMN2Model } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class DMN2ModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = ['DMN2'];
  protected readonly modulePath = 'dmn';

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
  get DMN2Model() {
    return this.getModel<DMN2Model>('DMN2');
  }
}
