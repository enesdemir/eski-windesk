import { any } from 'joi';
import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { SupportService } from './support.service';
import { CreateSupportInput } from './dto/create-support.input';
// const { GraphQLUpload, FileUpload }= require('graphql-upload')
import {
  AddChecksToSupportNodesInput,
  CreateWorkSpaceSupportMainInput,
  FileUploadMetaInput,
  SetCheckListValueInput,
  SetWorkSafetyRegulationInput,
  UpdateSupportPrewiewScheduleInput,
  Upload,
} from 'src/graphql/gql-types';
import { UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('Support')
export class SupportResolver {
  constructor(private readonly supportService: SupportService) {}
  
  @Roles({ roles: [SubRoles.CreateSupportServices] })
  @Mutation('createSupportPlan')
  create(@Args('createSupportInput') createSupportInput: CreateWorkSpaceSupportMainInput, @Context() context) {
    const { headers } = context.req;
    return this.supportService.create(createSupportInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Mutation('addChecksToSupportNodes')
  async addChecksToSupportNodes(
    @Args('addChecksToSupportNodesInput') addChecksToSupportNodesInput: AddChecksToSupportNodesInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.supportService.addChecksToSupportNodes(addChecksToSupportNodesInput, headers);
  }

  // @Mutation('setCheckListValuesStatus')
  // async setCheckListValuesStatus(
  //   @Args('setCheckListValuesStatusInput') setCheckListValueStatusInput: SetCheckListValueInput,
  //   @Context() context,
  // ) {
  //   const { headers } = context.req;
  //   return this.maintenanceService.setCheckListValuesStatus(setCheckListValueStatusInput, headers);
  // }
  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Mutation('rollbackSupportPlanCreation')
  async rollbackSupportPlanCreation(
    @Args('WorkSpaceSupportMainId') workSpaceSupportMainId: number,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.supportService.rollbackSupportPlanCreation(workSpaceSupportMainId, headers);
  }
  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Mutation('setWorkSafetyRegulation')
  async setWorkSafetyRegulation(
    @Args('setWorkSafetyRegulation') setWorkSafetyRegulation: SetWorkSafetyRegulationInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    //return this.supportService.addChecksToSupportNodes(addChecksToSupportNodesInput, headers);
  }

  //   @Mutation('uploadFile')
  //   async uploadFile(@Args('fileUploadMetaInput') fileUploadInput : FileUploadMetaInput, @Args('files') files : Upload[], @Context() context){

  //   const { headers } = context.req;

  //    return this.maintenanceService.addFiles(fileUploadInput,files,headers);
  // }
  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Mutation('cancelSupportPlans')
  async cancelSupportPlans(@Args('supportMainIds') supportMainIds: number[], @Context() context) {
    const { headers } = context.req;
    return this.supportService.cancelSupportPlans(supportMainIds, headers);
  }
  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Mutation('rescheduleSupportPlan')
  async rescheduleSupportPlan(@Args('SupportMainId') SupportMainId: number, @Context() context) {
    const { headers } = context.req;
    // return this.maintenanceService.addChecksToMaintenanceNodes(addChecksToMaintenanceNodesInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateSupportServices] }) 
  @Mutation('updateSupportPlan')
  async updateSupportPlan(@Args('updateSupportPlanInput') updateInput: any, @Context() context) {
    const { headers } = context.req;
    return this.supportService.updateSupportPlan(updateInput);
  }
}
