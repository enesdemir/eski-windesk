import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';

import { OrganizationListenerController } from './organization.listener';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';

@Module({
  imports: [HttpModule],
  providers: [OrganizationService],
  controllers: [OrganizationListenerController, OrganizationController],
})
export class OrganizationModule {}
