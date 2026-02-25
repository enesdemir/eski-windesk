import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { PeriodService } from './services/period.service';
import { CreatePeriodInput } from 'src/graphql/gql-types';
import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import { Public } from 'nest-keycloak-connect';

@Resolver()
export class PeriodResolver {
  constructor(private readonly periodService: PeriodService, private readonly configService: ConfigService) {}

  @Public()
  @UseGuards()
  @Mutation('createPeriod')
  async createPeriod(@Args('input') input: CreatePeriodInput, @Context() context) {
    try {
      const { headers } = context.req;
      const createdPeriod = await this.periodService.createPeriod(input, headers);
      const returnValues = {
        result: createdPeriod,
        success: true,
        message: 'Period created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'Period create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
}
