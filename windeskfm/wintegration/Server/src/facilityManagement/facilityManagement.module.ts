import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { FacilityManagementController } from './facilityManagement.controller';
import { facilityManagementService } from './facilityManagement.service';

@Module({
  imports: [HttpModule],
  controllers: [FacilityManagementController],
  providers: [
    facilityManagementService,
  ],
})
export class FacilityManagementModule {}
