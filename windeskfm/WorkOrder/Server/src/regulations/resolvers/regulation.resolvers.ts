import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import {
  CheckItem,
  CreateRegulationInput,
  DeleteRegulationInput,
  UpdateRegulationInput,
} from 'src/graphql/gql-types';
import { RegulationService } from '../services/regulation.service';

@Resolver('Regulation')
export class RegulationResolver {
  constructor(private readonly regulationService: RegulationService) {}

  @Mutation('createRegulation')
  async createRegulation(
    @Args('createRegulationInput') createRegulationInput: CreateRegulationInput,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    return await this.regulationService.createRegulation(createRegulationInput, headers);
  }

  @Mutation('updateRegulation')
  async updateWarehouse(
    @Args('updateRegulationInput') updateRegulationInput: UpdateRegulationInput,
    @Context() context,
  ): Promise<CheckItem> {
    const headers = context.req.headers;
    return this.regulationService.updateRegulation(updateRegulationInput, headers);
  }

  @Mutation('deleteRegulation')
  async deleteCheckList(
    @Args('deleteRegulationInput') deleteRegulationInput: DeleteRegulationInput,
    @Context() context,
  ): Promise<CheckItem> {
    const headers = context.req.headers;
    const { id } = deleteRegulationInput;
    return this.regulationService.deleteRegulation(id, headers);
  }
}
