import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OgmService } from 'src/ogm/ogm.service';

import { WorkFlowModule } from 'src/workflow/workflow.module';

import { WorkSpaceModule } from 'src/workspace/workSpace.module';
import { SlaModelClass } from './model/sla.model';
import { SlaRepository } from './sla.repository';
import { SlaResolver } from './sla.resolver';
import { SlaService } from './sla.service';
import { OgmModule } from 'src/ogm/ogm.module';
import { SlaController } from './sla.controller';
import { ClassificationModule } from 'src/classification/classification.module';

@Module({
  imports: [HttpModule, WorkSpaceModule, WorkFlowModule, OgmModule, ClassificationModule],
  controllers: [SlaController],
  providers: [
    SlaResolver,
    SlaModelClass,
    SlaService,
    {
      provide: RepositoryEnums.SLA,
      useClass: SlaRepository,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
  ],
  exports: [SlaService],
})
export class SlaModule {}
