import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { OrganizationListenerController } from './organization.listener';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';

@Module({
  imports: [HttpModule],
  providers: [OrganizationService],
  controllers: [OrganizationListenerController, OrganizationController],
})
export class OrganizationModule {}
