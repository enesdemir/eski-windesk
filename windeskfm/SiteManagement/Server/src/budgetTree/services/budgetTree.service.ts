import { Injectable } from '@nestjs/common';
import { CreateBudgetTreeInput } from 'src/graphql/gql-types';
import { BudgetTreeRepository } from '../repositories/budgetTree.repository';

@Injectable()
export class BudgetTreeService {
  constructor(private readonly budgetTreeRepository: BudgetTreeRepository) {}

  async createBudgetTreeViaExcel(data: Express.Multer.File[], body: { typeNo: string }) {
    return await this.budgetTreeRepository.createBudgetTreeViaExcel(data, body);
  }
}
