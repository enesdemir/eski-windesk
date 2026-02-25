import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { DebtService } from './services/debt.service';
import { DebtRepository } from './repositories/debt.repository';
import { DebtResolver } from './debt.resolver';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [DebtService, DebtRepository, DebtResolver],
  exports: [DebtService],
})
export class DebtModule {}
