import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { BudgetService } from './services/budget.service';
import { BudgetResolver } from './budget.resolver';
import { BudgetController } from './controller/budget.controller';
import { BudgetRepository } from './repositories/budget.repository';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [BudgetController],
  providers: [BudgetService, BudgetRepository, BudgetResolver],
  exports: [BudgetService],
})
export class BudgetModule {}
