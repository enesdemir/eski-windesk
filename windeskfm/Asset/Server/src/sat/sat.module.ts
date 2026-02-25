import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SatController } from './controllers/sat.controller';
import { BlockController } from './controllers/block.controller';
import { SatService } from './services/sat.service';
import { BlockService } from './services/block.service';

import { SatRepository } from './repositories/sat.repository';
import { BlockRepository } from './repositories/block.repository';
import { ConsumptionRepository } from './repositories/consumption.repository';
import { ReturnRepository } from './repositories/return.repository';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { CommonModule } from 'src/common_module/common.module';
import { ConsumptionController } from './controllers/consumption.controller';
import { ConsumptionService } from './services/consumption.service';
import { ReturnController } from './controllers/return.controller';
import { ReturnService } from './services/return.service';
import { SpareModule } from 'src/spare/spare.module';


@Module({
  imports: [HttpModule,CommonModule, SpareModule],
  controllers: [SatController, BlockController,ConsumptionController,ReturnController],
  providers: [
    SatService,
    BlockService,
    ConsumptionService,
    ReturnService,
    {
      provide: RepositoryEnums.SAT,
      useClass: SatRepository,
    },
    {
      provide: RepositoryEnums.BLOCK,
      useClass: BlockRepository,
    },
    {
      provide: RepositoryEnums.CONSUMPTION,
      useClass: ConsumptionRepository,
    },
    {
      provide: RepositoryEnums.RETURN,
      useClass: ReturnRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
    {
      provide: VirtualNodeHandler,
      useClass: VirtualNodeHandler,
    },
  ],
})
export class SatModule {}
