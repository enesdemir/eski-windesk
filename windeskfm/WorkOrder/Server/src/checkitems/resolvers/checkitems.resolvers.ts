import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import {
  CheckItem,
  CreateCheckItemInput,
  CreateCheckItemValueInput,
  DeleteCheckItemInput,
  UpdateCheckItemInput,
} from 'src/graphql/gql-types';
import { CheckItemsService } from '../services/checkitems.service';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('CheckItem')
export class CheckItemsResolver {
  constructor(private readonly checkItemsService: CheckItemsService) {}
  @Roles({ roles: [SubRoles.CreateMaintenanceChecklist,SubRoles.CreateSupportChecklist,
                   SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('createCheckItem')
  async createCheckItem(
    @Args('createCheckItemInput') createCheckItemInput: CreateCheckItemInput,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    return await this.checkItemsService.createCheckItem(createCheckItemInput, headers);
  }
  @Roles({ roles: [SubRoles.CreateMaintenanceChecklist,SubRoles.CreateSupportChecklist,
    SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('updateCheckItem')
  async updateWarehouse(
    @Args('updateCheckItemInput') updateCheckItemInput: UpdateCheckItemInput,
    @Context() context,
  ): Promise<CheckItem> {
    const headers = context.req.headers;
    return this.checkItemsService.updateCheckItem(updateCheckItemInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('deleteCheckItem')
  async deleteCheckList(
    @Args('deleteCheckItemInput') deleteCheckItemInput: DeleteCheckItemInput,
    @Context() context,
  ): Promise<CheckItem> {
    const headers = context.req.headers;
    const { id } = deleteCheckItemInput;
    return this.checkItemsService.deleteCheckItem(id, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('createCheckItemValue')
  async createCheckItemValue(
    @Args('createCheckItemValueInput') createCheckItemValueInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    return this.checkItemsService.createCheckValue(createCheckItemValueInput, headers);
  }
}
