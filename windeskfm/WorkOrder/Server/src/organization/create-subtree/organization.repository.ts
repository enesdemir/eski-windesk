import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { WorkOrderOrganizationInterface } from 'src/common/interface/workorder.organization.interface';
import { Classification, TaskType } from './entity/organization.entity';
import { v4 as uuidv4 } from 'uuid';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { ConfigService } from '@nestjs/config';
import { MaintenanceStatusCodesEnum } from 'src/maintenance/consts/mainteance.constants';
import {
  CheckListValueStatusMainModel,
  MaintenanceMainStatusMainModel,
  SchedulerStatusMainModel,
  SupportMainStatusMainModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
import { SupportStatusCodesEnum } from 'src/support/consts/support.constants';
import schedulerStatusEnum from 'src/scheduler/constants/scheduler.status.enum';
import { OrganizationModelClass } from '../model/organization.model';
import { catchError, map } from 'rxjs';
import { assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { Facility, FacilityOgm } from '../entities/facility.entity';
import { HttpService } from '@nestjs/axios';
import { SuperElementAccessExpression } from 'ts-morph';
import { isCancel } from 'axios';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { WorkFlowService } from 'src/workflow/services/workflow.service';

function generateUuid() {
  return uuidv4();
}
@Injectable()
export class OrganizationRepository extends OrganizationModelClass implements WorkOrderOrganizationInterface<any> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,

    protected readonly configService: ConfigService,
     protected readonly workFlowService: WorkFlowService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,

    private readonly httpService: HttpService,
  ) {
    super(ogmService);
  }

  ///////////  OGM  //////////////////////////////bu kısıma method ekleme yapabilirsiniz, ancak kendi ekledikleriniz dışındakilere dokunmayınız /////////////////
  async getTaskTypeIds(header, taskTypeCode) {
    const { realm } = header;
    const taskType = await this.taskTypeMainModel.find({
      selectionSet: `
     {
     childsTrConnection(where: {
      edge: {
        isCanceled: false,
        isDeleted: false
      },
      node: {
        isCanceled: false,
        isDeleted: false
      }
     } 
    ) {
      edges {
        node {
          childsConnection(where:   {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {
              isCanceled: false,
              isDeleted: false,
              code: "${taskTypeCode}"
            }
          }
         ) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      }
    }

    childsEnConnection(where:{
      edge: {
        isCanceled: false,
        isDeleted: false
      },
      node: {
        isCanceled: false,
        isDeleted: false
      }
    }
     ) {
      edges {
        node {
          childsConnection(where:   {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      code: "${taskTypeCode}"
    }
  }) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      }
    }
  }  
     `,
      where: { realm },
    });
    let types = [];
    Object.entries(taskType[0]).forEach(([keyMain, valueMain]) => {
      Object.entries(valueMain).forEach(([key, value]) => {
        types.push(+value[0]?.node?.childsConnection?.edges[0]?.node?.id);
      });
    });

    return types;
  }
  /////////////  OGM SONU ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  async createDefaultTaskTypeAndClassifications(header) {
    try {
      const { realm, language } = header;

      //create  node with multi or single label

      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      ///////////////////////////////// Uygulamanın kullandığı diller /////////////////////////////
      const languagesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          isActive: true,
          name: 'Languages',
          realm: realm,
          key: generateUuid(),
        },
        ['Languages'],
      );
      await this.neo4jService.addRelations(languagesNode.identity.low, root[0].get('n').identity.low);

      const siemensMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Siemens Main Node',
          realm: realm,
          canCopied: true,
          isRoot: true,
          isActive: true,
          key: generateUuid(),
        },
        ['SiemensMain'],
      );
      const yysMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Yys Main Node',
          realm: realm,
          canCopied: true,
          isRoot: true,
          isActive: true,
          key: generateUuid(),
        },
        ['YysMain'],
      );

      await this.neo4jService.addRelations(siemensMain.identity.low, root[0].get('n').identity.low);
      await this.neo4jService.addRelations(yysMain.identity.low, root[0].get('n').identity.low);

      const trNode = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isCanceled: false,
          isActive: true,
          name: 'tr',
          realm: realm,
          key: generateUuid(),
        },
        ['Lang', 'Tr'],
      );
      const enNode = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isCanceled: false,
          isActive: true,
          name: 'en',
          realm: realm,
          key: generateUuid(),
        },
        ['Lang', 'En'],
      );
      const arNode = await this.neo4jService.createNode(
        {
          isDeleted: false,
          isCanceled: false,
          isActive: true,
          name: 'ar',
          realm: realm,
          key: generateUuid(),
        },
        ['Lang', 'Ar'],
      );

      await this.neo4jService.addRelations(trNode.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(enNode.identity.low, languagesNode.identity.low);
      await this.neo4jService.addRelations(arNode.identity.low, languagesNode.identity.low);
      ////////////////////////////////////////////////////////////////////////////////////////

      const maintenanceMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'MaintenanceMains',
          realm: realm,
          isActive: true,
          key: generateUuid(),
        },
        ['MaintenanceMains'],
      );
      await this.neo4jService.addRelations(maintenanceMainNode.identity.low, root[0].get('n').identity.low);

      const schedulesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Schedules',
          realm: realm,
          isActive: true,
          key: generateUuid(),
        },
        ['Schedules'],
      );
      await this.neo4jService.addRelations(schedulesNode.identity.low, root[0].get('n').identity.low);

      const taskTypesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Types ',
          realm: realm,
          isActive: true,
          key: generateUuid(),
        },
        ['TaskTypes'],
      );

      const taskTypesNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Türleri',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskType_tr'],
      );

      const taskTypesNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Types',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskType_en'],
      );

      await this.neo4jService.addRelations(taskTypesNode.identity.low, root[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypesNodeTR.identity.low, taskTypesNode.identity.low);
      await this.neo4jService.addRelations(taskTypesNodeEN.identity.low, taskTypesNode.identity.low);

      /// properties
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Base',
          code: 'Base001',
          name: 'Base Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Base',
          code: 'Base001',
          name: 'Temel Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR.identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN.identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'creation date',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'last modified',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode4EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'start date',
          variableName: 'startDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'response date',
          variableName: 'responseDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode6EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'due date',
          variableName: 'dueDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode7EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'completed date',
          variableName: 'completedDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode9EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'has effort',
          variableName: 'hasEffort',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'tag',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration code',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration source',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration transaction id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'from integration',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'root cause description',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode4EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode5EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode6EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode7EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode9EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in workorder database)  (relIn)
      const taskTypeRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'class type',
          variableName: 'classType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'task execution type',
          variableName: 'taskExecutionType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode4EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'change reason',
          variableName: 'changeReason',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'change risk',
          variableName: 'changeRisk',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode6EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'change type',
          variableName: 'changeType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode7EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'channel_source',
          variableName: 'channelSource',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'impact',
          variableName: 'impact',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode9EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'investigation reason',
          variableName: 'investigationReason',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'request type',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'service desk team',
          variableName: 'serviceDeskTeam',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'software',
          variableName: 'software',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'hardware',
          variableName: 'hardware',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub tasks',
          variableName: 'parentTaskOf',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode17EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'super task of',
          variableName: 'superTaskOf',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode18EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'cloned by',
          variableName: 'clonedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode20EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'declared in',
          variableName: 'declaredIn',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'WorkSpace',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode21EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached to',
          variableName: 'attachedTo',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Folder:Project:WorkSpace',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode22EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'workorder category',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode23EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested subject type',
          variableName: 'requestedSubjectType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      // const taskTypeRelationPropertyNode40EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode41EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'additional support request type',
          variableName: 'additionalSupportRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode42EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'root cause',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode2EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode4EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode5EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode6EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode7EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode9EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode11EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode12EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode13EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode17EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode18EN.identity.low, taskTypeNode1EN.identity.low);

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode20EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode21EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode23EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode41EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'assigned to',
          variableName: 'assignedTo',
          type: 'relOut',
          multiLabel: true,
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'used spare of',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode4EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'used resource of',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested components',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'related system of',
          variableName: 'relatedSystemOf',
          type: 'relOut',
          foreignUrl: 'GET_SYSTEMS_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'related Type of',
          variableName: 'relatedTypeOf',
          type: 'relOut',
          foreignUrl: 'GET_TYPES_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode7EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'executed by',
          variableName: 'executedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'approved by',
          variableName: 'approvedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode9EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'blogged on',
          variableName: 'bloggedOn',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'followed by',
          variableName: 'followedBy',
          type: 'relOut',
          multiLabel: true,
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'last modified by',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spare of',
          variableName: 'requestedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'delivered spare of',
          variableName: 'deliveredSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode50EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested resource of',
          variableName: 'requestedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode51EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'delivered resource of',
          variableName: 'deliveredResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode52EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode2EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_2EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_3EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode7EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode8EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode9EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode10EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode15EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode16EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode50EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode51EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// relation properties (in this and/or other databases)
      const taskTypeThisOrOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'shared with',
          variableName: 'sharedWith',
          type: 'relAll',
        },
        ['TaskTypeProperty'],
      );
      await this.neo4jService.addRelations(
        taskTypeThisOrOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yaratılış tarihi',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son güncelleme',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode4TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'başlangıç tarihi',
          variableName: 'startDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yanıtlanma tarihi',
          variableName: 'responseDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode6TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son bitiş tarihi',
          variableName: 'dueDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode7TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'tamamlanma tarihi',
          variableName: 'completedDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode9TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'efor ölçülecekmi',
          variableName: 'hasEffort',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'etiket',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'randevu tarihi',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon kodu',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon kaynağı',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon işlem id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyondan gelen',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kök neden açıklaması',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode4TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode5TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode6TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode7TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode9TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in workorder database)
      const taskTypeRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'task sınıfı',
          variableName: 'classType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode2TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'task çalışma türü',
          variableName: 'taskExecutionType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'öncelik',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode4TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'değişiklik nedeni',
          variableName: 'changeReason',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'değişme riski',
          variableName: 'changeRisk',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode6TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'değişiklik türü',
          variableName: 'changeType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode7TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kanal/kaynak',
          variableName: 'channelSource',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'etki',
          variableName: 'impact',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode9TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'araştırma sebebi',
          variableName: 'investigationReason',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'istek türü',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yardım masası takımı',
          variableName: 'serviceDeskTeam',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yazılım',
          variableName: 'software',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'donanım',
          variableName: 'hardware',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın türetildiği task',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt tasklar',
          variableName: 'parentTaskOf',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode17TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın bağlı olduğu task',
          variableName: 'superTaskOf',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode18TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın kopyalandığı task',
          variableName: 'clonedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode20TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın çalışma alanı',
          variableName: 'declaredIn',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'WorkSpace',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode21TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın bulunduğu klasör/proje',
          variableName: 'attachedTo',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Folder:Project:WorkSpace',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode22TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'iş emri kategorisi',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode23TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılacak tür',
          variableName: 'requestedSubjectType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'efor',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla yönünde',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode40TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode41TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'ek hizmet istek türü',
          variableName: 'additionalSupportRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode42TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kök neden',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode2TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode4TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode5TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode6TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode7TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode9TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode11TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode12TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode13TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode17TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode18TR.identity.low, taskTypeNode1TR.identity.low);

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode20TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode21TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode23TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode41TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode2TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'askın atandığı kişi/grup',
          variableName: 'assignedTo',
          type: 'relOut',
          multiLabel: true,
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılan yedek parça',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode4TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılan sarf malzemesi',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu mahal',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu bileşen',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_2TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'ilişkili sistem',
          variableName: 'relatedSystemOf',
          type: 'relOut',
          foreignUrl: 'GET_SYSTEMS_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'ilişkili tip',
          variableName: 'relatedTypeOf',
          type: 'relOut',
          foreignUrl: 'GET_TYPES_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode7TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'otomatik uygulama zamanlayıcısı',
          variableName: 'executedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı onaylayan kişi/grup',
          variableName: 'approvedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode9TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'task yazışma zinciri',
          variableName: 'bloggedOn',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'task izleme listesi',
          variableName: 'followedBy',
          type: 'relOut',
          multiLabel: true,
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son değişikliği yapan',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen resimler',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep edilen yedek parça',
          variableName: 'requestedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'teslim edilen yedek parça',
          variableName: 'deliveredSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode50TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep edilen sarf malzemesi',
          variableName: 'requestedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode51TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'teslim edilen sarf malzemesi',
          variableName: 'deliveredResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode52TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode2TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_2TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_3TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode7TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode8TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode9TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode10TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode15TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode16TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode50TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode51TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      /// relation properties (in this and/or other databases)
      const taskTypeThisOrOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'task paylaşım',
          variableName: 'sharedWith',
          type: 'relAll',
        },
        ['TaskTypeProperty'],
      );
      await this.neo4jService.addRelations(
        taskTypeThisOrOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      //Task classification
      const classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const taskClassNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Sınıfları',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskClass_tr'],
      );

      const taskClassNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Classes',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskClass_en'],
      );

      await this.neo4jService.addRelations(taskClassNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskClassNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode1EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskClassNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode1TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskClassNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskClassNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass1',
          name: 'standart',
          language: 'en',
        },
        ['TaskClass'],
      );
      const taskClassNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass2',
          name: 'incident',
          language: 'en',
        },
        ['TaskClass'],
      );
      const taskClassNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass3',
          name: 'request',
          language: 'en',
        },
        ['TaskClass'],
      );
      const taskClassNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass4',
          name: 'change request',
          language: 'en',
        },
        ['TaskClass'],
      );
      const taskClassNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass5',
          name: 'other',
          language: 'en',
        },
        ['TaskClass'],
      );
      await this.neo4jService.addRelations(taskClassNode1EN.identity.low, taskClassNodeEN.identity.low);
      await this.neo4jService.addRelations(taskClassNode2EN.identity.low, taskClassNodeEN.identity.low);
      await this.neo4jService.addRelations(taskClassNode3EN.identity.low, taskClassNodeEN.identity.low);
      await this.neo4jService.addRelations(taskClassNode4EN.identity.low, taskClassNodeEN.identity.low);
      await this.neo4jService.addRelations(taskClassNode5EN.identity.low, taskClassNodeEN.identity.low);

      const taskClassNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass1',
          name: 'standart',
          language: 'tr',
        },
        ['TaskClass'],
      );
      const taskClassNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass2',
          name: 'olay',
          language: 'tr',
        },
        ['TaskClass'],
      );
      const taskClassNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass3',
          name: 'istek',
          language: 'tr',
        },
        ['TaskClass'],
      );
      const taskClassNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass4',
          name: 'istek değiştirme',
          language: 'tr',
        },
        ['TaskClass'],
      );
      const taskClassNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskClass5',
          name: 'diğer',
          language: 'tr',
        },
        ['TaskClass'],
      );
      await this.neo4jService.addRelations(taskClassNode1TR.identity.low, taskClassNodeTR.identity.low);
      await this.neo4jService.addRelations(taskClassNode2TR.identity.low, taskClassNodeTR.identity.low);
      await this.neo4jService.addRelations(taskClassNode3TR.identity.low, taskClassNodeTR.identity.low);
      await this.neo4jService.addRelations(taskClassNode4TR.identity.low, taskClassNodeTR.identity.low);
      await this.neo4jService.addRelations(taskClassNode5TR.identity.low, taskClassNodeTR.identity.low);

      //Task / execution type classification

      const taskExecutionTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task çalıştırm türleri',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskExecutionType_tr'],
      );

      const taskExecutionTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Execution Types',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskExecutionType_en'],
      );

      await this.neo4jService.addRelations(
        taskExecutionTypeNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskExecutionTypeNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode2EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskExecutionTypeNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode2TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskExecutionTypeNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskExecutionTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskExecutionType1',
          name: 'planned',
          language: 'en',
        },
        ['TaskExecutionType'],
      );
      const taskExecutionTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskExecutionType2',
          name: 'backlog',
          language: 'en',
        },
        ['TaskExecutionType'],
      );
      const taskExecutionTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskExecutionType3',
          name: 'other',
          language: 'en',
        },
        ['TaskExecutionType'],
      );

      await this.neo4jService.addRelations(taskExecutionTypeNode1EN.identity.low, taskExecutionTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskExecutionTypeNode2EN.identity.low, taskExecutionTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskExecutionTypeNode3EN.identity.low, taskExecutionTypeNodeEN.identity.low);

      const taskExecutionTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskExecutionType1',
          name: 'planlı',
          language: 'tr',
        },
        ['TaskExecutionType'],
      );
      const taskExecutionTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskExecutionType2',
          name: 'hizmet bekleyen',
          language: 'tr',
        },
        ['TaskExecutionType'],
      );
      const taskExecutionTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'TaskExecutionType3',
          name: 'diğer',
          language: 'tr',
        },
        ['TaskExecutionType'],
      );

      await this.neo4jService.addRelations(taskExecutionTypeNode1TR.identity.low, taskExecutionTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskExecutionTypeNode2TR.identity.low, taskExecutionTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskExecutionTypeNode3TR.identity.low, taskExecutionTypeNodeTR.identity.low);

      //Task / priority classification

      const taskPriorityNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Öncelik Tipleri',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Priority_tr'],
      );

      const taskPriorityNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Priorities',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Priority_en'],
      );

      await this.neo4jService.addRelations(taskPriorityNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskPriorityNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskPriorityNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskPriorityNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskPriorityNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority2',
          name: 'Medium',
          language: 'en',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority3',
          name: 'Uncertain Priority',
          language: 'en',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority4',
          name: 'Emergency - Critical Situation',
          language: 'en',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority1',
          name: 'Low',
          language: 'en',
        },
        ['TaskPriority'],
      );

      await this.neo4jService.addRelations(taskPriorityNode1EN.identity.low, taskPriorityNodeEN.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode2EN.identity.low, taskPriorityNodeEN.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode3EN.identity.low, taskPriorityNodeEN.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode4EN.identity.low, taskPriorityNodeEN.identity.low);

      const taskPriorityNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority2',
          name: 'Orta',
          language: 'tr',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority3',
          name: 'Belirsiz Öncelik',
          language: 'tr',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority4',
          name: 'Acil - Kritik Durum',
          language: 'tr',
        },
        ['TaskPriority'],
      );
      const taskPriorityNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Priority1',
          name: 'Düşük',
          language: 'tr',
        },
        ['TaskPriority'],
      );

      await this.neo4jService.addRelations(taskPriorityNode1TR.identity.low, taskPriorityNodeTR.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode2TR.identity.low, taskPriorityNodeTR.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode3TR.identity.low, taskPriorityNodeTR.identity.low);
      await this.neo4jService.addRelations(taskPriorityNode4TR.identity.low, taskPriorityNodeTR.identity.low);

      //Task / change reason classification

      const taskChangeReasonNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Değişim sebebi',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChangeReason_tr'],
      );

      const taskChangeReasonNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Change reason',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChangeReason_en'],
      );

      await this.neo4jService.addRelations(
        taskChangeReasonNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskChangeReasonNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode4EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChangeReasonNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode4TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChangeReasonNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskChangeReasonNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason1',
          name: 'maintenance',
          language: 'en',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason2',
          name: 'new features',
          language: 'en',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason3',
          name: 'upgrade',
          language: 'en',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason4',
          name: 'repair',
          language: 'en',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason5',
          name: 'other',
          language: 'en',
        },
        ['ChangeReason'],
      );

      await this.neo4jService.addRelations(taskChangeReasonNode1EN.identity.low, taskChangeReasonNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode2EN.identity.low, taskChangeReasonNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode3EN.identity.low, taskChangeReasonNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode4EN.identity.low, taskChangeReasonNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode5EN.identity.low, taskChangeReasonNodeEN.identity.low);

      const taskChangeReasonNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason1',
          name: 'bakım',
          language: 'tr',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason2',
          name: 'yeni özellik',
          language: 'tr',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason3',
          name: 'geliştirme',
          language: 'tr',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason4',
          name: 'tamir',
          language: 'tr',
        },
        ['ChangeReason'],
      );
      const taskChangeReasonNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeReason5',
          name: 'diğer',
          language: 'tr',
        },
        ['ChangeReason'],
      );

      await this.neo4jService.addRelations(taskChangeReasonNode1TR.identity.low, taskChangeReasonNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode2TR.identity.low, taskChangeReasonNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode3TR.identity.low, taskChangeReasonNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode4TR.identity.low, taskChangeReasonNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeReasonNode5TR.identity.low, taskChangeReasonNodeTR.identity.low);

      //Task / change risk classification

      const taskChangeRiskNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Değişiklik riski',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChangeRisk_tr'],
      );

      const taskChangeRiskNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Change risk',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChangeRisk_en'],
      );

      await this.neo4jService.addRelations(taskChangeRiskNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode5EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChangeRiskNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode5TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChangeRiskNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskChangeRiskNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk1',
          name: 'critical',
          language: 'en',
        },
        ['ChangeRisk'],
      );
      const taskChangeRiskNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk2',
          name: 'high',
          language: 'en',
        },
        ['ChangeRisk'],
      );
      const taskChangeRiskNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk3',
          name: 'low',
          language: 'en',
        },
        ['ChangeRisk'],
      );
      const taskChangeRiskNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk4',
          name: 'medium',
          language: 'en',
        },
        ['ChangeRisk'],
      );

      await this.neo4jService.addRelations(taskChangeRiskNode1EN.identity.low, taskChangeRiskNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNode2EN.identity.low, taskChangeRiskNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNode3EN.identity.low, taskChangeRiskNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNode4EN.identity.low, taskChangeRiskNodeEN.identity.low);

      const taskChangeRiskNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk1',
          name: 'kritik seviye',
          language: 'tr',
        },
        ['ChangeRisk'],
      );
      const taskChangeRiskNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk2',
          name: 'yüksek',
          language: 'tr',
        },
        ['ChangeRisk'],
      );
      const taskChangeRiskNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk3',
          name: 'düşük',
          language: 'tr',
        },
        ['ChangeRisk'],
      );
      const taskChangeRiskNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeRisk4',
          name: 'orta',
          language: 'tr',
        },
        ['ChangeRisk'],
      );

      await this.neo4jService.addRelations(taskChangeRiskNode1TR.identity.low, taskChangeRiskNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNode2TR.identity.low, taskChangeRiskNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNode3TR.identity.low, taskChangeRiskNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeRiskNode4TR.identity.low, taskChangeRiskNodeTR.identity.low);

      //Task / change type classification

      const taskChangeTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Değişim türü',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChangeType_tr'],
      );

      const taskChangeTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Change type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChangeType_en'],
      );

      await this.neo4jService.addRelations(taskChangeTypeNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskChangeTypeNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode6EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChangeTypeNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode6TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChangeTypeNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskChangeTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeType1',
          name: 'standart',
          language: 'en',
        },
        ['ChangeType'],
      );
      const taskChangeTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeType2',
          name: 'normal',
          language: 'en',
        },
        ['ChangeType'],
      );
      const taskChangeTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeType3',
          name: 'emergency',
          language: 'en',
        },
        ['ChangeType'],
      );

      await this.neo4jService.addRelations(taskChangeTypeNode1EN.identity.low, taskChangeTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeTypeNode2EN.identity.low, taskChangeTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChangeTypeNode3EN.identity.low, taskChangeTypeNodeEN.identity.low);

      const taskChangeTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeType1',
          name: 'standart',
          language: 'tr',
        },
        ['ChangeType'],
      );
      const taskChangeTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeType2',
          name: 'normal',
          language: 'tr',
        },
        ['ChangeType'],
      );
      const taskChangeTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChangeType3',
          name: 'acil',
          language: 'tr',
        },
        ['ChangeType'],
      );

      await this.neo4jService.addRelations(taskChangeTypeNode1TR.identity.low, taskChangeTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeTypeNode2TR.identity.low, taskChangeTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChangeTypeNode3TR.identity.low, taskChangeTypeNodeTR.identity.low);

      //Task / channel - source classification

      const taskChannelSourceNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Kanal / Kaynak',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChannelSource_tr'],
      );

      const taskChannelSourceNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Channel / Source',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ChannelSource_en'],
      );

      await this.neo4jService.addRelations(
        taskChannelSourceNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskChannelSourceNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode7EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChannelSourceNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode7TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskChannelSourceNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskChannelSourceNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource1',
          name: 'email',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource2',
          name: 'help desk',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource3',
          name: 'request form',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource4',
          name: 'integration',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource5',
          name: 'monitoring',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource6',
          name: 'automation',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode7EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource7',
          name: 'emergency',
          language: 'en',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode8EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource8',
          name: 'other',
          language: 'en',
        },
        ['ChannelSource'],
      );

      await this.neo4jService.addRelations(taskChannelSourceNode1EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode2EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode3EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode4EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode5EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode6EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode7EN.identity.low, taskChannelSourceNodeEN.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode8EN.identity.low, taskChannelSourceNodeEN.identity.low);

      const taskChannelSourceNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource1',
          name: 'eposta',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource2',
          name: 'yardım masası',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource3',
          name: 'talep formu',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource4',
          name: 'entegrasyon',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource5',
          name: 'izleme',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource6',
          name: 'otomasyon',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode7TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource7',
          name: 'acil',
          language: 'tr',
        },
        ['ChannelSource'],
      );
      const taskChannelSourceNode8TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ChannelSource8',
          name: 'diğer',
          language: 'tr',
        },
        ['ChannelSource'],
      );

      await this.neo4jService.addRelations(taskChannelSourceNode1TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode2TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode3TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode4TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode5TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode6TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode7TR.identity.low, taskChannelSourceNodeTR.identity.low);
      await this.neo4jService.addRelations(taskChannelSourceNode8TR.identity.low, taskChannelSourceNodeTR.identity.low);

      //Task / impact classification

      const taskImpactNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Etki',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Impact_tr'],
      );

      const taskImpactNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Impact',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Impact_en'],
      );

      await this.neo4jService.addRelations(taskImpactNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskImpactNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode8EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskImpactNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode8TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskImpactNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskImpactNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact1',
          name: 'local',
          language: 'en',
        },
        ['Impact'],
      );
      const taskImpactNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact2',
          name: 'low',
          language: 'en',
        },
        ['Impact'],
      );
      const taskImpactNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact3',
          name: 'large',
          language: 'en',
        },
        ['Impact'],
      );
      const taskImpactNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact4',
          name: 'extensive',
          language: 'en',
        },
        ['Impact'],
      );

      await this.neo4jService.addRelations(taskImpactNode1EN.identity.low, taskImpactNodeEN.identity.low);
      await this.neo4jService.addRelations(taskImpactNode2EN.identity.low, taskImpactNodeEN.identity.low);
      await this.neo4jService.addRelations(taskImpactNode3EN.identity.low, taskImpactNodeEN.identity.low);
      await this.neo4jService.addRelations(taskImpactNode4EN.identity.low, taskImpactNodeEN.identity.low);

      const taskImpactNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact1',
          name: 'yerel',
          language: 'tr',
        },
        ['Impact'],
      );
      const taskImpactNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact2',
          name: 'düşük',
          language: 'tr',
        },
        ['Impact'],
      );
      const taskImpactNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact3',
          name: 'geniş',
          language: 'tr',
        },
        ['Impact'],
      );
      const taskImpactNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Impact4',
          name: 'kapsamlı',
          language: 'tr',
        },
        ['Impact'],
      );

      await this.neo4jService.addRelations(taskImpactNode1TR.identity.low, taskImpactNodeTR.identity.low);
      await this.neo4jService.addRelations(taskImpactNode2TR.identity.low, taskImpactNodeTR.identity.low);
      await this.neo4jService.addRelations(taskImpactNode3TR.identity.low, taskImpactNodeTR.identity.low);
      await this.neo4jService.addRelations(taskImpactNode4TR.identity.low, taskImpactNodeTR.identity.low);

      //Task / investigationReason classification

      const taskInvestigationReasonNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Araştırma sebebi',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['InvestigationReason_tr'],
      );

      const taskInvestigationReasonNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Investigation Reason',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['InvestigationReason_en'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode9EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskInvestigationReasonNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode9TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskInvestigationReasonNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(
        taskInvestigationReasonNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      const taskInvestigationReasonNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason1',
          name: 'etki',
          language: 'tr',
        },
        ['InvestigationReason'],
      );
      const taskInvestigationReasonNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason2',
          name: 'tekrarlı',
          language: 'tr',
        },
        ['InvestigationReason'],
      );
      const taskInvestigationReasonNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason3',
          name: 'sıklık',
          language: 'tr',
        },
        ['InvestigationReason'],
      );
      const taskInvestigationReasonNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason4',
          name: 'diğer',
          language: 'tr',
        },
        ['InvestigationReason'],
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode1TR.identity.low,
        taskInvestigationReasonNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode2TR.identity.low,
        taskInvestigationReasonNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode3TR.identity.low,
        taskInvestigationReasonNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode4TR.identity.low,
        taskInvestigationReasonNodeTR.identity.low,
      );

      const taskInvestigationReasonNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason1',
          name: 'impact',
          language: 'en',
        },
        ['InvestigationReason'],
      );
      const taskInvestigationReasonNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason2',
          name: 'recurring',
          language: 'en',
        },
        ['InvestigationReason'],
      );
      const taskInvestigationReasonNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason3',
          name: 'frequency',
          language: 'en',
        },
        ['InvestigationReason'],
      );
      const taskInvestigationReasonNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'InvestigationReason4',
          name: 'other',
          language: 'en',
        },
        ['InvestigationReason'],
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode1EN.identity.low,
        taskInvestigationReasonNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode2EN.identity.low,
        taskInvestigationReasonNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode3EN.identity.low,
        taskInvestigationReasonNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskInvestigationReasonNode4EN.identity.low,
        taskInvestigationReasonNodeEN.identity.low,
      );

      //Task / request type classification

      const taskRequestTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'İstek türü',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestType_tr'],
      );

      const taskRequestTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Request type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestType_en'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskRequestTypeNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskRequestTypeNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      ///////////////////////////////

      const taskRequestTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1',
          name: 'Failure Request',
          language: 'en',
        },
        ['RequestType'],
      );

      const taskRequestTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType2',
          name: 'Control Request',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3',
          name: 'General Service Request',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType4',
          name: 'Installation Request',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType5',
          name: 'ALARM',
          language: 'en',
        },
        ['RequestType'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNode1EN.identity.low, taskRequestTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2EN.identity.low, taskRequestTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3EN.identity.low, taskRequestTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode4EN.identity.low, taskRequestTypeNodeEN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode5EN.identity.low, taskRequestTypeNodeEN.identity.low);

      const taskRequestTypeNode1aEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1a',
          name: 'Electricity',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1bEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1b',
          name: 'Mechanic',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1cEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1c',
          name: 'Ventilation/Air-Conditioning',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1dEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1d',
          name: 'Data Processing',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1eEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1e',
          name: 'Technichal Fault',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1fEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1f',
          name: 'Construction Works',
          language: 'en',
        },
        ['RequestType'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNode1aEN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1bEN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1cEN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1dEN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1eEN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1fEN.identity.low, taskRequestTypeNode1EN.identity.low);

      const taskRequestTypeNode3aEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3a',
          name: 'Data/Ducument Request',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3bEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3b',
          name: 'User Education Request',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3cEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3c',
          name: 'Support Service Request ',
          language: 'en',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3dEN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3d',
          name: 'New Hardware Request',
          language: 'en',
        },
        ['RequestType'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNode3aEN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3bEN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3cEN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3dEN.identity.low, taskRequestTypeNode3EN.identity.low);

      ///////////////////////////////

      const taskRequestTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1',
          name: 'Arıza Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );

      const taskRequestTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType2',
          name: 'Kontrol Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3',
          name: 'Genel Hizmet Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType4',
          name: 'Kurulum Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType5',
          name: 'ALARM',
          language: 'tr',
        },
        ['RequestType'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNode1TR.identity.low, taskRequestTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2TR.identity.low, taskRequestTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3TR.identity.low, taskRequestTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode4TR.identity.low, taskRequestTypeNodeTR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode5TR.identity.low, taskRequestTypeNodeTR.identity.low);

      const taskRequestTypeNode1aTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1a',
          name: 'Elektrik',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1bTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1b',
          name: 'Mekanik',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1cTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1c',
          name: 'Havalandırma/İklimlendirme',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1dTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1d',
          name: 'Bilgi İşlem',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1eTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1e',
          name: 'Envanter Arızası',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode1fTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType1f',
          name: 'İnşai İşler',
          language: 'tr',
        },
        ['RequestType'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNode1aTR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1bTR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1cTR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1dTR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1eTR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1fTR.identity.low, taskRequestTypeNode1TR.identity.low);

      const taskRequestTypeNode3aTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3a',
          name: 'Bilgi/Belge Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3bTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3b',
          name: 'Kullanıcı Eğitimi Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3cTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3c',
          name: 'Destek Hizmet Talebi ',
          language: 'tr',
        },
        ['RequestType'],
      );
      const taskRequestTypeNode3dTR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestType3d',
          name: 'Yeni Envanter Talebi',
          language: 'tr',
        },
        ['RequestType'],
      );

      await this.neo4jService.addRelations(taskRequestTypeNode3aTR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3bTR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3cTR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3dTR.identity.low, taskRequestTypeNode3TR.identity.low);

      //Task / service desk team classification

      const taskServiceDeskTeamNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Yardım masası ekibi',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ServiceDeskTeam_tr'],
      );

      const taskServiceDeskTeamNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Service desk team',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['ServiceDeskTeam_en'],
      );

      await this.neo4jService.addRelations(
        taskServiceDeskTeamNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode11EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskServiceDeskTeamNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode11TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskServiceDeskTeamNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskServiceDeskTeamNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam1',
          name: 'IT',
          language: 'en',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam2',
          name: 'General',
          language: 'en',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam3',
          name: 'HR',
          language: 'en',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam4',
          name: 'Facilities',
          language: 'en',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam5',
          name: 'Assets',
          language: 'en',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam6',
          name: 'Other',
          language: 'en',
        },
        ['ServiceDeskTeam'],
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode1EN.identity.low,
        taskServiceDeskTeamNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode2EN.identity.low,
        taskServiceDeskTeamNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode3EN.identity.low,
        taskServiceDeskTeamNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode4EN.identity.low,
        taskServiceDeskTeamNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode5EN.identity.low,
        taskServiceDeskTeamNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode6EN.identity.low,
        taskServiceDeskTeamNodeEN.identity.low,
      );

      const taskServiceDeskTeamNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam1',
          name: 'BT',
          language: 'tr',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam2',
          name: 'Genel',
          language: 'tr',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam3',
          name: 'İK',
          language: 'tr',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam4',
          name: 'Tesisler',
          language: 'tr',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam5',
          name: 'Varlıklar',
          language: 'tr',
        },
        ['ServiceDeskTeam'],
      );
      const taskServiceDeskTeamNode6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'ServiceDeskTeam6',
          name: 'diğer',
          language: 'tr',
        },
        ['ServiceDeskTeam'],
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode1TR.identity.low,
        taskServiceDeskTeamNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode2TR.identity.low,
        taskServiceDeskTeamNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode3TR.identity.low,
        taskServiceDeskTeamNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode4TR.identity.low,
        taskServiceDeskTeamNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode5TR.identity.low,
        taskServiceDeskTeamNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskServiceDeskTeamNode6TR.identity.low,
        taskServiceDeskTeamNodeTR.identity.low,
      );

      //Task / software classification

      const taskSoftwareNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Yazılım',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Software_tr'],
      );

      const taskSoftwareNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Software',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Software_en'],
      );

      await this.neo4jService.addRelations(taskSoftwareNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskSoftwareNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode12EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskSoftwareNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode12TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskSoftwareNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskSoftwareNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software1',
          name: 'Windesk',
          language: 'en',
        },
        ['Software'],
      );
      const taskSoftwareNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software2',
          name: 'WhatsApp',
          language: 'en',
        },
        ['Software'],
      );

      const taskSoftwareNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software3',
          name: 'Windows',
          language: 'en',
        },
        ['Software'],
      );
      const taskSoftwareNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software4',
          name: 'Office 365',
          language: 'en',
        },
        ['Software'],
      );
      const taskSoftwareNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software5',
          name: 'Other',
          language: 'en',
        },
        ['Software'],
      );

      await this.neo4jService.addRelations(taskSoftwareNode1EN.identity.low, taskSoftwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode2EN.identity.low, taskSoftwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode3EN.identity.low, taskSoftwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode4EN.identity.low, taskSoftwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode5EN.identity.low, taskSoftwareNodeEN.identity.low);

      const taskSoftwareNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software1',
          name: 'Windesk',
          language: 'tr',
        },
        ['Software'],
      );
      const taskSoftwareNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software2',
          name: 'WhatsApp',
          language: 'tr',
        },
        ['Software'],
      );

      const taskSoftwareNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software3',
          name: 'Windows',
          language: 'tr',
        },
        ['Software'],
      );
      const taskSoftwareNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software4',
          name: 'Office 365',
          language: 'tr',
        },
        ['Software'],
      );
      const taskSoftwareNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Software5',
          name: 'diğer',
          language: 'tr',
        },
        ['Software'],
      );

      await this.neo4jService.addRelations(taskSoftwareNode1TR.identity.low, taskSoftwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode2TR.identity.low, taskSoftwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode3TR.identity.low, taskSoftwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode4TR.identity.low, taskSoftwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskSoftwareNode5TR.identity.low, taskSoftwareNodeTR.identity.low);

      //Task / hardware classification

      const taskHardwareNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Donanım',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Hardware_tr'],
      );

      const taskHardwareNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Hardware',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['Hardware_en'],
      );

      await this.neo4jService.addRelations(taskHardwareNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskHardwareNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode13EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskHardwareNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode13TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskHardwareNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskHardwareNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware1',
          name: 'Windesk',
          language: 'en',
        },
        ['Hardware'],
      );
      const taskHardwareNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware2',
          name: 'Keyboard',
          language: 'en',
        },
        ['Hardware'],
      );
      const taskHardwareNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware3',
          name: 'Mouse',
          language: 'en',
        },
        ['Hardware'],
      );
      const taskHardwareNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware4',
          name: 'Network',
          language: 'en',
        },
        ['Hardware'],
      );
      const taskHardwareNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware5',
          name: 'Connection',
          language: 'en',
        },
        ['Hardware'],
      );
      const taskHardwareNode6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware6',
          name: 'Screen',
          language: 'en',
        },
        ['Hardware'],
      );
      const taskHardwareNode7EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware7',
          name: 'Other',
          language: 'en',
        },
        ['Hardware'],
      );

      await this.neo4jService.addRelations(taskHardwareNode1EN.identity.low, taskHardwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode2EN.identity.low, taskHardwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode3EN.identity.low, taskHardwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode4EN.identity.low, taskHardwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode5EN.identity.low, taskHardwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode6EN.identity.low, taskHardwareNodeEN.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode7EN.identity.low, taskHardwareNodeEN.identity.low);

      const taskHardwareNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware1',
          name: 'Windesk',
          language: 'tr',
        },
        ['Hardware'],
      );
      const taskHardwareNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware2',
          name: 'Klavye',
          language: 'tr',
        },
        ['Hardware'],
      );
      const taskHardwareNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware3',
          name: 'Fare',
          language: 'tr',
        },
        ['Hardware'],
      );
      const taskHardwareNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware4',
          name: 'Ağ',
          language: 'tr',
        },
        ['Hardware'],
      );
      const taskHardwareNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware5',
          name: 'Bağlantı',
          language: 'tr',
        },
        ['Hardware'],
      );
      const taskHardwareNode6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware6',
          name: 'Ekran',
          language: 'tr',
        },
        ['Hardware'],
      );
      const taskHardwareNode7TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'Hardware7',
          name: 'diğer',
          language: 'tr',
        },
        ['Hardware'],
      );

      await this.neo4jService.addRelations(taskHardwareNode1TR.identity.low, taskHardwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode2TR.identity.low, taskHardwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode3TR.identity.low, taskHardwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode4TR.identity.low, taskHardwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode5TR.identity.low, taskHardwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode6TR.identity.low, taskHardwareNodeTR.identity.low);
      await this.neo4jService.addRelations(taskHardwareNode7TR.identity.low, taskHardwareNodeTR.identity.low);

      //Task / wocategory classification

      const taskWoCategoryNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'İş emri kategorisi',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['WoCategory_tr'],
      );

      const taskWoCategoryNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Workorder category',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['WoCategory_en'],
      );

      await this.neo4jService.addRelations(taskWoCategoryNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskWoCategoryNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskWoCategoryNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskWoCategoryNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory1',
          name: 'Mechanic',
          language: 'en',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory2',
          name: 'Electricity',
          language: 'en',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory3',
          name: 'Building',
          language: 'en',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory4',
          name: 'Other',
          language: 'en',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory5',
          name: 'BMS',
          language: 'en',
        },
        ['WoCategory'],
      );

      await this.neo4jService.addRelations(taskWoCategoryNode1EN.identity.low, taskWoCategoryNodeEN.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode2EN.identity.low, taskWoCategoryNodeEN.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode3EN.identity.low, taskWoCategoryNodeEN.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode4EN.identity.low, taskWoCategoryNodeEN.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode5EN.identity.low, taskWoCategoryNodeEN.identity.low);

      //tr woCategory
      const taskWoCategoryNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory1',
          name: 'Mekanik',
          language: 'tr',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory2',
          name: 'Elektrik',
          language: 'tr',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory3',
          name: 'İnşaat',
          language: 'tr',
        },
        ['WoCategory'],
      );
      const taskWoCategoryNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory4',
          name: 'Diğer',
          language: 'tr',
        },
        ['WoCategory'],
      );

      const taskWoCategoryNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'WoCategory5',
          name: 'BMS',
          language: 'tr',
        },
        ['WoCategory'],
      );

      await this.neo4jService.addRelations(taskWoCategoryNode1TR.identity.low, taskWoCategoryNodeTR.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode2TR.identity.low, taskWoCategoryNodeTR.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode3TR.identity.low, taskWoCategoryNodeTR.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode4TR.identity.low, taskWoCategoryNodeTR.identity.low);
      await this.neo4jService.addRelations(taskWoCategoryNode5TR.identity.low, taskWoCategoryNodeTR.identity.low);

      //Task / requested subject type classification

      const taskRequestedSubjectTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Talep edilen tür',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestedSubjectType_tr'],
      );

      const taskRequestedSubjectTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Requested subject type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RequestedSubjectType_en'],
      );

      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode23EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskRequestedSubjectTypeNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode23TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskRequestedSubjectTypeNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskRequestedSubjectTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestedSubjectType1',
          name: 'Component',
          language: 'en',
        },
        ['RequestedSubjectType'],
      );
      const taskRequestedSubjectTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestedSubjectType2',
          name: 'Location',
          language: 'en',
        },
        ['RequestedSubjectType'],
      );
      const taskRequestedSubjectTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestedSubjectType3',
          name: 'Other',
          language: 'en',
        },
        ['RequestedSubjectType'],
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNode1EN.identity.low,
        taskRequestedSubjectTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNode2EN.identity.low,
        taskRequestedSubjectTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNode3EN.identity.low,
        taskRequestedSubjectTypeNodeEN.identity.low,
      );

      //tr requested subject type
      const taskRequestedSubjectTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestedSubjectType1',
          name: 'Bileşen',
          language: 'tr',
        },
        ['RequestedSubjectType'],
      );
      const taskRequestedSubjectTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestedSubjectType2',
          name: 'Mahal',
          language: 'tr',
        },
        ['RequestedSubjectType'],
      );
      const taskRequestedSubjectTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'RequestedSubjectType3',
          name: 'Diğer',
          language: 'tr',
        },
        ['RequestedSubjectType'],
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNode1TR.identity.low,
        taskRequestedSubjectTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNode2TR.identity.low,
        taskRequestedSubjectTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestedSubjectTypeNode3TR.identity.low,
        taskRequestedSubjectTypeNodeTR.identity.low,
      );

      //MaintenanceMains / Naintenance Type classification

      const mainsMaintenanceTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Bakım türü',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['MaintenanceType_tr'],
      );

      const mainsMaintenanceTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Maintenance Type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['MaintenanceType_en'],
      );

      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      const mainsMaintenanceTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType1',
          name: 'Periodic Maintenance',
          language: 'en',
        },
        ['MaintenanceType'],
      );
      const mainsMaintenanceTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType2',
          name: 'Predictive Maintenance',
          language: 'en',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType3',
          name: 'Proactive Maintenance',
          language: 'en',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType4',
          name: 'Periodic Inspection',
          language: 'en',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType5',
          name: 'Periodic Control',
          language: 'en',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType6',
          name: 'Periodic Measurement and Verification',
          language: 'en',
        },
        ['MaintenanceType'],
      );

      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode1EN.identity.low,
        mainsMaintenanceTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode2EN.identity.low,
        mainsMaintenanceTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode3EN.identity.low,
        mainsMaintenanceTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode4EN.identity.low,
        mainsMaintenanceTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode5EN.identity.low,
        mainsMaintenanceTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode6EN.identity.low,
        mainsMaintenanceTypeNodeEN.identity.low,
      );

      //TR
      const mainsMaintenanceTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType1',
          name: 'Periyodik Bakım',
          language: 'tr',
        },
        ['MaintenanceType'],
      );
      const mainsMaintenanceTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType2',
          name: 'Kestirimci Bakım',
          language: 'tr',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType3',
          name: 'Proaktif Bakım',
          language: 'tr',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType4',
          name: 'Periyodik Muayene',
          language: 'tr',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType5',
          name: 'Periyodik Kontrol',
          language: 'tr',
        },
        ['MaintenanceType'],
      );

      const mainsMaintenanceTypeNode6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'MaintenanceType6',
          name: 'Periyodik Ölçüm ve Doğrulama',
          language: 'tr',
        },
        ['MaintenanceType'],
      );

      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode1TR.identity.low,
        mainsMaintenanceTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode2TR.identity.low,
        mainsMaintenanceTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode3TR.identity.low,
        mainsMaintenanceTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode4TR.identity.low,
        mainsMaintenanceTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode5TR.identity.low,
        mainsMaintenanceTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsMaintenanceTypeNode6TR.identity.low,
        mainsMaintenanceTypeNodeTR.identity.low,
      );

      ///////////////////////////////////////////////////// 23-Mart-2024  /////(Farklı yerlerde tanımlanan sınıflar buraya taşındı)////////
      const taskTypeRelationPropertyNode22TR_classification = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Destek iş emri Tr',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_tr'],
      );
      const taskTypeRelationPropertyNode22EN_classification = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Support Wo Category En',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_en'],
      );

      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode22TR_classification.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode22EN_classification.identity.low,
        classification[0].get('n').identity.low,
      );

      const taskTypeRelationPropertyNode35TR_classification = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Servis Türü Tr',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.SUPPORT_TYPE + '_tr'],
      );
      const taskTypeRelationPropertyNode35EN_classification = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Support Type En',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.SUPPORT_TYPE + '_en'],
      );

      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode35TR_classification.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode35EN_classification.identity.low,
        classification[0].get('n').identity.low,
      );

      // EN
      const supportTaskWoCategoryNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportWoCategory1',
          name: 'Cleaning',
          language: 'en',
        },
        ['SupportWoCategory'],
      );
      const supportTaskWoCategoryNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportWoCategory2',
          name: 'Logistic',
          language: 'en',
        },
        ['SupportWoCategory'],
      );
      const supportTaskWoCategoryNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportWoCategory3',
          name: 'Other',
          language: 'en',
        },
        ['SupportWoCategory'],
      );

      await this.neo4jService.addRelations(
        supportTaskWoCategoryNode1EN.identity.low,
        taskTypeRelationPropertyNode22EN_classification.identity.low,
      );
      await this.neo4jService.addRelations(
        supportTaskWoCategoryNode2EN.identity.low,
        taskTypeRelationPropertyNode22EN_classification.identity.low,
      );
      await this.neo4jService.addRelations(
        supportTaskWoCategoryNode3EN.identity.low,
        taskTypeRelationPropertyNode22EN_classification.identity.low,
      );

      //TR
      const supportTaskWoCategoryNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportWoCategory1',
          name: 'Temizlik',
          language: 'tr',
        },
        ['SupportWoCategory'],
      );
      const supportTaskWoCategoryNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportWoCategory2',
          name: 'Lojistik',
          language: 'tr',
        },
        ['SupportWoCategory'],
      );
      const supportTaskWoCategoryNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportWoCategory3',
          name: 'Diğer',
          language: 'tr',
        },
        ['SupportWoCategory'],
      );

      await this.neo4jService.addRelations(
        supportTaskWoCategoryNode1TR.identity.low,
        taskTypeRelationPropertyNode22TR_classification.identity.low,
      );
      await this.neo4jService.addRelations(
        supportTaskWoCategoryNode2TR.identity.low,
        taskTypeRelationPropertyNode22TR_classification.identity.low,
      );
      await this.neo4jService.addRelations(
        supportTaskWoCategoryNode3TR.identity.low,
        taskTypeRelationPropertyNode22TR_classification.identity.low,
      );

      // TR
      const mainsSupportTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportType1',
          name: 'Hizmet Görevi',
          language: 'tr',
        },
        ['SupportType'],
      );

      const mainsSupportTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportType2',
          name: 'Hizmet Ek Görevi',
          language: 'tr',
        },
        ['SupportType'],
      );

      await this.neo4jService.addRelations(
        mainsSupportTypeNode1TR.identity.low,
        taskTypeRelationPropertyNode35TR_classification.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsSupportTypeNode2TR.identity.low,
        taskTypeRelationPropertyNode35TR_classification.identity.low,
      );

      // EN

      const mainsSupportTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportType1',
          name: 'Support Service',
          language: 'en',
        },
        ['SupportType'],
      );

      const mainsSupportTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'SupportType2',
          name: 'Service Additional Service',
          language: 'en',
        },
        ['SupportType'],
      );

      await this.neo4jService.addRelations(
        mainsSupportTypeNode1EN.identity.low,
        taskTypeRelationPropertyNode35EN_classification.identity.low,
      );
      await this.neo4jService.addRelations(
        mainsSupportTypeNode2EN.identity.low,
        taskTypeRelationPropertyNode35EN_classification.identity.low,
      );

      ///////////////////////////////////////////ROOT CAUSE ////////////////////////////////////////////////////////////
      //Task / change type classification

      //tr
      const taskRootCauseNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Kök neden',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RootCause_tr'],
      );

      const taskRootCauseNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Root cause',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RootCause_en'],
      );

      
      await this.neo4jService.addRelations(taskRootCauseNodeEN.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskRootCauseNodeTR.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskRootCauseNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        taskRootCauseNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      return taskTypesNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  ////////////////////////// ARIZA TASK TEMPLATE (TYPE) AĞACI///////////////////////////////
  async createFaultTaskType(header) {
    try {
      const { realm, language } = header;

      const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Fault',
          code: 'Fault001',
          name: 'Fault Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Fault',
          code: 'Fault001',
          name: 'Arıza Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'creation date',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'last modified',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode6EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'due date',
          variableName: 'dueDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration code',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration source',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration transaction id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'from integration',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'root cause description',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode6EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17EN.identity.low, taskTypeNode1EN.identity.low);
      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3EN.identity.low,
        taskTypeRelationPropertyNode3EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'request type',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUEST_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10EN.identity.low,
        taskTypeRelationPropertyNode10EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode22EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'workorder category',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode22EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WO_CATEGORY + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22EN.identity.low,
        taskTypeRelationPropertyNode22EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode23EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested subject type',
          variableName: 'requestedSubjectType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode23EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUESTED_SUBJECT_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode23EN.identity.low,
        taskTypeRelationPropertyNode23EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode23EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode23EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode18EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'cloned by',
          variableName: 'clonedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode40EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode42EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'root cause',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode42EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42EN.identity.low,
        taskTypeRelationPropertyNode42EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode42EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode42EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode23EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode18EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'used spare of',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested components',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'last modified by',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode52EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yaratılış tarihi',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son güncelleme',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode6TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son bitiş tarihi',
          variableName: 'dueDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'randevu tarihi',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon kodu',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon kaynağı',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon işlem id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyondan gelen',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kök neden açıklaması',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode6TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17TR.identity.low, taskTypeNode1TR.identity.low);
      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'öncelik',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode3TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3TR.identity.low,
        taskTypeRelationPropertyNode3TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'istek türü',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUEST_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10TR.identity.low,
        taskTypeRelationPropertyNode10TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode22TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'iş emri kategorisi',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode22TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WO_CATEGORY + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22TR.identity.low,
        taskTypeRelationPropertyNode22TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode23TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılacak tür',
          variableName: 'requestedSubjectType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode23TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUESTED_SUBJECT_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode23TR.identity.low,
        taskTypeRelationPropertyNode23TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode23TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode23TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      const taskTypeRelationPropertyNode18TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın kopyalandığı task',
          variableName: 'clonedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'efor',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın türetildiği task',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode40TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode42TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kök neden',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode42TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42TR.identity.low,
        taskTypeRelationPropertyNode42TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode42TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode42TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode23TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode18TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılan yedek parça',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu mahal',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu bileşen',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son değişikliği yapan',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen resimler',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode52TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      return taskTypeOtherRelationPropertyNode13TR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////// ARIZA WORK FLOW AĞACI///////////////////////////////
  async createFaultWorkflow(header) {
    try {
      const { realm, language } = header;

      const workFlowsNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Fault WorkFlow',
          code: 'Fault1',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: false,
          key: generateUuid(),
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode[0].get('n').identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
          key: generateUuid(),
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
          key: generateUuid(),
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
          key: generateUuid(),
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
          key: generateUuid(),
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);
      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'Base1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Base001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[1].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          } else if (item.get('children').properties.code == 'Fault1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Fault001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }
      return workFlowsNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////// ISSUE TASK TEMPLATE (TYPE) AĞACI///////////////////////////////
  async createIssueTaskType(header) {
    try {
      const { realm, language } = header;

      const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Issue',
          code: 'Issue001',
          name: 'Issue Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Issue',
          code: 'Issue001',
          name: 'Sorun Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration code',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration source',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'integration transaction id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'from integration',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'root cause description',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode18EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode18EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in workorder database)
      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'request type',
          variableName: 'issueRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode40EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode42EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'root cause',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode42EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42EN.identity.low,
        taskTypeRelationPropertyNode42EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode42EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode42EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode52EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon kodu',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon kaynağı',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyon işlem id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'entegrasyondan gelen',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kök neden açıklaması',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode18TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'randevu tarihi',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode18TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in workorder database)
      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'öncelik',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'istek türü',
          variableName: 'issueRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode40TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode42TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kök neden',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode42TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42TR.identity.low,
        taskTypeRelationPropertyNode42TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode42TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode42TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'ekli imajlar',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'ekli dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu mahal',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode52TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      //Issue ye özel  request type classification

      const classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const issueTaskRequestTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'İstek türü',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['IssueRequestType_tr'],
      );

      const issueTaskRequestTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Request type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['IssueRequestType_en'],
      );

      await this.neo4jService.addRelations(
        issueTaskRequestTypeNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );
      await this.neo4jService.addRelations(
        issueTaskRequestTypeNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        issueTaskRequestTypeNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        issueTaskRequestTypeNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      //YYS requestType  TR

      //  const taskRequestTypeNodeTR = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'İstek türü',
      //     realm: realm,
      //     isActive: true,
      //     language: 'tr',
      //     canCopied: true,
      //     isRoot: true,
      //     key: generateUuid(),
      //   },
      //   ['RequestType_tr'],
      // );

      // const taskRequestTypeNodeEN = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Request type',
      //     realm: realm,
      //     isActive: true,
      //     language: 'en',
      //     canCopied: true,
      //     isRoot: true,
      //     key: generateUuid(),
      //   },
      //   ['RequestType_en'],
      // );
      // await this.neo4jService.addRelations(taskRequestTypeNodeTR.identity.low, classification[0].get('n').identity.low);
      // await this.neo4jService.addRelations(taskRequestTypeNodeEN.identity.low, classification[0].get('n').identity.low);

      const taskRequestTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_0',
          name: 'Arıza',
          language: 'tr',
        },
        ['IssueRequestType'],
      );

      const taskRequestTypeNode2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_0',
          name: 'Talep',
          language: 'tr',
        },
        ['IssueRequestType'],
      );

      const taskRequestTypeNode3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_0',
          name: 'Şikayet',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(
        taskRequestTypeNode1TR.identity.low,
        issueTaskRequestTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestTypeNode2TR.identity.low,
        issueTaskRequestTypeNodeTR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestTypeNode3TR.identity.low,
        issueTaskRequestTypeNodeTR.identity.low,
      );

      const taskRequestTypeNode1_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_1',
          name: 'Arıza - Elektrik',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_2',
          name: 'Arıza - Su',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_3',
          name: 'Arıza- Isıtma-Soğutma-Havalandırma ',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_4',
          name: 'Arıza- İnşaat',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_5',
          name: 'Arıza- Çevre/Peyzaj',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_6',
          name: 'Arıza- Asansör/Yürüyen Merdiven',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_7TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_7',
          name: 'Arıza- Diğer Teknik Konular',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode1_1TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_2TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_3TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_4TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_5TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_6TR.identity.low, taskRequestTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_7TR.identity.low, taskRequestTypeNode1TR.identity.low);

      const taskRequestTypeNode2_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_1',
          name: 'Talep- Elektrik',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_2',
          name: 'Talep- Su',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_3',
          name: 'Talep- Isıtma-Soğutma-Havalandırma',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_4',
          name: 'Talep-İnşaat',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_5',
          name: 'Talep- Çevre/Peyzaj',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_6',
          name: 'Talep- Sözleşme&Abonelik İşlemleri',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_7TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_7',
          name: 'Talep- Diğer Teknik Konular',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode2_1TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_2TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_3TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_4TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_5TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_6TR.identity.low, taskRequestTypeNode2TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_7TR.identity.low, taskRequestTypeNode2TR.identity.low);

      const taskRequestTypeNode3_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_1',
          name: 'Şikayet- Personel (Teknik Departman)',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_2',
          name: 'Şikayet- Çevre/Peyzaj',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_3',
          name: 'Şikayet- Isıtma-Soğutma-Havalandırma',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_4',
          name: 'Şikayet- Asansör/Yürüyen Merdiven',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_5TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_5',
          name: 'Şikayet- Sözleşme&Abonelik İşlemleri',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_6TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_6',
          name: 'Şikayet - Diğer Teknik Konular',
          language: 'tr',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode3_1TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_2TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_3TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_4TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_5TR.identity.low, taskRequestTypeNode3TR.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_6TR.identity.low, taskRequestTypeNode3TR.identity.low);

      //req typeEN

      //EN
      const taskRequestTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_0',
          name: 'Fault',
          language: 'en',
        },
        ['IssueRequestType'],
      );

      const taskRequestTypeNode2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_0',
          name: 'Request',
          language: 'en',
        },
        ['IssueRequestType'],
      );

      const taskRequestTypeNode3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_0',
          name: 'Complaint',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(
        taskRequestTypeNode1EN.identity.low,
        issueTaskRequestTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestTypeNode2EN.identity.low,
        issueTaskRequestTypeNodeEN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskRequestTypeNode3EN.identity.low,
        issueTaskRequestTypeNodeEN.identity.low,
      );

      const taskRequestTypeNode1_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_1',
          name: 'Electric',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_2',
          name: 'Water',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_3',
          name: 'Heating-Cooling-Ventilation',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_4',
          name: 'İnşaat',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_5',
          name: 'Environment/Landscape',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_6',
          name: 'Elevator/Escalator',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode1_7EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '1_7',
          name: 'Other Technical Issues',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode1_1EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_2EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_3EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_4EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_5EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_6EN.identity.low, taskRequestTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode1_7EN.identity.low, taskRequestTypeNode1EN.identity.low);

      const taskRequestTypeNode2_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_1',
          name: 'Electric',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_2',
          name: 'Water',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_3',
          name: 'Heating-Cooling-Ventilation',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_4',
          name: 'Building',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_5',
          name: 'Environment/Landscape',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_6',
          name: 'Contract & Subscription Transactions',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode2_7EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '2_7',
          name: 'Other Technical Issues',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode2_1EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_2EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_3EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_4EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_5EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_6EN.identity.low, taskRequestTypeNode2EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode2_7EN.identity.low, taskRequestTypeNode2EN.identity.low);

      const taskRequestTypeNode3_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_1',
          name: 'Personnel (Technical Department)',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_2',
          name: 'Environment/Landscape',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_3',
          name: 'Heating-Cooling-Ventilation',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_4',
          name: 'Elevator/Escalator',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_5EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_5',
          name: 'Contract & Subscription Transactions',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      const taskRequestTypeNode3_6EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: '3_6',
          name: 'Other Technical Issues',
          language: 'en',
        },
        ['IssueRequestType'],
      );
      await this.neo4jService.addRelations(taskRequestTypeNode3_1EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_2EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_3EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_4EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_5EN.identity.low, taskRequestTypeNode3EN.identity.low);
      await this.neo4jService.addRelations(taskRequestTypeNode3_6EN.identity.low, taskRequestTypeNode3EN.identity.low);

      return taskTypeOtherRelationPropertyNode11TR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////// ISSUE WORKFLOW  AĞACI///////////////////////////////
  async createIssueWorkflow(header) {
    try {
      const { realm, language } = header;

      const workFlowsNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Issue WorkFlow',
          code: 'Issue1',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: false,
          key: generateUuid(),
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode[0].get('n').identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
          key: generateUuid(),
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
          key: generateUuid(),
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
          key: generateUuid(),
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
          key: generateUuid(),
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);
      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          // if (item.get('children').properties.code == 'Base1') {
          //   const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
          //     [Neo4jLabelEnum.TASK_TYPES],
          //     {isDeleted:false, isCanceled:false, realm},
          //     [Neo4jLabelEnum.TASK_TYPE],
          //     {isDeleted:false, isCanceled:false, code:'Base001'},
          //     RelationName.PARENT_OF,
          //     {isDeleted:false, isCanceled:false},
          //     2
          //   );
          //   if (taskTemplate?.length > 0) {
          //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          //       taskTemplate[0].get('children').identity.low,
          //       taskTemplate[0].get('children').labels,
          //       {isDeleted:false, isCanceled:false},
          //       item.get('children').identity.low,
          //       item.get('children').labels,
          //       {isDeleted:false, isCanceled:false},
          //       RelationName.DEPENDED_ON,
          //       {isDeleted:false, isCanceled:false, taskTemplateType:taskTemplate[0].get('children').properties.type },
          //       RelationDirection.RIGHT
          //     );
          //     //tr
          //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          //       taskTemplate[1].get('children').identity.low,
          //       taskTemplate[1].get('children').labels,
          //       {isDeleted:false, isCanceled:false},
          //       item.get('children').identity.low,
          //       item.get('children').labels,
          //       {isDeleted:false, isCanceled:false},
          //       RelationName.DEPENDED_ON,
          //       {isDeleted:false, isCanceled:false, taskTemplateType:taskTemplate[1].get('children').properties.type },
          //       RelationDirection.RIGHT
          //     );
          //   }
          // }
          //else
          if (item.get('children').properties.code == 'Issue1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Issue001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }
      return workFlowsNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  ////////////////////////// Material Request TASK TEMPLATE (TYPE) AĞACI///////////////////////////////
  async createMaterialRequestTaskType(header) {
    try {
      const { realm, language } = header;

      const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'MaterialRequest',
          code: 'MaterialRequest001',
          name: 'Material Request Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'MaterialRequest',
          code: 'MaterialRequest001',
          name: 'Malzeme Talebi Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'tag',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'request type',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUEST_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10EN.identity.low,
        taskTypeRelationPropertyNode10EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      //  const taskTypeOtherRelationPropertyNode3EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'used spare of',
      //     variableName: "usedSpareOf",
      //     type: "relOut",
      //     foreignUrl: "GET_SPARE_URL",
      //     multiLabel: false,
      //     urlType: 'GET',
      //     relProp: ['amount','hasApproved'],
      //     relatedNode: ['user'],
      //     uniqueRel: false
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spare of',
          variableName: 'requestedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'delivered spare of',
          variableName: 'deliveredSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode50EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested resource of',
          variableName: 'requestedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode51EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'delivered resource of',
          variableName: 'deliveredResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode3EN.identity.low,taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode15EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode16EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode50EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode51EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'etiket',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'istek türü',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUEST_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10TR.identity.low,
        taskTypeRelationPropertyNode10TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın türetildiği task',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'efor',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      //  const taskTypeOtherRelationPropertyNode3TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'kullanılan yedek parça',
      //     variableName: "usedSpareOf",
      //     type: "relOut",
      //     foreignUrl: "GET_SPARE_URL",
      //     multiLabel: false,
      //     urlType: 'GET',
      //     relProp: ['amount','hasApproved'],
      //     relatedNode: ['user'],
      //     uniqueRel: false
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep edilen yedek parça',
          variableName: 'requestedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'teslim edilen yedek parça',
          variableName: 'deliveredSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode50TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep edilen sarf malzemesi',
          variableName: 'requestedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode51TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'teslim edilen sarf malzemesi',
          variableName: 'deliveredResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode3TR.identity.low,taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode15TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode16TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode50TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode51TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      return taskTypeOtherRelationPropertyNode1TR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////
  ////////////////////////// MATERIAL REQUEST WORK FLOW AĞACI///////////////////////////////
  async createMaterialRequestWorkflow(header) {
    try {
      const { realm, language } = header;

      const workFlowsNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Material Request WorkFlow',
          code: 'MaterialRequest1',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: false,
          key: generateUuid(),
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode[0].get('n').identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
          key: generateUuid(),
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
          key: generateUuid(),
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
          key: generateUuid(),
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
          key: generateUuid(),
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);

      const waitingStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Waiting',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(waitingStateNode.identity.low, deferredNode.identity.low);

      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const rejectedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Rejected',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(rejectedStateNode.identity.low, doneNode.identity.low);

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'MaterialRequest1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'MaterialRequest001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }
      return workFlowsNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createMaintenceMainNode(header) {
    try {
      const { realm, language } = header;

      //create  node with multi or single label

      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const MaintenanceMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: realm + 'MaintenanceMain',
          realm,
          isActive: true,
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.MAINTENANCE_MAIN],
      );

      await this.neo4jService.addRelations(MaintenanceMainNode.identity.low, root[0].get('n').identity.low);
    } catch (e) {
      throw e;
    }
  }

  async createSupportMainNode(header) {
    try {
      const { realm, language } = header;

      //create  node with multi or single label

      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const supportMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: realm + 'SupportMain',
          realm,
          isActive: true,
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.SUPPORT_MAIN],
      );

      await this.neo4jService.addRelations(supportMainNode.identity.low, root[0].get('n').identity.low);
    } catch (e) {
      throw e;
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////// MAINTENANCE TASK TEMPLATE (TYPE) AĞACI///////////////////////////////
  async createMaintenanceTaskType(header) {
    try {
      const { realm, language } = header;

      const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Maintenance',
          code: 'Maintenance001',
          name: 'Maintenance Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Maintenance',
          code: 'Maintenance001',
          name: 'Bakım Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'creation date',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'last modified',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      // const taskTypePropertyNode6EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'due date',
      //     variableName: "dueDate",
      //     type: "prop"
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      // const taskTypePropertyNode11EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'appointment date',
      //     variableName: "appointmentDate",
      //     type: "prop"
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode6EN.identity.low,taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode11EN.identity.low,taskTypeNode1EN.identity.low);

      /// relation properties (in workorder database)

      /**
       * TEMPORARY_DISABLED
       */
      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3EN.identity.low,
        taskTypeRelationPropertyNode3EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      // const taskTypeRelationPropertyNode10EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'request type',
      //     variableName: "requestType",
      //     type: "relIn",
      //     relParentNodeLabel: "Classification"
      //   },
      //   ['TaskTypeProperty'],
      // );

      // const taskTypeRelationPropertyNode10EN_classification = await this.neo4jService.findByLabelAndFilters(
      //   [Neo4jLabelEnum.REQUEST_TYPE +'_en'],
      //   {isDeleted:false, isCanceled:false,realm},
      //   []
      // );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   taskTypeRelationPropertyNode10EN.identity.low,
      //   taskTypeRelationPropertyNode10EN.labels,
      //   {isDeleted:false, isCanceled:false},
      //   taskTypeRelationPropertyNode10EN_classification[0].get('n').identity.low,
      //   taskTypeRelationPropertyNode10EN_classification[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   RelationName.CLASSIFIED_BY,
      //   {isDeleted:false, isCanceled:false},
      //   RelationDirection.RIGHT
      // );

      const taskTypeRelationPropertyNode22EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'workorder category',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode22EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WO_CATEGORY + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22EN.identity.low,
        taskTypeRelationPropertyNode22EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      // const taskTypeRelationPropertyNode23EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'requested subject type',
      //     variableName: "requestedSubjectType",
      //     type: "relIn",
      //     relParentNodeLabel: "Classification"
      //   },
      //   ['TaskTypeProperty'],
      // );

      // const taskTypeRelationPropertyNode23EN_classification = await this.neo4jService.findByLabelAndFilters(
      //   [Neo4jLabelEnum.REQUESTED_SUBJECT_TYPE +'_en'],
      //   {isDeleted:false, isCanceled:false,realm},
      //   []
      // );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   taskTypeRelationPropertyNode23EN.identity.low,
      //   taskTypeRelationPropertyNode23EN.labels,
      //   {isDeleted:false, isCanceled:false},
      //   taskTypeRelationPropertyNode23EN_classification[0].get('n').identity.low,
      //   taskTypeRelationPropertyNode23EN_classification[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   RelationName.CLASSIFIED_BY,
      //   {isDeleted:false, isCanceled:false},
      //   RelationDirection.RIGHT
      // );

      // const taskTypeRelationPropertyNode18EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'cloned by',
      //     variableName: "clonedBy",
      //     type: "relIn",
      //     relParentNodeLabel: "WorkSpaces",
      //     relNodeLabel: "Task",
      //     uniqueRel: true
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode10EN.identity.low,taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode23EN.identity.low,taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode18EN.identity.low,taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);

      //  / relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'used spare of',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested components',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'last modified by',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'yaratılış tarihi',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son güncelleme',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      // const taskTypePropertyNode6TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'son bitiş tarihi',
      //     variableName: "dueDate",
      //     type: "prop"
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      // const taskTypePropertyNode11TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'randevu tarihi',
      //     variableName: "appointmentDate",
      //     type: "prop"
      //   },
      //   ['TaskTypeProperty'],
      // );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode6TR.identity.low,taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode11TR.identity.low,taskTypeNode1TR.identity.low);

      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'öncelik',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode3TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3TR.identity.low,
        taskTypeRelationPropertyNode3TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      // const taskTypeRelationPropertyNode10TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'istek türü',
      //     variableName: "requestType",
      //     type: "relIn",
      //     relParentNodeLabel: "Classification"
      //   },
      //   ['TaskTypeProperty'],
      // );

      // const taskTypeRelationPropertyNode10TR_classification = await this.neo4jService.findByLabelAndFilters(
      //   [Neo4jLabelEnum.REQUEST_TYPE +'_tr'],
      //   {isDeleted:false, isCanceled:false,realm},
      //   []
      // );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   taskTypeRelationPropertyNode10TR.identity.low,
      //   taskTypeRelationPropertyNode10TR.labels,
      //   {isDeleted:false, isCanceled:false},
      //   taskTypeRelationPropertyNode10TR_classification[0].get('n').identity.low,
      //   taskTypeRelationPropertyNode10TR_classification[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   RelationName.CLASSIFIED_BY,
      //   {isDeleted:false, isCanceled:false},
      //   RelationDirection.RIGHT
      // );

      const taskTypeRelationPropertyNode22TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'iş emri kategorisi',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode22TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WO_CATEGORY + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22TR.identity.low,
        taskTypeRelationPropertyNode22TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      // const taskTypeRelationPropertyNode23TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'kullanılacak tür',
      //     variableName: "requestedSubjectType",
      //     type: "relIn",
      //     relParentNodeLabel: "Classification"
      //   },
      //   ['TaskTypeProperty'],
      // );

      // const taskTypeRelationPropertyNode23TR_classification = await this.neo4jService.findByLabelAndFilters(
      //   [Neo4jLabelEnum.REQUESTED_SUBJECT_TYPE +'_tr'],
      //   {isDeleted:false, isCanceled:false,realm},
      //   []
      // );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   taskTypeRelationPropertyNode23TR.identity.low,
      //   taskTypeRelationPropertyNode23TR.labels,
      //   {isDeleted:false, isCanceled:false},
      //   taskTypeRelationPropertyNode23TR_classification[0].get('n').identity.low,
      //   taskTypeRelationPropertyNode23TR_classification[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   RelationName.CLASSIFIED_BY,
      //   {isDeleted:false, isCanceled:false},
      //   RelationDirection.RIGHT
      // );
      // const taskTypeRelationPropertyNode18TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'taskın kopyalandığı task',
      //     variableName: "clonedBy",
      //     type: "relIn",
      //     relParentNodeLabel: "WorkSpaces",
      //     relNodeLabel: "Task" ,
      //     uniqueRel: true
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'efor',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode10TR.identity.low,taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode23TR.identity.low,taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode18TR.identity.low,taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılan yedek parça',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu mahal',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu bileşen',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'son değişikliği yapan',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen resimler',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      return taskTypeOtherRelationPropertyNode13TR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////// MAINTENANCE WORK FLOW AĞACI///////////////////////////////
  async createMaintenanceWorkflow(header) {
    try {
      const { realm, language } = header;

      const workFlowsNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Maintenance WorkFlow',
          code: 'Maintenance1',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: false,
          key: generateUuid(),
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode[0].get('n').identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
          key: generateUuid(),
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
          key: generateUuid(),
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
          key: generateUuid(),
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
          key: generateUuid(),
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);
      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'Base1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Base001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[1].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          } else if (item.get('children').properties.code == 'Fault1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Fault001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          } else if (item.get('children').properties.code == 'Maintenance1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Maintenance001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }
      return workFlowsNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //////////////////////////PLANNED  SUPPORT TASK TEMPLATE (TYPE) AĞACI///////////////////////////////
  async createSupportTaskType(header) {
    try {
      const { realm, language } = header;

      const taskTypeRelationPropertyNode22TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_tr'],
        { isDeleted: false, isCanceled: false, realm, language: 'tr' },
        [],
      );
      const taskTypeRelationPropertyNode22EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_en'],
        { isDeleted: false, isCanceled: false, realm, language: 'en' },
        [],
      );

      const taskTypeRelationPropertyNode35TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm, language: 'tr' },
        [],
      );
      const taskTypeRelationPropertyNode35EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm, language: 'en' },
        [],
      );

      //create  node with multi or single label

      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const SupportMainNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: realm + 'SupportMains',
          realm,
          isActive: true,
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        [Neo4jLabelEnum.SUPPORT_MAINS],
      );

      await this.neo4jService.addRelations(SupportMainNode.identity.low, root[0].get('n').identity.low);

      const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Support',
          code: 'Support001',
          name: 'Support Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Support',
          code: 'Support001',
          name: 'Destek Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      // const taskTypePropertyNode2EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'creation date',
      //     variableName: 'creationDate',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );
      // const taskTypePropertyNode3EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'last modified',
      //     variableName: 'lastModified',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode2EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);

      // relin
      const taskTypeRelationPropertyNode22EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'support wo category',
          variableName: 'supportWoCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22EN.identity.low,
        taskTypeRelationPropertyNode22EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3EN.identity.low,
        taskTypeRelationPropertyNode3EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode35EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'support type',
          variableName: 'supportType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode35EN.identity.low,
        taskTypeRelationPropertyNode35EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode35EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode35EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'effort',
      //     variableName: 'effort',
      //     type: 'relIn',
      //     relParentNodeLabel: 'Task',
      //     relNodeLabel: 'Effort',
      //     nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
      //     relatedNode: ['user'],
      //     uniqueRel: true,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode35EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);

      //  / relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      // const taskTypeOtherRelationPropertyNode3EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'used spare of',
      //     variableName: 'usedSpareOf',
      //     type: 'relOut',
      //     foreignUrl: 'GET_SPARE_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     relProp: ['amount', 'hasApproved'],
      //     relatedNode: ['user'],
      //     uniqueRel: false,
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeOtherRelationPropertyNode4EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'used resource of',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeOtherRelationPropertyNode6_1EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'requested components',
      //     variableName: 'requestedComponents',
      //     type: 'relOut',
      //     foreignUrl: 'GET_COMPONENT_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     kafkaEvent: 'createComponentRelation',
      //     uniqueRel: true,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeOtherRelationPropertyNode12EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'last modified by',
      //     variableName: 'lastModifiedBy',
      //     type: 'relOut',
      //     multiLabel: false,
      //     uniqueRel: false,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      // await this.neo4jService.addRelations(
      //   taskTypeOtherRelationPropertyNode3EN.identity.low,
      //   taskTypeNode1EN.identity.low,
      // );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      // await this.neo4jService.addRelations(
      //   taskTypeOtherRelationPropertyNode6_1EN.identity.low,
      //   taskTypeNode1EN.identity.low,
      // );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      // await this.neo4jService.addRelations(
      //   taskTypeOtherRelationPropertyNode12EN.identity.low,
      //   taskTypeNode1EN.identity.low,
      // );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      // const taskTypePropertyNode2TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'yaratılış tarihi',
      //     variableName: 'creationDate',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );
      // const taskTypePropertyNode3TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'son güncelleme',
      //     variableName: 'lastModified',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode2TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);

      // relin
      const taskTypeRelationPropertyNode22TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'destek iş emri kategorisi',
          variableName: 'supportWoCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22TR.identity.low,
        taskTypeRelationPropertyNode22TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode35TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'hizmet türü',
          variableName: 'supportType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode35TR.identity.low,
        taskTypeRelationPropertyNode35TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode35TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode35TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'efor',
      //     variableName: 'effort',
      //     type: 'relIn',
      //     relParentNodeLabel: 'Task',
      //     relNodeLabel: 'Effort',
      //     nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
      //     relatedNode: ['user'],
      //     uniqueRel: true,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'öncelik',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode3TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3TR.identity.low,
        taskTypeRelationPropertyNode3TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode35TR.identity.low, taskTypeNode1TR.identity.low);

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);

      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      // const taskTypeOtherRelationPropertyNode3TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'kullanılan yedek parça',
      //     variableName: 'usedSpareOf',
      //     type: 'relOut',
      //     foreignUrl: 'GET_SPARE_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     relProp: ['amount', 'hasApproved'],
      //     relatedNode: ['user'],
      //     uniqueRel: false,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeOtherRelationPropertyNode4TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılan sarf malzemesi',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu mahal',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeOtherRelationPropertyNode6_1TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'taskın ilişkili olduğu bileşen',
      //     variableName: 'requestedComponents',
      //     type: 'relOut',
      //     foreignUrl: 'GET_COMPONENT_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     kafkaEvent: 'createComponentRelation',
      //     uniqueRel: true,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeOtherRelationPropertyNode12TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'son değişikliği yapan',
      //     variableName: 'lastModifiedBy',
      //     type: 'relOut',
      //     multiLabel: false,
      //     uniqueRel: false,
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen resimler',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      // await this.neo4jService.addRelations(
      //   taskTypeOtherRelationPropertyNode3TR.identity.low,
      //   taskTypeNode1TR.identity.low,
      // );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      // await this.neo4jService.addRelations(
      //   taskTypeOtherRelationPropertyNode6_1TR.identity.low,
      //   taskTypeNode1TR.identity.low,
      // );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      // await this.neo4jService.addRelations(
      //   taskTypeOtherRelationPropertyNode12TR.identity.low,
      //   taskTypeNode1TR.identity.low,
      // );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      return taskTypeOtherRelationPropertyNode13TR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createSupportWorkflow(header) {
    try {
      const { realm, language } = header;

      const workFlowsNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Planned Support WorkFlow',
          code: 'Support1',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: false,
          key: generateUuid(),
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode[0].get('n').identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
          key: generateUuid(),
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
          key: generateUuid(),
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
          key: generateUuid(),
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
          key: generateUuid(),
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);
      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'Support1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Support001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }
      return workFlowsNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //******************************************************************************************************************************* */
  ////////////////////////// ADDITIONAL SUPPORT TASK TEMPLATE (TYPE) AĞACI///////////////////////////////
  async createAdditionalSupportTaskType(header) {
    try {
      const { realm, language } = header;

      const taskTypeRelationPropertyNode22TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_tr'],
        { isDeleted: false, isCanceled: false, realm, language: 'tr' },
        [],
      );
      const taskTypeRelationPropertyNode22EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_en'],
        { isDeleted: false, isCanceled: false, realm, language: 'en' },
        [],
      );

      const taskTypeRelationPropertyNode35TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm, language: 'tr' },
        [],
      );
      const taskTypeRelationPropertyNode35EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SUPPORT_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm, language: 'en' },
        [],
      );

      const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const taskTypesNodeEN = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'AdditionalSupport',
          code: 'AdditionalSupport001',
          name: 'Additional Support Task Type',
          language: 'en',
        },
        ['TaskType'],
      );

      const taskTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'AdditionalSupport',
          code: 'AdditionalSupport001',
          name: 'Ek Talep Task Türü',
          language: 'tr',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskTypeNode1EN.identity.low, taskTypesNodeEN[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'tag',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      // const taskTypePropertyNode17EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'root cause description',
      //     variableName: 'rootCauseDescription',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode17EN.identity.low, taskTypeNode1EN.identity.low);

      // relin
      const taskTypeRelationPropertyNode22EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'support wo category',
          variableName: 'supportWoCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22EN.identity.low,
        taskTypeRelationPropertyNode22EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode35EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'support type',
          variableName: 'supportType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode35EN.identity.low,
        taskTypeRelationPropertyNode35EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode35EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode35EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3EN.identity.low,
        taskTypeRelationPropertyNode3EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3EN_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3EN_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      //Task classification
      const classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const taskTypeRelationPropertyNode41EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'additional support request type',
          variableName: 'additionalSupportRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      ////////////////////////// Additional Support Task için Request Type  (Classification)  ////////////////////////////////////////////

      const additionalSupportTaskRequestTypeNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Request Type',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['AdditionalSupportRequestType_en'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNodeEN.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode41EN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        additionalSupportTaskRequestTypeNodeEN.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const additionalSupportTaskRequestTypeNode1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_0',
          name: 'Cleaning',
          language: 'en',
        },
        ['AdditionalSupportRequestType'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1EN.identity.low,
        additionalSupportTaskRequestTypeNodeEN.identity.low,
      );

      const additionalSupportTaskRequestTypeNode1_1EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_1',
          name: 'Cleaning Request',
          language: 'en',
        },
        ['AdditionalSupportRequestType'],
      );

      const additionalSupportTaskRequestTypeNode1_2EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_2',
          name: 'Transport Request',
          language: 'en',
        },
        ['AdditionalSupportRequestType'],
      );
      const additionalSupportTaskRequestTypeNode1_3EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_3',
          name: 'Pile Up Request',
          language: 'en',
        },
        ['AdditionalSupportRequestType'],
      );
      const additionalSupportTaskRequestTypeNode1_4EN = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_4',
          name: 'Other Requests',
          language: 'en',
        },
        ['AdditionalSupportRequestType'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_1EN.identity.low,
        additionalSupportTaskRequestTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_2EN.identity.low,
        additionalSupportTaskRequestTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_3EN.identity.low,
        additionalSupportTaskRequestTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_4EN.identity.low,
        additionalSupportTaskRequestTypeNode1EN.identity.low,
      );

      /////////////////////////////////////////// ///////////////////////////////////////////////////////////////////////////////////////

      const taskTypeRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      // const taskTypeRelationPropertyNode42EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'root cause',
      //     variableName: 'rootCause',
      //     type: 'relIn',
      //     relParentNodeLabel: 'Classification',
      //     uniqueRel: false,
      //   },
      //   ['TaskTypeProperty'],
      // );
      const taskTypeRelationPropertyNode42EN_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_en'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   taskTypeRelationPropertyNode42EN.identity.low,
      //   taskTypeRelationPropertyNode42EN.labels,
      //   { isDeleted: false, isCanceled: false },
      //   taskTypeRelationPropertyNode42EN_classification[0].get('n').identity.low,
      //   taskTypeRelationPropertyNode42EN_classification[0].get('n').labels,
      //   { isDeleted: false, isCanceled: false },
      //   RelationName.CLASSIFIED_BY,
      //   { isDeleted: false, isCanceled: false },
      //   RelationDirection.RIGHT,
      // );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode35EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode41EN.identity.low, taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15EN.identity.low, taskTypeNode1EN.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode42EN.identity.low, taskTypeNode1EN.identity.low);

      //  / relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode4EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'used resource of',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'en',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNode1EN.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNode1EN.identity.low,
      );

      /// TR properties

      const taskTypePropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'isim',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'açıklama',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode10TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'tag',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'randevu tarihi',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      // const taskTypePropertyNode17TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'kök neden açıklaması',
      //     variableName: 'rootCauseDescription',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypePropertyNode17TR.identity.low, taskTypeNode1TR.identity.low);

      // relin
      const taskTypeRelationPropertyNode22TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'destek iş emri kategorisi',
          variableName: 'supportWoCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22TR.identity.low,
        taskTypeRelationPropertyNode22TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode35TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'hizmet türü',
          variableName: 'supportType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode35TR.identity.low,
        taskTypeRelationPropertyNode35TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode35TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode35TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın üretildiği tip',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'not',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'efor',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'bağlı olunan iş akışı',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'alt sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'öncelik',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode3TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3TR.identity.low,
        taskTypeRelationPropertyNode3TR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3TR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3TR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode41TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'ek hizmet istek türü',
          variableName: 'additionalSupportRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      ////////////////////////// Additional Support Task için Request Type  (Classification)  ////////////////////////////////////////////

      const additionalSupportTaskRequestTypeNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'İstek türü',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['AdditionalSupportRequestType_tr'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNodeTR.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode41TR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        additionalSupportTaskRequestTypeNodeTR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const additionalSupportTaskRequestTypeNode1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_0',
          name: 'Temizlik',
          language: 'tr',
        },
        ['AdditionalSupportRequestType'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1TR.identity.low,
        additionalSupportTaskRequestTypeNodeTR.identity.low,
      );

      const additionalSupportTaskRequestTypeNode1_1TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_1',
          name: 'Temizlik Talebi',
          language: 'tr',
        },
        ['AdditionalSupportRequestType'],
      );

      const additionalSupportTaskRequestTypeNode1_2TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_2',
          name: 'Taşıma Talebi',
          language: 'tr',
        },
        ['AdditionalSupportRequestType'],
      );
      const additionalSupportTaskRequestTypeNode1_3TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_3',
          name: 'Düzenleme Talebi',
          language: 'tr',
        },
        ['AdditionalSupportRequestType'],
      );
      const additionalSupportTaskRequestTypeNode1_4TR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_4',
          name: 'Diğer Talepler',
          language: 'tr',
        },
        ['AdditionalSupportRequestType'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_1TR.identity.low,
        additionalSupportTaskRequestTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_2TR.identity.low,
        additionalSupportTaskRequestTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_3TR.identity.low,
        additionalSupportTaskRequestTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_4TR.identity.low,
        additionalSupportTaskRequestTypeNode1TR.identity.low,
      );

      /////////////////////////////////////////// ///////////////////////////////////////////////////////////////////////////////////////

      /////////////////////////////////////////// ///////////////////////////////////////////////////////////////////////////////////////
      const taskTypeRelationPropertyNode15TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın türetildiği task',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      // const taskTypeRelationPropertyNode42TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'kök neden',
      //     variableName: 'rootCause',
      //     type: 'relIn',
      //     relParentNodeLabel: 'Classification',
      //     uniqueRel: false,
      //   },
      //   ['TaskTypeProperty'],
      // );

      const taskTypeRelationPropertyNode42TR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_tr'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   taskTypeRelationPropertyNode42TR.identity.low,
      //   taskTypeRelationPropertyNode42TR.labels,
      //   { isDeleted: false, isCanceled: false },
      //   taskTypeRelationPropertyNode42TR_classification[0].get('n').identity.low,
      //   taskTypeRelationPropertyNode42TR_classification[0].get('n').labels,
      //   { isDeleted: false, isCanceled: false },
      //   RelationName.CLASSIFIED_BY,
      //   { isDeleted: false, isCanceled: false },
      //   RelationDirection.RIGHT,
      // );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode22TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode35TR.identity.low, taskTypeNode1TR.identity.low);

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode41TR.identity.low, taskTypeNode1TR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode42TR.identity.low, taskTypeNode1TR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskı oluşturan',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode4TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'kullanılan sarf malzemesi',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'taskın ilişkili olduğu mahal',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'talep eden',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen resimler',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'tr',
          name: 'eklenen dokümanlar',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13TR.identity.low,
        taskTypeNode1TR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14TR.identity.low,
        taskTypeNode1TR.identity.low,
      );

      return taskTypeOtherRelationPropertyNode13TR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  ///////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////// Additional Support WORK FLOW AĞACI///////////////////////////////
  async createAdditionalSupportWorkflow(header) {
    try {
      const { realm, language } = header;

      const workFlowsNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const workFlowNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Additional Support WorkFlow',
          code: 'AdditionalSupport1',
          canCopied: true,
          isRoot: true,
          isActive: true,
          default: false,
          key: generateUuid(),
        },
        ['WorkFlow'],
      );

      await this.neo4jService.addRelations(workFlowNode.identity.low, workFlowsNode[0].get('n').identity.low);

      const workingNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Working',
          isActive: true,
          key: generateUuid(),
        },
        ['WorkingStates', 'MainState'],
      );

      const doneNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Done',
          isActive: true,
          key: generateUuid(),
        },
        ['DoneStates', 'MainState'],
      );

      const deferredNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Deferred',
          isActive: true,
          key: generateUuid(),
        },
        ['DeferredStates', 'MainState'],
      );

      const cancelledNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Cancelled',
          isActive: true,
          key: generateUuid(),
        },
        ['CancelledStates', 'MainState'],
      );

      await this.neo4jService.addRelations(workingNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(doneNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(deferredNode.identity.low, workFlowNode.identity.low);
      await this.neo4jService.addRelations(cancelledNode.identity.low, workFlowNode.identity.low);

      const activeStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Active',
          isActive: true,
          isDefault: true,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(activeStateNode.identity.low, workingNode.identity.low);
      const completedStateNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Completed',
          isActive: true,
          isDefault: false,
          key: generateUuid(),
        },
        ['State'],
      );
      await this.neo4jService.addRelations(completedStateNode.identity.low, doneNode.identity.low);

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'AdditionalSupport1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'AdditionalSupport001' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
              //tr
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[1].get('children').identity.low,
                taskTemplate[1].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }
      return workFlowsNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  async createMaintenancePriority(header) {
    const { realm } = header;

    const root = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.ROOT],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );
    const MPrioritiesNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Maintenance Priorities ',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePriorities'],
    );

    const MPrioritiesNodeTR = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Bakımın  Öncelikleri',
        realm: realm,
        isActive: true,
        language: 'tr',
        canCopied: true,
        isRoot: true,
        key: generateUuid(),
      },
      ['MaintenancePriority_tr'],
    );

    const MPrioritiesNodeEN = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Maintenance Priorities',
        realm: realm,
        isActive: true,
        language: 'en',
        canCopied: true,
        isRoot: true,
        key: generateUuid(),
      },
      ['MaintenancePriority_en'],
    );

    await this.neo4jService.addRelations(MPrioritiesNode.identity.low, root[0].get('n').identity.low);
    await this.neo4jService.addRelations(MPrioritiesNodeTR.identity.low, MPrioritiesNode.identity.low);
    await this.neo4jService.addRelations(MPrioritiesNodeEN.identity.low, MPrioritiesNode.identity.low);
    // turkish
    // const MPriorityTR1Node = await this.neo4jService.createNode(
    //   {
    //     canDelete: false,
    //     isDeleted:false, isCanceled:false,
    //     name: 'Acil',
    //     code: 'emergency',
    //     language: 'tr',
    //     realm: realm,
    //     isActive: true,
    //     key: generateUuid(),
    //   },
    //   ['MaintenancePrioritiy'],
    // );

    const MPriorityTR2Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Acil ',
        code: 'urgent',
        language: 'tr',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );

    const MPriorityTR3Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Rutin ',
        code: 'routine',
        language: 'tr',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );

    const MPriorityTR4Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Minor ',
        code: 'minor',
        language: 'tr',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );

    const MPriorityTR5Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Diğer',
        code: 'other',
        language: 'tr',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );
    // await this.neo4jService.addRelations(MPriorityTR1Node.identity.low, MPrioritiesNodeTR.identity.low);
    await this.neo4jService.addRelations(MPriorityTR2Node.identity.low, MPrioritiesNodeTR.identity.low);
    await this.neo4jService.addRelations(MPriorityTR3Node.identity.low, MPrioritiesNodeTR.identity.low);
    await this.neo4jService.addRelations(MPriorityTR4Node.identity.low, MPrioritiesNodeTR.identity.low);
    await this.neo4jService.addRelations(MPriorityTR5Node.identity.low, MPrioritiesNodeTR.identity.low);
    // english
    // const MPriorityEN1Node = await this.neo4jService.createNode(
    //   {
    //     canDelete: false,
    //     isDeleted:false, isCanceled:false,
    //     name: 'Emergency',
    //     code: 'emergency',
    //     language: 'en',
    //     realm: realm,
    //     isActive: true,
    //     key: generateUuid(),
    //   },
    //   ['MaintenancePrioritiy'],
    // );

    const MPriorityEN2Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Urgent ',
        code: 'urgent',
        language: 'en',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );

    const MPriorityEN3Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Routine ',
        code: 'routine',
        language: 'en',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );

    const MPriorityEN4Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Minor ',
        code: 'minor',
        language: 'en',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );

    const MPriorityEN5Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Other',
        code: 'other',
        language: 'en',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      ['MaintenancePrioritiy'],
    );
    // await this.neo4jService.addRelations(MPriorityEN1Node.identity.low, MPrioritiesNodeEN.identity.low);
    await this.neo4jService.addRelations(MPriorityEN2Node.identity.low, MPrioritiesNodeEN.identity.low);
    await this.neo4jService.addRelations(MPriorityEN3Node.identity.low, MPrioritiesNodeEN.identity.low);
    await this.neo4jService.addRelations(MPriorityEN4Node.identity.low, MPrioritiesNodeEN.identity.low);
    await this.neo4jService.addRelations(MPriorityEN5Node.identity.low, MPrioritiesNodeEN.identity.low);
  }

  async createCheckListType(header) {
    const { realm } = header;

    const root = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.CLASSIFICATION],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );

    const CheckListTypesNodeTR = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'CheckListTypes',
        realm: realm,
        isActive: true,
        language: 'tr',
        canCopied: true,
        isRoot: true,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.CHECKLIST_TYPE + '_tr'],
    );

    await this.neo4jService.addRelations(CheckListTypesNodeTR.identity.low, root[0].get('n').identity.low);

    const checkListTypeTR1Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Bakım',
        code: 'Maintenance',
        realm,
        language: 'tr',
        isActive: true,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.CHECKLIST_TYPE],
    );

    const checkListTypeTR2Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Destek',
        code: 'Support',
        language: 'tr',
        realm,
        isActive: true,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.CHECKLIST_TYPE],
    );

    await this.neo4jService.addRelations(checkListTypeTR1Node.identity.low, CheckListTypesNodeTR.identity.low);
    await this.neo4jService.addRelations(checkListTypeTR2Node.identity.low, CheckListTypesNodeTR.identity.low);

    // english

    const CheckListTypesNodeEN = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'CheckListTypes',
        realm: realm,
        isActive: true,
        language: 'en',
        canCopied: true,
        isRoot: true,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.CHECKLIST_TYPE + '_en'],
    );
    await this.neo4jService.addRelations(CheckListTypesNodeEN.identity.low, root[0].get('n').identity.low);

    const checkListTypeEN1Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Maintenance ',
        code: 'Maintenance',
        language: 'en',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.CHECKLIST_TYPE],
    );

    const checkListTypeEN2Node = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Support',
        code: 'Support',
        language: 'en',
        realm: realm,
        isActive: true,
        key: generateUuid(),
      },
      [Neo4jLabelEnum.CHECKLIST_TYPE],
    );

    await this.neo4jService.addRelations(checkListTypeEN1Node.identity.low, CheckListTypesNodeEN.identity.low);
    await this.neo4jService.addRelations(checkListTypeEN2Node.identity.low, CheckListTypesNodeEN.identity.low);
  }

  async createCalendar(header) {
    const { realm } = header;

    const root = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.ROOT],
      { isDeleted: false, isCanceled: false, realm },
      [],
    );

    const slaCalendarMainNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'SLACalendarMain',
        realm,
        canCopied: true,
        isRoot: true,
        isActive: true,
      },
      [Neo4jLabelEnum.SLA_CALENDAR_MAIN],
    );

    const realmCalendarNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,

        name: 'RealmCalendar',
        realm,
        canCopied: true,
        isRoot: true,
        isActive: true,
      },
      [Neo4jLabelEnum.REALM_CALENDAR_MAIN],
    );

    await this.neo4jService.addRelations(slaCalendarMainNode.identity.low, root[0].get('n').identity.low);

    await this.neo4jService.addRelations(realmCalendarNode.identity.low, root[0].get('n').identity.low);

    const weekdaysMainNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'WeekdayMain',
        code: 'WeekdayMain',
        language: 'en',
        realm,
        canCopied: true,
        isRoot: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.WEEKDAY_MAIN],
    );

    const weekdaysEnNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Weekdays_en',
        code: 'WeekdayMain',
        language: 'en',
        realm,
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.WEEKDAY_EN],
    );

    const weekdaysTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'WeekdayMain_tr',
        code: 'WeekdayMain',
        language: 'tr',
        realm,
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.WEEKDAY_TR],
    );

    await this.neo4jService.addRelations(weekdaysMainNode.identity.low, realmCalendarNode.identity.low);
    await this.neo4jService.addRelations(weekdaysEnNode.identity.low, weekdaysMainNode.identity.low);
    await this.neo4jService.addRelations(weekdaysTrNode.identity.low, weekdaysMainNode.identity.low);

    //en
    const mondayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Monday',
        code: 'monday',
        canCopied: true,
        language: 'en',
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    const tuesdayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Tuesday',
        code: 'tuesday',
        language: 'en',
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    const wednesdayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Wednesday',
        code: 'wednesday',
        language: 'en',
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    const thursdayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Thursday',
        code: 'thursday',
        language: 'en',
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    const fridayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Friday',
        code: 'friday',
        language: 'en',
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    const saturdayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Saturday',
        code: 'saturday',
        language: 'en',
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    const sundayNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Sunday',
        code: 'sunday',
        language: 'en',
        canCopied: true,
        isActive: true,
        default: true,
      },
      [Neo4jLabelEnum.DAY],
    );
    await this.neo4jService.addRelations(mondayNode.identity.low, weekdaysEnNode.identity.low);
    await this.neo4jService.addRelations(tuesdayNode.identity.low, weekdaysEnNode.identity.low);
    await this.neo4jService.addRelations(wednesdayNode.identity.low, weekdaysEnNode.identity.low);
    await this.neo4jService.addRelations(thursdayNode.identity.low, weekdaysEnNode.identity.low);
    await this.neo4jService.addRelations(fridayNode.identity.low, weekdaysEnNode.identity.low);
    await this.neo4jService.addRelations(saturdayNode.identity.low, weekdaysEnNode.identity.low);
    await this.neo4jService.addRelations(sundayNode.identity.low, weekdaysEnNode.identity.low);

    //Tr
    const mondayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Monday',
        code: 'monday',
        canCopied: true,
        language: 'tr',
        isActive: true,
        default: true,
      },
      ['Day'],
    );
    const tuesdayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Tuesday',
        language: 'tr',
        code: 'tuesday',
        canCopied: true,
        isActive: true,
        default: true,
      },
      ['Day'],
    );
    const wednesdayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Wednesday',
        code: 'wednesday',
        language: 'tr',
        canCopied: true,
        isActive: true,
        default: true,
      },
      ['Day'],
    );
    const thursdayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Thursday',
        code: 'thursday',
        language: 'tr',
        canCopied: true,
        isActive: true,
        default: true,
      },
      ['Day'],
    );
    const fridayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Friday',
        code: 'friday',
        language: 'tr',
        canCopied: true,
        isActive: true,
        default: true,
      },
      ['Day'],
    );
    const saturdayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Saturday',
        code: 'saturday',
        language: 'tr',
        canCopied: true,
        isActive: true,
        default: true,
      },
      ['Day'],
    );
    const sundayTrNode = await this.neo4jService.createNode(
      {
        canDelete: false,
        isDeleted: false,
        isCanceled: false,
        name: 'Sunday',
        code: 'sunday',
        language: 'tr',
        canCopied: true,
        isActive: true,
        default: true,
      },
      ['Day'],
    );

    await this.neo4jService.addRelations(mondayTrNode.identity.low, weekdaysTrNode.identity.low);
    await this.neo4jService.addRelations(tuesdayTrNode.identity.low, weekdaysTrNode.identity.low);
    await this.neo4jService.addRelations(wednesdayTrNode.identity.low, weekdaysTrNode.identity.low);
    await this.neo4jService.addRelations(thursdayTrNode.identity.low, weekdaysTrNode.identity.low);
    await this.neo4jService.addRelations(fridayTrNode.identity.low, weekdaysTrNode.identity.low);
    await this.neo4jService.addRelations(saturdayTrNode.identity.low, weekdaysTrNode.identity.low);
    await this.neo4jService.addRelations(sundayTrNode.identity.low, weekdaysTrNode.identity.low);
  }

  ////////////////////////// ///////////////////////////////
  // async createAnyNodeTaskType(header) {
  //   try {
  //     let {realm, language} = header;

  // const taskTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
  //   [Neo4jLabelEnum.TASK_TYPES],
  //   {isDeleted:false, isCanceled:false, realm},
  //   [Neo4jLabelEnum.TASK_TYPE],
  //   {isDeleted:false, isCanceled:false, language: 'en'},
  //   RelationName.PARENT_OF,
  //   {isDeleted:false, isCanceled:false},
  //   ''
  // );
  // if (taskTypes?.length > 0) {
  //   for (let i=0; i < taskTypes?.length; i++) {
  //      /// En properties
  //    /// relation properties (in workorder database)

  //   const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
  //     {
  //       ...new TaskType(),
  //       language: 'en',
  //       name: 'depended on',
  //       variableName: "depended_on",
  //       type: "relIn",
  //       relParentNodeLabel: "WorkFlows",
  //       relNodeLabel: "WorkFlow",
  //       uniqueRel: true
  //     },
  //     ['TaskTypeProperty'],
  //   );

  //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode14EN.identity.low,
  //       taskTypes[i].get('children').identity.low);
  //   }
  // }

  // const taskTypesTR = await this.neo4jService.findChildrensByLabelsAndFilters(
  //   [Neo4jLabelEnum.TASK_TYPES],
  //   {isDeleted:false, isCanceled:false, realm},
  //   [Neo4jLabelEnum.TASK_TYPE],
  //   {isDeleted:false, isCanceled:false, language: 'tr'},
  //   RelationName.PARENT_OF,
  //   {isDeleted:false, isCanceled:false},
  //   ''
  // );
  // if (taskTypesTR?.length > 0) {
  //   for (let i=0; i < taskTypesTR?.length; i++) {
  //     /// relation properties (in workorder database)

  // const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
  //   {
  //     ...new TaskType(),
  //     language: 'tr',
  //     name: 'bağlı olunan iş akışı',
  //     variableName: "depended_on",
  //     type: "relIn",
  //     relParentNodeLabel: "WorkFlows",
  //     relNodeLabel: "WorkFlow" ,
  //     uniqueRel: true
  //   },
  //   ['TaskTypeProperty'],
  // );
  //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low,
  //       taskTypesTR[i].get('children').identity.low);
  //   }
  // }

  // return "success";
  //   } catch (error) {
  //     throw new HttpException(error, 500);
  //   }
  // }
  // ///////////////////////////////////////////////////////////////////////////////////////////

  async createAdditionalNodes(header) {
    try {
      const { realm, language } = header;
      const rootNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false },
        [],
      );
      if (rootNode?.length > 0) {
        const slasNode = await this.neo4jService.createNode(
          {
            canDelete: false,
            isDeleted: false,
            isCanceled: false,
            name: 'SlaMain',
            realm: realm,
            isActive: true,
            key: generateUuid(),
          },
          ['SlaMain'],
        );
        await this.neo4jService.addRelations(slasNode.identity.low, rootNode[0].get('n').identity.low);
        return 'Success..!';
      }

      return 'Not Success..!';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createMaintenanceStatuses(header) {
    try {
      const { realm } = header;
      const model = this.ogmService.OGM.model(
        Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN,
      ) as MaintenanceMainStatusMainModel;

      await model.create({
        selectionSet: `{
        maintenanceMainStatusMains  {
        id
        labels
      }
    }`,
        input: [
          {
            name: 'MainteanceStatuses',
            realm,
            Statuses: {
              create: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Published', language: 'en', code: MaintenanceStatusCodesEnum.PUBLISHED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Yayınlandı', language: 'tr', code: MaintenanceStatusCodesEnum.PUBLISHED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Kapalı', language: 'tr', code: MaintenanceStatusCodesEnum.CLOSED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Closed', language: 'en', code: MaintenanceStatusCodesEnum.CLOSED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Overdue', language: 'en', code: MaintenanceStatusCodesEnum.OVERDUE },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Gecikmiş', language: 'tr', code: MaintenanceStatusCodesEnum.OVERDUE },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Canceled', language: 'en', code: MaintenanceStatusCodesEnum.CANCELED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'İptal', language: 'tr', code: MaintenanceStatusCodesEnum.CANCELED },
                },
              ],
            },
          },
        ],
      });
      const selectedSet = await model.find({
        selectionSet: `{
      id
      labels
  }`,
      });

      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      await this.neo4jService.addRelations(selectedSet[0].id, root[0].get('n').identity.low);

      return 200;
    } catch (e) {
      throw e;
    }
  }

  async createChecklistValueStatuses(header) {
    try {
      const { realm } = header;

      const model = this.ogmService.OGM.model('CheckListValueStatusMain') as CheckListValueStatusMainModel;

      await model.create({
        input: [
          {
            name: 'Checklist Value Statuses',
            Statuses: {
              create: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Finished', language: 'en', code: 'Finished' },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Tamamlanmış', language: 'tr', code: 'Finished' },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Started', language: 'en', code: 'Started' },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Başlatıldı', language: 'tr', code: 'Started' },
                },
              ],
            },
          },
        ],
      });
      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const selectedSet = await model.find({
        selectionSet: `{
        id
        labels
    }`,
      });
      await this.neo4jService.addRelations(selectedSet[0].id, root[0].get('n').identity.low);

      return 200;
    } catch (e) {
      throw e;
    }
  }

  async createSupportStatuses(header) {
    try {
      const { realm } = header;
      const model = this.ogmService.OGM.model(Neo4jLabelEnum.SUPPORT_MAIN_STATUS_MAIN) as SupportMainStatusMainModel;

      await model.create({
        selectionSet: `{
        supportMainStatusMains  {
        id
        labels
      }
    }`,
        input: [
          {
            name: 'Support Statuses',
            realm,
            Statuses: {
              create: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Published', language: 'en', code: SupportStatusCodesEnum.PUBLISHED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Yayınlandı', language: 'tr', code: SupportStatusCodesEnum.PUBLISHED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Kapalı', language: 'tr', code: SupportStatusCodesEnum.CLOSED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Closed', language: 'en', code: SupportStatusCodesEnum.CLOSED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Overdue', language: 'en', code: SupportStatusCodesEnum.OVERDUE },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Gecikmiş', language: 'tr', code: SupportStatusCodesEnum.OVERDUE },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'Canceled', language: 'en', code: SupportStatusCodesEnum.CANCELED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: 'İptal', language: 'tr', code: SupportStatusCodesEnum.CANCELED },
                },
              ],
            },
          },
        ],
      });
      const selectedSet = await model.find({
        selectionSet: `{
        id
        labels
    }`,
      });
      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelations(selectedSet[0].id, root[0].get('n').identity.low);

      return 200;
    } catch (e) {
      throw e;
    }
  }

  async createSchedulerStatusNodes(header) {
    try {
      const { realm } = header;
      const model = this.ogmService.OGM.model(Neo4jLabelEnum.SCHEDULER_STATUS_MAIN) as SchedulerStatusMainModel;

      const create = await model.create({
        selectionSet: `{
        schedulerStatusMains  {
        id
    }}`,
        input: [
          {
            name: 'Scheduler Statuses',
            realm,
            Statuses: {
              create: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: schedulerStatusEnum.ACTIVE },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: schedulerStatusEnum.CANCELLED },
                },
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: { name: schedulerStatusEnum.FINISHED },
                },
              ],
            },
          },
        ],
      });

      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      const selectedSet = await model.find({
        selectionSet: `{
        id
    }`,
      });
      console.log(root[0].get('n').identity.low);
      await this.neo4jService.addRelations(selectedSet[0].id, root[0].get('n').identity.low);

      return 200;
    } catch (e) {
      throw e;
    }
  }

  async createAllNodes(header) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      header = { realm };
      await this.createDefaultTaskTypeAndClassifications(header);
      await this.createFaultTaskType(header);
      await this.createFaultWorkflow(header);
      await this.createIssueTaskType(header);
      await this.createIssueWorkflow(header);
      await this.createMaterialRequestTaskType(header);
      await this.createMaterialRequestWorkflow(header);
      await this.createMaintenanceTaskType(header);
      await this.createMaintenanceWorkflow(header);
      await this.createSupportTaskType(header);
      await this.createSupportWorkflow(header);
      await this.createMaintenancePriority(header);
      await this.createMaintenanceStatuses(header);
      await this.createChecklistValueStatuses(header);
      await this.createSupportStatuses(header);
      await this.createCheckListType(header);
      await this.createSchedulerStatusNodes(header);
      await this.createAdditionalSupportTaskType(header);
      await this.createAdditionalSupportWorkflow(header);
      // await this.rootCausesTr(header)
      // await this.rootCausesEn(header)
      //  await this.createCalendar(header)
    } catch (error) {
      throw error;
    }
  }
  async createTypeProperty(header) {
    try {
      // await this.createAdditionalSupportTaskType(header);
      // await this.createAdditionalSupportWorkflow(header);

      ////////////////////// ******************************************************************** 28-05-24*****
      //   let { realm, language } = header;

      //  const rootNodeEN = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_en'], { isDeleted:false, isCanceled:false, realm }, []);
      //  const rootNodeTR = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_tr'], { isDeleted:false, isCanceled:false, realm }, []);

      // const typeIssueEn = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeEN[0].get('n').identity.low,
      //   rootNodeEN[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'en', code:'Issue001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const typeIssueTr = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeTR[0].get('n').identity.low,
      //   rootNodeTR[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'tr', code:'Issue001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );
      // const typeFaultEn = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeEN[0].get('n').identity.low,
      //   rootNodeEN[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'en', code:'Fault001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const typeFaultTr = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeTR[0].get('n').identity.low,
      //   rootNodeTR[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'tr', code:'Fault001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const typeDefaultEn = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeEN[0].get('n').identity.low,
      //   rootNodeEN[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'en', code:'Base001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const typeDefaultTr = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeTR[0].get('n').identity.low,
      //   rootNodeTR[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'tr', code:'Base001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const taskTypeOtherRelationPropertyNode52EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'siemens',
      //     variableName: 'referenceId',
      //     type: 'relOut',
      //     foreignUrl: 'WINTEGRATION_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     uniqueRel: true,
      //     relParentNodeLabel: 'SiemensMain', //yeni
      //     relNodeLabel: 'Siemens', //yeni
      //   },
      //   ['TaskTypeProperty'],
      // );
      // const taskTypeOtherRelationPropertyNode53EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'yys',
      //     variableName: 'referenceId',
      //     type: 'relOut',
      //     foreignUrl: 'WINTEGRATION_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     uniqueRel: true,
      //     relParentNodeLabel: 'YysMain', //yeni
      //     relNodeLabel: 'Yys', //yeni
      //   },
      //   ['TaskTypeProperty'],
      // );

      // const taskTypeOtherRelationPropertyNode52TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'siemens',
      //     variableName: 'referenceId',
      //     type: 'relOut',
      //     foreignUrl: 'WINTEGRATION_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     uniqueRel: true,
      //     relParentNodeLabel: 'SiemensMain', //yeni
      //     relNodeLabel: 'Siemens', //yeni
      //   },
      //   ['TaskTypeProperty'],
      // );
      // const taskTypeOtherRelationPropertyNode53TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'yys',
      //     variableName: 'referenceId',
      //     type: 'relOut',
      //     foreignUrl: 'WINTEGRATION_URL',
      //     multiLabel: false,
      //     urlType: 'GET',
      //     uniqueRel: true,
      //     relParentNodeLabel: 'YysMain', //yeni
      //     relNodeLabel: 'Yys', //yeni
      //   },
      //   ['TaskTypeProperty'],
      // );

      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode52EN.identity.low, typeIssueEn[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode53EN.identity.low, typeIssueEn[0].get('children').identity.low );

      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode52EN.identity.low, typeFaultEn[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode53EN.identity.low, typeFaultEn[0].get('children').identity.low );

      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode52EN.identity.low, typeDefaultEn[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode53EN.identity.low, typeDefaultEn[0].get('children').identity.low );

      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode52TR.identity.low, typeIssueTr[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode53TR.identity.low, typeIssueTr[0].get('children').identity.low );

      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode52TR.identity.low, typeFaultTr[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode53TR.identity.low, typeFaultTr[0].get('children').identity.low );

      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode52TR.identity.low, typeDefaultTr[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode53TR.identity.low, typeDefaultTr[0].get('children').identity.low );

      //  const taskTypePropertyNode16EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );

      //  const taskTypePropertyNode16TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'wintegration node id',
      //     variableName: 'referenceId',
      //     type: 'relIn',
      //   },
      //   ['TaskTypeProperty'],
      // );

      // await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, typeIssueEn[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, typeIssueTr[0].get('children').identity.low );

      // await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, typeFaultEn[0].get('children').identity.low );
      // await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, typeFaultTr[0].get('children').identity.low );
      //********************************************************************************* */

      //   const typeEn = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeEN[0].get('n').identity.low,
      //     rootNodeEN[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'en', code:'MaterialRequest001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const typeTr = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeTR[0].get('n').identity.low,
      //     rootNodeTR[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'tr', code:'MaterialRequest001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const taskTypeOtherRelationPropertyNode50EN = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'en',
      //       name: 'requested resource of',
      //       variableName: 'requestedResourcesOf',
      //       type: 'relOut',
      //       foreignUrl: 'GET_RESOURCES_URL',
      //       multiLabel: false,
      //       urlType: 'GET',
      //       relProp: ['amount'],
      //       relatedNode: ['user'],
      //       uniqueRel: false,
      //     },
      //     ['TaskTypeProperty'],
      //   );
      //   const taskTypeOtherRelationPropertyNode51EN = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'en',
      //       name: 'delivered resource of',
      //       variableName: 'deliveredResourcesOf',
      //       type: 'relOut',
      //       foreignUrl: 'GET_RESOURCES_URL',
      //       multiLabel: false,
      //       urlType: 'GET',
      //       relProp: ['amount', 'hasApproved', 'wareHouseId'],
      //       relatedNode: ['user'],
      //       uniqueRel: false,
      //     },
      //     ['TaskTypeProperty'],
      //   );
      //   await this.neo4jService.addRelations(
      //     taskTypeOtherRelationPropertyNode50EN.identity.low,
      //     typeEn[0].get('children').identity.low
      //   );
      //   await this.neo4jService.addRelations(
      //     taskTypeOtherRelationPropertyNode51EN.identity.low,
      //     typeEn[0].get('children').identity.low
      //   );

      //   const taskTypeOtherRelationPropertyNode50TR = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'tr',
      //       name: 'talep edilen sarf malzemesi',
      //       variableName: 'requestedResourcesOf',
      //       type: 'relOut',
      //       foreignUrl: 'GET_RESOURCES_URL',
      //       multiLabel: false,
      //       urlType: 'GET',
      //       relProp: ['amount'],
      //       relatedNode: ['user'],
      //       uniqueRel: false,
      //     },
      //     ['TaskTypeProperty'],
      //   );
      //   const taskTypeOtherRelationPropertyNode51TR = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'tr',
      //       name: 'teslim edilen sarf malzemesi',
      //       variableName: 'deliveredResourcesOf',
      //       type: 'relOut',
      //       foreignUrl: 'GET_RESOURCES_URL',
      //       multiLabel: false,
      //       urlType: 'GET',
      //       relProp: ['amount', 'hasApproved', 'wareHouseId'],
      //       relatedNode: ['user'],
      //       uniqueRel: false,
      //     },
      //     ['TaskTypeProperty'],
      //   );
      //   await this.neo4jService.addRelations(
      //     taskTypeOtherRelationPropertyNode50TR.identity.low,
      //     typeTr[0].get('children').identity.low
      //   );
      //   await this.neo4jService.addRelations(
      //     taskTypeOtherRelationPropertyNode51TR.identity.low,
      //     typeTr[0].get('children').identity.low
      //   );

      // const typeEn1 = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeEN[0].get('n').identity.low,
      //   rootNodeEN[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'en', code:'AdditionalSupport001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const typeTr1 = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeTR[0].get('n').identity.low,
      //   rootNodeTR[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'tr', code:'AdditionalSupport001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const taskTypeRelationPropertyNode15TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'taskın türetildiği task',
      //     variableName: 'originiatedBy',
      //     type: 'relIn',
      //     relParentNodeLabel: 'WorkSpaces',
      //     relNodeLabel: 'Task',
      //     uniqueRel: true,
      //   },
      //   ['TaskTypeProperty'],
      // );
      // const taskTypeRelationPropertyNode15EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'originiated by',
      //     variableName: 'originiatedBy',
      //     type: 'relIn',
      //     relParentNodeLabel: 'WorkSpaces',
      //     relNodeLabel: 'Task',
      //     uniqueRel: true,
      //   },
      //   ['TaskTypeProperty'],
      // );
      // await this.neo4jService.addRelations(
      //   taskTypeRelationPropertyNode15TR.identity.low,
      //   typeTr1[0].get('children').identity.low
      // );
      // await this.neo4jService.addRelations(
      //   taskTypeRelationPropertyNode15EN.identity.low,
      //   typeEn1[0].get('children').identity.low
      // );

      // issu son ilaveler

      // const { realm, language } = header;
      // const rootNodeEN = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_en'], { isDeleted:false, isCanceled:false, realm }, []);
      // const rootNodeTR = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_tr'], { isDeleted:false, isCanceled:false, realm }, []);

      // if (rootNodeTR?.length > 0 && rootNodeEN?.length >0) {

      //   const typeEn = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeEN[0].get('n').identity.low,
      //     rootNodeEN[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'en', code:'Issue001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const typeTr = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeTR[0].get('n').identity.low,
      //     rootNodeTR[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'tr', code:'Issue001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'tr',
      //       name: 'taskın ilişkili olduğu mahal',
      //       variableName: 'requestedSpaces',
      //       type: 'relOut',
      //       foreignUrl: 'GET_STRUCTURE_URL',
      //       multiLabel: true,
      //       urlType: 'POST',
      //       kafkaEvent: 'createSpaceRelation',
      //       uniqueRel: true,
      //     },
      //     ['TaskTypeProperty'],
      //   );

      //    await this.neo4jService.addRelations(
      //     taskTypeOtherRelationPropertyNode5TR.identity.low,
      //     typeTr[0].get('children').identity.low
      //   );

      //   const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'en',
      //       name: 'requested spaces',
      //       variableName: 'requestedSpaces',
      //       type: 'relOut',
      //       foreignUrl: 'GET_STRUCTURE_URL',
      //       multiLabel: true,
      //       urlType: 'POST',
      //       kafkaEvent: 'createSpaceRelation',
      //       uniqueRel: true,
      //     },
      //     ['TaskTypeProperty'],
      //   );

      //     await this.neo4jService.addRelations(
      //     taskTypeOtherRelationPropertyNode5EN.identity.low,
      //     typeEn[0].get('children').identity.low
      //   );

      //   const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'en',
      //       name: 'note',
      //       variableName: 'note',
      //       type: 'relIn',
      //       relParentNodeLabel: 'Task',
      //       relNodeLabel: 'Note',
      //       relatedNode: ['user'],
      //       nodePropArray: ['noteDate'],
      //       uniqueRel: true,
      //     },
      //     ['TaskTypeProperty'],
      //   );

      //   await this.neo4jService.addRelations(taskTypeRelationPropertyNode25EN.identity.low,  typeEn[0].get('children').identity.low);

      //    const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'tr',
      //       name: 'not',
      //       variableName: 'note',
      //       type: 'relIn',
      //       relParentNodeLabel: 'Task',
      //       nodePropArray: ['noteDate'],
      //       relatedNode: ['user'],
      //       relNodeLabel: 'Note',
      //       uniqueRel: true,
      //     },
      //     ['TaskTypeProperty'],
      //   );

      //    await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low,  typeTr[0].get('children').identity.low);

      //   const { realm, language } = header;
      //   const rootNodeEN = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_en'], { isDeleted:false, isCanceled:false, realm }, []);
      //   const rootNodeTR = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_tr'], { isDeleted:false, isCanceled:false, realm }, []);

      //    const { realm, language } = header;
      //   const rootNodeEN = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_en'], { isDeleted:false, isCanceled:false, realm }, []);
      //   const rootNodeTR = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_tr'], { isDeleted:false, isCanceled:false, realm }, []);

      //   const typeFaultEn = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeEN[0].get('n').identity.low,
      //     rootNodeEN[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'en', code:'Fault001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const typeFaultTr = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeTR[0].get('n').identity.low,
      //     rootNodeTR[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'tr', code:'Fault001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const typeIssueEn = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeEN[0].get('n').identity.low,
      //     rootNodeEN[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'en', code:'Issue001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      //   const typeIssueTr = await this.neo4jService.findChildrensByIdAndFilters(
      //     rootNodeTR[0].get('n').identity.low,
      //     rootNodeTR[0].get('n').labels,
      //     {isDeleted:false, isCanceled:false},
      //     [Neo4jLabelEnum.TASK_TYPE],
      //     {isDeleted:false, isCanceled:false, language:'tr', code:'Issue001'},
      //     RelationName.PARENT_OF,
      //     {isDeleted:false, isCanceled:false},
      //     1
      //   );

      // const taskTypePropertyNode15EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'from integration',
      //     variableName: 'fromIntegration',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      // const taskTypePropertyNode15TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'entegrasyondan gelen',
      //     variableName: 'fromIntegration',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      // await this.neo4jService.addRelations(
      //   taskTypePropertyNode15EN.identity.low,
      //       typeFaultEn[0].get('children').identity.low
      //     );

      //     await this.neo4jService.addRelations(
      //       taskTypePropertyNode15TR.identity.low,
      //           typeFaultTr[0].get('children').identity.low
      //         );

      //         await this.neo4jService.addRelations(
      //           taskTypePropertyNode15EN.identity.low,
      //               typeIssueEn[0].get('children').identity.low
      //             );

      //             await this.neo4jService.addRelations(
      //               taskTypePropertyNode15TR.identity.low,
      //                   typeIssueTr[0].get('children').identity.low
      //                 );

      // IFM VS için çalıştır  ////////   9 nisan 24 ///////////////

      //    const { realm, language } = header;
      // const rootNodeEN = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_en'], { isDeleted:false, isCanceled:false, realm }, []);
      // const rootNodeTR = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_tr'], { isDeleted:false, isCanceled:false, realm }, []);

      // const typeAdditionalEn = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeEN[0].get('n').identity.low,
      //   rootNodeEN[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'en', code:'AdditionalSupport001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const typeAdditionalTr = await this.neo4jService.findChildrensByIdAndFilters(
      //   rootNodeTR[0].get('n').identity.low,
      //   rootNodeTR[0].get('n').labels,
      //   {isDeleted:false, isCanceled:false},
      //   [Neo4jLabelEnum.TASK_TYPE],
      //   {isDeleted:false, isCanceled:false, language:'tr', code:'AdditionalSupport001'},
      //   RelationName.PARENT_OF,
      //   {isDeleted:false, isCanceled:false},
      //   1
      // );

      // const taskTypePropertyNode11EN = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'en',
      //     name: 'appointment date',
      //     variableName: 'appointmentDate',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      //  const taskTypePropertyNode11TR = await this.neo4jService.createNode(
      //   {
      //     ...new TaskType(),
      //     language: 'tr',
      //     name: 'randevu tarihi',
      //     variableName: 'appointmentDate',
      //     type: 'prop',
      //   },
      //   ['TaskTypeProperty'],
      // );

      // await this.neo4jService.addRelations(
      //   taskTypePropertyNode11EN.identity.low,
      //                 typeAdditionalEn[0].get('children').identity.low
      //               );

      //               await this.neo4jService.addRelations(
      //                 taskTypePropertyNode11TR.identity.low,
      //                               typeAdditionalTr[0].get('children').identity.low
      //                             );
      /////////////////////////////////////////////// ifm vs için çlıştır 9 nisan 24/////////////////////////////////////

      ////////////////// Virtual nodes's main nodes ///////////////////////////////////////////////
      // let { realm, language } = header;

      //   const root = await this.neo4jService.findByLabelAndFilters(
      //     [Neo4jLabelEnum.ROOT],
      //     { isDeleted:false, isCanceled:false, realm },
      //     [],
      //   );
      //    const siemensMain = await this.neo4jService.createNode(
      //     {
      //       canDelete: false,
      //       isDeleted:false, isCanceled:false,
      //       name: 'Virtual Siemens Main Node',
      //       realm: realm,
      //       canCopied: true,
      //       isRoot: true,
      //       isActive: true,
      //       key: generateUuid()
      //     },
      //     ['SiemensMain'],
      //   );
      //   const yysMain = await this.neo4jService.createNode(
      //     {
      //       canDelete: false,
      //       isDeleted:false, isCanceled:false,
      //       name: 'Virtual Yys Main Node',
      //       realm: realm,
      //       canCopied: true,
      //       isRoot: true,
      //       isActive: true,
      //       key: generateUuid()
      //     },
      //     ['YysMain'],
      //   );

      //   await this.neo4jService.addRelations(siemensMain.identity.low, root[0].get('n').identity.low);
      //   await this.neo4jService.addRelations(yysMain.identity.low, root[0].get('n').identity.low);

      // const assetMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Assets Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['AssetMain'],
      // );

      // const componentMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Components Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['ComponentMain'],
      // );
      // const spareMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Spares Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['SpareMain'],
      // );
      // const resourceMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Resources Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['ResourceMain'],
      // );
      // await this.neo4jService.addRelations(componentMain.identity.low, assetMain.identity.low);
      // await this.neo4jService.addRelations(spareMain.identity.low, assetMain.identity.low);
      // await this.neo4jService.addRelations(resourceMain.identity.low, assetMain.identity.low);

      // const facilityStructureMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Facility Structures Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['FacilityStructureMain'],
      // );

      // const wareHouseMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Warehouses Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['WarehouseMain'],
      // );

      // const contactMain = await this.neo4jService.createNode(
      //   {
      //     canDelete: false,
      //     isDeleted:false, isCanceled:false,
      //     name: 'Virtual Contacts Main Node',
      //     realm: realm,
      //     canCopied: true,
      //     isRoot: true,
      //     isActive: true,
      //     key: generateUuid()
      //   },
      //   ['ContactMain'],
      // );

      // await this.neo4jService.addRelations(assetMain.identity.low, root[0].get('n').identity.low);
      // await this.neo4jService.addRelations(facilityStructureMain.identity.low, root[0].get('n').identity.low);
      // await this.neo4jService.addRelations(contactMain.identity.low, root[0].get('n').identity.low);
      // await this.neo4jService.addRelations(wareHouseMain.identity.low, root[0].get('n').identity.low);

      ////////////////////////////16-nisan 2024 ///////////////////////////////////////////////////////////////////////////////////////// class  /////////////////////////////////////////////////
      //Task classification
      //        const classification = await this.neo4jService.findByLabelAndFilters(
      //         [Neo4jLabelEnum.CLASSIFICATION],
      //         { isDeleted:false, isCanceled:false, realm},
      //         [],
      //       );

      //    const rootNodeEN = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_en'], { isDeleted:false, isCanceled:false,  realm }, []);
      //   const rootNodeTR = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TASK_TYPE+'_tr'], { isDeleted:false, isCanceled:false,  realm }, []);
      //   const typeAdditionalEn = await this.neo4jService.findChildrensByIdAndFilters(
      //       rootNodeEN[0].get('n').identity.low,
      //       rootNodeEN[0].get('n').labels,
      //       {isDeleted:false, isCanceled:false},
      //       [Neo4jLabelEnum.TASK_TYPE],
      //       {isDeleted:false, isCanceled:false, language:'en', code:'AdditionalSupport001'},
      //       RelationName.PARENT_OF,
      //       {isDeleted:false, isCanceled:false},
      //       1
      //     );

      //     const typeAdditionalTr = await this.neo4jService.findChildrensByIdAndFilters(
      //       rootNodeTR[0].get('n').identity.low,
      //       rootNodeTR[0].get('n').labels,
      //       {isDeleted:false, isCanceled:false},
      //       [Neo4jLabelEnum.TASK_TYPE],
      //       {isDeleted:false, isCanceled:false, language:'tr', code:'AdditionalSupport001'},
      //       RelationName.PARENT_OF,
      //       {isDeleted:false, isCanceled:false},
      //       1
      //     );
      //   const taskTypeRelationPropertyNode10EN= await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'en',
      //       name: 'additional support request type',
      //       variableName: 'additionalSupportRequestType',
      //       type: 'relIn',
      //       relParentNodeLabel: 'Classification',
      //     },
      //     ['TaskTypeProperty'],
      //   );
      //   await this.neo4jService.addRelations(
      //     taskTypeRelationPropertyNode10EN.identity.low,
      //                     typeAdditionalEn[0].get('children').identity.low
      //                   );

      //   ////////////////////////// Additional Support Task için Request Type  (Classification)  ////////////////////////////////////////////

      //   const additionalSupportTaskRequestTypeNodeEN = await this.neo4jService.createNode(
      //     {
      //       canDelete: false,
      //       isDeleted:false, isCanceled:false,
      //       name: 'Request Type',
      //       realm: realm,
      //       isActive: true,
      //       language: 'en',
      //       canCopied: true,
      //       isRoot: true,
      //       key: generateUuid(),
      //     },
      //     ['AdditionalSupportRequestType_en'],
      //   );

      //   await this.neo4jService.addRelations(
      //     additionalSupportTaskRequestTypeNodeEN.identity.low,
      //     classification[0].get('n').identity.low,
      //   );

      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     taskTypeRelationPropertyNode10EN.identity.low,
      //     [],
      //     { isDeleted:false, isCanceled:false },
      //     additionalSupportTaskRequestTypeNodeEN.identity.low,
      //     [],
      //     { isDeleted:false, isCanceled:false },
      //     RelationName.CLASSIFIED_BY,
      //     { isDeleted:false, isCanceled:false },
      //     RelationDirection.RIGHT,
      //   );

      //   const additionalSupportTaskRequestTypeNode1EN = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_0',
      //       name: 'Cleaning',
      //       language: 'en',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );

      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1EN.identity.low, additionalSupportTaskRequestTypeNodeEN.identity.low);

      //   const additionalSupportTaskRequestTypeNode1_1EN = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_1',
      //       name: 'Cleaning Request',
      //       language: 'en',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );

      //   const additionalSupportTaskRequestTypeNode1_2EN = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_2',
      //       name: 'Transport Request',
      //       language: 'en',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );
      //   const additionalSupportTaskRequestTypeNode1_3EN = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_3',
      //       name: 'Pile Up Request',
      //       language: 'en',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );
      //   const additionalSupportTaskRequestTypeNode1_4EN = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_4',
      //       name: 'Other Requests',
      //       language: 'en',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );

      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_1EN.identity.low, additionalSupportTaskRequestTypeNode1EN.identity.low);
      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_2EN.identity.low, additionalSupportTaskRequestTypeNode1EN.identity.low);
      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_3EN.identity.low, additionalSupportTaskRequestTypeNode1EN.identity.low);
      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_4EN.identity.low, additionalSupportTaskRequestTypeNode1EN.identity.low);

      //   /////////////////////////////////////////// ///////////////////////////////////////////////////////////////////////////////////////
      //   const taskTypeRelationPropertyNode10TR= await this.neo4jService.createNode(
      //     {
      //       ...new TaskType(),
      //       language: 'tr',
      //       name: 'ek hizmet istek türü',
      //       variableName: 'additionalSupportRequestType',
      //       type: 'relIn',
      //       relParentNodeLabel: 'Classification',
      //     },
      //     ['TaskTypeProperty'],
      //   );

      // await this.neo4jService.addRelations(
      //   taskTypeRelationPropertyNode10TR.identity.low,
      //                   typeAdditionalTr[0].get('children').identity.low
      //                 );

      //   ////////////////////////// Additional Support Task için Request Type  (Classification)  ////////////////////////////////////////////

      //   const additionalSupportTaskRequestTypeNodeTR = await this.neo4jService.createNode(
      //     {
      //       canDelete: false,
      //       isDeleted:false, isCanceled:false,
      //       name: 'İstek türü',
      //       realm: realm,
      //       isActive: true,
      //       language: 'tr',
      //       canCopied: true,
      //       isRoot: true,
      //       key: generateUuid(),
      //     },
      //     ['AdditionalSupportRequestType_tr'],
      //   );

      //   await this.neo4jService.addRelations(
      //     additionalSupportTaskRequestTypeNodeTR.identity.low,
      //     classification[0].get('n').identity.low,
      //   );

      //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //     taskTypeRelationPropertyNode10TR.identity.low,
      //     [],
      //     { isDeleted:false, isCanceled:false },
      //     additionalSupportTaskRequestTypeNodeTR.identity.low,
      //     [],
      //     { isDeleted:false, isCanceled:false },
      //     RelationName.CLASSIFIED_BY,
      //     { isDeleted:false, isCanceled:false },
      //     RelationDirection.RIGHT,
      //   );

      //   const additionalSupportTaskRequestTypeNode1TR = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_0',
      //       name: 'Temizlik',
      //       language: 'tr',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );

      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1TR.identity.low, additionalSupportTaskRequestTypeNodeTR.identity.low);

      //   const additionalSupportTaskRequestTypeNode1_1TR = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_1',
      //       name: 'Temizlik Talebi',
      //       language: 'tr',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );

      //   const additionalSupportTaskRequestTypeNode1_2TR = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_2',
      //       name: 'Taşıma Talebi',
      //       language: 'tr',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );
      //   const additionalSupportTaskRequestTypeNode1_3TR = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_3',
      //       name: 'Düzenleme Talebi',
      //       language: 'tr',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );
      //   const additionalSupportTaskRequestTypeNode1_4TR = await this.neo4jService.createNode(
      //     {
      //       ...new Classification(),
      //       code: 'AdditionalSupport1_4',
      //       name: 'Diğer Talepler',
      //       language: 'tr',
      //     },
      //     ['AdditionalSupportRequestType'],
      //   );

      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_1TR.identity.low, additionalSupportTaskRequestTypeNode1TR.identity.low);
      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_2TR.identity.low, additionalSupportTaskRequestTypeNode1TR.identity.low);
      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_3TR.identity.low, additionalSupportTaskRequestTypeNode1TR.identity.low);
      //   await this.neo4jService.addRelations(additionalSupportTaskRequestTypeNode1_4TR.identity.low, additionalSupportTaskRequestTypeNode1TR.identity.low);

      /////////////////////////////////////////// tr additional support ağacı ekler ///////////////////////////////////////////////////////////

      //     const { realm, language } = header;
      //     const classification = await this.neo4jService.findByLabelAndFilters(
      //       [Neo4jLabelEnum.CLASSIFICATION],
      //       { isDeleted:false, isCanceled:false, realm },
      //       [],
      //     );

      //     const taskTypeRelationPropertyNode22TR_classification = await this.neo4jService.findByLabelAndFilters (
      //       [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_tr'],
      //       {isDeleted:false, isCanceled:false, realm, language:'tr'},
      //       []
      //     )

      //    const taskTypeRelationPropertyNode35TR_classification = await this.neo4jService.findByLabelAndFilters (
      //       [Neo4jLabelEnum.SUPPORT_TYPE + '_tr'],
      //       {isDeleted:false, isCanceled:false, realm, language:'tr'},
      //       []
      //     )

      //        const taskTypesNodeTR = await this.neo4jService.findByLabelAndFilters(
      //       [Neo4jLabelEnum.TASK_TYPE + '_tr'],
      //       { isDeleted:false, isCanceled:false, realm },
      //       [],
      //     );

      //     const taskTypeNode1TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         type: 'AdditionalSupport',
      //         code: 'AdditionalSupport001',
      //         name: 'Ek Talep Task Türü',
      //         language: 'tr',
      //       },
      //       ['TaskType'],
      //     );

      //  await this.neo4jService.addRelations(taskTypeNode1TR.identity.low, taskTypesNodeTR[0].get('n').identity.low);

      //   const taskTypePropertyNode1TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'isim',
      //         variableName: 'name',
      //         type: 'prop',
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypePropertyNode8TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'açıklama',
      //         variableName: 'description',
      //         type: 'prop',
      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypePropertyNode10TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'tag',
      //         variableName: 'tag',
      //         type: 'prop',
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypePropertyNode11TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'randevu tarihi',
      //         variableName: 'appointmentDate',
      //         type: 'prop',
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     await this.neo4jService.addRelations(taskTypePropertyNode1TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypePropertyNode8TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypePropertyNode10TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypePropertyNode11TR.identity.low, taskTypeNode1TR.identity.low);

      //     // relin
      //     const taskTypeRelationPropertyNode22TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'destek iş emri kategorisi',
      //         variableName: 'supportWoCategory',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Classification',
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //       taskTypeRelationPropertyNode22TR.identity.low,
      //       taskTypeRelationPropertyNode22TR.labels,
      //       { isDeleted:false, isCanceled:false },
      //       taskTypeRelationPropertyNode22TR_classification[0].get('n').identity.low,
      //       taskTypeRelationPropertyNode22TR_classification[0].get('n').labels,
      //       { isDeleted:false, isCanceled:false },
      //       RelationName.CLASSIFIED_BY,
      //       { isDeleted:false, isCanceled:false },
      //       RelationDirection.RIGHT,
      //     );

      //     const taskTypeRelationPropertyNode35TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'hizmet türü',
      //         variableName: 'supportType',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Classification',
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //       taskTypeRelationPropertyNode35TR.identity.low,
      //       taskTypeRelationPropertyNode35TR.labels,
      //       { isDeleted:false, isCanceled:false },
      //       taskTypeRelationPropertyNode35TR_classification[0].get('n').identity.low,
      //       taskTypeRelationPropertyNode35TR_classification[0].get('n').labels,
      //       { isDeleted:false, isCanceled:false },
      //       RelationName.CLASSIFIED_BY,
      //       { isDeleted:false, isCanceled:false },
      //       RelationDirection.RIGHT,
      //     );

      //     const taskTypeRelationPropertyNode24TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'taskın üretildiği tip',
      //         variableName: 'templatedBy',
      //         type: 'relIn',
      //         relParentNodeLabel: 'TaskTypes',
      //         relNodeLabel: 'TaskType',
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypeRelationPropertyNode25TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'not',
      //         variableName: 'note',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Task',
      //         relNodeLabel: 'Note',
      //         relatedNode: ['user'],
      //         nodePropArray: ['noteDate'],
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypeRelationPropertyNode26TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'efor',
      //         variableName: 'effort',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Task',
      //         relNodeLabel: 'Effort',
      //         nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
      //         relatedNode: ['user'],
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypeRelationPropertyNode14TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'bağlı olunan iş akışı',
      //         variableName: 'depended_on',
      //         type: 'relIn',
      //         relParentNodeLabel: 'WorkFlows',
      //         relNodeLabel: 'WorkFlow',
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypeRelationPropertyNode27TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'sla',
      //         variableName: 'sla',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Task',
      //         relNodeLabel: 'Sla',
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypeRelationPropertyNode28TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'alt sla',
      //         variableName: 'subSla',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Task',
      //         relNodeLabel: 'SubSla',
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypeRelationPropertyNode3TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'öncelik',
      //         variableName: 'priority',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Classification',
      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypeRelationPropertyNode3TR_classification = await this.neo4jService.findByLabelAndFilters(
      //       [Neo4jLabelEnum.PRIORITY + '_tr'],
      //       { isDeleted:false, isCanceled:false, realm },
      //       [],
      //     );
      //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //       taskTypeRelationPropertyNode3TR.identity.low,
      //       taskTypeRelationPropertyNode3TR.labels,
      //       { isDeleted:false, isCanceled:false },
      //       taskTypeRelationPropertyNode3TR_classification[0].get('n').identity.low,
      //       taskTypeRelationPropertyNode3TR_classification[0].get('n').labels,
      //       { isDeleted:false, isCanceled:false },
      //       RelationName.CLASSIFIED_BY,
      //       { isDeleted:false, isCanceled:false },
      //       RelationDirection.RIGHT,
      //     );

      //     const taskTypeRelationPropertyNode41TR= await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'ek hizmet istek türü',
      //         variableName: 'additionalSupportRequestType',
      //         type: 'relIn',
      //         relParentNodeLabel: 'Classification',
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //           const additionalSupportTaskRequestTypeNodeTR = await this.neo4jService.findByLabelAndFilters(
      //       ['AdditionalSupportRequestType_tr'],
      //       { isDeleted:false, isCanceled:false, realm },
      //       [],
      //     );

      //     await this.neo4jService.addRelations(
      //       additionalSupportTaskRequestTypeNodeTR[0].get('n').identity.low,
      //       classification[0].get('n').identity.low,
      //     );

      //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //       taskTypeRelationPropertyNode41TR.identity.low,
      //       [],
      //       { isDeleted:false, isCanceled:false },
      //       additionalSupportTaskRequestTypeNodeTR[0].get('n').identity.low,
      //       [],
      //       { isDeleted:false, isCanceled:false },
      //       RelationName.CLASSIFIED_BY,
      //       { isDeleted:false, isCanceled:false },
      //       RelationDirection.RIGHT,
      //     );

      //     const taskTypeRelationPropertyNode15TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'taskın türetildiği task',
      //         variableName: 'originiatedBy',
      //         type: 'relIn',
      //         relParentNodeLabel: 'WorkSpaces',
      //         relNodeLabel: 'Task',
      //         uniqueRel: true,
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode22TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode35TR.identity.low, taskTypeNode1TR.identity.low);

      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode24TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode25TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode26TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode14TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode27TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode28TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode3TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode41TR.identity.low, taskTypeNode1TR.identity.low);
      //     await this.neo4jService.addRelations(taskTypeRelationPropertyNode15TR.identity.low, taskTypeNode1TR.identity.low);

      //     /// relation properties (in other databases)
      //     const taskTypeOtherRelationPropertyNode1TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'taskı oluşturan',
      //         variableName: 'createdBy',
      //         type: 'relOut',
      //         multiLabel: false,
      //         uniqueRel: true,
      //         foreignUrl: 'USER_URL',
      //         urlType: 'GET',
      //         relParentNodeLabel: 'UserMain', //yeni
      //         relNodeLabel: 'User', //yeni
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypeOtherRelationPropertyNode4TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'kullanılan sarf malzemesi',
      //         variableName: 'usedResourcesOf',
      //         type: 'relOut',
      //         foreignUrl: 'GET_RESOURCES_URL',
      //         multiLabel: false,
      //         urlType: 'GET',
      //         relProp: ['amount', 'hasApproved'],
      //         relatedNode: ['user'],
      //         uniqueRel: false,
      //         relParentNodeLabel: 'ResourceMain', //yeni
      //         relNodeLabel: 'Resource', //yeni
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypeOtherRelationPropertyNode5TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'taskın ilişkili olduğu mahal',
      //         variableName: 'requestedSpaces',
      //         type: 'relOut',
      //         foreignUrl: 'GET_STRUCTURE_URL',
      //         multiLabel: true,
      //         urlType: 'POST',
      //         kafkaEvent: 'createSpaceRelation',
      //         uniqueRel: true,
      //         relParentNodeLabel: 'FacilityStructureMain', //yeni
      //         relNodeLabel: 'Space', //yeni
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypeOtherRelationPropertyNode11TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'talep eden',
      //         variableName: 'requestedBy',
      //         type: 'relOut',
      //         foreignUrl: 'USER_URL',
      //         multiLabel: false,
      //         urlType: 'GET',
      //         uniqueRel: true,
      //         relParentNodeLabel: 'UserMain', //yeni
      //         relNodeLabel: 'User', //yeni
      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     const taskTypeOtherRelationPropertyNode13TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'eklenen resimler',
      //         variableName: 'attachedImages',
      //         type: 'relOut',
      //         foreignUrl: 'MINIO_URL',
      //         multiLabel: false,
      //         isFile: true,
      //         urlType: 'POST',
      //         uniqueRel: true

      //       },
      //       ['TaskTypeProperty'],
      //     );
      //     const taskTypeOtherRelationPropertyNode14TR = await this.neo4jService.createNode(
      //       {
      //         ...new TaskType(),
      //         language: 'tr',
      //         name: 'eklenen dokümanlar',
      //         variableName: 'attachedDocuments',
      //         type: 'relOut',
      //         foreignUrl: 'MINIO_URL',
      //         multiLabel: false,
      //         isFile: true,
      //         urlType: 'POST',
      //         uniqueRel: true

      //       },
      //       ['TaskTypeProperty'],
      //     );

      //     await this.neo4jService.addRelations(
      //       taskTypeOtherRelationPropertyNode1TR.identity.low,
      //       taskTypeNode1TR.identity.low,
      //     );
      //     await this.neo4jService.addRelations(
      //       taskTypeOtherRelationPropertyNode4TR.identity.low,
      //       taskTypeNode1TR.identity.low,
      //     );
      //     await this.neo4jService.addRelations(
      //       taskTypeOtherRelationPropertyNode5TR.identity.low,
      //       taskTypeNode1TR.identity.low,
      //     );

      //     await this.neo4jService.addRelations(
      //       taskTypeOtherRelationPropertyNode11TR.identity.low,
      //       taskTypeNode1TR.identity.low,
      //     );

      //     await this.neo4jService.addRelations(
      //       taskTypeOtherRelationPropertyNode13TR.identity.low,
      //       taskTypeNode1TR.identity.low,
      //     );
      //     await this.neo4jService.addRelations(
      //       taskTypeOtherRelationPropertyNode14TR.identity.low,
      //       taskTypeNode1TR.identity.low,
      //     );

      ////////////////////    ROOT CAUSE  ////////////////////////

      ///////////////////////////////////////////ROOT CAUSE ////////////////////////////////////////////////////////////

      //const {realm} = header;
      let realm = 'IFM';

      let rootClassTR = await this.neo4jService.findByLabelAndFilters(
        ['RootCause_tr'],
        { isDeleted: false, isCanceled: false, realm, language: 'tr' },
        [],
      );
      let rootClassEN = await this.neo4jService.findByLabelAndFilters(
        ['RootCause_en'],
        { isDeleted: false, isCanceled: false, realm, language: 'en' },
        [],
      );

      const classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      //tr
      const taskRootCauseNodeTR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Kök neden',
          realm: realm,
          isActive: true,
          language: 'tr',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RootCause_tr'],
      );

      const taskRootCauseNodeEN = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Root cause',
          realm: realm,
          isActive: true,
          language: 'en',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['RootCause_en'],
      );

      await this.neo4jService.addRelations(taskRootCauseNodeTR.identity.low, classification[0].get('n').identity.low);
      await this.neo4jService.addRelations(taskRootCauseNodeEN.identity.low, classification[0].get('n').identity.low);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootClassEN[0].get('n').identity.low,
        rootClassEN[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        taskRootCauseNodeEN.identity.low,
        taskRootCauseNodeEN.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootClassTR[0].get('n').identity.low,
        rootClassTR[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        taskRootCauseNodeTR.identity.low,
        taskRootCauseNodeTR.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      ///////////////////////  ROOT CAUSE END ////////////////////

      return 'Success..!';
      //}

      //return 'Not Success..!';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createGecici(header) {
    const taskTypePropertyNode16TR = await this.neo4jService.createNode(
      {
        ...new TaskType(),
        language: 'tr',
        name: 'time zone',
        variableName: 'timeZone',
        type: 'prop',
      },
      ['TaskTypeProperty'],
    );
    const taskTypePropertyNode16EN = await this.neo4jService.createNode(
      {
        ...new TaskType(),
        language: 'en',
        name: 'time zone',
        variableName: 'timeZone',
        type: 'prop',
      },
      ['TaskTypeProperty'],
    );

    let typeTr = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.TASK_TYPE],
      { isDeleted: false, isCanceled: false, language: 'tr' },
      [],
    );
    let typeEn = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.TASK_TYPE],
      { isDeleted: false, isCanceled: false, language: 'en' },
      [],
    );
    for (let i = 0; i < typeTr.length; i++) {
      await this.neo4jService.addRelations(taskTypePropertyNode16TR.identity.low, typeTr[i].get('n').identity.low);
    }
    for (let i = 0; i < typeEn.length; i++) {
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, typeEn[i].get('n').identity.low);
    }

    return 'Success..!';
  }

  async rootCausesTr(header) {
    const realm = await this.configService.get('KEYCLOAK_REALM');
    header = { realm };

    // const classification = await this.neo4jService.findByLabelAndFilters(
    //   [Neo4jLabelEnum.CLASSIFICATION],
    //   { isDeleted:false, isCanceled:false, realm },
    //   [],
    // );

    const taskRootCauseNodeTR = await this.neo4jService.findByLabelAndFilters(['RootCause_tr'], {
      realm,
      isRoot: true,
      isCanceled: false,
      isDeleted: false,
    });

    // await this.neo4jService.addRelations(taskRootCauseNodeTR[0].get('n').identity.low, classification[0].get('n').identity.low);

    // Ana başlıkları oluşturma
    const rootCauseNode1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1',
        name: 'Diğer Ekipmanlar',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2',
        name: 'ASANSÖRLER',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3',
        name: 'KLİMALAR FCU/VRV',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4',
        name: 'TRAFOLAR',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5',
        name: 'CHİLLERLER',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6',
        name: 'KAZANLAR',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7',
        name: 'SOĞUTMA KULELERİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8',
        name: 'HÜCRELER',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9',
        name: 'SEPAM RÖLELER',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10',
        name: 'YÜRÜYEN MERDİVENLER',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11',
        name: 'UPSLER ( PANOLARI DEĞİL)',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12',
        name: 'YANGIN POMPALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13',
        name: 'VRV DIŞ ÜNİTELER',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14',
        name: 'KLİMA SANTRALLERİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode1TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode2TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode3TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode4TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode5TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode6TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode7TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode8TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode9TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode10TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode11TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode12TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode13TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode14TR.identity.low, taskRootCauseNodeTR[0].get('n').identity.low);

    // Alt başlıkları oluşturma

    const rootCauseNode1_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_1',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode1_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_2',
        name: 'ŞALT EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode1_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_3',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode1_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_4',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode1_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_5',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode1_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_6',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode1_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_7',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode1_1TR.identity.low, rootCauseNode1TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_2TR.identity.low, rootCauseNode1TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_3TR.identity.low, rootCauseNode1TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_4TR.identity.low, rootCauseNode1TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_5TR.identity.low, rootCauseNode1TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_6TR.identity.low, rootCauseNode1TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_7TR.identity.low, rootCauseNode1TR.identity.low);

    // ASANSÖRLER alt başlıkları
    const rootCauseNode2_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_1',
        name: 'KAT SEVİYE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_2',
        name: 'KAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_3',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_4',
        name: 'ENERJİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_5',
        name: 'RÖLE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_6',
        name: 'SWİTCH ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_7',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_8',
        name: 'FREN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_9',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_10',
        name: 'ŞALT EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_11',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_12',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_13',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_14',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode2_15TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_15',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode2_1TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_2TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_3TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_4TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_5TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_6TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_7TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_8TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_9TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_10TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_11TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_12TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_13TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_14TR.identity.low, rootCauseNode2TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_15TR.identity.low, rootCauseNode2TR.identity.low);

    // KLİMALAR FCU/VRV alt başlıkları
    const rootCauseNode3_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_1',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_2',
        name: 'ENERJİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_3',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_4',
        name: 'SWİTCH ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_5',
        name: 'POMPA/MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_6',
        name: 'MOTORLU VANA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_7',
        name: 'FİLTRE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_8',
        name: 'TERMOSTAT ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_9',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_10',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );
    const rootCauseNode3_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_11',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode3_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_12',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode3_1TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_2TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_3TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_4TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_5TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_6TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_7TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_8TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_9TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_10TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_11TR.identity.low, rootCauseNode3TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_12TR.identity.low, rootCauseNode3TR.identity.low);

    // TRAFORAR alt başlıkları
    const rootCauseNode4_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_1',
        name: 'XLPE BAŞLIK ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_2',
        name: 'TOPRAKLAMA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_3',
        name: 'TRAFO DELİNME ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_4',
        name: 'SOĞUTMA FANI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_5',
        name: 'SICAKLIK SENSÖRÜ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_6',
        name: 'KORUMA SİSTEMİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_7',
        name: 'İKLİMLENDİRME ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_8',
        name: 'GÖSTERGE PANEL ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );
    const rootCauseNode4_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_9',
        name: 'RÖLE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_10',
        name: 'KADEME ( SARGI ) ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_11',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_12',
        name: 'EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_13',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_14',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_15TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_15',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_16TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_16',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode4_17TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_17',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode4_1TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_2TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_3TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_4TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_5TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_6TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_7TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_8TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_9TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_10TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_11TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_12TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_13TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_14TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_15TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_16TR.identity.low, rootCauseNode4TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_17TR.identity.low, rootCauseNode4TR.identity.low);

    // CHİLLERLER alt başlıkları
    const rootCauseNode5_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_1',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_2',
        name: 'ENERJİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_3',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_4',
        name: 'SWİTCH ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_5',
        name: 'POMPA/MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_6',
        name: 'AKIŞ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_7',
        name: 'KOMPRESÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_8',
        name: 'VANA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_9',
        name: 'EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_10',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_11',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_12',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_13',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode5_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_14',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode5_1TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_2TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_3TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_4TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_5TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_6TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_7TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_8TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_9TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_10TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_11TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_12TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_13TR.identity.low, rootCauseNode5TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_14TR.identity.low, rootCauseNode5TR.identity.low);

    // KAZANLAR alt başlıkları
    const rootCauseNode6_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_1',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_2',
        name: 'ENERJİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_3',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_4',
        name: 'SWİTCH ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_5',
        name: 'POMPA/MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_6',
        name: 'AYNA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_7',
        name: 'EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_8',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_9',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_10',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_11',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_12',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode6_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_13',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode6_1TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_2TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_3TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_4TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_5TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_6TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_7TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_8TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_9TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_10TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_11TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_12TR.identity.low, rootCauseNode6TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_13TR.identity.low, rootCauseNode6TR.identity.low);

    // SOĞUTMA KULELERİ alt başlıkları
    const rootCauseNode7_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_1',
        name: 'FAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_2',
        name: 'MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_3',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_4',
        name: 'DAMLA TUTUCU ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_5',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_6',
        name: 'ISITICI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_7',
        name: 'SÜRÜCÜ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_8',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_9',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_10',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_11',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode7_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_12',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode7_1TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_2TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_3TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_4TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_5TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_6TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_7TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_8TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_9TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_10TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_11TR.identity.low, rootCauseNode7TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_12TR.identity.low, rootCauseNode7TR.identity.low);

    // HÜCRELER alt başlıkları
    const rootCauseNode8_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_1',
        name: 'YÖNLÜ TOPRAK ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_2',
        name: 'AÇMA - KURMA BOBİNİ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_3',
        name: 'AYIRICI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_4',
        name: 'KESİCİ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_5',
        name: 'SİGORTA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_6',
        name: 'REDRESÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_7',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_8',
        name: 'RÖLE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_9',
        name: 'TOPRAKLAMA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_10',
        name: 'AKIM-GERİLİM TRAFOSU ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_11',
        name: 'MEKANİK AKSAM ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_12',
        name: 'HÜCRE ŞALT EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_13',
        name: 'SIKILIK-GEVŞEKLİK ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_14',
        name: 'XLPE KABLO ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_15TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_15',
        name: 'İZOLATÖR ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_16TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_16',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_17TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_17',
        name: 'EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_18TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_18',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_19TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_19',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_20TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_20',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_21TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_21',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode8_22TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_22',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode8_1TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_2TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_3TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_4TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_5TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_6TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_7TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_8TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_9TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_10TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_11TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_12TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_13TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_14TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_15TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_16TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_17TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_18TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_19TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_20TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_21TR.identity.low, rootCauseNode8TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_22TR.identity.low, rootCauseNode8TR.identity.low);

    // SEPAM RÖLELER alt başlıkları
    const rootCauseNode9_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_1',
        name: 'BAĞIL SENSÖR ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_2',
        name: 'BAĞIL KONUM ALGILAYICI ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_3',
        name: 'RÖLE INPUT PORT ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_4',
        name: 'ROLE OUTPUT PORT ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_5',
        name: 'ALT YAPI ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_6',
        name: 'BESLEME KAYNAĞI ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_7',
        name: 'ELEKTRONİK KART ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_8',
        name: 'PROGRAM ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_9',
        name: 'KAYIT ARIZALARI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_10',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_11',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_12',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_13',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode9_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_14',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode9_1TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_2TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_3TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_4TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_5TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_6TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_7TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_8TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_9TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_10TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_11TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_12TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_13TR.identity.low, rootCauseNode9TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_14TR.identity.low, rootCauseNode9TR.identity.low);

    // YÜRÜYEN MERDİVENLER alt başlıkları
    const rootCauseNode10_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_1',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_2',
        name: 'ENERJİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_3',
        name: 'RÖLE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_4',
        name: 'SWİTCH ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_5',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_6',
        name: 'FREN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_7',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_8',
        name: 'EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_9',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_10',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_11',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode10_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_12',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );
    const rootCauseNode10_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_13',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode10_1TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_2TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_3TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_4TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_5TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_6TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_7TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_8TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_9TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_10TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_11TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_12TR.identity.low, rootCauseNode10TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_13TR.identity.low, rootCauseNode10TR.identity.low);

    // UPSLER ( PANOLARI DEĞİL) alt başlıkları
    const rootCauseNode11_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_1',
        name: 'AKÜ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_2',
        name: 'İNVERTÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_3',
        name: 'FAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_4',
        name: 'KAYNAK ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_5',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_6',
        name: 'KONTROL EKRANI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_7',
        name: 'BY-PASS ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_8',
        name: 'DOĞRULTUCU ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_9',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_10',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_11',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_12',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode11_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_13',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );
    const rootCauseNode11_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_14',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode11_1TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_2TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_3TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_4TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_5TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_6TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_7TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_8TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_9TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_10TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_11TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_12TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_13TR.identity.low, rootCauseNode11TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_14TR.identity.low, rootCauseNode11TR.identity.low);

    // YANGIN POMPALARI alt başlıkları
    const rootCauseNode12_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_1',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode12_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_2',
        name: 'POMPA/MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode12_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_3',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode12_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_4',
        name: 'ŞALT EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode12_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_5',
        name: 'VANA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode12_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_6',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode12_1TR.identity.low, rootCauseNode12TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_2TR.identity.low, rootCauseNode12TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_3TR.identity.low, rootCauseNode12TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_4TR.identity.low, rootCauseNode12TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_5TR.identity.low, rootCauseNode12TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_6TR.identity.low, rootCauseNode12TR.identity.low);

    // VRV DIŞ ÜNİTELER alt başlıkları
    const rootCauseNode13_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_1',
        name: 'KONTROL KARTI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_2',
        name: 'ENERJİ ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_3',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_4',
        name: 'SWİTCH ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_5',
        name: 'POMPA/MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_6',
        name: 'AKIŞ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_7',
        name: 'KOMPRESÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_8',
        name: 'EKİPMAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_9',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_10',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_11',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode13_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_12',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode13_1TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_2TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_3TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_4TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_5TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_6TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_7TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_8TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_9TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_10TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_11TR.identity.low, rootCauseNode13TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_12TR.identity.low, rootCauseNode13TR.identity.low);

    // KLİMA SANTRALLERİ alt başlıkları
    const rootCauseNode14_1TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_1',
        name: 'MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_2TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_2',
        name: 'ASPIRATÖR MOTOR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_3TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_3',
        name: 'FAN ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );
    const rootCauseNode14_4TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_4',
        name: 'FREKANS DÖNÜŞTÜRÜCÜ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_5TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_5',
        name: 'SENSÖR ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_6TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_6',
        name: 'DAMPER ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_7TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_7',
        name: 'FİLTRE ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_8TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_8',
        name: 'DRENAJ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_9TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_9',
        name: 'ALT YAPI ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_10TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_10',
        name: 'MOTORLU VANA ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_11TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_11',
        name: 'NEMLENDİRİCİ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_12TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_12',
        name: 'CİHAZ ARIZASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_13TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_13',
        name: 'KULLANICI HATASI',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_14TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_14',
        name: 'VANDALİZM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_15TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_15',
        name: 'KULLANIM BİLGİ EKSİKLİĞİ',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_16TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_16',
        name: 'GEÇERSİZ BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    const rootCauseNode14_17TR = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_17',
        name: 'GENEL BİLDİRİM',
        language: 'tr',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode14_1TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_2TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_3TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_4TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_5TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_6TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_7TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_8TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_9TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_10TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_11TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_12TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_13TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_14TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_15TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_16TR.identity.low, rootCauseNode14TR.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_17TR.identity.low, rootCauseNode14TR.identity.low);
  }

  async rootCausesEn(header) {
    const realm = await this.configService.get('KEYCLOAK_REALM');
    header = { realm };

    // const classification = await this.neo4jService.findByLabelAndFilters(
    //   [Neo4jLabelEnum.CLASSIFICATION],
    //   { isDeleted:false, isCanceled:false, realm },
    //   [],
    // );

    const taskRootCauseNodeEN = await this.neo4jService.findByLabelAndFilters(['RootCause_en'], {
      realm,
      isRoot: true,
      isCanceled: false,
    });

    // await this.neo4jService.addRelations(taskRootCauseNodeEN[0].get('n').identity.low, classification[0].get('n').identity.low);

    const rootCauseNode1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1',
        name: 'Other Equipments',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2',
        name: 'ELEVATORS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3',
        name: 'AIR CONDITIONER FCU/VRV',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4',
        name: 'TRANSFORMERS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5',
        name: 'CHILLERS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6',
        name: 'BOILER',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7',
        name: 'COOLING TOWER',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8',
        name: 'SWITCHGEARS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9',
        name: 'SEPAM RELAYS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10',
        name: 'ESCALATORS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11',
        name: 'UPS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12',
        name: 'FIRE PUMPS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13',
        name: 'VRV OUTDOOR UNIT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14',
        name: 'AIR HANDLING UNIT',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode1EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode2EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode3EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode4EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode5EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode6EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode7EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode8EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode9EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode10EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode11EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode12EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode13EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);
    await this.neo4jService.addRelations(rootCauseNode14EN.identity.low, taskRootCauseNodeEN[0].get('n').identity.low);

    // Other Equipments alt başlıkları
    const rootCauseNode1_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_1',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode1_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_2',
        name: 'SUB-EQUIPMENT MALFUNCTION',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode1_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_3',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode1_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_4',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode1_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_5',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode1_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_6',
        name: 'INVALID NOTIFICATION',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode1_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause1_7',
        name: 'GENERAL NOTIFICATION',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode1_1EN.identity.low, rootCauseNode1EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_2EN.identity.low, rootCauseNode1EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_3EN.identity.low, rootCauseNode1EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_4EN.identity.low, rootCauseNode1EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_5EN.identity.low, rootCauseNode1EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_6EN.identity.low, rootCauseNode1EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode1_7EN.identity.low, rootCauseNode1EN.identity.low);

    // ELEVATORS alt başlıkları
    const rootCauseNode2_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_1',
        name: 'FLOOR LEVEL FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_2',
        name: 'GENERAL DOOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_3',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_4',
        name: 'POWER INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_5',
        name: 'RELAY FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_6',
        name: 'SWITCH FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_7',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_8',
        name: 'BRAKE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_9',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_10',
        name: 'SUB-EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_11',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_12',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_13',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_14',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode2_15EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause2_15',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode2_1EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_2EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_3EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_4EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_5EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_6EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_7EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_8EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_9EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_10EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_11EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_12EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_13EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_14EN.identity.low, rootCauseNode2EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode2_15EN.identity.low, rootCauseNode2EN.identity.low);

    // AIR CONDITIONER FCU/VRV alt başlıkları
    const rootCauseNode3_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_1',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_2',
        name: 'POWER INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_3',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_4',
        name: 'SWITCH FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_5',
        name: 'PUMP/MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_6',
        name: 'MOTORISED VALVE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_7',
        name: 'FILTER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_8',
        name: 'THERMOSTAT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_9',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_10',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_11',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode3_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause3_12',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode3_1EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_2EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_3EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_4EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_5EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_6EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_7EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_8EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_9EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_10EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_11EN.identity.low, rootCauseNode3EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode3_12EN.identity.low, rootCauseNode3EN.identity.low);

    // TRANSFORMERS alt başlıkları
    const rootCauseNode4_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_1',
        name: 'XLPE INSULATION FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_2',
        name: 'GROUNDING FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_3',
        name: 'TRANSFORMER PUNCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_4',
        name: 'COOLING FAN FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_5',
        name: 'TEMPERATURE SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_6',
        name: 'PROTECTION SYSTEM INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_7',
        name: 'AIR CONDITIONING FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_8',
        name: 'INDICATOR PANEL FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_9',
        name: 'RELAY FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_10',
        name: 'WINDING (PHASE) FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_11',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_12',
        name: 'EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_13',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_14',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_15EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_15',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_16EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_16',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode4_17EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause4_17',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode4_1EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_2EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_3EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_4EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_5EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_6EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_7EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_8EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_9EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_10EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_11EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_12EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_13EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_14EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_15EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_16EN.identity.low, rootCauseNode4EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode4_17EN.identity.low, rootCauseNode4EN.identity.low);

    // CHILLERS alt başlıkları
    const rootCauseNode5_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_1',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_2',
        name: 'POWER INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_3',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_4',
        name: 'SWITCH FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_5',
        name: 'PUMP/MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_6',
        name: 'FLOW FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_7',
        name: 'COMPRESSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_8',
        name: 'VALVE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_9',
        name: 'EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_10',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_11',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_12',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_13',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode5_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause5_14',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode5_1EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_2EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_3EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_4EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_5EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_6EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_7EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_8EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_9EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_10EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_11EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_12EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_13EN.identity.low, rootCauseNode5EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode5_14EN.identity.low, rootCauseNode5EN.identity.low);

    // BOILER alt başlıkları
    const rootCauseNode6_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_1',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_2',
        name: 'POWER INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_3',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_4',
        name: 'SWITCH FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_5',
        name: 'PUMP/MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_6',
        name: 'BOILER SIGHT GLASS FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_7',
        name: 'EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_8',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_9',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_10',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_11',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_12',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode6_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause6_13',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode6_1EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_2EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_3EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_4EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_5EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_6EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_7EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_8EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_9EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_10EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_11EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_12EN.identity.low, rootCauseNode6EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode6_13EN.identity.low, rootCauseNode6EN.identity.low);

    // COOLING TOWER alt başlıkları
    const rootCauseNode7_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_1',
        name: 'FAN FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_2',
        name: 'MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_3',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_4',
        name: 'DROPLET COLLECTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_5',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_6',
        name: 'HEATING ELEMENTS / RESISTANCE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_7',
        name: 'FREKANS CONVERTER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_8',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_9',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_10',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_11',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode7_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause7_12',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode7_1EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_2EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_3EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_4EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_5EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_6EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_7EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_8EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_9EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_10EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_11EN.identity.low, rootCauseNode7EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode7_12EN.identity.low, rootCauseNode7EN.identity.low);

    // SWITCHGEARS alt başlıkları
    const rootCauseNode8_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_1',
        name: 'DIRECTIONAL GROUND FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_2',
        name: 'TRIP-COIL FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_3',
        name: 'DISCONNECTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_4',
        name: 'CIRCUIT BREAKER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_5',
        name: 'FUSE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_6',
        name: 'RECTIFIER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_7',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_8',
        name: 'RELAY FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_9',
        name: 'GROUNDING FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_10',
        name: 'CURRENT-VOLTAGE TRANSFORMER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_11',
        name: 'MECHANICAL COMPONENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_12',
        name: 'CELL SWITCHGEAR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_13',
        name: 'TIGHTNESS-LOOSENESS FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_14',
        name: 'XLPE CABLE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_15EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_15',
        name: 'INSULATOR FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_16EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_16',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_17EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_17',
        name: 'EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_18EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_18',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_19EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_19',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_20EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_20',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_21EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_21',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode8_22EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause8_22',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode8_1EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_2EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_3EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_4EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_5EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_6EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_7EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_8EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_9EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_10EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_11EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_12EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_13EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_14EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_15EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_16EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_17EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_18EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_19EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_20EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_21EN.identity.low, rootCauseNode8EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode8_22EN.identity.low, rootCauseNode8EN.identity.low);

    // SEPAM RELAYS alt başlıkları
    const rootCauseNode9_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_1',
        name: 'RELATIVE SENSOR FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_2',
        name: 'RELATIVE POSITION SENSOR FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_3',
        name: 'RELAY INPUT PORT FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_4',
        name: 'RELAY OUTPUT PORT FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_5',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_6',
        name: 'POWER SUPPLY FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_7',
        name: 'ELECTRONIC CARD FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_8',
        name: 'PROGRAMMING FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_9',
        name: 'RECORDING FAULTS',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_10',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_11',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_12',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_13',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode9_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause9_14',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode9_1EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_2EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_3EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_4EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_5EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_6EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_7EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_8EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_9EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_10EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_11EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_12EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_13EN.identity.low, rootCauseNode9EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode9_14EN.identity.low, rootCauseNode9EN.identity.low);

    // ESCALATORS alt başlıkları
    const rootCauseNode10_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_1',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_2',
        name: 'POWER INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_3',
        name: 'RELAY FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_4',
        name: 'SWITCH FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_5',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_6',
        name: 'BRAKE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_7',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_8',
        name: 'EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_9',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_10',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_11',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_12',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode10_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause10_13',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode10_1EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_2EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_3EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_4EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_5EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_6EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_7EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_8EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_9EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_10EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_11EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_12EN.identity.low, rootCauseNode10EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode10_13EN.identity.low, rootCauseNode10EN.identity.low);

    // UPS alt başlıkları
    const rootCauseNode11_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_1',
        name: 'BATTERY FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_2',
        name: 'INVERTER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_3',
        name: 'FAN FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_4',
        name: 'SOURCE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_5',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_6',
        name: 'CONTROL SCREEN FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_7',
        name: 'BYPASS FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_8',
        name: 'RECTIFIER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_9',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_10',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_11',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_12',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_13',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode11_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause11_14',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode11_1EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_2EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_3EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_4EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_5EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_6EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_7EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_8EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_9EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_10EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_11EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_12EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_13EN.identity.low, rootCauseNode11EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode11_14EN.identity.low, rootCauseNode11EN.identity.low);

    // FIRE PUMPS alt başlıkları
    const rootCauseNode12_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_1',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode12_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_2',
        name: 'PUMP/MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode12_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_3',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode12_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_4',
        name: 'SUB-EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode12_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_5',
        name: 'VALVE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode12_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause12_6',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode12_1EN.identity.low, rootCauseNode12EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_2EN.identity.low, rootCauseNode12EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_3EN.identity.low, rootCauseNode12EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_4EN.identity.low, rootCauseNode12EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_5EN.identity.low, rootCauseNode12EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode12_6EN.identity.low, rootCauseNode12EN.identity.low);

    // VRV OUTDOOR UNIT alt başlıkları
    const rootCauseNode13_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_1',
        name: 'CONTROL BOARD FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_2',
        name: 'POWER INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_3',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_4',
        name: 'SWITCH FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_5',
        name: 'PUMP/MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_6',
        name: 'FLOW FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_7',
        name: 'COMPRESSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_8',
        name: 'EQUIPMENT FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_9',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_10',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_11',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode13_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause13_12',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode13_1EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_2EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_3EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_4EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_5EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_6EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_7EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_8EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_9EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_10EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_11EN.identity.low, rootCauseNode13EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode13_12EN.identity.low, rootCauseNode13EN.identity.low);

    // AIR HANDLING UNIT alt başlıkları
    const rootCauseNode14_1EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_1',
        name: 'VENTILATOR MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_2EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_2',
        name: 'ASPIRATOR MOTOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_3EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_3',
        name: 'FAN FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_4EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_4',
        name: 'FREKANS CONVERTER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_5EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_5',
        name: 'SENSOR FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_6EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_6',
        name: 'DAMPER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_7EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_7',
        name: 'FILTER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_8EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_8',
        name: 'DRAINAGE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_9EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_9',
        name: 'INFRASTRUCTURE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_10EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_10',
        name: 'MOTORISED VALVE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_11EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_11',
        name: 'HUMIDIFIER FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_12EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_12',
        name: 'DEVICE FAULT',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_13EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_13',
        name: 'USER ERROR',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_14EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_14',
        name: 'VANDALISM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_15EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_15',
        name: 'USAGE INFORMATION DEFICIENCY',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_16EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_16',
        name: 'INVALID ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    const rootCauseNode14_17EN = await this.neo4jService.createNode(
      {
        ...new Classification(),
        code: 'RootCause14_17',
        name: 'GENERAL ALARM',
        language: 'en',
      },
      ['RootCause'],
    );

    await this.neo4jService.addRelations(rootCauseNode14_1EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_2EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_3EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_4EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_5EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_6EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_7EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_8EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_9EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_10EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_11EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_12EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_13EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_14EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_15EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_16EN.identity.low, rootCauseNode14EN.identity.low);
    await this.neo4jService.addRelations(rootCauseNode14_17EN.identity.low, rootCauseNode14EN.identity.low);
  }

 


  async createFacility(realm: string,facilityInfoKey:string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length > 0) {
        return 'realm must be uniq';
      }

      await this.httpService
        .get(`${process.env.STRUCTURE_URL}/${facilityInfoKey}`)
        .pipe(
          catchError(() => {
            throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
          }),
        )
        .pipe(map((response) => response.data));

      const facility = new FacilityOgm();
      facility.realm = realm;
      const regulations = new FacilityOgm();
      regulations.realm = realm;
      const classification = new FacilityOgm();
      classification.realm = realm;
      const workspaces = new FacilityOgm();
      workspaces.realm = realm;
      const features = new FacilityOgm();
      features.realm = realm;
      const projectTypes = new FacilityOgm();
      projectTypes.realm = realm;
      const workFlows = new FacilityOgm();
      workFlows.realm = realm;
      const cronJobs = new FacilityOgm();
      cronJobs.realm = realm;

      const checkLists = new FacilityOgm();
      checkLists.realm = realm;
      const checkItems = new FacilityOgm();
      checkItems.realm = realm;

      const realmCalendar = new FacilityOgm();
      realmCalendar.realm = realm;

      const slaCalendar = new FacilityOgm();
      slaCalendar.realm = realm;

      const slaMain = new FacilityOgm();
      slaMain.realm = realm;

      const decisionModelNotations = new FacilityOgm();
      decisionModelNotations.realm = realm;

      const users = new FacilityOgm();
      users.realm = realm;

      const contactMain = new FacilityOgm();
      contactMain.realm = realm;

      const warehouseMain = new FacilityOgm();
      warehouseMain.realm = realm;

      const assetMain = new FacilityOgm();
      assetMain.realm = realm;

      const facilityStructureMain = new FacilityOgm();
      facilityStructureMain.realm = realm;

      const organizationInfo = {
        name: realm,
      };
      const regulationsInfo = {
        name: realm + ' Regulations',
      };
      const classificationInfo = {
        name: realm + 'Classification',
      };

      const projectTypesInfo = {
        name: realm + 'ProjectTypes',
      };

      const workspacesInfo = {
        name: realm + 'Workspaces',
      };
      const featuresInfo = {
        name: realm + 'Features',
      };
      const workFlowsInfo = {
        name: realm + 'WorkFlows',
      };
      const cronJobsInfo = {
        name: realm + 'CronJobs',
      };
      const checkListsInfo = {
        name: realm + 'CheckLists',
      };
      const checkItemsInfo = {
        name: realm + 'ChecKItems',
      };
      const decisionModelNotationsInfo = {
        name: realm + 'DecisionModelNotations',
      };

      const usersInfo = {
        name: realm + 'Users',
      };

      const realmCalendarInfo = {
        name: realm + 'Calendar',
      };

      const slaCalendarInfo = {
        name: realm + 'slaCalendar',
      };

      const slaMainInfo = {
        name: realm + 'slaMain',
      };

      const contactMainInfo = {
        name: realm + 'contactMain',
      };

      const warehouseMainInfo = {
        name: realm + 'wareHouseMain',
      };

      const assetMainInfo = {
        name: realm + 'assetMain',
      };

      const facilityStructureMainInfo = {
        name: realm + 'facilityStructureMain',
      };

      const finalOrganizationObject = assignDtoPropToEntity(facility, organizationInfo);
      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalProjectTypesObject = assignDtoPropToEntity(projectTypes, projectTypesInfo);
      const finalRegulationsObject = assignDtoPropToEntity(regulations, regulationsInfo);
      const finalWorkspacesObject = assignDtoPropToEntity(workspaces, workspacesInfo);
      const finalFeaturesObject = assignDtoPropToEntity(features, featuresInfo);
      const finalWorkFlowsObject = assignDtoPropToEntity(workFlows, workFlowsInfo);
      const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
      const finalCheckListsObject = assignDtoPropToEntity(checkLists, checkListsInfo);
      const finalCheckItemsObject = assignDtoPropToEntity(checkItems, checkItemsInfo);
      const finalRealmCalendarObject = assignDtoPropToEntity(realmCalendar, realmCalendarInfo);
      const finalslaCalendarObject = assignDtoPropToEntity(slaCalendar, slaCalendarInfo);
      const finalDecisionModelNotationsObject = assignDtoPropToEntity(
        decisionModelNotations,
        decisionModelNotationsInfo,
      );
      const finalUsersObject = assignDtoPropToEntity(users, usersInfo);
      const finalSlaMainObject = assignDtoPropToEntity(slaMain, slaMainInfo);
      const finalContactMainObject = assignDtoPropToEntity(contactMain, contactMainInfo);
      const finalWarehouseMainObject = assignDtoPropToEntity(warehouseMain, warehouseMainInfo);
      const finalAssetMainObject = assignDtoPropToEntity(assetMain, assetMainInfo);
      const finalFacilityStructureMainObject = assignDtoPropToEntity(facilityStructureMain, facilityStructureMainInfo);
      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const projectTypesNode = await this.neo4jService.createNode(finalProjectTypesObject, [
        Neo4jLabelEnum.PROJECT_TYPES,
      ]);
      const workspacesNode = await this.neo4jService.createNode(finalWorkspacesObject, [Neo4jLabelEnum.WORK_SPACES]);
      const featuresNode = await this.neo4jService.createNode(finalFeaturesObject, [Neo4jLabelEnum.FEATURES]);
      const workFlowsNode = await this.neo4jService.createNode(finalWorkFlowsObject, [Neo4jLabelEnum.WORKFLOWS]);
      const checkListsNode = await this.neo4jService.createNode(finalCheckListsObject, [Neo4jLabelEnum.CHECKLISTS]);
      const checkItemsNode = await this.neo4jService.createNode(finalCheckItemsObject, [Neo4jLabelEnum.CHECKITEMS]);
      const regulationsNode = await this.neo4jService.createNode(finalRegulationsObject, [Neo4jLabelEnum.REGULATIONS]);
      const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, ['CronJobs']);
      const realmCalendarNode = await this.neo4jService.createNode(finalRealmCalendarObject, ['RealmCalendarMain']);
      const slaCalendarNode = await this.neo4jService.createNode(finalslaCalendarObject, ['SlaCalendarMain']);
      const decisionModelNotationsNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
        'DecisionModelNotations',
      ]);

      const usersNode = await this.neo4jService.createNode(finalUsersObject, ['Users']);

      const slaMainNode = await this.neo4jService.createNode(finalSlaMainObject, [Neo4jLabelEnum.SLA_MAIN]);

      const contactMainNode = await this.neo4jService.createNode(finalContactMainObject, [Neo4jLabelEnum.CONTACT_MAIN]);

      const warehouseMainNode = await this.neo4jService.createNode(finalWarehouseMainObject, [
        Neo4jLabelEnum.WAREHOUSE_MAIN,
      ]);

      const assetMainNode = await this.neo4jService.createNode(finalAssetMainObject, [Neo4jLabelEnum.ASSET_MAIN]);

      const facilityStructureMainNode = await this.neo4jService.createNode(finalFacilityStructureMainObject, [
        Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN,
      ]);

      //!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        slaMainNode.identity.low,
        slaMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        classificationNode.identity.low,
        classificationNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        regulationsNode.identity.low,
        regulationsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        workFlowsNode.identity.low,
        workFlowsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        projectTypesNode.identity.low,
        projectTypesNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        workspacesNode.identity.low,
        workspacesNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        featuresNode.identity.low,
        featuresNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        cronJobsNode.identity.low,
        cronJobsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        checkListsNode.identity.low,
        checkListsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        checkItemsNode.identity.low,
        checkItemsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        decisionModelNotationsNode.identity.low,
        decisionModelNotationsNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        usersNode.identity.low,
        usersNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        realmCalendarNode.identity.low,
        realmCalendarNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        slaCalendarNode.identity.low,
        slaCalendarNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        contactMainNode.identity.low,
        contactMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        warehouseMainNode.identity.low,
        warehouseMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        assetMainNode.identity.low,
        assetMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false, isCanceled: false },
        facilityStructureMainNode.identity.low,
        facilityStructureMainNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsOneLevel(
        ['Infra'],
        { realm: 'Signum' },
        [],
        {},
      );

      infraFirstLevelChildren.map(async (node) => {
        const replicableNodes = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          { isDeleted: false, isCanceled: false },
          [],
          { canCopied: true, isRoot: true },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        replicableNodes.forEach((element) => {
          console.log(element);
        });

        //target realm node(Classification,Types)
        const targetRealmNode = await this.neo4jService.findByLabelAndFilters(node.get('children').labels, { realm });

        replicableNodes.map(async (replicableNode) => {
          console.log(replicableNode.get('children'));
          replicableNode.get('children').properties.realm = realm;
          const key = generateUuid();
          replicableNode.get('children').properties.key = key;
          const createdNodes = await this.neo4jService.createNode(
            replicableNode.get('children').properties,
            replicableNode.get('children').labels,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            targetRealmNode[0].get('n').identity.low,
            targetRealmNode[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            createdNodes.identity.low,
            createdNodes.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );

          const root = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm: 'Signum',
          });

          const targetRoot = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm,
          });

          await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
            root[0].get('n').identity.low,
            targetRoot[0].get('n').identity.low,
            'PARENT_OF',
          );

          const replicableNodesChilds = await this.neo4jService.findChildrensByLabelsAndFilters(
            createdNodes.labels,
            { realm, isDeleted: false, isCanceled: false },
            [],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            '',
          );

          if (replicableNodesChilds.length) {
            replicableNodesChilds.map(async (node) => {
              const key = generateUuid();

              // await this.neo4jService.updateByIdAndFilter(node.get('children').identity.low, {}, [], { key });
              await this.neo4jService.updateByIdAndFilter(
                node.get('children').identity.low,
                node.get('children').labels,
                { isDeleted: false, isCanceled: false },
                [],
                { key },
              );
            });
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async createEntegrationMainNodes(header) {
    try {
      console.log('createEntegrationMainNodes has been started');
      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT],
        { isDeleted: false, isCanceled: false, realm: 'IFM' },
        [],
      );
      console.log('createEntegrationMainNodes root->', root);

      const siemensMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Siemens Main Node',
          realm: 'IFM',
          canCopied: true,
          isRoot: true,
          isActive: true,
          key: generateUuid(),
        },
        ['SiemensMain'],
      );

      const yysMain = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Virtual Yys Main Node',
          realm: 'IFM',
          canCopied: true,
          isRoot: true,
          isActive: true,
          key: generateUuid(),
        },
        ['YysMain'],
      );

      await this.neo4jService.addRelations(siemensMain.identity.low, root[0].get('n').identity.low);
      await this.neo4jService.addRelations(yysMain.identity.low, root[0].get('n').identity.low);

      console.log('createEntegrationMainNodes has been finished');
    } catch (error) {
      console.log('createEntegrationMainNodes error', error);
      throw error;
    }
  }

  async createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels(header) {
    try {
      const { realm } = header;
      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ASSET_MAIN],
        { isDeleted: false, isCanceled: false, realm: 'IFM' },
        [],
      );

      const typeMainNode = await this.neo4jService.createNode(
        {
          canCopied: true,
          canDelete: false,
          isActive: true,
          isCanceled: false,
          isDeleted: false,
          isRoot: true,
          key: '149eca2a-51c6-47d1-af7c-5a61456e20783',
          name: 'Virtual Types Main Node',
          realm: 'IFM',
        },
        ['TypeMain'],
      );

      const systemMainNode = await this.neo4jService.createNode(
        {
          canCopied: true,
          canDelete: false,
          isActive: true,
          isCanceled: false,
          isDeleted: false,
          isRoot: true,
          key: '149eca2a-51c6-47d1-af7c-5a61456e20782',
          name: 'Virtual Systems Main Node',
          realm: 'IFM',
        },
        ['SystemMain'],
      );
      await this.neo4jService.addRelations(typeMainNode.identity.low, root[0].get('n').identity.low);
      await this.neo4jService.addRelations(systemMainNode.identity.low, root[0].get('n').identity.low);

      let cypher = `match(n:Languages)-[r:PARENT_OF]->(m:Ar) set r.isDeleted= true `;
      await this.neo4jService.write(cypher);
      cypher = `match(n:Tr) remove n:Lang set n:Lang;`;
      await this.neo4jService.write(cypher);
      cypher = `match(n:En) remove n:Lang set n:Lang;`;
      await this.neo4jService.write(cypher);
      cypher = `match(n:Ar) remove n:Lang set n:Lang;`;
      await this.neo4jService.write(cypher);

      return 'success';
    } catch (error) {
      console.log('createSystemAndTypeMainVirtualNodeContainersAndUpdateLanguageLabels error', error);
      throw error;
    }
  }
  async sequence(header) {
    try {
      const { realm } = header;

      // let cypher = `CREATE (s:TaskSequence {key:"taskSequence", value: 999, realm:"${realm}" })`;
      // await this.neo4jService.write(cypher);

      let cypher = `CREATE (s:IssueSequence {key:"issueSequence", value: 0, realm:"${realm}"})`;
      await this.neo4jService.write(cypher);

      cypher = `CREATE (s:FaultSequence {key:"faultSequence", value: 0, realm:"${realm}"})`;
      await this.neo4jService.write(cypher);

      cypher = `CREATE (s:SupportSequence {key:"supportSequence", value: 0, realm:"${realm}"})`;
      await this.neo4jService.write(cypher);

      cypher = `CREATE (s:MaterialRequestSequence {key:"materialRequestSequence", value: 0, realm:"${realm}"})`;
      await this.neo4jService.write(cypher);

      cypher = `CREATE (s:AdditionalSupportSequence {key:"additionalSupportSequence", value: 0, realm:"${realm}"})`;
      await this.neo4jService.write(cypher);

      cypher = `CREATE (s:MaintenanceSequence {key:"maintenanceSequence", value: 0, realm:"${realm}"})`;
      await this.neo4jService.write(cypher);

      // let tasks = await this.neo4jService.findByLabelAndFilters(
      //   ['Task'],
      //   { isDeleted: false, isCanceled: false},
      //   []
      // )
      // if (tasks.length > 0) {
      //   let taskNo = 1000;
      //   let taskCode = "";
      //   let taskCodeLast = "-1";
      //   for (let task in tasks) {
      //      if (tasks[task].get('n').labels?.includes('Issue')) {
      //       taskCodeLast = "-2";
      //      }
      //      else {
      //       taskCodeLast = "-1";
      //      }
      //      taskCode = taskNo.toString() + taskCodeLast;
      //      await this.neo4jService.updateByIdAndFilter(
      //       tasks[task].get('n').identity.low,
      //       tasks[task].get('n').labels,
      //       { isDeleted: false, isCanceled: false },
      //       [],
      //       { taskNo: taskNo, taskCode: taskCode }
      //      );
      //      taskNo =  taskNo + 1;
      // };
      // cypher = `match(n:Task) detach delete n`;
      // await this.neo4jService.write(cypher);

      // cypher = `match(n:Virtual) detach delete n`;
      // await this.neo4jService.write(cypher);

      // }
      return 'success';
    } catch (error) {
      console.log('sequence error', error);
      throw error;
    }
  }

  async createIssueTaskTypeAr(header) {
    try {
      const { realm, language } = header;

      const taskTypesRoot = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPES],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const taskTypesNodeAR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Task Types',
          realm: realm,
          isActive: true,
          language: 'ar',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['TaskType_ar'],
      );

      await this.neo4jService.addRelations(taskTypesNodeAR.identity.low, taskTypesRoot?.[0]?.get('n').identity.low);

      /// task type
      const taskTypeNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Issue',
          code: 'Issue001',
          name: 'Issue Task Type',
          language: 'ar',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1AR.identity.low, taskTypesNodeAR.identity.low);

      /// En properties
      const taskTypePropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode12AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'integration code',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'integration source',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'integration transaction id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode15AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'from integration',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'root cause description',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode18AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode18AR.identity.low, taskTypeNode1AR.identity.low);

      /// relation properties (in workorder database)
      const taskTypeRelationPropertyNode24AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3AR.identity.low,
        taskTypeRelationPropertyNode3AR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode10AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'request type',
          variableName: 'issueRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ISSUE_REQUEST_TYPE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10AR.identity.low,
        taskTypeRelationPropertyNode10AR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode27AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      // const taskTypeRelationPropertyNode40EN = await this.neo4jService.createNode(

      const taskTypeRelationPropertyNode42AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'root cause',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode42AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42AR.identity.low,
        taskTypeRelationPropertyNode42AR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode42AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode42AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode3AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode42AR.identity.low, taskTypeNode1AR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode11AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode5AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode52AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1AR.identity.low,
        taskTypeNode1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5AR.identity.low,
        taskTypeNode1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53AR.identity.low,
        taskTypeNode1AR.identity.low,
      );

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, code: 'Issue1' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'Issue1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Issue001', language: 'ar' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }

      return taskTypeOtherRelationPropertyNode53AR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createMaterialRequestTaskTypeAR(header) {
    try {
      const { realm, language } = header;

      const taskTypesNodeAR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type
      const taskTypeNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'MaterialRequest',
          code: 'MaterialRequest001',
          name: 'Material Request Task Type',
          language: 'ar',
        },
        ['TaskType'],
      );

      await this.neo4jService.addRelations(taskTypeNode1AR.identity.low, taskTypesNodeAR[0].get('n').identity.low);

      /// En properties
      const taskTypePropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode10AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'tag',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode10AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16AR.identity.low, taskTypeNode1AR.identity.low);

      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode10AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'request type',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUEST_TYPE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10AR.identity.low,
        taskTypeRelationPropertyNode10AR.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode15AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode24AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode25AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Note',
          relatedNode: ['user'],
          nodePropArray: ['noteDate'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode26AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode27AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypeRelationPropertyNode10AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode15AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode24AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode14AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode25AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode26AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode27AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode28AR.identity.low, taskTypeNode1AR.identity.low);
      await this.neo4jService.addRelations(taskTypeRelationPropertyNode29AR.identity.low, taskTypeNode1AR.identity.low);

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode15AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested spare of',
          variableName: 'requestedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode16AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'delivered spare of',
          variableName: 'deliveredSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode50AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested resource of',
          variableName: 'requestedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode51AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'delivered resource of',
          variableName: 'deliveredResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved', 'wareHouseId'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      // await this.neo4jService.addRelations(taskTypeOtherRelationPropertyNode3EN.identity.low,taskTypeNode1EN.identity.low);
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode15AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode16AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode50AR.identity.low,
        taskTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode51AR.identity.low,
        taskTypeNode1AR.identity.low,
      );

      const mainWorkFlows = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, code: 'MaterialRequest1' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlows.length > 0) {
        mainWorkFlows.forEach(async (item) => {
          if (item.get('children').properties.code == 'MaterialRequest1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'MaterialRequest001', language: 'ar' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }

      return taskTypeOtherRelationPropertyNode51AR;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createFaultAdditionalSupportMaintenanceSupportTaskTypeAR(header) {
    try {
      const { realm, language } = header;

      const taskTypesNodeAR = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.TASK_TYPE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      /// task type Fault
      const taskTypeNodeFaut1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Fault',
          code: 'Fault001',
          name: 'Fault Task Type',
          language: 'ar',
        },
        ['TaskType'],
      );
      await this.neo4jService.addRelations(taskTypeNodeFaut1AR.identity.low, taskTypesNodeAR[0].get('n').identity.low);

      /// task type Maintenance
      const taskTypeNodeMaintenance1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Maintenance',
          code: 'Maintenance001',
          name: 'Maintenance Task Type',
          language: 'ar',
        },
        ['TaskType'],
      );
      await this.neo4jService.addRelations(
        taskTypeNodeMaintenance1AR.identity.low,
        taskTypesNodeAR[0].get('n').identity.low,
      );

      /// task type Support
      const taskTypeNodeSupport1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'Support',
          code: 'Support001',
          name: 'Support Task Type',
          language: 'ar',
        },
        ['TaskType'],
      );
      await this.neo4jService.addRelations(
        taskTypeNodeSupport1AR.identity.low,
        taskTypesNodeAR[0].get('n').identity.low,
      );

      /// task type Additional Support
      const taskTypeNodeAdditionalSupport1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          type: 'AdditionalSupport',
          code: 'AdditionalSupport001',
          name: 'Additional Support Task Type',
          language: 'ar',
        },
        ['TaskType'],
      );
      await this.neo4jService.addRelations(
        taskTypeNodeAdditionalSupport1AR.identity.low,
        taskTypesNodeAR[0].get('n').identity.low,
      );

      /// Fault Ar properties
      const taskTypePropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode2EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'creation date',
          variableName: 'creationDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'last modified',
          variableName: 'lastModified',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode6EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'due date',
          variableName: 'dueDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode8EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'integration code',
          variableName: 'integrationCode',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'integration source',
          variableName: 'integrationSource',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'integration transaction id',
          variableName: 'integrationTransactionId',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const taskTypePropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'from integration',
          variableName: 'fromIntegration',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode16EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const taskTypePropertyNode17EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'root cause description',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(taskTypePropertyNode1EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode2EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode3EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode6EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode8EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode11EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode12EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode13EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode14EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode15EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode16EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(taskTypePropertyNode17EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      /// relation properties (in workorder database)

      const taskTypeRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode3AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode3EN.identity.low,
        taskTypeRelationPropertyNode3EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode3AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode3AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode10EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'request type',
          variableName: 'requestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode10AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUEST_TYPE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode10EN.identity.low,
        taskTypeRelationPropertyNode10EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode10AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode10AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode22EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'workorder category',
          variableName: 'woCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode22AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.WO_CATEGORY + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode22EN.identity.low,
        taskTypeRelationPropertyNode22EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode22AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode22AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode23EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested subject type',
          variableName: 'requestedSubjectType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode23AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.REQUESTED_SUBJECT_TYPE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode23EN.identity.low,
        taskTypeRelationPropertyNode23EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode23AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode23AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const taskTypeRelationPropertyNode18EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'cloned by',
          variableName: 'clonedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode24EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode25EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode26EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode15EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode27EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode28EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode29EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeRelationPropertyNode42EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'root cause',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeRelationPropertyNode42AR_classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.ROOT_CAUSE + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        taskTypeRelationPropertyNode42EN.identity.low,
        taskTypeRelationPropertyNode42EN.labels,
        { isDeleted: false, isCanceled: false },
        taskTypeRelationPropertyNode42AR_classification[0].get('n').identity.low,
        taskTypeRelationPropertyNode42AR_classification[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode3EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode10EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode22EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode23EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode18EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode24EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode25EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode26EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode14EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode15EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode27EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode28EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode29EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      // await this.neo4jService.addRelations(taskTypeRelationPropertyNode40EN.identity.low, taskTypeNodeFaut1AR.identity.low);
      await this.neo4jService.addRelations(
        taskTypeRelationPropertyNode42EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );

      /// relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode3EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'used spare of',
          variableName: 'usedSpareOf',
          type: 'relOut',
          foreignUrl: 'GET_SPARE_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'SpareMain', //yeni
          relNodeLabel: 'Spare', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode6_1EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested components',
          variableName: 'requestedComponents',
          type: 'relOut',
          foreignUrl: 'GET_COMPONENT_URL',
          multiLabel: false,
          urlType: 'GET',
          kafkaEvent: 'createComponentRelation',
          uniqueRel: true,
          relParentNodeLabel: 'ComponentMain', //yeni
          relNodeLabel: 'Component', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode12EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'last modified by',
          variableName: 'lastModifiedBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode52EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'siemens',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'SiemensMain', //yeni
          relNodeLabel: 'Siemens', //yeni
        },
        ['TaskTypeProperty'],
      );
      const taskTypeOtherRelationPropertyNode53EN = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'yys',
          variableName: 'referenceId',
          type: 'relOut',
          foreignUrl: 'WINTEGRATION_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'YysMain', //yeni
          relNodeLabel: 'Yys', //yeni
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode3EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode6_1EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode12EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode52EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode53EN.identity.low,
        taskTypeNodeFaut1AR.identity.low,
      );

      /// Support Ar properties
      const supporttaskTypeRelationPropertyNode22AR_classificationsupport =
        await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_ar'],
          { isDeleted: false, isCanceled: false, realm, language: 'ar' },
          [],
        );

      const supporttaskTypeRelationPropertyNode35AR_classificationsupport =
        await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.SUPPORT_TYPE + '_ar'],
          { isDeleted: false, isCanceled: false, realm, language: 'ar' },
          [],
        );

      /// Ar properties
      const supporttaskTypePropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypePropertyNode8AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const supporttaskTypePropertyNode16AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      taskTypeNodeSupport1AR;

      await this.neo4jService.addRelations(
        supporttaskTypePropertyNode1AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypePropertyNode8AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypePropertyNode16AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );

      // relin
      const supporttaskTypeRelationPropertyNode22AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'support wo category',
          variableName: 'supportWoCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        supporttaskTypeRelationPropertyNode22AR.identity.low,
        supporttaskTypeRelationPropertyNode22AR.labels,
        { isDeleted: false, isCanceled: false },
        supporttaskTypeRelationPropertyNode22AR_classificationsupport[0].get('n').identity.low,
        supporttaskTypeRelationPropertyNode22AR_classificationsupport[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const supporttaskTypeRelationPropertyNode3AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeRelationPropertyNode3AR_classificationsupport =
        await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.PRIORITY + '_ar'],
          { isDeleted: false, isCanceled: false, realm },
          [],
        );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        supporttaskTypeRelationPropertyNode3AR.identity.low,
        supporttaskTypeRelationPropertyNode3AR.labels,
        { isDeleted: false, isCanceled: false },
        supporttaskTypeRelationPropertyNode3AR_classificationsupport[0].get('n').identity.low,
        supporttaskTypeRelationPropertyNode3AR_classificationsupport[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const supporttaskTypeRelationPropertyNode35AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'support type',
          variableName: 'supportType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        supporttaskTypeRelationPropertyNode35AR.identity.low,
        supporttaskTypeRelationPropertyNode35AR.labels,
        { isDeleted: false, isCanceled: false },
        supporttaskTypeRelationPropertyNode35AR_classificationsupport[0].get('n').identity.low,
        supporttaskTypeRelationPropertyNode35AR_classificationsupport[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const supporttaskTypeRelationPropertyNode24AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const supporttaskTypeRelationPropertyNode25AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const supporttaskTypeRelationPropertyNode27AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const supporttaskTypeRelationPropertyNode28AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const supporttaskTypeRelationPropertyNode29AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode22AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode35AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode24AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode25AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode14AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode27AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode28AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode29AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeRelationPropertyNode3AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );

      //  / relation properties (in other databases)
      const supporttaskTypeOtherRelationPropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeOtherRelationPropertyNode4AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'used resource of',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeOtherRelationPropertyNode5AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeOtherRelationPropertyNode11AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeOtherRelationPropertyNode13AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const supporttaskTypeOtherRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        supporttaskTypeOtherRelationPropertyNode1AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        supporttaskTypeOtherRelationPropertyNode4AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeOtherRelationPropertyNode5AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        supporttaskTypeOtherRelationPropertyNode11AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        supporttaskTypeOtherRelationPropertyNode13AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        supporttaskTypeOtherRelationPropertyNode14AR.identity.low,
        taskTypeNodeSupport1AR.identity.low,
      );

      /// Additional Support Ar properties

      const addtaskTypeRelationPropertyNode22AR_classificationadditional =
        await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_ar'],
          { isDeleted: false, isCanceled: false, realm, language: 'ar' },
          [],
        );

      const addtaskTypeRelationPropertyNode35AR_classificationadditional =
        await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.SUPPORT_TYPE + '_ar'],
          { isDeleted: false, isCanceled: false, realm, language: 'ar' },
          [],
        );

      /// Ar properties
      const addtaskTypePropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'name',
          variableName: 'name',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypePropertyNode8AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'description',
          variableName: 'description',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypePropertyNode10AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'tag',
          variableName: 'tag',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypePropertyNode11AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'appointment date',
          variableName: 'appointmentDate',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypePropertyNode16AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'time zone',
          variableName: 'timeZone',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypePropertyNode17AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'root cause description',
          variableName: 'rootCauseDescription',
          type: 'prop',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        addtaskTypePropertyNode1AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypePropertyNode8AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypePropertyNode10AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypePropertyNode11AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypePropertyNode16AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypePropertyNode17AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );

      // relin
      const addtaskTypeRelationPropertyNode22AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'support wo category',
          variableName: 'supportWoCategory',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        addtaskTypeRelationPropertyNode22AR.identity.low,
        addtaskTypeRelationPropertyNode22AR.labels,
        { isDeleted: false, isCanceled: false },
        addtaskTypeRelationPropertyNode22AR_classificationadditional[0].get('n').identity.low,
        addtaskTypeRelationPropertyNode22AR_classificationadditional[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const addtaskTypeRelationPropertyNode35AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'support type',
          variableName: 'supportType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        addtaskTypeRelationPropertyNode35AR.identity.low,
        addtaskTypeRelationPropertyNode35AR.labels,
        { isDeleted: false, isCanceled: false },
        addtaskTypeRelationPropertyNode35AR_classificationadditional[0].get('n').identity.low,
        addtaskTypeRelationPropertyNode35AR_classificationadditional[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const addtaskTypeRelationPropertyNode24AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'templated by',
          variableName: 'templatedBy',
          type: 'relIn',
          relParentNodeLabel: 'TaskTypes',
          relNodeLabel: 'TaskType',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypeRelationPropertyNode25AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'note',
          variableName: 'note',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          nodePropArray: ['noteDate'],
          relatedNode: ['user'],
          relNodeLabel: 'Note',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypeRelationPropertyNode26AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'effort',
          variableName: 'effort',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Effort',
          nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
          relatedNode: ['user'],
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypeRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'depended on',
          variableName: 'depended_on',
          type: 'relIn',
          relParentNodeLabel: 'WorkFlows',
          relNodeLabel: 'WorkFlow',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypeRelationPropertyNode27AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sla',
          variableName: 'sla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'Sla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypeRelationPropertyNode28AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla',
          variableName: 'subSla',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypeRelationPropertyNode29AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'sub sla out',
          variableName: 'subSlaOut',
          type: 'relIn',
          relParentNodeLabel: 'Task',
          relNodeLabel: 'SubSla',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypeRelationPropertyNode3AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'priority',
          variableName: 'priority',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypeRelationPropertyNode3AR_classificationadditional = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.PRIORITY + '_ar'],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        addtaskTypeRelationPropertyNode3AR.identity.low,
        addtaskTypeRelationPropertyNode3AR.labels,
        { isDeleted: false, isCanceled: false },
        addtaskTypeRelationPropertyNode3AR_classificationadditional[0].get('n').identity.low,
        addtaskTypeRelationPropertyNode3AR_classificationadditional[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      //Task classification
      const classification = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, isCanceled: false, realm },
        [],
      );

      const addtaskTypeRelationPropertyNode41AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'additional support request type',
          variableName: 'additionalSupportRequestType',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
        },
        ['TaskTypeProperty'],
      );

      ////////////////////////// Additional Support Task için Request Type  (Classification)  ////////////////////////////////////////////

      const additionalSupportTaskRequestTypeNodeAR = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Request Type',
          realm: realm,
          isActive: true,
          language: 'ar',
          canCopied: true,
          isRoot: true,
          key: generateUuid(),
        },
        ['AdditionalSupportRequestType_ar'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNodeAR.identity.low,
        classification[0].get('n').identity.low,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        addtaskTypeRelationPropertyNode41AR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        additionalSupportTaskRequestTypeNodeAR.identity.low,
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const additionalSupportTaskRequestTypeNode1AR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_0',
          name: 'Cleaning',
          language: 'ar',
        },
        ['AdditionalSupportRequestType'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1AR.identity.low,
        additionalSupportTaskRequestTypeNodeAR.identity.low,
      );

      const additionalSupportTaskRequestTypeNode1_1AR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_1',
          name: 'Cleaning Request',
          language: 'ar',
        },
        ['AdditionalSupportRequestType'],
      );

      const additionalSupportTaskRequestTypeNode1_2AR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_2',
          name: 'Transport Request',
          language: 'ar',
        },
        ['AdditionalSupportRequestType'],
      );
      const additionalSupportTaskRequestTypeNode1_3AR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_3',
          name: 'Pile Up Request',
          language: 'ar',
        },
        ['AdditionalSupportRequestType'],
      );
      const additionalSupportTaskRequestTypeNode1_4AR = await this.neo4jService.createNode(
        {
          ...new Classification(),
          code: 'AdditionalSupport1_4',
          name: 'Other Requests',
          language: 'ar',
        },
        ['AdditionalSupportRequestType'],
      );

      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_1AR.identity.low,
        additionalSupportTaskRequestTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_2AR.identity.low,
        additionalSupportTaskRequestTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_3AR.identity.low,
        additionalSupportTaskRequestTypeNode1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        additionalSupportTaskRequestTypeNode1_4AR.identity.low,
        additionalSupportTaskRequestTypeNode1AR.identity.low,
      );

      /////////////////////////////////////////// ///////////////////////////////////////////////////////////////////////////////////////

      const addtaskTypeRelationPropertyNode15AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'originiated by',
          variableName: 'originiatedBy',
          type: 'relIn',
          relParentNodeLabel: 'WorkSpaces',
          relNodeLabel: 'Task',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const addtaskTypeRelationPropertyNode42AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'root cause',
          variableName: 'rootCause',
          type: 'relIn',
          relParentNodeLabel: 'Classification',
          uniqueRel: false,
        },
        ['TaskTypeProperty'],
      );
      const addtaskTypeRelationPropertyNode42AR_classificationadditional =
        await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.ROOT_CAUSE + '_ar'],
          { isDeleted: false, isCanceled: false, realm },
          [],
        );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        addtaskTypeRelationPropertyNode42AR.identity.low,
        addtaskTypeRelationPropertyNode42AR.labels,
        { isDeleted: false, isCanceled: false },
        addtaskTypeRelationPropertyNode42AR_classificationadditional[0].get('n').identity.low,
        addtaskTypeRelationPropertyNode42AR_classificationadditional[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode22AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode35AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode24AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode25AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode26AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode14AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode27AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode28AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode29AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode3AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode41AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode15AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        addtaskTypeRelationPropertyNode42AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );

      //  / relation properties (in other databases)
      const taskTypeOtherRelationPropertyNode1AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'created by',
          variableName: 'createdBy',
          type: 'relOut',
          multiLabel: false,
          uniqueRel: true,
          foreignUrl: 'USER_URL',
          urlType: 'GET',
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode4AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'used resource of',
          variableName: 'usedResourcesOf',
          type: 'relOut',
          foreignUrl: 'GET_RESOURCES_URL',
          multiLabel: false,
          urlType: 'GET',
          relProp: ['amount', 'hasApproved'],
          relatedNode: ['user'],
          uniqueRel: false,
          relParentNodeLabel: 'ResourceMain', //yeni
          relNodeLabel: 'Resource', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode5AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested spaces',
          variableName: 'requestedSpaces',
          type: 'relOut',
          foreignUrl: 'GET_STRUCTURE_URL',
          multiLabel: true,
          urlType: 'POST',
          kafkaEvent: 'createSpaceRelation',
          uniqueRel: true,
          relParentNodeLabel: 'FacilityStructureMain', //yeni
          relNodeLabel: 'Space', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode11AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'requested by',
          variableName: 'requestedBy',
          type: 'relOut',
          foreignUrl: 'USER_URL',
          multiLabel: false,
          urlType: 'GET',
          uniqueRel: true,
          relParentNodeLabel: 'UserMain', //yeni
          relNodeLabel: 'User', //yeni
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode13AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached images',
          variableName: 'attachedImages',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      const taskTypeOtherRelationPropertyNode14AR = await this.neo4jService.createNode(
        {
          ...new TaskType(),
          language: 'ar',
          name: 'attached documents',
          variableName: 'attachedDocuments',
          type: 'relOut',
          foreignUrl: 'MINIO_URL',
          multiLabel: false,
          isFile: true,
          urlType: 'POST',
          uniqueRel: true,
        },
        ['TaskTypeProperty'],
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode1AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode4AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode5AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode11AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );

      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode13AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );
      await this.neo4jService.addRelations(
        taskTypeOtherRelationPropertyNode14AR.identity.low,
        taskTypeNodeAdditionalSupport1AR.identity.low,
      );

      /// Maintenance Ar properties
      if ('a' == 'a') {
        /// Ar properties
        const taskTypePropertyNode1AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'name',
            variableName: 'name',
            type: 'prop',
          },
          ['TaskTypeProperty'],
        );

        const taskTypePropertyNode2AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'creation date',
            variableName: 'creationDate',
            type: 'prop',
          },
          ['TaskTypeProperty'],
        );
        const taskTypePropertyNode3AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'last modified',
            variableName: 'lastModified',
            type: 'prop',
          },
          ['TaskTypeProperty'],
        );

        const taskTypePropertyNode8AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'description',
            variableName: 'description',
            type: 'prop',
          },
          ['TaskTypeProperty'],
        );

        const taskTypePropertyNode16AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'time zone',
            variableName: 'timeZone',
            type: 'prop',
          },
          ['TaskTypeProperty'],
        );

        await this.neo4jService.addRelations(
          taskTypePropertyNode1AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypePropertyNode2AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypePropertyNode3AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );

        await this.neo4jService.addRelations(
          taskTypePropertyNode8AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypePropertyNode16AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );

        /// relation properties (in workorder database)
        const taskTypeRelationPropertyNode3AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'priority',
            variableName: 'priority',
            type: 'relIn',
            relParentNodeLabel: 'Classification',
          },
          ['TaskTypeProperty'],
        );

        const taskTypeRelationPropertyNode3AR_classificationmain = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.PRIORITY + '_ar'],
          { isDeleted: false, isCanceled: false, realm },
          [],
        );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          taskTypeRelationPropertyNode3AR.identity.low,
          taskTypeRelationPropertyNode3AR.labels,
          { isDeleted: false, isCanceled: false },
          taskTypeRelationPropertyNode3AR_classificationmain[0].get('n').identity.low,
          taskTypeRelationPropertyNode3AR_classificationmain[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.CLASSIFIED_BY,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );

        const taskTypeRelationPropertyNode22AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'workorder category',
            variableName: 'woCategory',
            type: 'relIn',
            relParentNodeLabel: 'Classification',
          },
          ['TaskTypeProperty'],
        );

        const taskTypeRelationPropertyNode22AR_classificationmain = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.WO_CATEGORY + '_ar'],
          { isDeleted: false, isCanceled: false, realm },
          [],
        );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          taskTypeRelationPropertyNode22AR.identity.low,
          taskTypeRelationPropertyNode22AR.labels,
          { isDeleted: false, isCanceled: false },
          taskTypeRelationPropertyNode22AR_classificationmain[0].get('n').identity.low,
          taskTypeRelationPropertyNode22AR_classificationmain[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.CLASSIFIED_BY,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );

        const taskTypeRelationPropertyNode24AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'templated by',
            variableName: 'templatedBy',
            type: 'relIn',
            relParentNodeLabel: 'TaskTypes',
            relNodeLabel: 'TaskType',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );
        const taskTypeRelationPropertyNode25AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'note',
            variableName: 'note',
            type: 'relIn',
            relParentNodeLabel: 'Task',
            nodePropArray: ['noteDate'],
            relatedNode: ['user'],
            relNodeLabel: 'Note',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );
        const taskTypeRelationPropertyNode26AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'effort',
            variableName: 'effort',
            type: 'relIn',
            relParentNodeLabel: 'Task',
            relNodeLabel: 'Effort',
            nodePropArray: ['startDate', 'endDate', 'effortDuration', 'effortType', 'description'],
            relatedNode: ['user'],
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );

        const taskTypeRelationPropertyNode14AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'depended on',
            variableName: 'depended_on',
            type: 'relIn',
            relParentNodeLabel: 'WorkFlows',
            relNodeLabel: 'WorkFlow',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );

        const taskTypeRelationPropertyNode27AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'sla',
            variableName: 'sla',
            type: 'relIn',
            relParentNodeLabel: 'Task',
            relNodeLabel: 'Sla',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );
        const taskTypeRelationPropertyNode28AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'sub sla',
            variableName: 'subSla',
            type: 'relIn',
            relParentNodeLabel: 'Task',
            relNodeLabel: 'SubSla',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );
        const taskTypeRelationPropertyNode29AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'sub sla out',
            variableName: 'subSlaOut',
            type: 'relIn',
            relParentNodeLabel: 'Task',
            relNodeLabel: 'SubSla',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );

        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode3AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode22AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode24AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode25AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode26AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode14AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode27AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode28AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeRelationPropertyNode29AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );

        //  / relation properties (in other databases)
        const taskTypeOtherRelationPropertyNode1AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'created by',
            variableName: 'createdBy',
            type: 'relOut',
            multiLabel: false,
            uniqueRel: true,
            foreignUrl: 'USER_URL',
            urlType: 'GET',
            relParentNodeLabel: 'UserMain', //yeni
            relNodeLabel: 'User', //yeni
          },
          ['TaskTypeProperty'],
        );

        const taskTypeOtherRelationPropertyNode3AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'used spare of',
            variableName: 'usedSpareOf',
            type: 'relOut',
            foreignUrl: 'GET_SPARE_URL',
            multiLabel: false,
            urlType: 'GET',
            relProp: ['amount', 'hasApproved'],
            relatedNode: ['user'],
            uniqueRel: false,
            relParentNodeLabel: 'SpareMain', //yeni
            relNodeLabel: 'Spare', //yeni
          },
          ['TaskTypeProperty'],
        );

        const taskTypeOtherRelationPropertyNode5AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'requested spaces',
            variableName: 'requestedSpaces',
            type: 'relOut',
            foreignUrl: 'GET_STRUCTURE_URL',
            multiLabel: true,
            urlType: 'POST',
            kafkaEvent: 'createSpaceRelation',
            uniqueRel: true,
            relParentNodeLabel: 'FacilityStructureMain', //yeni
            relNodeLabel: 'Space', //yeni
          },
          ['TaskTypeProperty'],
        );
        const taskTypeOtherRelationPropertyNode6_1AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'requested components',
            variableName: 'requestedComponents',
            type: 'relOut',
            foreignUrl: 'GET_COMPONART_URL',
            multiLabel: false,
            urlType: 'GET',
            kafkaEvent: 'createComponentRelation',
            uniqueRel: true,
            relParentNodeLabel: 'ComponentMain', //yeni
            relNodeLabel: 'Component', //yeni
          },
          ['TaskTypeProperty'],
        );

        const taskTypeOtherRelationPropertyNode11AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'requested by',
            variableName: 'requestedBy',
            type: 'relOut',
            foreignUrl: 'USER_URL',
            multiLabel: false,
            urlType: 'GET',
            uniqueRel: true,
            relParentNodeLabel: 'UserMain', //yeni
            relNodeLabel: 'User', //yeni
          },
          ['TaskTypeProperty'],
        );
        const taskTypeOtherRelationPropertyNode12AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'last modified by',
            variableName: 'lastModifiedBy',
            type: 'relOut',
            multiLabel: false,
            uniqueRel: false,
          },
          ['TaskTypeProperty'],
        );

        const taskTypeOtherRelationPropertyNode13AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'attached images',
            variableName: 'attachedImages',
            type: 'relOut',
            foreignUrl: 'MINIO_URL',
            multiLabel: false,
            isFile: true,
            urlType: 'POST',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );

        const taskTypeOtherRelationPropertyNode14AR = await this.neo4jService.createNode(
          {
            ...new TaskType(),
            language: 'ar',
            name: 'attached documents',
            variableName: 'attachedDocuments',
            type: 'relOut',
            foreignUrl: 'MINIO_URL',
            multiLabel: false,
            isFile: true,
            urlType: 'POST',
            uniqueRel: true,
          },
          ['TaskTypeProperty'],
        );

        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode1AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode3AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode5AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode6_1AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode11AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode12AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode13AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
        await this.neo4jService.addRelations(
          taskTypeOtherRelationPropertyNode14AR.identity.low,
          taskTypeNodeMaintenance1AR.identity.low,
        );
      }
      //////////////////  workflows of  fault, additional support, planned support and maintenance workflows
      const mainWorkFlowsFault = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, code: 'Fault1' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlowsFault.length > 0) {
        mainWorkFlowsFault.forEach(async (item) => {
          if (item.get('children').properties.code == 'Fault1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Fault001', language: 'ar' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }

      const mainWorkFlowsAdditionalSupport = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, code: 'AdditionalSupport1' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlowsAdditionalSupport.length > 0) {
        mainWorkFlowsAdditionalSupport.forEach(async (item) => {
          if (item.get('children').properties.code == 'AdditionalSupport1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'AdditionalSupport001', language: 'ar' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }

      const mainWorkFlowsSupport = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, code: 'Support1' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlowsSupport.length > 0) {
        mainWorkFlowsSupport.forEach(async (item) => {
          if (item.get('children').properties.code == 'Support1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Support001', language: 'ar' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }

      const mainWorkFlowsMaintenance = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, code: 'Maintenance1' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (mainWorkFlowsMaintenance.length > 0) {
        mainWorkFlowsMaintenance.forEach(async (item) => {
          if (item.get('children').properties.code == 'Maintenance1') {
            const taskTemplate = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TASK_TYPES],
              { isDeleted: false, isCanceled: false, realm },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false, code: 'Maintenance001', language: 'ar' },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );
            if (taskTemplate?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskTemplate[0].get('children').identity.low,
                taskTemplate[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                item.get('children').identity.low,
                item.get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskTemplateType: taskTemplate[0].get('children').properties.type,
                },
                RelationDirection.RIGHT,
              );
            }
          }
        });
      }

      return 'success';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createAllNodesForIssueAndMaterialAR(header) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      header = { realm };
      await this.createIssueTaskTypeAr(header);
      await this.createMaterialRequestTaskTypeAR(header);
    } catch (error) {
      throw error;
    }
  }
  async createAllNodesForOtherTaskTypeAR(header) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      header = { realm };

      await this.createFaultAdditionalSupportMaintenanceSupportTaskTypeAR(header);
    } catch (error) {
      throw error;
    }
  }






////////////////////////////  ARAPÇA klasifikasyonlar //////////////////////////////////777
async arabicClassifications(header) {
  const realm = await this.configService.get('KEYCLOAK_REALM');
  header = { realm };

  const classification = await this.neo4jService.findByLabelAndFilters(
    [Neo4jLabelEnum.CLASSIFICATION],
    { isDeleted:false, isCanceled:false, realm },
    [],
  );

  const taskRootCauseNodeEN = await this.neo4jService.createNode(
    {
      canDelete: false,
      isDeleted: false,
      isCanceled: false,
      name: 'Root cause',
      realm: realm,
      isActive: true,
      language: 'ar',
      canCopied: true,
      isRoot: true,
      key: generateUuid(),
    },
    ['RootCause_ar'],
  );
  

   await this.neo4jService.addRelations(taskRootCauseNodeEN.identity.low, classification[0].get('n').identity.low);

  const rootCauseNode1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1',
      name: 'Other Equipments',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2',
      name: 'ELEVATORS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3',
      name: 'AIR CONDITIONER FCU/VRV',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4',
      name: 'TRANSFORMERS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5',
      name: 'CHILLERS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6',
      name: 'BOILER',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7',
      name: 'COOLING TOWER',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8',
      name: 'SWITCHGEARS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9',
      name: 'SEPAM RELAYS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10',
      name: 'ESCALATORS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11',
      name: 'UPS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12',
      name: 'FIRE PUMPS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13',
      name: 'VRV OUTDOOR UNIT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14',
      name: 'AIR HANDLING UNIT',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode1EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode12EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13EN.identity.low, taskRootCauseNodeEN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14EN.identity.low, taskRootCauseNodeEN.identity.low);

  // Other Equipments alt başlıkları
  const rootCauseNode1_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_1',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode1_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_2',
      name: 'SUB-EQUIPMENT MALFUNCTION',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode1_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_3',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode1_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_4',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode1_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_5',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode1_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_6',
      name: 'INVALID NOTIFICATION',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode1_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause1_7',
      name: 'GENERAL NOTIFICATION',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode1_1EN.identity.low, rootCauseNode1EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode1_2EN.identity.low, rootCauseNode1EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode1_3EN.identity.low, rootCauseNode1EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode1_4EN.identity.low, rootCauseNode1EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode1_5EN.identity.low, rootCauseNode1EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode1_6EN.identity.low, rootCauseNode1EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode1_7EN.identity.low, rootCauseNode1EN.identity.low);

  // ELEVATORS alt başlıkları
  const rootCauseNode2_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_1',
      name: 'FLOOR LEVEL FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_2',
      name: 'GENERAL DOOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_3',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_4',
      name: 'POWER INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_5',
      name: 'RELAY FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_6',
      name: 'SWITCH FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_7',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_8',
      name: 'BRAKE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_9',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_10',
      name: 'SUB-EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_11',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_12',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_13',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_14',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode2_15EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause2_15',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode2_1EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_2EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_3EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_4EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_5EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_6EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_7EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_8EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_9EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_10EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_11EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_12EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_13EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_14EN.identity.low, rootCauseNode2EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode2_15EN.identity.low, rootCauseNode2EN.identity.low);

  // AIR CONDITIONER FCU/VRV alt başlıkları
  const rootCauseNode3_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_1',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_2',
      name: 'POWER INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_3',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_4',
      name: 'SWITCH FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_5',
      name: 'PUMP/MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_6',
      name: 'MOTORISED VALVE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_7',
      name: 'FILTER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_8',
      name: 'THERMOSTAT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_9',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_10',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_11',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode3_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause3_12',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode3_1EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_2EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_3EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_4EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_5EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_6EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_7EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_8EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_9EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_10EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_11EN.identity.low, rootCauseNode3EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode3_12EN.identity.low, rootCauseNode3EN.identity.low);

  // TRANSFORMERS alt başlıkları
  const rootCauseNode4_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_1',
      name: 'XLPE INSULATION FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_2',
      name: 'GROUNDING FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_3',
      name: 'TRANSFORMER PUNCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_4',
      name: 'COOLING FAN FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_5',
      name: 'TEMPERATURE SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_6',
      name: 'PROTECTION SYSTEM INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_7',
      name: 'AIR CONDITIONING FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_8',
      name: 'INDICATOR PANEL FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_9',
      name: 'RELAY FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_10',
      name: 'WINDING (PHASE) FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_11',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_12',
      name: 'EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_13',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_14',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_15EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_15',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_16EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_16',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode4_17EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause4_17',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode4_1EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_2EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_3EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_4EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_5EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_6EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_7EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_8EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_9EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_10EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_11EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_12EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_13EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_14EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_15EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_16EN.identity.low, rootCauseNode4EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode4_17EN.identity.low, rootCauseNode4EN.identity.low);

  // CHILLERS alt başlıkları
  const rootCauseNode5_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_1',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_2',
      name: 'POWER INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_3',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_4',
      name: 'SWITCH FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_5',
      name: 'PUMP/MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_6',
      name: 'FLOW FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_7',
      name: 'COMPRESSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_8',
      name: 'VALVE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_9',
      name: 'EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_10',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_11',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_12',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_13',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode5_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause5_14',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode5_1EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_2EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_3EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_4EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_5EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_6EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_7EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_8EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_9EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_10EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_11EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_12EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_13EN.identity.low, rootCauseNode5EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode5_14EN.identity.low, rootCauseNode5EN.identity.low);

  // BOILER alt başlıkları
  const rootCauseNode6_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_1',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_2',
      name: 'POWER INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_3',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_4',
      name: 'SWITCH FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_5',
      name: 'PUMP/MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_6',
      name: 'BOILER SIGHT GLASS FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_7',
      name: 'EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_8',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_9',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_10',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_11',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_12',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode6_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause6_13',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode6_1EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_2EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_3EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_4EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_5EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_6EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_7EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_8EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_9EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_10EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_11EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_12EN.identity.low, rootCauseNode6EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode6_13EN.identity.low, rootCauseNode6EN.identity.low);

  // COOLING TOWER alt başlıkları
  const rootCauseNode7_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_1',
      name: 'FAN FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_2',
      name: 'MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_3',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_4',
      name: 'DROPLET COLLECTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_5',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_6',
      name: 'HEATING ELEMENTS / RESISTANCE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_7',
      name: 'FREKANS CONVERTER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_8',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_9',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_10',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_11',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode7_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause7_12',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode7_1EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_2EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_3EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_4EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_5EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_6EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_7EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_8EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_9EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_10EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_11EN.identity.low, rootCauseNode7EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode7_12EN.identity.low, rootCauseNode7EN.identity.low);

  // SWITCHGEARS alt başlıkları
  const rootCauseNode8_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_1',
      name: 'DIRECTIONAL GROUND FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_2',
      name: 'TRIP-COIL FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_3',
      name: 'DISCONNECTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_4',
      name: 'CIRCUIT BREAKER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_5',
      name: 'FUSE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_6',
      name: 'RECTIFIER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_7',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_8',
      name: 'RELAY FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_9',
      name: 'GROUNDING FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_10',
      name: 'CURRENT-VOLTAGE TRANSFORMER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_11',
      name: 'MECHANICAL COMPONENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_12',
      name: 'CELL SWITCHGEAR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_13',
      name: 'TIGHTNESS-LOOSENESS FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_14',
      name: 'XLPE CABLE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_15EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_15',
      name: 'INSULATOR FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_16EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_16',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_17EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_17',
      name: 'EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_18EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_18',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_19EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_19',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_20EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_20',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_21EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_21',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode8_22EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause8_22',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode8_1EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_2EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_3EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_4EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_5EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_6EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_7EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_8EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_9EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_10EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_11EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_12EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_13EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_14EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_15EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_16EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_17EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_18EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_19EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_20EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_21EN.identity.low, rootCauseNode8EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode8_22EN.identity.low, rootCauseNode8EN.identity.low);

  // SEPAM RELAYS alt başlıkları
  const rootCauseNode9_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_1',
      name: 'RELATIVE SENSOR FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_2',
      name: 'RELATIVE POSITION SENSOR FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_3',
      name: 'RELAY INPUT PORT FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_4',
      name: 'RELAY OUTPUT PORT FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_5',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_6',
      name: 'POWER SUPPLY FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_7',
      name: 'ELECTRONIC CARD FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_8',
      name: 'PROGRAMMING FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_9',
      name: 'RECORDING FAULTS',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_10',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_11',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_12',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_13',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode9_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause9_14',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode9_1EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_2EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_3EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_4EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_5EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_6EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_7EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_8EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_9EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_10EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_11EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_12EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_13EN.identity.low, rootCauseNode9EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode9_14EN.identity.low, rootCauseNode9EN.identity.low);

  // ESCALATORS alt başlıkları
  const rootCauseNode10_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_1',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_2',
      name: 'POWER INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_3',
      name: 'RELAY FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_4',
      name: 'SWITCH FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_5',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_6',
      name: 'BRAKE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_7',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_8',
      name: 'EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_9',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_10',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_11',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_12',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode10_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause10_13',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode10_1EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_2EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_3EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_4EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_5EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_6EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_7EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_8EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_9EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_10EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_11EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_12EN.identity.low, rootCauseNode10EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode10_13EN.identity.low, rootCauseNode10EN.identity.low);

  // UPS alt başlıkları
  const rootCauseNode11_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_1',
      name: 'BATTERY FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_2',
      name: 'INVERTER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_3',
      name: 'FAN FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_4',
      name: 'SOURCE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_5',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_6',
      name: 'CONTROL SCREEN FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_7',
      name: 'BYPASS FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_8',
      name: 'RECTIFIER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_9',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_10',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_11',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_12',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_13',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode11_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause11_14',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode11_1EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_2EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_3EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_4EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_5EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_6EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_7EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_8EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_9EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_10EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_11EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_12EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_13EN.identity.low, rootCauseNode11EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode11_14EN.identity.low, rootCauseNode11EN.identity.low);

  // FIRE PUMPS alt başlıkları
  const rootCauseNode12_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12_1',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode12_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12_2',
      name: 'PUMP/MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode12_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12_3',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode12_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12_4',
      name: 'SUB-EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode12_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12_5',
      name: 'VALVE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode12_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause12_6',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode12_1EN.identity.low, rootCauseNode12EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode12_2EN.identity.low, rootCauseNode12EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode12_3EN.identity.low, rootCauseNode12EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode12_4EN.identity.low, rootCauseNode12EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode12_5EN.identity.low, rootCauseNode12EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode12_6EN.identity.low, rootCauseNode12EN.identity.low);

  // VRV OUTDOOR UNIT alt başlıkları
  const rootCauseNode13_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_1',
      name: 'CONTROL BOARD FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_2',
      name: 'POWER INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_3',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_4',
      name: 'SWITCH FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_5',
      name: 'PUMP/MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_6',
      name: 'FLOW FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_7',
      name: 'COMPRESSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_8',
      name: 'EQUIPMENT FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_9',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_10',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_11',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode13_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause13_12',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode13_1EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_2EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_3EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_4EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_5EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_6EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_7EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_8EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_9EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_10EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_11EN.identity.low, rootCauseNode13EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode13_12EN.identity.low, rootCauseNode13EN.identity.low);

  // AIR HANDLING UNIT alt başlıkları
  const rootCauseNode14_1EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_1',
      name: 'VENTILATOR MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_2EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_2',
      name: 'ASPIRATOR MOTOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_3EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_3',
      name: 'FAN FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_4EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_4',
      name: 'FREKANS CONVERTER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_5EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_5',
      name: 'SENSOR FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_6EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_6',
      name: 'DAMPER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_7EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_7',
      name: 'FILTER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_8EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_8',
      name: 'DRAINAGE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_9EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_9',
      name: 'INFRASTRUCTURE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_10EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_10',
      name: 'MOTORISED VALVE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_11EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_11',
      name: 'HUMIDIFIER FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_12EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_12',
      name: 'DEVICE FAULT',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_13EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_13',
      name: 'USER ERROR',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_14EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_14',
      name: 'VANDALISM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_15EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_15',
      name: 'USAGE INFORMATION DEFICIENCY',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_16EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_16',
      name: 'INVALID ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  const rootCauseNode14_17EN = await this.neo4jService.createNode(
    {
      ...new Classification(),
      code: 'RootCause14_17',
      name: 'GENERAL ALARM',
      language: 'ar',
    },
    ['RootCause'],
  );

  await this.neo4jService.addRelations(rootCauseNode14_1EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_2EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_3EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_4EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_5EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_6EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_7EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_8EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_9EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_10EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_11EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_12EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_13EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_14EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_15EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_16EN.identity.low, rootCauseNode14EN.identity.low);
  await this.neo4jService.addRelations(rootCauseNode14_17EN.identity.low, rootCauseNode14EN.identity.low);




const taskTypeRelationPropertyNode22EN_classification = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Support Wo Category En',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
[Neo4jLabelEnum.SUPPORT_WO_CATEGORY + '_ar'],
);

await this.neo4jService.addRelations(
taskTypeRelationPropertyNode22EN_classification.identity.low,
classification[0].get('n').identity.low,
);

const taskTypeRelationPropertyNode35EN_classification = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Support Type En',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
[Neo4jLabelEnum.SUPPORT_TYPE + '_ar'],
);      

await this.neo4jService.addRelations(
taskTypeRelationPropertyNode35EN_classification.identity.low,
classification[0].get('n').identity.low,
);      


const supportTaskWoCategoryNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'SupportWoCategory1',
  name: 'Cleaning',
  language: 'ar',
},
['SupportWoCategory'],
);
const supportTaskWoCategoryNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'SupportWoCategory2',
  name: 'Logistic',
  language: 'ar',
},
['SupportWoCategory'],
);
const supportTaskWoCategoryNode3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'SupportWoCategory3',
  name: 'Other',
  language: 'ar',
},
['SupportWoCategory'],
);

await this.neo4jService.addRelations(
supportTaskWoCategoryNode1EN.identity.low,
taskTypeRelationPropertyNode22EN_classification.identity.low,
);
await this.neo4jService.addRelations(
supportTaskWoCategoryNode2EN.identity.low,
taskTypeRelationPropertyNode22EN_classification.identity.low,
);
await this.neo4jService.addRelations(
supportTaskWoCategoryNode3EN.identity.low,
taskTypeRelationPropertyNode22EN_classification.identity.low,
);     



const mainsSupportTypeNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'SupportType1',
  name: 'Support Service',
  language: 'ar',
},
['SupportType'],
);

const mainsSupportTypeNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'SupportType2',
  name: 'Service Additional Service',
  language: 'ar',
},
['SupportType'],
);

await this.neo4jService.addRelations(
mainsSupportTypeNode1EN.identity.low,
taskTypeRelationPropertyNode35EN_classification.identity.low,
);
await this.neo4jService.addRelations(
mainsSupportTypeNode2EN.identity.low,
taskTypeRelationPropertyNode35EN_classification.identity.low,
);     



const mainsMaintenanceTypeNodeEN = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Maintenance Type',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
['MaintenanceType_ar'],
);


await this.neo4jService.addRelations(
mainsMaintenanceTypeNodeEN.identity.low,
classification[0].get('n').identity.low,
);      


const mainsMaintenanceTypeNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'MaintenanceType1',
  name: 'Periodic Maintenance',
  language: 'ar',
},
['MaintenanceType'],
);
const mainsMaintenanceTypeNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'MaintenanceType2',
  name: 'Predictive Maintenance',
  language: 'ar',
},
['MaintenanceType'],
);

const mainsMaintenanceTypeNode3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'MaintenanceType3',
  name: 'Proactive Maintenance',
  language: 'ar',
},
['MaintenanceType'],
);

const mainsMaintenanceTypeNode4EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'MaintenanceType4',
  name: 'Periodic Inspection',
  language: 'ar',
},
['MaintenanceType'],
);

const mainsMaintenanceTypeNode5EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'MaintenanceType5',
  name: 'Periodic Control',
  language: 'ar',
},
['MaintenanceType'],
);

const mainsMaintenanceTypeNode6EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'MaintenanceType6',
  name: 'Periodic Measurement and Verification',
  language: 'ar',
},
['MaintenanceType'],
);     



await this.neo4jService.addRelations(
mainsMaintenanceTypeNode1EN.identity.low,
mainsMaintenanceTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
mainsMaintenanceTypeNode2EN.identity.low,
mainsMaintenanceTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
mainsMaintenanceTypeNode3EN.identity.low,
mainsMaintenanceTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
mainsMaintenanceTypeNode4EN.identity.low,
mainsMaintenanceTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
mainsMaintenanceTypeNode5EN.identity.low,
mainsMaintenanceTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
mainsMaintenanceTypeNode6EN.identity.low,
mainsMaintenanceTypeNodeEN.identity.low,
);   

const taskRequestedSubjectTypeNodeEN = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Requested subject type',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
['RequestedSubjectType_ar'],
);      

await this.neo4jService.addRelations(
taskRequestedSubjectTypeNodeEN.identity.low,
classification[0].get('n').identity.low,
);


const taskRequestedSubjectTypeNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestedSubjectType1',
  name: 'Component',
  language: 'ar',
},
['RequestedSubjectType'],
);
const taskRequestedSubjectTypeNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestedSubjectType2',
  name: 'Location',
  language: 'ar',
},
['RequestedSubjectType'],
);
const taskRequestedSubjectTypeNode3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestedSubjectType3',
  name: 'Other',
  language: 'ar',
},
['RequestedSubjectType'],
);
await this.neo4jService.addRelations(
taskRequestedSubjectTypeNode1EN.identity.low,
taskRequestedSubjectTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
taskRequestedSubjectTypeNode2EN.identity.low,
taskRequestedSubjectTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
taskRequestedSubjectTypeNode3EN.identity.low,
taskRequestedSubjectTypeNodeEN.identity.low,
);           



const taskWoCategoryNodeEN = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Workorder category',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
['WoCategory_ar'],
);


await this.neo4jService.addRelations(taskWoCategoryNodeEN.identity.low, classification[0].get('n').identity.low); 


const taskWoCategoryNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'WoCategory1',
  name: 'Mechanic',
  language: 'ar',
},
['WoCategory'],
);
const taskWoCategoryNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'WoCategory2',
  name: 'Electricity',
  language: 'ar',
},
['WoCategory'],
);
const taskWoCategoryNode3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'WoCategory3',
  name: 'Building',
  language: 'ar',
},
['WoCategory'],
);
const taskWoCategoryNode4EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'WoCategory4',
  name: 'Other',
  language: 'ar',
},
['WoCategory'],
);
const taskWoCategoryNode5EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'WoCategory5',
  name: 'BMS',
  language: 'ar',
},
['WoCategory'],
);

await this.neo4jService.addRelations(taskWoCategoryNode1EN.identity.low, taskWoCategoryNodeEN.identity.low);
await this.neo4jService.addRelations(taskWoCategoryNode2EN.identity.low, taskWoCategoryNodeEN.identity.low);
await this.neo4jService.addRelations(taskWoCategoryNode3EN.identity.low, taskWoCategoryNodeEN.identity.low);
await this.neo4jService.addRelations(taskWoCategoryNode4EN.identity.low, taskWoCategoryNodeEN.identity.low);
await this.neo4jService.addRelations(taskWoCategoryNode5EN.identity.low, taskWoCategoryNodeEN.identity.low);    


const taskRequestTypeNodeEN = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Request type',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
['RequestType_ar'],
);
await this.neo4jService.addRelations(taskRequestTypeNodeEN.identity.low, classification[0].get('n').identity.low);



const taskRequestTypeNode1ENx = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1',
  name: 'Failure Request',
  language: 'ar',
},
['RequestType'],
);

const taskRequestTypeNode2ENx= await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType2',
  name: 'Control Request',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode3ENx = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType3',
  name: 'General Service Request',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode4ENx = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType4',
  name: 'Installation Request',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode5ENx = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType5',
  name: 'ALARM',
  language: 'ar',
},
['RequestType'],
);




await this.neo4jService.addRelations(taskRequestTypeNode1ENx.identity.low, taskRequestTypeNodeEN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2ENx.identity.low, taskRequestTypeNodeEN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3ENx.identity.low, taskRequestTypeNodeEN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode4ENx.identity.low, taskRequestTypeNodeEN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode5ENx.identity.low, taskRequestTypeNodeEN.identity.low);


const taskRequestTypeNode1aEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1a',
  name: 'Electricity',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode1bEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1b',
  name: 'Mechanic',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode1cEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1c',
  name: 'Ventilation/Air-Conditioning',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode1dEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1d',
  name: 'Data Processing',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode1eEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1e',
  name: 'Technichal Fault',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode1fEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType1f',
  name: 'Construction Works',
  language: 'ar',
},
['RequestType'],
);

await this.neo4jService.addRelations(taskRequestTypeNode1aEN.identity.low, taskRequestTypeNode1ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1bEN.identity.low, taskRequestTypeNode1ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1cEN.identity.low, taskRequestTypeNode1ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1dEN.identity.low, taskRequestTypeNode1ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1eEN.identity.low, taskRequestTypeNode1ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1fEN.identity.low, taskRequestTypeNode1ENx.identity.low);

const taskRequestTypeNode3aEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType3a',
  name: 'Data/Ducument Request',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode3bEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType3b',
  name: 'User Education Request',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode3cEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType3c',
  name: 'Support Service Request ',
  language: 'ar',
},
['RequestType'],
);
const taskRequestTypeNode3dEN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'RequestType3d',
  name: 'New Hardware Request',
  language: 'ar',
},
['RequestType'],
);

await this.neo4jService.addRelations(taskRequestTypeNode3aEN.identity.low, taskRequestTypeNode3ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3bEN.identity.low, taskRequestTypeNode3ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3cEN.identity.low, taskRequestTypeNode3ENx.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3dEN.identity.low, taskRequestTypeNode3ENx.identity.low);



const taskPriorityNodeEN = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Priorities',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
['Priority_ar'],
);

await this.neo4jService.addRelations(taskPriorityNodeEN.identity.low, classification[0].get('n').identity.low);


const taskPriorityNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'Priority2',
  name: 'Medium',
  language: 'ar',
},
['TaskPriority'],
);
const taskPriorityNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'Priority3',
  name: 'Uncertain Priority',
  language: 'ar',
},
['TaskPriority'],
);
const taskPriorityNode3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'Priority4',
  name: 'Emergency - Critical Situation',
  language: 'ar',
},
['TaskPriority'],
);
const taskPriorityNode4EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: 'Priority1',
  name: 'Low',
  language: 'ar',
},
['TaskPriority'],
);

await this.neo4jService.addRelations(taskPriorityNode1EN.identity.low, taskPriorityNodeEN.identity.low);
await this.neo4jService.addRelations(taskPriorityNode2EN.identity.low, taskPriorityNodeEN.identity.low);
await this.neo4jService.addRelations(taskPriorityNode3EN.identity.low, taskPriorityNodeEN.identity.low);
await this.neo4jService.addRelations(taskPriorityNode4EN.identity.low, taskPriorityNodeEN.identity.low);


const issueTaskRequestTypeNodeEN = await this.neo4jService.createNode(
{
  canDelete: false,
  isDeleted: false,
  isCanceled: false,
  name: 'Request type',
  realm: realm,
  isActive: true,
  language: 'ar',
  canCopied: true,
  isRoot: true,
  key: generateUuid(),
},
['IssueRequestType_ar'],
);


    await this.neo4jService.addRelations(
issueTaskRequestTypeNodeEN.identity.low,
classification[0].get('n').identity.low,
);

const taskRequestTypeNode1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_0',
  name: 'Fault',
  language: 'ar',
},
['IssueRequestType'],
);

const taskRequestTypeNode2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_0',
  name: 'Request',
  language: 'ar',
},
['IssueRequestType'],
);

const taskRequestTypeNode3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_0',
  name: 'Complaint',
  language: 'ar',
},
['IssueRequestType'],
);
await this.neo4jService.addRelations(
taskRequestTypeNode1EN.identity.low,
issueTaskRequestTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
taskRequestTypeNode2EN.identity.low,
issueTaskRequestTypeNodeEN.identity.low,
);
await this.neo4jService.addRelations(
taskRequestTypeNode3EN.identity.low,
issueTaskRequestTypeNodeEN.identity.low,
);

const taskRequestTypeNode1_1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_1',
  name: 'Electric',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode1_2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_2',
  name: 'Water',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode1_3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_3',
  name: 'Heating-Cooling-Ventilation',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode1_4EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_4',
  name: 'İnşaat',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode1_5EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_5',
  name: 'Environment/Landscape',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode1_6EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_6',
  name: 'Elevator/Escalator',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode1_7EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '1_7',
  name: 'Other Technical Issues',
  language: 'ar',
},
['IssueRequestType'],
);
await this.neo4jService.addRelations(taskRequestTypeNode1_1EN.identity.low, taskRequestTypeNode1EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1_2EN.identity.low, taskRequestTypeNode1EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1_3EN.identity.low, taskRequestTypeNode1EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1_4EN.identity.low, taskRequestTypeNode1EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1_5EN.identity.low, taskRequestTypeNode1EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1_6EN.identity.low, taskRequestTypeNode1EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode1_7EN.identity.low, taskRequestTypeNode1EN.identity.low);

const taskRequestTypeNode2_1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_1',
  name: 'Electric',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode2_2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_2',
  name: 'Water',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode2_3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_3',
  name: 'Heating-Cooling-Ventilation',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode2_4EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_4',
  name: 'Building',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode2_5EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_5',
  name: 'Environment/Landscape',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode2_6EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_6',
  name: 'Contract & Subscription Transactions',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode2_7EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '2_7',
  name: 'Other Technical Issues',
  language: 'ar',
},
['IssueRequestType'],
);
await this.neo4jService.addRelations(taskRequestTypeNode2_1EN.identity.low, taskRequestTypeNode2EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2_2EN.identity.low, taskRequestTypeNode2EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2_3EN.identity.low, taskRequestTypeNode2EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2_4EN.identity.low, taskRequestTypeNode2EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2_5EN.identity.low, taskRequestTypeNode2EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2_6EN.identity.low, taskRequestTypeNode2EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode2_7EN.identity.low, taskRequestTypeNode2EN.identity.low);

const taskRequestTypeNode3_1EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_1',
  name: 'Personnel (Technical Department)',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode3_2EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_2',
  name: 'Environment/Landscape',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode3_3EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_3',
  name: 'Heating-Cooling-Ventilation',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode3_4EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_4',
  name: 'Elevator/Escalator',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode3_5EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_5',
  name: 'Contract & Subscription Transactions',
  language: 'ar',
},
['IssueRequestType'],
);
const taskRequestTypeNode3_6EN = await this.neo4jService.createNode(
{
  ...new Classification(),
  code: '3_6',
  name: 'Other Technical Issues',
  language: 'ar',
},
['IssueRequestType'],
);
await this.neo4jService.addRelations(taskRequestTypeNode3_1EN.identity.low, taskRequestTypeNode3EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3_2EN.identity.low, taskRequestTypeNode3EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3_3EN.identity.low, taskRequestTypeNode3EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3_4EN.identity.low, taskRequestTypeNode3EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3_5EN.identity.low, taskRequestTypeNode3EN.identity.low);
await this.neo4jService.addRelations(taskRequestTypeNode3_6EN.identity.low, taskRequestTypeNode3EN.identity.low);     

  return "success";

}  


 async workFlowUniqnessUpgrade(header) {
  try {
    const {realm} = header;

    //root daki tüm stateleri siler.
    await this.workorderRootModel.update({
      where: {
        realm: realm,isCanceled: false, isDeleted: false},
     update: {
       parentOfWorkFlows:[
        {
          where: {
            node: {
              realm: realm, isCanceled: false, isDeleted: false
            },
            edge: {
              isCanceled: false, isDeleted: false}
          },
          update: {
            node: {
              parentOfWorkFlows: [{
                where: {
                  node: {isCanceled: false, isDeleted: false},
                  edge: {isCanceled: false, isDeleted: false}
                },
                update: {
                  node: {
                    parentOfMainStates: [{
                      where: {
                        node: {isCanceled: false, isDeleted: false},
                        edge: {isCanceled: false, isDeleted: false}
                      },
                      update: {
                        node: {
                          parentOfStates: [{
                            update: {
                              node: {isDeleted: true}
                            }
                          }]
                        }
                      } 
                    }]
                  }
                }
              }]
            }
          }
        }
       ]
     }   

    })


      //Tüm silinmemiş workspacelerin altındaki workflow node larına root daki code lar basılır..
    await this.workorderRootModel.update({
      where: {
        realm: realm,isCanceled: false, isDeleted: false},
     update: {
      
       parentOfWorkSpaces:[
        {
          where: {
            node: {
              realm: realm, isCanceled: false, isDeleted: false
            },
            edge: {
              isCanceled: false, isDeleted: false}
          },
          update: {
            node: {
              
              parentOfWorkSpaces: [{
                where: {
                  node: {isCanceled: false, isDeleted: false},
                  edge: {isCanceled: false, isDeleted: false}
                },
                update: {
                  node: {
                    
                    workflows: [{
                      where: {
                        node: {isCanceled: false, isDeleted: false},
                        edge: {isCanceled: false, isDeleted: false}
                      },
                      update: {
                        node: {
                          
                          parentOfWorkFlows: [{
                              where: {
                                  node: {isCanceled: false, isDeleted: false, name_STARTS_WITH: 'Fault'},
                                  edge: {isCanceled: false, isDeleted: false}
                                },
                            update: {
                              node: {code: 'Fault1'}
                            }
                          },
                          {
                              where: {
                                  node: {isCanceled: false, isDeleted: false, name_STARTS_WITH: 'Material'},
                                  edge: {isCanceled: false, isDeleted: false}
                                },
                            update: {
                              node: {code: 'MaterialRequest1'}
                            }
                          },
                            {
                              where: {
                                  node: {isCanceled: false, isDeleted: false, name_STARTS_WITH: 'Additional'},
                                  edge: {isCanceled: false, isDeleted: false}
                                },
                            update: {
                              node: {code: 'AdditionalSupport1'}
                            }
                          },
                            {
                              where: {
                                  node: {isCanceled: false, isDeleted: false, name_STARTS_WITH: 'Planned'},
                                  edge: {isCanceled: false, isDeleted: false}
                                },
                            update: {
                              node: {code: 'Support1'}
                            }
                          },
                           {
                              where: {
                                  node: {isCanceled: false, isDeleted: false, name_STARTS_WITH: 'Issue'},
                                  edge: {isCanceled: false, isDeleted: false}
                                },
                            update: {
                              node: {code: 'Issue1'}
                            }
                          },
                           {
                              where: {
                                  node: {isCanceled: false, isDeleted: false, name_STARTS_WITH: 'Maintenance'},
                                  edge: {isCanceled: false, isDeleted: false}
                                },
                            update: {
                              node: {code: 'Maintenance1'}
                            }
                          }
                         ]
                        }
                      } 
                    }]
                  }
                }
              }]
            }
          }
        }
       ]
     }   

    })

     //Root daki workflow ve  mainstate lerin reference id leri workspca altındaki workflow ve mainstate lere basılır. workflowlar arası extented_workflow ilişkisi kurulur.
    
     const workSpaceWorkFlowsMainStates= await this.workorderRootModel.find({
      selectionSet: `
          {
              parentOfWorkSpacesConnection(where: {
              edge: {
                isCanceled: false,
                isDeleted: false,
              },
              node: {
                isCanceled: false,
                isDeleted: false,
                realm:"${realm}"
              }
            }) {
                  edges {
                    node {
                      parentOfWorkSpacesConnection(where: {
                    node: {
                  isCanceled: false,
                  isDeleted: false
                
                },
                edge: {
                  isCanceled: false,
                  isDeleted: false,
                }
              }) {
                edges {
                  node {
                    name
                    workflowsConnection(where: {
                        node: {
                          isCanceled: false,
                          isDeleted: false
                        
                        },
                        edge: {
                          isCanceled: false,
                          isDeleted: false,
                        },
                      }) {
                          edges {
                            node {
                              parentOfWorkFlowsConnection(where: {
                              node: {
                                isCanceled: false,
                                isDeleted: false
                              
                              },
                              edge: {
                                isCanceled: false,
                                isDeleted: false,
                              },
                            }) {
                              edges {
                                node {
                                  id
                                  name
                                        referenceId
                                        code
                               parentOfMainStates(where: {
                                     isCanceled: false,
                                      isDeleted: false
                                  })  {
                                    labels
                                     name
                                        referenceId
                                        
                                        id
                                  }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
  
      `,
      where: {realm, isCanceled: false, isDeleted: false},
     })
    
    // workSpaceWorkFlowsMainStates?.[0]?.parentOfWorkSpacesConnection?.edges?.[0]?.node?.parentOfWorkSpacesConnection?.edges?. map(async (workSpace) => {
    for (let i in workSpaceWorkFlowsMainStates?.[0]?.parentOfWorkSpacesConnection?.edges?.[0]?.node?.parentOfWorkSpacesConnection?.edges) {
      const workSpace =  workSpaceWorkFlowsMainStates?.[0]?.parentOfWorkSpacesConnection?.edges?.[0]?.node?.parentOfWorkSpacesConnection?.edges[i];
     
     // workSpace?.node?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.map(async (workFlow) => {
     for (let j in workSpace?.node?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges) {
     let workFlow = workSpace?.node?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges[j];
              const workFlowInRoot = await this.workorderRootModel.find({
            selectionSet: `
               {
    parentOfWorkFlowsConnection(where: {
                node: {
                  isCanceled: false,
                  isDeleted: false,
                  realm: "${realm}",
                },
                edge: {
                  isCanceled: false,
                  isDeleted: false
                }   
             }) {
               edges {
                node {
                  parentOfWorkFlowsConnection(where: {
                  node: {
                    isCanceled: false,
                    isDeleted: false,
                    code: "${workFlow.node.code}"
                   },
                   edge: {
                    isCanceled: false,
                    isDeleted: false

                   }}
                  ) {
                    edges {
                      node {
                        referenceId
                        parentOfMainStates(where: {
                        
                          isCanceled: false,
                          isDeleted: false
                        
                       
                      })
                      {
                            referenceId
                            labels
                     }  

                      }
                    }
                  }
                }
               }
        }
  }
            `,
            where : {realm, isCanceled: false, isDeleted: false}
        });
        
        await this.neo4jService.updateByIdAndFilter(
          workFlow?.node?.id,
          [Neo4jLabelEnum.WORKFLOW],
          {isCanceled: false, isDeleted: false},
          [],
          {referenceId: workFlowInRoot?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.referenceId}
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workFlowInRoot?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.referenceId,
          [Neo4jLabelEnum.WORKFLOW],
          {isCanceled: false, isDeleted: false},
          workFlow?.node?.id,
          [Neo4jLabelEnum.WORKFLOW],
          {isCanceled: false, isDeleted: false},
          RelationName.EXTENTED_WORKFLOW,
          {isCanceled: false, isDeleted: false},
          RelationDirection.RIGHT
        )



        //workFlow?.node?.parentOfMainStates?.map(async (mainState) => {
        for (let k in workFlow?.node?.parentOfMainStates) {
         let mainState = workFlow?.node?.parentOfMainStates[k];
           //mainState?.labels?.map(async (label) => {
            for (let t  in mainState?.labels) {
              let label = mainState?.labels[t];   
             if (label != 'MainState') {
                await  this.neo4jService.updateByIdAndFilter(
                  mainState?.id,
                  [Neo4jLabelEnum.MAIN_STATE],
                  {isCanceled: false, isDeleted: false},
                  [],
                  {referenceId:  workFlowInRoot?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.
            node?.parentOfMainStates?.filter((mainstate) => mainstate?.labels?.includes(label))?.[0]?.referenceId}
           ) 
          }  

         }
        }


       }
      };

     
     return "workflows and mainstates operations success";


    // const workSpaces = await this.neo4jService.findChildrensByLabelsAndFilters(
    //   [Neo4jLabelEnum.WORK_SPACES],
    //   {realm: realm, isCanceled: false, isDeleted: false},
    //   [Neo4jLabelEnum.WORK_SPACE],
    //   {isCanceled: false, isDeleted: false},
    //   RelationName.PARENT_OF,
    //   {isCanceled: false, isDeleted: false},
    //   1
    // );
    // if (!workSpaces || workSpaces.length == 0) {
    //   throw new Error('No workspaces found for the given realm.');
    // }

    // await Promise.all(workSpaces.map(async (workSpace) => {
    //   const workSpaceWorkFlowMain = await this.neo4jService.findChildrensByIdAndFilters(
    //     workSpace.get('children').identity.low,
    //     [Neo4jLabelEnum.WORK_SPACE],
    //     {isCanceled: false, isDeleted: false},
    //     [Neo4jLabelEnum.WORKFLOWS],
    //     {isCanceled: false, isDeleted: false},
    //     RelationName.PARENT_OF,
    //     {isCanceled: false, isDeleted: false},
    //     1
    //   )
    //   if (workSpaceWorkFlowMain && workSpaceWorkFlowMain.length > 0) {
    //      const workSpaceWorkFlows = await this.neo4jService.findChildrensByIdAndFilters(
    //       workSpaceWorkFlowMain[0].get('children').identity.low,
    //       [Neo4jLabelEnum.WORKFLOWS],
    //       {isCanceled: false, isDeleted: false},
    //       [Neo4jLabelEnum.WORKFLOW],
    //       {isCanceled: false, isDeleted: false},
    //       RelationName.PARENT_OF,
    //       {isCanceled: false, isDeleted: false},
    //       1
    //    )

    //     if (workSpaceWorkFlows && workSpaceWorkFlows.length > 0) {
          
    //     }
    //   }
    //  }),
    // )

 
   
  }
  catch(error) {
    console.log(error);
    throw error;
  }
 }

  async stateUniqnessUpgrade(header) {
  try {
    const {realm} = header;
     const workSpaceWorkFlowsMainStatesStates= await this.workorderRootModel.find({
      selectionSet: `
          {
              id
              parentOfWorkSpacesConnection(where: {
              edge: {
                isCanceled: false,
                isDeleted: false,
              },
              node: {
                isCanceled: false,
                isDeleted: false,
                realm: "${realm}"
              }
            }) {
                  edges {
                    node {
                      id
                      parentOfWorkSpacesConnection(where: {
                    node: {
                  isCanceled: false,
                  isDeleted: false
                
                },
                edge: {
                  isCanceled: false,
                  isDeleted: false,
                }
              }) {
                edges {
                  node {
                    id
                    name
                    workflowsConnection(where: {
                        node: {
                          isCanceled: false,
                          isDeleted: false
                        
                        },
                        edge: {
                          isCanceled: false,
                          isDeleted: false,
                        },
                      }) {
                          edges {
                            node {
                              id
                              parentOfWorkFlowsConnection(where: {
                              node: {
                                isCanceled: false,
                                isDeleted: false
                              
                              },
                              edge: {
                                isCanceled: false,
                                isDeleted: false,
                              },
                            }) {
                              edges {
                                node {
                                  id
                                  name
                                        referenceId
                                        code
                               parentOfMainStatesConnection(where: {
                                     node:{isCanceled: false,
                                           isDeleted: false} ,
                                     edge: {isCanceled: false, isDeleted: false}
                                  
                                  })  {
                                    edges {
                                      node {
                                          name
                                          referenceId
                                          id
                                           parentOfStatesConnection(where: {
                                              node: {isCanceled: false, isDeleted: false},
                                              edge: {
                                              isCanceled: false,
                                              isDeleted: false  
                                              }
                                          }) {
                                            edges {
                                              node {
                                                id 
                                                name
                                              }  
                                            }
 
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
} }}}
  
      `,
      where: {realm, isCanceled: false, isDeleted: false},
     })
      for(let i in workSpaceWorkFlowsMainStatesStates?.[0]?.parentOfWorkSpacesConnection?.edges?.[0]?.node?.parentOfWorkSpacesConnection?.edges ) {
      let workSpace = workSpaceWorkFlowsMainStatesStates?.[0]?.parentOfWorkSpacesConnection?.edges?.[0]?.node?.parentOfWorkSpacesConnection?.edges[i];

      //workSpaceWorkFlowsMainStatesStates?.[0]?.parentOfWorkSpacesConnection?.edges?.[0]?.node?.parentOfWorkSpacesConnection?.edges?.map(async (workSpace) => {
                //workSpace?.node?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.map(async (workFlow) => {
                   for (let j in workSpace?.node?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges) {
                     let workFlow = workSpace?.node?.workflowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges[j];
                    //  workFlow?.node?.parentOfMainStatesConnection?.edges?.map(async (mainState) => {
                    //   mainState?.node?.parentOfStatesConnection?.edges?.map(async (state) => {
                     for (let k in workFlow?.node?.parentOfMainStatesConnection?.edges) {
                      let mainState = workFlow?.node?.parentOfMainStatesConnection?.edges[k];
                        for (let t in mainState?.node?.parentOfStatesConnection?.edges) {
                         let state = mainState?.node?.parentOfStatesConnection?.edges[t];      
                         const stateDto= new IdentifierLabelDto();
                          stateDto.identifier = workFlow?.node?.id?.toString()
                          stateDto.identifier_target = mainState?.node?.id?.toString();
                          stateDto.description = state?.node?.name;
                          const stateReferenceIdInRoot = await this.workFlowService.createStateInRoot(stateDto, header);
                          

                                  if (stateReferenceIdInRoot) {
                          
                                    await this.neo4jService.updateByIdAndFilter(
                                      state?.node?.id,
                                      [Neo4jLabelEnum.STATE],
                                      { isDeleted: false, isCanceled: false },
                                      [],
                                      { referenceId: stateReferenceIdInRoot },
                                    )
                          
                                   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                      stateReferenceIdInRoot,
                                      [Neo4jLabelEnum.STATE],
                                      { isDeleted: false, isCanceled: false },
                                        state?.node?.id,
                                      [Neo4jLabelEnum.STATE],
                                      { isDeleted: false, isCanceled: false },
                                      RelationName.EXTENTED_STATE,
                                      { isDeleted: false, isCanceled: false },
                                      RelationDirection.RIGHT
                          
                                   ) 
                                  }
                      }
                     }
                }
                
      }
     
  } 
  catch (error) {
     console.log(error);
     throw error;
   }
  }

  async issueRequestTypeIndexing(header){
    try {
      const { realm } = header;
      
      // Create fulltext index for issue request type indexing
      // This will create an index on IssueRequestType nodes for name and code fields
      const createIndexCypher = `
        CALL db.index.fulltext.createNodeIndex(
          "issueRequestTypeIndexing", 
          ["IssueRequestType"], 
          ["name", "code", "description"]
        )
      `;
      
      try {
        await this.neo4jService.write(createIndexCypher, {});
        return { 
          success: true, 
          message: "Request Type indexing fulltext index created successfully",
          indexName: "requestTypeIndexing",
          labels: ["IssueRequestType"],
          properties: ["name", "code"]
        };
      } catch (indexError) {
        // Index might already exist
        if (indexError.message && indexError.message.includes('already exists')) {
          return { 
            success: true, 
            message: "Request Type indexing fulltext index already exists",
            indexName: "requestTypeIndexing",
            labels: ["IssueRequestType"],
            properties: ["name", "code"]
          };
        }
        throw indexError;
      }
      
    } catch (error) {
      throw new HttpException(
        error?.message || 'An error occurred during space indexing creation', 
        error?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
 }
