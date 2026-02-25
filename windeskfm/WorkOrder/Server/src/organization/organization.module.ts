import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OrganizationController } from './organization.controller';
import { OrganizationRepository } from './create-subtree/organization.repository';
import { OrganizationService } from './create-subtree/organization.service';
import { OrganizationListenerController } from './organization.listener';
import { OgmService } from 'src/ogm/ogm.service';
import { OrganizationModelClass } from './model/organization.model';
import { OrganizationResolver } from './create-subtree/organization.resolver';
import { OgmModule } from 'src/ogm/ogm.module';
import { WorkFlowService } from 'src/workflow/services/workflow.service';
import { WorkFlowModule } from 'src/workflow/workflow.module';
import { WorkFlowRepository } from 'src/workflow/repositories/workflow.repository';

@Module({
  imports: [HttpModule, OgmModule, WorkFlowModule],
  providers: [
    OrganizationResolver,
    OrganizationModelClass,
    OrganizationService,
    {
      provide: RepositoryEnums.ORGANIZATION,
      useClass: OrganizationRepository,
    },
  ],
  controllers: [OrganizationListenerController, OrganizationController],
  exports: [OrganizationService],
})
export class OrganizationModule {}
