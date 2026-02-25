import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpModule } from '@nestjs/axios';
import { AllStructureLazyLoadingService } from './services/all-structure.lazyloading.service';
import { AllStructureLazyLoadingController } from './controllers/all-structure.lazyloading.controller';
import { AllStructureLazyLoadingRepository } from './repositories/all-structure.lazyloading.repository';

import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';

import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

@Module({
  imports: [HttpModule, Neo4jModule],
  controllers: [AllStructureLazyLoadingController],
  providers: [
    AllStructureLazyLoadingService,
    {
      provide: RepositoryEnums.ALL_FACILITY_STRUCTURE_LAZY_LOADING,
      useClass: AllStructureLazyLoadingRepository,
    },
    {
      provide: LazyLoadingRepository,
      useClass: LazyLoadingRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
})
export class AllStructureModule {}
