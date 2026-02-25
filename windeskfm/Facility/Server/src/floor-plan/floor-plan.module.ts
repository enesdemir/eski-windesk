import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpModule } from '@nestjs/axios';
import { FloorPlanService } from './services/floor-plan.service';
import { FloorPlanResolver } from './resolvers/floor-plan.resolvers';
import { FloorPlanRepository } from './repositories/floor-plan.repository';
import { OgmModule } from 'src/ogm/ogm.module';
import { FloorPlanModelClass } from './model/floor-plan.model';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [
    FloorPlanResolver,
    FloorPlanService,
    FloorPlanModelClass,
    {
      provide: RepositoryEnums.FLOOR_PLAN,
      useClass: FloorPlanRepository,
    },
  ],
  exports: [FloorPlanService],
})
export class FloorPlanModule {}
