import { Injectable } from '@nestjs/common';
import { CreateExpenseInput } from 'src/graphql/gql-types';
import { ExpenseRepository } from '../repositories/expense.repository';

@Injectable()
export class ExpenseService {
  constructor(private readonly expenseRepository: ExpenseRepository) {}

  async createExpense(expense: CreateExpenseInput, header) {
    return await this.expenseRepository.create(expense, header);
  }
}
