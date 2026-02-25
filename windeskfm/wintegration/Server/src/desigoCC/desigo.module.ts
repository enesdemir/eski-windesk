import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { DesigoService } from './desigo.service';
import { DesigoRepository } from './repositories/desigo.repository';
import { CommonModule } from 'src/common_module/common.module';
import { DesigoListener } from './desigo.listener';
import { OgmModule } from 'src/ogm/ogm.module';
import { DesigoController } from './desigo.controller';

@Module({
   imports: [HttpModule, CommonModule, OgmModule],
  controllers: [DesigoListener, DesigoController],
  providers: [
    DesigoService,
    {
      provide: RepositoryEnums.DESIGO,
      useClass: DesigoRepository,
    },

    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
})
export class DesigoModule {}
