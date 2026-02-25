import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { ExpenseService } from './services/expense.service';
import { ExpenseRepository } from './repositories/expense.repository';
import { ExpenseResolver } from './expense.resolver';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [ExpenseService, ExpenseRepository, ExpenseResolver],
  exports: [ExpenseService],
})
export class ExpenseModule {}
