import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { PersonService } from './services/person.service';
import { CreatePersonInput } from 'src/graphql/gql-types';
import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import { Public } from 'nest-keycloak-connect';

@Resolver()
export class PersonResolver {
  constructor(private readonly personService: PersonService, private readonly configService: ConfigService) {}

  @Public()
  @Mutation('createPerson')
  async createPerson(@Args('input') input: CreatePersonInput, @Context() context) {
    try {
      const { headers } = context.req;
      const createdPerson = await this.personService.createPerson(input, headers);
      const returnValues = {
        data: createdPerson?.people[0],
        success: true,
        message: 'Person created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return new GraphQLError(err?.message || 'Person create FAILED');
    }
  }
}
