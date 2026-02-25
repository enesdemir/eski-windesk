import { Headers, Body, Controller, Get, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Roles, Unprotected } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { OrganizationService } from './create-subtree/organization.service';
import { CreateOrganizationDto } from './dtos/create.organization.dto';
import { CompositeRoles, SubRoles } from 'src/common/const/roles.enum';

@ApiTags('organization')
@ApiBearerAuth('JWT-auth')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @ApiBody({ type: CreateOrganizationDto })
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  @Post('createFacility')
  async createFacility(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationService.createFacility(createOrganizationDto.realm, createOrganizationDto.key);
  }

  // @ApiOperation({
  //   summary: 'create default task type tree, classification',
  //   description: 'create default task type tree, classification ',
  // })
  // @Post('')
  //  
  // createDefaultTaskTypeAndClassifications(@Headers() header) {
  //   return this.organizationService.createDefaultTaskTypeAndClassifications(header);
  // }

  // @ApiOperation({
  //   summary: 'create fault task type tree (please run the first endpoint before)',
  //   description: 'create fault task type tree ',
  // })
  // @Post('/fault')
  //  
  // createFaultTaskType(@Headers() header) {
  //   return this.organizationService.createFaultTaskType(header);
  // }

  // @ApiOperation({
  //   summary: 'create fault workflow',
  //   description: 'create fault createFaultWorkflow tree ',
  // })
  // @Post('/fault/workflow')
  //  
  // createFaultWorkflow(@Headers() header) {
  //   return this.organizationService.createFaultWorkflow(header);
  // }

  // @ApiOperation({
  //   summary: 'create issue task type tree (please run the first endpoint before)',
  //   description: 'create  issue task type tree ',
  // })
  // @Post('/issue/issue/issue')
  //  
  // createIssueTaskType(@Headers() header) {
  //   return this.organizationService.createIssueTaskType(header);
  // }

  // @ApiOperation({
  //   summary: 'create issue workflow',
  //   description: 'create issue createFaultWorkflow tree ',
  // })
  // @Post('/issue/issue/issue/workflow')
  //  
  // createIssueWorkflow(@Headers() header) {
  //   return this.organizationService.createIssueWorkflow(header);
  // }

  // @Post('/material/material/material/material')
  //  
  // createMaterialRequestTaskType(@Headers() header) {
  //   return this.organizationService.createMaterialRequestTaskType(header);
  // }
  // @Post('/material/material/material/material/workflow')
  //  
  // createMaterialRequestWorkflow(@Headers() header) {
  //   return this.organizationService.createMaterialRequestWorkflow(header);
  // }

  // @Post('/support/support/support/support/support/support')
  //  
  // createSupportRequestTaskType(@Headers() header) {
  //   return this.organizationService.createSupportTaskType(header);
  // }
  // @Post('/support/support/support/support/support/support/workflow')
  //  
  // createSupportRequesWorkflow(@Headers() header) {
  //   return this.organizationService.createSupportWorkflow(header);
  // }

  // @Post('/maintenance/maintenance/maintenance/maintenance/maintenance')
  //  
  // createMaintenanceTaskType(@Headers() header) {
  //   return this.organizationService.createMaintenanceTaskType(header);
  // }
  // @Post('/maintenance/maintenance/maintenance/maintenance/maintenance/workflow')
  //  
  // createMaintenanceWorkflow(@Headers() header) {
  //   return this.organizationService.createMaintenanceWorkflow(header);
  // }

  // @Post('/maintenance/maintenance/maintenance/maintenance/maintenance/priorities')
  //  
  // createMaintenancePriority(@Headers() header) {
  //   return this.organizationService.createMaintenancePriority(header);
  // }

  // @Post('/maintenance/maintenance/maintenance/maintenance/maintenance/plan-statuses')
  //  
  // createMaintenanceStatuses(@Headers() header) {
  //   return this.organizationService.createMaintenanceStatuses(header);
  // }

  // @Post('/checklist/value/statuses')
  //  
  // createChecklistValueStatuses(@Headers() header) {
  //   return this.organizationService.createChecklistValueStatuses(header);
  // }

  @Post('/other/createAllNodes')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  createAllNodes(@Headers() header) {
    return this.organizationService.createAllNodes(header);
  }

 
  @Post('/other/rootCausesTr')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  rootCausesTr(@Headers() header) {
    return this.organizationService.rootCausesTr(header);
  }

  @Post('/other/rootCausesEn')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  rootCausesEn(@Headers() header) {
    return this.organizationService.rootCausesEn(header);
  }

  // @Post('/other/other/createIntegrationMainNodes_sonradan_ek')
  // @Roles({ roles: [CompositeRoles.EndUser] }) 
  // createEntegrationMainNodes(@Headers() header) {
  //   return this.organizationService.createEntegrationMainNodes(header);
  // }



  // @Post('/other/other/other/other/other/other/other/other/createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabelsAndTask_sonradan_ek')
  // @Roles({ roles: [CompositeRoles.EndUser] }) 
  // createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels(@Headers() header) {
  //   return this.organizationService.createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels(header);
  //}
  @Post('/other/other/other/other/other/other/other/other/other/sequences_create')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  sequence(@Headers() header) {
    return this.organizationService.sequence(header);
  }

  // @Post('/other/other/other/other/other/other/GECICI/TEMP/GECICI')
  //  
  // createAdditionalNodes(@Headers() header) {
  //   return this.organizationService.createAdditionalNodes(header);
  // }

  // @Post('/other/other/other/other/other/other/CheckListType')
  //  
  // createCheckListType(@Headers() header) {
  //   return this.organizationService.createCheckListType(header);
  // }

  // @Post('/other/other/other/other/other/other/calendar')
  //  
  // createCalendarType(@Headers() header) {
  //   return this.organizationService.createCalendar(header);
  // }

  // @Post('/scheduler-status-nodes')
  //  
  // createSchedulerStatusNodes(@Headers() header) {
  //   return this.organizationService.createSchedulerStatusNodes(header);
  // }

 
  @Post('/other/otherr/r/r/r/create/AllClassification/for/AR/')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  arabicClassifications(@Headers() header) {
    return this.organizationService.arabicClassifications(header);
  }

  @Post('/other/create/AllNodes/for/issue/and/materialRequest/for/AR/')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  createAllNodesForIssueAndMaterialAR(@Headers() header) {
    return this.organizationService.createAllNodesForIssueAndMaterialAR(header);
  }
  
  @Post('/other/create/AllNodes/for/fault/support/additioanalsupport/maintenance/for/AR/')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  createAllNodesForOtherTaskTypeAR(header) {
    return this.organizationService.createAllNodesForOtherTaskTypeAR(header);
  }

  @Post('/workspace/workflow/upgrade')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  workFlowUniqnessUpgrade(@Headers() header) {
    return this.organizationService.workFlowUniqnessUpgrade(header);
  } 
  
  @Post('/workspace/state/upgrade')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  stateUniqnessUpgrade(@Headers() header) {
    return this.organizationService.stateUniqnessUpgrade(header);
  } 

  @ApiOperation({
    summary: 'Create Neo4j fulltext index for IssueRequestType indexing',
    description: 'Creates a fulltext index on IssueRequestType nodes for name and code fields. This enables fast fulltext search on these nodes.',
  })
  @Post('/create-issue-request-type-index')
  @Roles({ roles: [CompositeRoles.EndUser] }) 
  createIssueRequestTypeIndex(@Headers() header) {
    return this.organizationService.issueRequestTypeIndexing(header);
  }
  
  @ApiOperation({
    summary: 'gets app info from kubernetes',
  })
  @Post('/app-info')
  @Roles({ roles: [CompositeRoles.Admin] }) 
  getAppInfo(@Headers() header) {
    return this.organizationService.getAppInfo();
  }
}
