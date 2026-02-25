import { Module } from '@nestjs/common';
import { ClassificationService } from './classification.service';
import { ClassificationController } from './classification.controller';
import { ClassificationResolver } from './classification.resolver';
import { ClassificationRepository } from './repositories/classification.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpModule } from '@nestjs/axios';
import { OgmModule } from 'src/ogm/ogm.module';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';


@Module({
  imports: [HttpModule, OgmModule],
  controllers: [ClassificationController],
  providers: [
    ClassificationResolver,
    ClassificationService,
    {
      provide: RepositoryEnums.CLASSIFICATION,
      useClass: ClassificationRepository,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator }
  ],
  exports: [ClassificationService],
})
export class ClassificationModule {}
