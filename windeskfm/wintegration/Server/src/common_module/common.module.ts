import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CommonListener } from './controllers/common.listener';
import { CommonService } from './services/common.service';

import { CommonRepository } from './repositories/common.repository';

@Module({
  imports: [],
  controllers: [CommonListener],
  providers: [
    CommonService,
    {
      provide: RepositoryEnums.COMMON,
      useClass: CommonRepository,
    },
  ],
  exports: [CommonService],
})
export class CommonModule {}
