import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { GraphQLError } from 'graphql';
import { Public, Resource } from 'nest-keycloak-connect';
import { BudgetService } from './services/budget.service';
import { CreateBudgetInput } from 'src/graphql/gql-types';

@Resolver()
export class BudgetResolver {
  constructor(private readonly budgetService: BudgetService, private readonly configService: ConfigService) {}

  @Resource('Budget')
  @Public()
  @Mutation('createBudget')
  async createBudget(@Args('input') input: CreateBudgetInput, @Context() context) {
    try {
      const { headers } = context.req;
      const result = await this.budgetService.createBudget(input);
      const returnValues = {
        data: result?.budgets[0],
        success: true,
        message: 'Budget created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'Budget create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
}
