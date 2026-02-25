import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpModule } from '@nestjs/axios';
import { FacilityOperationsController } from './controllers/facility-operations.controller';
import { FacilityOperationsService } from './services/facility-operations.service';
import { FacilityOperationsRepository } from './repositories/facility-operations.repository';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

@Module({
  imports: [HttpModule,OgmModule],
  controllers: [FacilityOperationsController],
  providers: [
    FacilityOperationsService,
    {
      provide: RepositoryEnums.FACILITY_OPERATIONS,
      useClass: FacilityOperationsRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
  exports: [FacilityOperationsService],
})
export class FacilityOperationsModule {}
