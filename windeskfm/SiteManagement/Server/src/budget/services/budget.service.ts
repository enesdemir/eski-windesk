import { Injectable } from '@nestjs/common';
import { BudgetRepository } from '../repositories/budget.repository';
import { CreateBudgetInput } from 'src/graphql/gql-types';

@Injectable()
export class BudgetService {
  constructor(private readonly budgetRepository: BudgetRepository) {}

  async createBudget(input: CreateBudgetInput) {
    return await this.budgetRepository.createBudget(input);
  }
}
