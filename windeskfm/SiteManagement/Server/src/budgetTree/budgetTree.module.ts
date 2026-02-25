import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { BudgetTreeService } from './services/budgetTree.service';
import { BudgetTreeRepository } from './repositories/budgetTree.repository';
import { BudgetTreeResolver } from './budgetTree.resolver';
import { BudgetTreeController } from './controller/budgetTree.controller';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [BudgetTreeController],
  providers: [BudgetTreeService, BudgetTreeRepository, BudgetTreeResolver],
  exports: [BudgetTreeService],
})
export class BudgetTreeModule {}
