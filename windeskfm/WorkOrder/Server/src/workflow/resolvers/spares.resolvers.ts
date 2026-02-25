import { Args, Context, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {  CreateWorkFlowInput, UpdateWorkFlowInput } from 'src/graphql/gql-types';

import { WorkFlowService } from '../services/workflow.service';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('WorkFlow')
export class WorkFlowResolver {
  constructor(private readonly workFlowService: WorkFlowService) {}
  @Roles ({ roles: [SubRoles.CreateWorkspace] })
  @Mutation('createWorkFlow')
    async createWorkFlow(
        @AuthenticatedUser() user,
        @Args('createWorkFlowInput') createWorkFlowInput: CreateWorkFlowInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.workFlowService.createWorkFlow(createWorkFlowInput as CreateWorkFlowInput, context.req.headers);
    }
 
   
    @Roles({ roles: [SubRoles.UpdateWorkspace] })
    @Mutation('updateOneWorkspaceWorkFlow')
    async updateOneWorkspaceWorkFlow(
        @AuthenticatedUser() user,
        @Args('updateWorkFlowInput') updateWorkFlowInput: UpdateWorkFlowInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.workFlowService.updateOneWorkspaceWorkFlow(updateWorkFlowInput.id.toString(), updateWorkFlowInput.id.toString() , updateWorkFlowInput as UpdateWorkFlowInput, context.req.headers);
    }

    @Query('statesOfWorkFlow')
    async statesOfWorkFlow(
        @Args('id', { type: () => Int }) id: number,
        @Context() context
    ) {
        return this.workFlowService.findAllStatesOfWorkflows(id);
    }

    @Query('statesOfWorkSpace')
    async statesOfWorkSpace(
        @Args('id', { type: () => Int }) id: number,
        @Context() context
    ) {
        return this.workFlowService.findAllStatesOfWorkSpace(id);
    }
    
}
