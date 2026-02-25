import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OrganizationController } from './create-subtree/organization.controller';
import { OrganizationRepository } from './create-subtree/organization.repository';
import { OrganizationService } from './create-subtree/organization.service';
import { OrganizationListenerController } from './organization.listener';

@Module({
  imports: [HttpModule],
  providers: [OrganizationService,
    {
      provide: RepositoryEnums.ORGANIZATION,
      useClass: OrganizationRepository,
    },],
  controllers: [OrganizationListenerController,OrganizationController],
})
export class OrganizationModule {}
