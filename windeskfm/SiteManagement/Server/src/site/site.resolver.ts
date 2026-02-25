import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';

import { ConfigService } from '@nestjs/config';
import { SiteService } from './services/site.service';
import { GraphQLError } from 'graphql';
import { Public } from 'nest-keycloak-connect';
import { CreateSiteInput } from 'src/graphql/gql-types';

@Resolver()
export class SiteResolver {
  constructor(private readonly SiteService: SiteService, private readonly configService: ConfigService) {}

  @Public()
  @Mutation('createSite')
  async createSite(@Args('input') input: CreateSiteInput, @Context() context) {
    try {
      const { headers } = context.req;
      const createdSite = await this.SiteService.createSite(input, headers?.authorization || '');
      const returnValues = {
        data: createdSite,
        success: true,
        message: 'Site created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return new GraphQLError(err?.message || 'Site create FAILED');
    }
  }
}
