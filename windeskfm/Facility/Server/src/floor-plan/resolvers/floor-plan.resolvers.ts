import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { FloorPlanService } from '../services/floor-plan.service';
import { Roles } from 'nest-keycloak-connect';
import { CreateMappedSpaceInput,DeleteMappedSpaceInput,MapFloorPlanResult } from 'src/graphql/gql-types';

@Resolver('FloorPlan')
export class FloorPlanResolver {
  constructor(private readonly floorPlanService: FloorPlanService) {}

  // @Roles({ roles: [SubRoles.CreateWarehouse] })
  @Mutation('createMappedSpace')
  async createMappedSpace(
    @Args('createMappedSpaceInput') createMappedSpaceInput: CreateMappedSpaceInput, // Todo: add type
    @Context() context,
  ): Promise<MapFloorPlanResult> {
    // Todo: add type
    const headers = context.req.headers;
    return this.floorPlanService.createMappedSpace(createMappedSpaceInput, headers);
  }

  @Mutation('deleteMappedSpace')
  async deleteMappedSpace(
    @Args('deleteMappedSpaceInput') deleteMappedSpaceInput: DeleteMappedSpaceInput, // Todo: add type
    @Context() context,
  ): Promise<MapFloorPlanResult> {
    // Todo: add type
    const headers = context.req.headers;
    return this.floorPlanService.deleteMappedSpace(deleteMappedSpaceInput, headers);
  }
}
