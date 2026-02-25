import { Inject, Injectable, OnModuleInit, forwardRef } from '@nestjs/common';

import { MaintenanceRepository } from './repositories/maintenance.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { MaintenanceMainEntity, TaskCreateEntity, WorkSpaceMaintenanceMainEntity } from './entities/maintenance.entity';
import { AddChecksToMaintenanceNodesInput, CreateWorkSpaceMaintenanceMainInput } from 'src/graphql/gql-types';
import { ConfigService } from '@nestjs/config';
import { MAINTENANCE_TASK_NODE_NOT_FOUND, NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';

import { SchedulerService } from 'src/scheduler/scheduler.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { JwtPayload } from 'sgnm-neo4j-graphql/dist/types/jwt-payload';
import { MaintenanceStatusCodesEnum } from './consts/mainteance.constants';
import { CreateKafkaObjectWithTrId } from 'src/common/const/kafka.object.type';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { v4 as uuidv4 } from 'uuid';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { convertDateTimeToOtherTimeZone, getCurrentTimeForTimeZone } from 'src/common/func/common.func';

@Injectable()
export class MaintenanceService {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,
    @Inject(RepositoryEnums.MAINTENANCE)
    private readonly maintenanceRepository: MaintenanceRepository,
    private readonly configService: ConfigService,
    private readonly taskService: TaskOGMService,
    private readonly httpService: HttpRequestHandler,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,

    @Inject(forwardRef(() => SchedulerService))
    private readonly schedulerService: SchedulerService,
    private readonly kafkaService: NestKafkaService,
  ) {}

  /**
   *
   * creates a new Maintenance Plan with properties and relations
   * @param createMaintenanceInput {@linkcode CreateWorkSpaceMaintenanceMainInput}
   * @param headers
   * @returns work
   */

  get maintenanceScopes() {
    return {
      location: {
        urlType: 'POST',
        url: async (_id) => `${await this.configService.get('GET_STRUCTURE_URL')}`,
        scopeRoot: Neo4jLabelEnum.FACILITY_STRUCTURES,
        scopeNodeLabel: Neo4jLabelEnum.FACILITY_STRUCTURE,
      },
      system: {
        urlType: 'GET',
        url: async (id) => `${await this.configService.get('GET_SYSTEMS_URL')}/${id}`,
        scopeRoot: Neo4jLabelEnum.SYSTEMS,
        scopeNodeLabel: Neo4jLabelEnum.SYSTEM,
      },
      component: {
        urlType: 'GET',
        url: async (id) => `${await this.configService.get('GET_COMPONENT_URL')}/${id}`,
        scopeRoot: Neo4jLabelEnum.COMPONENTS,
        scopeNodeLabel: Neo4jLabelEnum.COMPONENT,
      },
    };
  }

  async create(createMaintenanceInput: CreateWorkSpaceMaintenanceMainInput, headers) {
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const user = JSON.parse(headers.user);
    headers.user = user;
    const trId = 'tr_' + uuidv4();

    const MaintenanceMain = new MaintenanceMainEntity();
    MaintenanceMain.trId = trId;
    //connect assets or location
    const maintenanceScopes = this.maintenanceScopes;

    if (createMaintenanceInput?.name) MaintenanceMain.name = createMaintenanceInput?.name;
    if (createMaintenanceInput?.description) MaintenanceMain.description = createMaintenanceInput?.description;
    if (createMaintenanceInput?.startDate)
      MaintenanceMain.startDate = await this.neo4jService.getLocalDateTime(
        convertDateTimeToOtherTimeZone(createMaintenanceInput?.startDate, 'UTC'),
      );
    if (createMaintenanceInput?.endDate)
      MaintenanceMain.endDate = await this.neo4jService.getLocalDateTime(
        convertDateTimeToOtherTimeZone(createMaintenanceInput?.endDate, 'UTC'),
      );
    if (createMaintenanceInput?.tags) MaintenanceMain.tags = createMaintenanceInput?.tags;
    //MaintenanceMain.woCategory = createMaintenanceInput?.woCategory;
    Object.keys(maintenanceScopes).map(async (key) => {
      if (Object.keys(createMaintenanceInput).includes(key)) {
        MaintenanceMain.scopeType = key;
      }
    });
    // create node
    const newNode = await this.maintenanceRepository.create(MaintenanceMain, headers);

    //assign a default state
    await this.maintenanceRepository.updateMaintenancePlansStatus(
      [newNode.identity.low],
      MaintenanceStatusCodesEnum.PUBLISHED,
    );

    const createdScopeMainNodes = {};
    //check if any of the scope keys exist in the input DTO then create the relation
    await Promise.all(
      Object.keys(maintenanceScopes).map(async (key) => {
        if (Object.keys(createMaintenanceInput).includes(key)) {
          // MaintenanceMain.scopeType = key;
          //create the root nodes first
          const scopeMainRec = await this.maintenanceRepository.createMaintenanceScopeMainNodeForNode(
            {
              rootNode: {
                id: newNode.identity.low,
                labels: newNode.labels,
                trId: trId,
              },
              scope: {
                labels: [maintenanceScopes[key].scopeRoot],
              },
            },
            headers,
          );

          createdScopeMainNodes[key] = {
            id: scopeMainRec.identity.low,
            labels: scopeMainRec.labels,
          };

          //connect selected asset
          createMaintenanceInput[key].map(async (node) => {
            await this.maintenanceRepository.createAndConnectVirtualNode({
              sourceNode: {
                sourceId: createdScopeMainNodes[key].id,
                sourceLabels: createdScopeMainNodes[key].labels,
              },
              targetNode: {
                referenceLabels: node.labels,
                targetId: node.id,
                trId: trId,
                targetLabels: [maintenanceScopes[key].scopeNodeLabel],
                targetUrl: await maintenanceScopes[key].url(node.id),
              },
              virtualNodeContext: {
                urlType: maintenanceScopes[key].urlType,
              },
              relation: {
                relationName: RelationName.WILL_BE_APPLIED_TO,
                relationProperties: {
                  isDeleted: false,
                  isCanceled: false,
                },
              },
            });
          });
        }
      }),
    );

    //add categories if Exists
    if (createMaintenanceInput?.maintenanceCategory) {
      await this.maintenanceRepository.addClassification({
        classification: createMaintenanceInput?.maintenanceCategory,
        maintenanceMain: {
          id: newNode.identity.low,
          labels: newNode.labels,
        },
      });
    }
    //add created by user (temporary the user who created the plan)
    await this.maintenanceRepository.createAndConnectVirtualNode({
      sourceNode: {
        sourceId: newNode.identity.low,
        sourceLabels: newNode.labels,
      },
      targetNode: {
        referenceLabels: [Neo4jLabelEnum.USER],
        targetId: user.id,
        targetLabels: [Neo4jLabelEnum.USER],
        targetUrl: `${await this.configService.get('USER_URL')}/${user.id}`,
        trId,
      },
      virtualNodeContext: {
        urlType: 'GET',
      },
      relation: {
        relationName: RelationName.CREATED_BY,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    });


     //add responsible user (from get from front end)
     await this.maintenanceRepository.createAndConnectVirtualNode({
      sourceNode: {
        sourceId: newNode.identity.low,
        sourceLabels: newNode.labels,
      },
      targetNode: {
        referenceLabels: [Neo4jLabelEnum.USER],
        targetId: createMaintenanceInput?.responsibleUser?.id,
        targetLabels: [Neo4jLabelEnum.USER],
        targetUrl: `${await this.configService.get('USER_URL')}/${createMaintenanceInput?.responsibleUser?.id}`,
        trId,
      },
      virtualNodeContext: {
        urlType: 'GET',
      },
      relation: {
        relationName: RelationName.RESPONSIBLE_USER,
        relationProperties: {
          isDeleted:false, isCanceled:false,
        },
      },
    });


    //add priority if Exists
    // if (createMaintenanceInput?.priority) {
    //   await this.maintenanceRepository.addPriority({
    //     priority: createMaintenanceInput?.priority,
    //     maintenanceMain: {
    //       id: newNode.identity.low,
    //       labels: newNode.labels,
    //     },
    //   });
    // }

    //add documents if Exists
    if (!!createMaintenanceInput?.documents) {
      await Promise.all(
        createMaintenanceInput?.documents.map(async (documentItem) => {
          await this.maintenanceRepository.addDocumentToNode({
            documentData: documentItem.url,
            node: newNode,
          });
        }),
      );
    }

    const workspaceMaintenanceMainEntity = new WorkSpaceMaintenanceMainEntity();
    workspaceMaintenanceMainEntity.trId = trId;

    const workspaceMaintenanceMainCreatedNode = await this.maintenanceRepository.createRelatedNode({
      labels: [Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN],
      properties: workspaceMaintenanceMainEntity,
    });
    await this.maintenanceRepository.addRelation({
      targetNode: {
        targetId: workspaceMaintenanceMainCreatedNode.identity.low,
        targetLabels: workspaceMaintenanceMainCreatedNode.labels,
      },
      sourceNode: {
        sourceId: newNode.identity.low,
        sourceLabels: newNode.labels,
      },
      relation: {
        relationName: RelationName.PARENT_OF,
      },
    });

    //workflow and workspace
    await this.maintenanceRepository.addRelation({
      targetNode: {
        targetId: createMaintenanceInput.workspace.id,
        targetLabels: createMaintenanceInput.workspace.labels,
      },
      sourceNode: {
        sourceId: workspaceMaintenanceMainCreatedNode.identity.low,
        sourceLabels: workspaceMaintenanceMainCreatedNode.labels,
      },
      relation: {
        relationName: RelationName.PARENT_OF,
      },
    });
    await this.maintenanceRepository.addRelation({
      targetNode: {
        targetId: createMaintenanceInput.workflow.id,
        targetLabels: createMaintenanceInput.workflow.labels,
      },
      sourceNode: {
        sourceId: workspaceMaintenanceMainCreatedNode.identity.low,
        sourceLabels: workspaceMaintenanceMainCreatedNode.labels,
      },
      relation: {
        relationName: RelationName.PARENT_OF,
      },
    });

    const { identity, labels, properties } = workspaceMaintenanceMainCreatedNode;
    return { id: identity.low, labels, ...properties };
  }

  async getPlanWorkflow({ workSpaceMaintenanceMain }) {
    const workflowRecord = await this.maintenanceRepository.getRelatedNodes({
      sourceNode: {
        sourceLabels: workSpaceMaintenanceMain.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: workSpaceMaintenanceMain.id,
      },
      targetNode: {
        targetProps: {
          isDeleted: false,
          isCanceled: false,
        },
        targetLabels: [Neo4jLabelEnum.WORKFLOW],
      },
      relation: {
        relationName: RelationName.PARENT_OF,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
        isReverse: false,
      },
    });

    return workflowRecord[0].get('children');
  }

  async getPlanWorkSpace({ workSpaceMaintenanceMain }) {
    const workspaceRecord = await this.maintenanceRepository.getRelatedNodes({
      sourceNode: {
        sourceLabels: workSpaceMaintenanceMain.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: workSpaceMaintenanceMain.id,
      },
      targetNode: {
        targetProps: {
          isDeleted: false,
          isCanceled: false,
        },
        targetLabels: [Neo4jLabelEnum.WORK_SPACE],
      },
      relation: {
        relationName: RelationName.PARENT_OF,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
        isReverse: false,
      },
    });

    return workspaceRecord[0].get('children');
  }

  async getWorkFlowsTaskType({ workflow }) {
    const workspaceMaintenanceMainRecord = await this.maintenanceRepository.getRelatedNodes({
      sourceNode: {
        sourceLabels: workflow.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: workflow.id,
      },
      targetNode: {
        targetProps: {
          isDeleted: false,
          isCanceled: false,
        },
        targetLabels: [Neo4jLabelEnum.TASK_TYPE],
      },
      relation: {
        relationName: RelationName.WORKFLOW_TASK_TYPE,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    });

    return workspaceMaintenanceMainRecord[0].get('children');
  }

  /**
   * connects workspace node with the workspace main node
   *
   * @param workSpaceMaintenanceMain - contains id and labels properties
   * @param workSpace - contains contains id and labels properties
   * @returns void
   *
   */

  async connectWorkSpaceWithWorkspaceMaintenance({ workSpaceMaintenanceMain, workSpace }, headers) {
    await this.maintenanceRepository.addRelation({
      sourceNode: {
        sourceId: workSpace.id,
        sourceLabels: workSpace.labels,
      },
      targetNode: {
        targetId: workSpaceMaintenanceMain.id,
        targetLabels: workSpaceMaintenanceMain.labels,
      },
      relation: {
        relationName: RelationName.HAS_MAINTENANCE_PLAN,
      },
    });
  }

  // async createMaintenanceTask(
  //   { workSpaceMaintenanceMain, workflow, woCategory, workspace, taskType, taskName },
  //   headers,
  // ) {
  //   const realm =await this.configService.get('KEYCLOAK_REALM')
  //   const {language}=headers;
  //       // create
  //   const createdTaskNode = await this.taskService.create(
  //     {
  //       name: taskName,
  //       idLabel: {
  //         label: workspace.labels,
  //         identifier: workspace.id,
  //       },
  //       woCategory: woCategory,
  //       // requestedBy: [user.id],
  //       depended_on: [workflow.id],
  //       description: '',
  //       templatedBy: [taskType.code],
  //     },
  //     {
  //       ...headers,
  //       language,
  //       realm,
  //     },
  //   );

  //   //connect
  //   const relation = await this.maintenanceRepository.addRelation({
  //     sourceNode: {
  //       sourceId: workSpaceMaintenanceMain.id,
  //       sourceLabels: [Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN],
  //     },
  //     targetNode: {
  //       targetId: createdTaskNode.id,
  //       targetLabels: createdTaskNode.labels,
  //     },
  //     relation: {
  //       relationName: RelationName.PARENT_OF,
  //       relationProperties: {
  //         isDeleted:false, isCanceled:false,
  //       },
  //     },
  //   });

  //   return createdTaskNode;
  // }

  //V2
  async createMaintenanceTask(
    { workSpaceMaintenanceMain, workflow, woCategory, workspace, taskType, taskName, prioritiy, createdUser, responsibleUser},
    headers,
  ) {
    const realm = await this.configService.get('KEYCLOAK_REALM');
    const timeZone = await this.configService.get('TASK_TIMEZONE');
    const { language } = headers;
    let createTaskInput = new TaskCreateEntity();
    createTaskInput["createTaskParamsInput"] = {isMyWork: true};
    createTaskInput["taskPropsInput"] = {name:taskName, description: '', timeZone};
    createTaskInput["createTaskRelationsInCodeInput"] = {woCategory:[woCategory], templatedBy: taskType.code , priority: [prioritiy]};
    createTaskInput["createTaskRelationsOutInput"] = {requestedBy: [responsibleUser]};
    createTaskInput["createTaskRelationsInIdInput"] = {depended_on:workflow?.id?.toString()};

    // create
    const createdTaskNode = await this.taskService.createTaskWithOGM(createTaskInput, {
      ...headers,
      language,
      realm,
    });

    //connect
    const relation = await this.maintenanceRepository.addRelation({
      sourceNode: {
        sourceId: workSpaceMaintenanceMain.id,
        sourceLabels: [Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN],
      },
      targetNode: {
        targetId: createdTaskNode[0].id,
        targetLabels: createdTaskNode[0].labels,
      },
      relation: {
        relationName: RelationName.PARENT_OF,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
      },
    });

    return createdTaskNode[0];
  }

  async storeTaskCheckItemValues({ task, checkItem, values }, headers) {
    try {
      await this.maintenanceRepository.checkForRootNode(MAINTENANCE_TASK_NODE_NOT_FOUND, {
        rootNodeId: task.id,
        rootNodeLabels: task.label,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      //connect
      const relation = await this.maintenanceRepository.addRelation({
        sourceNode: {
          sourceId: task.id,
          sourceLabels: task.labels,
        },
        targetNode: {
          targetId: checkItem.id,
          targetLabels: checkItem.labels,
        },
        relation: {
          relationName: RelationName.CHECKED,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
            ...values,
          },
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async addChecksToMaintenanceNodes(addChecksToMaintenanceNodesInput: AddChecksToMaintenanceNodesInput, headers) {
    try {
      await this.maintenanceRepository.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: addChecksToMaintenanceNodesInput.maintenance.id,
        rootNodeLabels: addChecksToMaintenanceNodesInput.maintenance.labels,
        rootFilters: { isDeleted: false, isCanceled: false },
      });
      //check if input has singular check inputs and connect them checks node of node
      //check if input has check lists, then clone it's check items and connect to checks node of node
      addChecksToMaintenanceNodesInput?.checkLists &&
        (await Promise.all(
          addChecksToMaintenanceNodesInput.checkLists.map(async (checkListItem) => {
            await this.maintenanceRepository.addRelation({
              sourceNode: {
                sourceId: addChecksToMaintenanceNodesInput.maintenance.id,
                sourceLabels: addChecksToMaintenanceNodesInput.maintenance.labels,
              },
              targetNode: {
                targetId: checkListItem.checklist.id,
                targetLabels: checkListItem.checklist.labels,
              },
              relation: {
                relationName: RelationName.PARENT_OF,
              },
            });

            await this.schedulerService.addCheckListToScheduler({
              scheduleUID: checkListItem.scheduleUID,
              checklist: checkListItem.checklist,
            });
          }),
        ));
    } catch (e) {
      throw e;
    }
  }

  //temp function will be removed after
  //service mesh implementation
  async handleUserLogin() {
    try {
      const storedToken = await this.cacheManager.get('KC_TOKEN');
      if (!storedToken) {
        const userUrl = await this.configService.get('USER_URL');
        const username = await this.configService.get('WORKORDER_USER_NAME');
        const password = await this.configService.get('WORKORDER_USER_PASS');
        const loginResponse = await this.httpService.post(
          `${userUrl}/login`,
          {
            username,
            password,
          },
          {},
        );
        const token = loginResponse.access_token;
        const tokenType = loginResponse.token_type;
        const base64Payload = token.split('.')[1];
        const payloadBuffer = Buffer.from(base64Payload, 'base64');
        const updatedJwtPayload: JwtPayload = JSON.parse(payloadBuffer.toString()) as JwtPayload;
        const userId = updatedJwtPayload.sub;
        const userLocale = updatedJwtPayload.locale;
        await this.cacheManager.set('KC_TOKEN', tokenType + ' ' + token, 1000 * 60);
        await this.cacheManager.set('KC_USER_ID', userId, 1000 * 60);
        await this.cacheManager.set('KC_USER_LANGUAGE', 'en', 1000 * 60);
        return token
      }
      return storedToken
    } catch (e) {
      throw e;
    }
  }

  async handleTaskCreation({ payload: { schedulerRecord, targetId, targetLabels } }) {
    try {
      await this.handleUserLogin();
      const authToken = await this.cacheManager.get('KC_TOKEN');
      const authUserId = await this.cacheManager.get('KC_USER_ID');
      const language = await this.cacheManager.get('KC_USER_LANGUAGE');
      const realm = await this.configService.get('KEYCLOAK_REALM');

      //  const authToken = await this.cacheManager.get(`${await this.configService.get('KEYCLOAK_REALM')}-${await this.configService.get('SERVICE_ACCOUNT')}`)
      //  const authUserId = await this.cacheManager.get('KC_USER_ID');
      //   //const authUserId = await this.cacheManager.get(`${await this.configService.get('KEYCLOAK_REALM')}-${await this.configService.get('SERVICE_ACCOUNT')}-ID`);
      //  const language = await this.cacheManager.get('KC_USER_LANGUAGE');
      //  const realm = await this.configService.get('KEYCLOAK_REALM');

      const workSpace = await this.getPlanWorkSpace({
        workSpaceMaintenanceMain: {
          id: targetId,
          labels: targetLabels,
        },
      });

      const workflow = await this.getPlanWorkflow({
        workSpaceMaintenanceMain: {
          id: targetId,
          labels: targetLabels,
        },
      });
      const taskType = await this.getWorkFlowsTaskType({
        workflow: {
          id: workflow.identity.low,
          labels: workflow.labels,
        },
      });

      const workSpaceMaintenanceMainQ = await this.maintenanceRepository.WorkSpaceMaintenanceMainModel.find({
        selectionSet: `
        {
          maintenanceMains {
            id
            name
            woCategory
            prioritiy {
              name
              id
              code
            }
            createdbyUsers {
              name
              referenceId
              labels
            }
   
            responsibleUser {
              name
              referenceId
              labels
            }  
          }
        }
        `,
        where: {
          id: targetId,
        },
      });

      const createdTaskNode = await this.createMaintenanceTask(
        {
          taskName: workSpaceMaintenanceMainQ[0].maintenanceMains[0].name + ' (' + schedulerRecord.name + ')',
          workSpaceMaintenanceMain: {
            id: targetId,
            labels: targetLabels,
          },
          woCategory: workSpaceMaintenanceMainQ[0].maintenanceMains[0].woCategory,
          prioritiy: workSpaceMaintenanceMainQ[0].maintenanceMains[0].prioritiy[0]?.code,
          createdUser: {id:workSpaceMaintenanceMainQ[0].maintenanceMains[0].createdbyUsers[0].referenceId, label:["User"]},
     
          responsibleUser: {id:workSpaceMaintenanceMainQ[0].maintenanceMains[0].responsibleUser[0].referenceId, label:["User"]},
          workflow: {
            id: workflow.identity.low,
          },
          workspace: {
            id: workSpace.identity.low,
            labels: workSpace.labels,
          },
          taskType: {
            code: taskType.properties.code,
          },
        },
        {
          authorization: authToken,
          user: { id: authUserId },
          language: language,
          realm,
        },
      );

      //connect with sub scheduler
      //connect with plan maintenanceMain
      await this.maintenanceRepository.MaintenanceTaskModel.update({
        where: {
          id: createdTaskNode.id,
        },
        connect: {
          MaintenancePlan: [
            {
              edge: { isDeleted: false, isCanceled: false },
              where: { node: { id: workSpaceMaintenanceMainQ[0].maintenanceMains[0].id } },
            },
          ],
          SubSchedule: [
            {
              where: {
                node: {
                  id: schedulerRecord.id,
                },
              },
              edge: {
                isDeleted: false,
                isCanceled: false,
              },
            },
          ],
        },
      });

      return createdTaskNode;
    } catch (err) {
      throw err;
    }
  }

  async rollbackMaintenancePlanCreation(workspaceMaintenanceMainId, headers) {
    const user = JSON.parse(headers?.user);
    if (user) headers.user = user;
    // await this.schedulerService.deleteByTrId()
    const workspaceMaintenanceMain = await this.maintenanceRepository.rollbackMaintenancePlanCreation({
      workspaceMaintenanceMainId,
      user,
    });
    const trId = workspaceMaintenanceMain.trId;
    return await this.schedulerService.deleteByTrId(trId);
  }

  // async addFiles(data: FileUploadMetaInput, files: Upload[], header) {
  //   return await this.maintenanceRepository.addFiles(data, files, header);
  // }

  async addFilesV2(body, files: Express.Multer.File[], header) {
    return await this.maintenanceRepository.addFilesV2(body, files, header);
  }

  async addFilesV2Mobile(body, files: Express.Multer.File[], header) {
    return await this.maintenanceRepository.addFilesV2Mobile(body, files, header);
  }

  async cancelMaintenancePlans(maintenanceMainIds, header) {
    try {
      await this.maintenanceRepository.MaintenanceMainModel.update({
        where: {
          OR: maintenanceMainIds.map((maintenanceMainId) => ({
            id: maintenanceMainId,
            isDeleted: false,
            isCanceled: false,
          })),
        },
        update: {
          Status: [
            {
              where: { edge: { isDeleted: false, isCanceled: false } },
              update: { edge: { isDeleted: true, isCanceled: false } },
            },
          ],
        },
      });

      const findRecords = await this.maintenanceRepository.MaintenanceMainModel.find({
        selectionSet: `
          {
            WorkSpaceMaintenanceMains {
              TaskScheduler {
                  id
              }
            }
          }
          `,
        where: {
          OR: maintenanceMainIds.map((maintenanceMainId) => ({
            id: maintenanceMainId,
            isDeleted: false,
            isCanceled: false,
          })),
        },
      });
      await this.schedulerService.cancelSubSchedulers(
        findRecords[0].WorkSpaceMaintenanceMains[0].TaskScheduler.map((scheduler) => scheduler.id),
      );

      await this.maintenanceRepository.MaintenanceMainModel.update({
        where: {
          OR: maintenanceMainIds.map((maintenanceMainId) => ({
            id: maintenanceMainId,
            isDeleted: false,
            isCanceled: false,
          })),
        },
        update: {
          Status: [
            {
              where: { edge: { isDeleted: false, isCanceled: false } },
              update: { edge: { isDeleted: true, isCanceled: false } },
            },
          ],
        },
      });
      return await this.maintenanceRepository.MaintenanceMainStatusModel.update({
        where: { code: MaintenanceStatusCodesEnum.CANCELED },
        connect: {
          MaintenancePlan: [
            {
              where: { node: { id_IN: maintenanceMainIds } },
              edge: { isDeleted: false, isCanceled: false },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async updateMaintenancePlan(updateInput) {
    const { id } = updateInput;

    const workspaceUpdate = updateInput?.workspace;
    const workflowUpdate = updateInput?.workflow;
    const categoryUpdate = updateInput?.maintenanceCategory;
    const priorityUpdate = updateInput?.priority;
    const responsibleUserUpdate = updateInput?.responsibleUser;

    let updatedScope;
    /**
     * updatedAts
     * priority
     * maintenanceCategory
     */

    //  checkUpdatedScopes
    Object.keys(this.maintenanceScopes).map(async (key) => {
      if (Object.keys(updateInput).includes(key)) {
        updatedScope = key;
      }
    });

    const updatedScopeArgs = this.maintenanceScopes[updatedScope];

    const maintenanceMainNode = await this.maintenanceRepository.MaintenanceMainModel.find({
      selectionSet: `
      {
        MaintenanceTypeConnection (where: {edge: {isDeleted:false, isCanceled:false}}) {
          edges {
               node {
                code
              }
           }
        }
        
        prioritiyConnection (where: {edge: {isDeleted:false, isCanceled:false}}) {
             edges {
               node {
                code
              }
           }
        }

        responsibleUserConnection (where: {edge: {isDeleted:false, isCanceled:false}}) {
          edges {
           node {
             referenceId
            }
           }
          
        }
        
        ${updatedScopeArgs.scopeRoot} {
          willBeAppliedTo${updatedScopeArgs.scopeRoot} {
            referenceId
          }
        }
        WorkSpaceMaintenanceMains {
      
          workSpaces {
            id
          }

          workFlows {
            id
          }
        }
      }`,
      where: {
        id,
      },
    });

    // Scopes Control
    const mappedAvailableScopeIds = maintenanceMainNode[0][updatedScopeArgs.scopeRoot][0][
      `willBeAppliedTo${updatedScopeArgs.scopeRoot}`
    ].map((scope) => ~~scope.referenceId);
    const mappedNewScopeIds = updateInput[updatedScope].map((scope) => ~~scope.id);

    const scopesToConnect = mappedNewScopeIds.filter((id) => !mappedAvailableScopeIds.includes(id));
    const scopesToDisconnect = mappedAvailableScopeIds.filter((id) => !mappedNewScopeIds.includes(id));



        //responsible user control
        const updatedResponsibleUserPayload =
        responsibleUserUpdate?.id === maintenanceMainNode[0].responsibleUserConnection?.edges?.[0]?.node?.referenceId
          ? []
          : [
              {
                where: { node: { referenceId:  maintenanceMainNode[0].responsibleUserConnection?.edges?.[0]?.node?.referenceId } },
                update: { edge: { isDeleted:true, isCanceled:false } },
              },
              {
                connect: [
                  {
                    edge: { isDeleted:false, isCanceled:false },
                    overwrite: false,
                    where: {
                      node: {
                        referenceId: responsibleUserUpdate?.id,
                      },
                    },
                  },

                ],
              },
            ];




    // workSpace Control
    const updatedWorkSpacePayload =
      workspaceUpdate?.id === maintenanceMainNode[0].WorkSpaceMaintenanceMains[0].workSpaces[0].id
        ? []
        : [
            {
              where: { node: { id: maintenanceMainNode[0].WorkSpaceMaintenanceMains[0].workSpaces[0].id } },
              update: { edge: { isDeleted: true, isCanceled: false } },
            },
            {
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: {
                    node: {
                      id: workspaceUpdate.id,
                    },
                  },
                },
              ],
            },
          ];
    //workflow Control
    const updatedWorkflowPayload =
      workflowUpdate?.id === maintenanceMainNode[0].WorkSpaceMaintenanceMains[0].workFlows[0].id
        ? []
        : [
            {
              where: { node: { id: maintenanceMainNode[0].WorkSpaceMaintenanceMains[0].workFlows[0].id } },
              update: { edge: { isDeleted: true, isCanceled: false } },
            },
            {
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: {
                    node: {
                      id: workflowUpdate.id,
                    },
                  },
                },
              ],
            },
          ];
    //category control
    const updatedCategoryPayload =
      categoryUpdate?.code === maintenanceMainNode[0]?.MaintenanceTypeConnection?.[0]?.edges?.[0]?.node?.code
        ? []
        : [
            {
              where: { node: { code: maintenanceMainNode[0]?.MaintenanceTypeConnection?.[0]?.edges?.[0]?.node?.code } },
              update: { edge: { isDeleted:true, isCanceled:false } },
            },
            {
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: {
                    node: {
                      code: categoryUpdate.code,
                    },
                  },
                },
              ],
            },
          ];
    // const updatedPriorityPayload =
    //   priorityUpdate?.code === maintenanceMainNode[0].prioritiyConnection?.edges?.[0]?.node?.code
    //     ? []
    //     : [
    //         {
    //           where: { node: { code: maintenanceMainNode[0].prioritiyConnection?.edges?.[0]?.node?.code } },
    //           update: { edge: { isDeleted:true, isCanceled:false } },
    //         },
    //         {
    //           connect: [
    //             {
    //               edge: { isDeleted:false, isCanceled:false },
    //               where: {
    //                 node: {
    //                   code: priorityUpdate.code,
    //                 },
    //               },
    //             },
    //           ],
    //         },
    //       ];
    const connectOrCreateArg = await Promise.all(
      scopesToConnect.map(async (scopeId) => {
        return {
          where: {
            node: { referenceId: ~~scopeId },
          },
          onCreate: {
            edge: { isDeleted: false, isCanceled: false },
            node: {
              referenceId: ~~scopeId,
              referenceLabel: [updatedScopeArgs.scopeNodeLabel, Neo4jLabelEnum.VIRTUAL],
              urlType: updatedScopeArgs.urlType,
              url: await updatedScopeArgs.url(`${scopeId}`),
              isDeleted: false,
              isCanceled: false,
              canDelete: true,
            },
          },
        };
      }),
    );

    const updateArgs = await Promise.all(
      scopesToDisconnect.map(async (scopeId) => {
        return {
          update: { edge: { isDeleted: true, isCanceled: false } },
          where: {
            node: { referenceId: ~~scopeId },
          },
        };
      }),
    );

    let endDatetime = new Date(updateInput?.endDate)
    endDatetime.getMinutes() === 0 ? endDatetime.setDate(endDatetime.getDate() + 1):undefined
    endDatetime.getMinutes() === 0 ? endDatetime.setMinutes(endDatetime.getMinutes() - 1):undefined
    
    let sDate = updateInput?.startDate ? await this.neo4jService.getLocalDateTime(convertDateTimeToOtherTimeZone(updateInput?.startDate, 'UTC')) : undefined;
    let eDate = endDatetime ? (await this.neo4jService.getLocalDateTime(convertDateTimeToOtherTimeZone(endDatetime, 'UTC'))) : undefined;
   
  
    const maintenanceMain = await this.maintenanceRepository.MaintenanceMainModel.update({
      where: {
        id,
      },
      update: {
        ...(updateInput?.name && { name: updateInput.name }),
        ...(updateInput?.description && { description: updateInput.description }),
        ...(updateInput?.woCategory && { woCategory: updateInput.woCategory }),
        ...(sDate && { startDate: sDate }),
        ...(eDate && { endDate: eDate }),
        ...(updateInput?.tags && { tags: updateInput.tags }),
        //prioritiy: updatedPriorityPayload,
        MaintenanceType: updatedCategoryPayload,
        responsibleUser: updatedResponsibleUserPayload,
        responsibleUserVirtual: updatedResponsibleUserPayload,
        WorkSpaceMaintenanceMains: [
          {
            update: {
              node: {
                workSpaces: updatedWorkSpacePayload,
                workFlows: updatedWorkflowPayload,
              },
            },
          },
        ],
        ...(updatedScopeArgs?.scopeRoot && {
          [updatedScopeArgs.scopeRoot]: [
            {
              update: {
                node: {
                  [`willBeAppliedTo${updatedScopeArgs.scopeRoot}`]: [
                    {
                      connectOrCreate: connectOrCreateArg,
                    },
                    ...updateArgs,
                  ],
                },
              },
            },
          ],
        }),
      },
    });
  }
}
