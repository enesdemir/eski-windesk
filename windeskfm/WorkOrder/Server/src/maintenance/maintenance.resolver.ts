import { any } from 'joi';
import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceInput } from './dto/create-maintenance.input';
// const { GraphQLUpload, FileUpload }= require('graphql-upload')
import {
  AddChecksToMaintenanceNodesInput,
  CreateWorkSpaceMaintenanceMainInput,
  FileUploadMetaInput,
  SetCheckListValueInput,
  SetWorkSafetyRegulationInput,
  UpdateMaintenancePrewiewScheduleInput,
  Upload,
} from 'src/graphql/gql-types';
import { UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('Maintenance')
export class MaintenanceResolver {
  constructor(private readonly maintenanceService: MaintenanceService) {}
  @Roles({ roles: [SubRoles.CreateMaintenance] }) 
  @Mutation('createMaintenancePlan')
  create(
    @Args('createMaintenanceInput') createMaintenanceInput: CreateWorkSpaceMaintenanceMainInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.maintenanceService.create(createMaintenanceInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('addChecksToMaintenanceNodes')
  async addChecksToMaintenanceNodes(
    @Args('addChecksToMaintenanceNodesInput') addChecksToMaintenanceNodesInput: AddChecksToMaintenanceNodesInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.maintenanceService.addChecksToMaintenanceNodes(addChecksToMaintenanceNodesInput, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('rollbackMaintenancePlanCreation')
  async rollbackMaintenancePlanCreation(
    @Args('WorkSpaceMaintenanceMainId') WorkSpaceMaintenanceMainId: number,
    @Context() context,
  ) {
    const { headers } = context.req;
    return this.maintenanceService.rollbackMaintenancePlanCreation(WorkSpaceMaintenanceMainId, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('setWorkSafetyRegulation')
  async setWorkSafetyRegulation(
    @Args('setWorkSafetyRegulation') setWorkSafetyRegulation: SetWorkSafetyRegulationInput,
    @Context() context,
  ) {
    const { headers } = context.req;
    // return this.maintenanceService.addChecksToMaintenanceNodes(addChecksToMaintenanceNodesInput, headers);
  }

  //   @Mutation('uploadFile')
  //   async uploadFile(@Args('fileUploadMetaInput') fileUploadInput : FileUploadMetaInput, @Args('files') files : Upload[], @Context() context){

  //   const { headers } = context.req;

  //    return this.maintenanceService.addFiles(fileUploadInput,files,headers);
  // }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('cancelMaintenancePlans')
  async cancelMaintenancePlans(@Args('MaintenanceMainIds') maintenanceMainIds: number[], @Context() context) {
    const { headers } = context.req;
    return this.maintenanceService.cancelMaintenancePlans(maintenanceMainIds, headers);
  }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('updateMaintenancePlan')
  async updateMaintenancePlan(@Args('updateMaintenancePlanInput') updateInput: any, @Context() context) {
    const { headers } = context.req;
    return this.maintenanceService.updateMaintenancePlan(updateInput);
  }
}
