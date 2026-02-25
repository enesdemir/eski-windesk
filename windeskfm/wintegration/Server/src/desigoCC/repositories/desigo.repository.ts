import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { DesigoModelClass } from '../model/desigo.model';

@Injectable()
export class DesigoRepository extends DesigoModelClass {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
}
