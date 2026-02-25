import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { GraphQLError } from 'graphql';
import { Public, Resource } from 'nest-keycloak-connect';
import { BudgetTreeService } from './services/budgetTree.service';
import { CreateBudgetTreeInput } from 'src/graphql/gql-types';

@Resolver()
export class BudgetTreeResolver {
  constructor(private readonly budgetTreeService: BudgetTreeService, private readonly configService: ConfigService) {}

  @Public()
  @Mutation('createBudgetTreeForM2')
  async createBudgetTreeForM2(@Context() context) {
    try {
      const { headers } = context.req;
      //const createdBudgetTree = await this.budgetTreeService.createBudgetTreeForM2();
      const returnValues = {
        data: [],
        success: true,
        message: 'BudgetTree created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'BudgetTree create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
  @Public()
  @Mutation('createBudgetTreeForEqual')
  async createBudgetTreeForEqual(@Context() context) {
    try {
      const { headers } = context.req;
      //const createdBudgetTree = await this.budgetTreeService.createBudgetTreeForEqual();
      const returnValues = {
        data: [],
        success: true,
        message: 'BudgetTree created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'BudgetTree create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
}
