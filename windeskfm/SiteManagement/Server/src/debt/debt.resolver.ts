import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { GraphQLError } from 'graphql';
import { Public } from 'nest-keycloak-connect';
import { DebtService } from './services/debt.service';
import { AccrualInput, AccrualPDFInput, CreateDebtInput } from 'src/graphql/gql-types';

@Resolver()
export class DebtResolver {
  constructor(private readonly debtService: DebtService, private readonly configService: ConfigService) {}

  @Public()
  @Mutation('createDebt')
  async createDebt(@Args('input') input: CreateDebtInput, @Context() context) {
    try {
      const { headers } = context.req;
      const createdDebt = await this.debtService.createDebt(input, headers);
      const returnValues = {
        data: createdDebt?.debts[0],
        success: true,
        message: 'Debt created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'Debt create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
  @Public()
  @Mutation('generateAccrual')
  async generatAccrual(@Args('input') input: AccrualInput, @Context() context) {
    try {
      const { headers } = context.req;
      const generatedAccrual = await this.debtService.generatAccrual(input, headers);

      const returnValues = {
        data: generatedAccrual,
        success: true,
        message: 'Accrual generated successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      return { message: err };
    }
  }
  @Public()
  @Mutation('generateAccrualPDF')
  async generateAccrualPDF(@Args('input') input: AccrualPDFInput, @Context() context) {
    try {
      const { headers } = context.req;
      const generatedAccrual = await this.debtService.generateAccrualPDF(input, headers);

      const returnValues = {
        data: generatedAccrual,
        success: true,
        message: 'Accrual generated successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      return { message: err };
    }
  }
}
