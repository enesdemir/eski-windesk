import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import {
  CheckItemRelationInput,
  CheckList,
  CreateCheckListInput,
  CreateRegulationRelationInput,
  DeleteCheckItemRelationInput,
  DeleteCheckListInput,
  DeleteRegulationRelationInput,
  UpdateCheckListInput,
  CopyChecklistInput,
} from 'src/graphql/gql-types';
import { CheckListsService } from '../services/checklists.service';
import { UpdateCheckListsMutationResponse } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('CheckList')
export class CheckListsResolver {
  constructor(private readonly checkListsService: CheckListsService) {}
  @Roles({ roles: [SubRoles.CreateMaintenanceChecklist,SubRoles.CreateSupportChecklist] })
  @Mutation('createCheckList')
  async createCheckItem(
    @Args('createCheckListInput') createCheckListInput: CreateCheckListInput,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    console.log(createCheckListInput);

    return await this.checkListsService.createCheckList(createCheckListInput, headers);
  }

  // @Mutation('createCheckListCheckItemRelation')
  // async createCheckItemRelation(
  //   @Args('createCheckItemRelationInput') createCheckItemRelationInput: CheckItemRelationInput,
  //   @Context() context,
  // ): Promise<any> {
  //   const headers = context.req.headers;
  //   console.log('createCheckItemRelationInput----------', createCheckItemRelationInput);

  //   return await this.checkListsService.createCheckItemRelation(createCheckItemRelationInput, headers);
  // }

  // @Mutation('updateCheckListCheckItemRelation')
  // async updateCheckItemRelation(
  //   @Args('updateCheckItemRelationInput') updateCheckItemRelationInput: CheckItemRelationInput,
  //   @Context() context,
  // ): Promise<any> {
  //   const headers = context.req.headers;
  //   console.log('updaetCheckItemRelationInput----------', updateCheckItemRelationInput);

  //   return await this.checkListsService.updateCheckItemRelation(updateCheckItemRelationInput, headers);
  // }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('deleteCheckListCheckItemRelation')
  async deleteCheckItemRelation(
    @Args('deleteCheckItemRelationInput') deleteCheckItemRelationInput: DeleteCheckItemRelationInput,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    console.log('deleteCheckItemRelationInput----------', deleteCheckItemRelationInput);

    return await this.checkListsService.deleteCheckItemRelation(deleteCheckItemRelationInput, headers);
  }

  // @Mutation('createCheckListRegulationRelation')
  // async createRegulationRelation(
  //   @Args('createRegulationRelationInput') createRegulationRelationInput: CreateRegulationRelationInput,
  //   @Context() context,
  // ): Promise<any> {
  //   const headers = context.req.headers;
  //   console.log('createRegulationRelationInput----------', createRegulationRelationInput);

  //   return await this.checkListsService.createRegulationRelation(createRegulationRelationInput, headers);
  // }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('deleteCheckListRegulationRelation')
  async deleteRegulationRelation(
    @Args('deleteRegulationRelationInput') deleteRegulationRelationInput: DeleteRegulationRelationInput,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    console.log('deleteRegulationRelationInput----------', deleteRegulationRelationInput);

    return await this.checkListsService.deleteRegulationRelation(deleteRegulationRelationInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('updateCheckList')
  async updateCheckList(
    @Args('updateCheckListInput') updateCheckListInput: UpdateCheckListInput,
    @Context() context,
  ): Promise<CheckList> {
    const headers = context.req.headers;
    return this.checkListsService.updateCheckList(updateCheckListInput, headers);
  }
  @Roles({ roles: ['Delete M Checklist',SubRoles.DeleteSupportChecklist] }) 
  @Mutation('deleteCheckList')
  async deleteCheckList(
    @Args('deleteCheckListInput') deleteCheckListInput: DeleteCheckListInput,
    @Context() context,
  ): Promise<CheckList> {
    const headers = context.req.headers;
    const { id } = deleteCheckListInput;
    return this.checkListsService.deleteCheckList(id, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist] })
  @Mutation('startCheckListValue')
  async startCheckListValue(
    @Args('startCheckListValueInput') startCheckListValueInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    const createdCheckListValue = await this.checkListsService.startCheckListValue(
      'Maintenance',
      startCheckListValueInput,
      headers,
    );
    return createdCheckListValue;
  }
  @Roles({ roles: [SubRoles.UpdateSupportChecklist] })
  @Mutation('startCheckListValueForSupport')
  async startCheckListValue4supportMEWOOooOO(
    @Args('startCheckListValueInput') startCheckListValueInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    const createdCheckListValue = await this.checkListsService.startCheckListValue(
      'Support',
      startCheckListValueInput,
      headers,
    );
    return createdCheckListValue;
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('updateCheckListValueStatus')
  async updateCheckListValueStatus(
    @Args('updateCheckListValueStatusInput') updateCheckListValueStatusInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    return this.checkListsService.updateCheckListValueStatus(updateCheckListValueStatusInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('acceptRegulationMessage')
  async acceptRegulationMessage(
    @Args('acceptRegulationMessageInput') acceptRegulationMessageInput: any,
    @Context() context,
  ): Promise<any> {
    return this.checkListsService.acceptRegulationMessage(acceptRegulationMessageInput);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenanceChecklist,SubRoles.UpdateSupportChecklist] })
  @Mutation('submitChecklistValueEffort')
  async submitChecklistEffort(
    @Args('submitChecklistValueEffortInput') submitChecklistValueEffortInput: any,
    @Context() context,
  ): Promise<any> {
    const headers = context.req.headers;
    return this.checkListsService.submitChecklistValueEffort(submitChecklistValueEffortInput, headers);
  }
  @Roles({ roles: [SubRoles.CreateMaintenanceChecklist,SubRoles.CreateSupportChecklist] })
  @Mutation('copyChecklist')
  async copyChecklist(
    @Args('copyChecklistInput') copyChecklistInput: CopyChecklistInput,
    @Context() context,
  ): Promise<any> {
    return this.checkListsService.copyChecklist(copyChecklistInput, context);
  }
}
