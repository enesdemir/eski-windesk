import { Module } from '@nestjs/common';
import { ClassificationService } from './classification.service';
import { ClassificationController } from './classification.controller';
import { ClassificationRepository } from './repositories/classification.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpModule } from '@nestjs/axios';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { ListClassificationService } from './list-submodule/services/list.classification.service';
import { ListClassificationController } from './list-submodule/controllers/list.classification.controller';
import { ListClassificationRepository } from './list-submodule/repositories/list.classification.repository';
import { ListClassificationLazyController } from './list-submodule/controllers/list.classification.lazyloading.controller';

@Module({
  imports: [HttpModule, Neo4jModule],
  controllers: [ClassificationController, ListClassificationController, ListClassificationLazyController],
  providers: [
    ClassificationService,
    ListClassificationService,
    {
      provide: RepositoryEnums.CLASSIFICATION,
      useClass: ClassificationRepository,
    },
    {
      provide: RepositoryEnums.LIST_CLASSIFICATIONS,
      useClass: ListClassificationRepository,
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
export class ClassificationModule {}
