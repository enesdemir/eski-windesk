import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { Public } from 'nest-keycloak-connect';
import { CompanyService } from './services/company.service';
import { CreateCompanyInput } from 'src/graphql/gql-types';

@Resolver()
export class CompanyResolver {
  constructor(private readonly companyService: CompanyService) {}

  @Public()
  @Mutation('createCompany')
  async createCompany(@Args('input') company: CreateCompanyInput, @Context() context) {
    try {
      const { headers } = context.req;
      const result = await this.companyService.createCompany(company, headers);
      return {
        data: result.companies[0],
        success: true,
        message: 'Company created successfully',
      };
    } catch (err) {
      console.log('err', err);
      throw new GraphQLError(err.message || 'Company create FAILED', {
        extensions: { code: 'BAD_REQUEST' },
      });
    }
  }
}
