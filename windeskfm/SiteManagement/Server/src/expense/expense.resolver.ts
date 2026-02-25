import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { GraphQLError } from 'graphql';
import { Public } from 'nest-keycloak-connect';
import { ExpenseService } from './services/expense.service';
import { CreateExpenseInput } from 'src/graphql/gql-types';

@Resolver()
export class ExpenseResolver {
  constructor(private readonly expenseService: ExpenseService, private readonly configService: ConfigService) {}

  @Public()
  @Mutation('createExpense')
  async createExpense(@Args('input') input: CreateExpenseInput, @Context() context) {
    try {
      const { headers } = context.req;
      const createdExpense = await this.expenseService.createExpense(input, headers);
      const returnValues = {
        data: createdExpense.expenses[0],
        success: true,
        message: 'Expense created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      return {
        data: null,
        success: false,
        message: err.errors.message || 'Expense create FAILED',
        statusCode: 0,
      };
    }
  }
}
