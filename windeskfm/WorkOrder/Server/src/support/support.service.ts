/* eslint-disable @typescript-eslint/no-empty-function */
import { Inject, Injectable, forwardRef } from '@nestjs/common';

import { SupportRepository } from './repositories/support.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  SupportMainEntity,
  SupportPreviewEntity,
  TaskCreateEntity,
  WorkSpaceSupportMainEntity,
} from './entities/support.entity';
import {
  AddChecksToSupportNodesInput,
  CreateWorkSpaceSupportMainInput,
  FileUploadMetaInput,
  PrewiewProcessType,
  UpdateSupportPrewiewScheduleInput,
  Upload,
} from 'src/graphql/gql-types';

import { ConfigService } from '@nestjs/config';
import {
  SUPPORT_TASK_NODE_NOT_FOUND,
  NODE_NOTE_FOUND,
  WORKSPACE_SUPPORT_NODE_NOT_FOUND,
} from 'src/common/const/custom.support.error';

import { SchedulerService } from 'src/scheduler/scheduler.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { JwtPayload } from 'sgnm-neo4j-graphql/dist/types/jwt-payload';
import { SupportStatusCodesEnum } from './consts/support.constants';
import { CreateKafkaObjectWithTrId } from 'src/common/const/kafka.object.type';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { v4 as uuidv4 } from 'uuid';

import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { convertDateTimeToOtherTimeZone, getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';

@Injectable()
export class SupportService {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,
    @Inject(RepositoryEnums.SUPPORT)
    private readonly supportRepository: SupportRepository,
    private readonly configService: ConfigService,
    private readonly taskService: TaskOGMService,
    private readonly httpService: HttpRequestHandler,

    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,

    @Inject(forwardRef(() => SchedulerService))
    private readonly schedulerService: SchedulerService,
    private readonly kafkaService: NestKafkaService,
  ) {}

  get supportScopes() {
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
  /**
   *
   * creates a new Support Plan with properties and relations
   * @param createSupportInput {@linkcode CreateWorkSpaceSupportMainInput}
   * @param headers
   * @returns work
   */
  async create(createSupportInput: CreateWorkSpaceSupportMainInput, headers) {
    const user = JSON.parse(headers.user);
    headers.user = user;
    const trId = 'tr_' + uuidv4();

    const SupportMain = new SupportMainEntity();
    SupportMain.trId = trId;

    //connect assets or location

    if (createSupportInput?.name) SupportMain.name = createSupportInput?.name;
    if (createSupportInput?.description) SupportMain.description = createSupportInput?.description;

    if (createSupportInput?.startDate)
      SupportMain.startDate = await this.neo4jService.getLocalDateTime(
        convertDateTimeToOtherTimeZone(createSupportInput?.startDate, 'UTC'),
      );
    if (createSupportInput?.endDate)
      SupportMain.endDate = await this.neo4jService.getLocalDateTime(
        convertDateTimeToOtherTimeZone(createSupportInput?.endDate, 'UTC'),
      );

    if (createSupportInput?.tags) SupportMain.tags = createSupportInput?.tags;
    // SupportMain.woCategory = createSupportInput?.woCategory;
    Object.keys(this.supportScopes).map(async (key) => {
      if (Object.keys(createSupportInput).includes(key)) {
        SupportMain.scopeType = key;
      }
    });
    // create node
    const newNode = await this.supportRepository.create(SupportMain, headers);

    //assign a default state
    await this.supportRepository.updateSupportPlansStatus([newNode.identity.low], SupportStatusCodesEnum.PUBLISHED);

    const createdScopeMainNodes = {};
    //check if any of the scope keys exist in the input DTO then create the relation
    await Promise.all(
      Object.keys(this.supportScopes).map(async (key) => {
        if (Object.keys(createSupportInput).includes(key)) {
          // SupportMain.scopeType = key;
          //create the root nodes first
          const scopeMainRec = await this.supportRepository.createSupportScopeMainNodeForNode(
            {
              rootNode: {
                id: newNode.identity.low,
                labels: newNode.labels,
                trId: trId,
              },
              scope: {
                labels: [this.supportScopes[key].scopeRoot],
              },
            },
            headers,
          );

          createdScopeMainNodes[key] = {
            id: scopeMainRec.identity.low,
            labels: scopeMainRec.labels,
          };

          //connect selected asset
          createSupportInput[key].map(async (node) => {
            await this.supportRepository.createAndConnectVirtualNode({
              sourceNode: {
                sourceId: createdScopeMainNodes[key].id,
                sourceLabels: createdScopeMainNodes[key].labels,
              },
              targetNode: {
                referenceLabels: node.labels,
                targetId: node.id,
                targetLabels: [this.supportScopes[key].scopeNodeLabel],
                targetUrl: await this.supportScopes[key].url(node.id),
                trId: trId,
              },
              virtualNodeContext: {
                urlType: this.supportScopes[key].urlType,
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
    if (createSupportInput?.supportCategory) {
      await this.supportRepository.addClassification({
        classification: createSupportInput?.supportCategory,
        supportMain: {
          id: newNode.identity.low,
          labels: newNode.labels,
        },
      });
    }
    //add created by user
    await this.supportRepository.createAndConnectVirtualNode({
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
     await this.supportRepository.createAndConnectVirtualNode({
      sourceNode: {
        sourceId: newNode.identity.low,
        sourceLabels: newNode.labels,
      },
      targetNode: {
        referenceLabels: [Neo4jLabelEnum.USER],

        targetId: createSupportInput?.responsibleUser?.id,
        targetLabels: [Neo4jLabelEnum.USER],
        targetUrl: `${await this.configService.get('USER_URL')}/${createSupportInput?.responsibleUser?.id}`,
      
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

    // //add priority if Exists
    // if (createSupportInput?.priority) {
    //   await this.supportRepository.addPriority({
    //     priority: createSupportInput?.priority,
    //     supportMain: {
    //       id: newNode.identity.low,
    //       labels: newNode.labels,
    //     },
    //   });
    // }

    //add documents if Exists
    if (!!createSupportInput?.documents) {
      await Promise.all(
        createSupportInput?.documents.map(async (documentItem) => {
          await this.supportRepository.addDocumentToNode({
            documentData: documentItem.url,
            node: newNode,
          });
        }),
      );
    }

    const workspaceSupportMainEntity = new WorkSpaceSupportMainEntity();
    workspaceSupportMainEntity.trId = trId;

    const workspaceSupportMainCreatedNode = await this.supportRepository.createRelatedNode({
      labels: [Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN],
      properties: workspaceSupportMainEntity,
    });
    await this.supportRepository.addRelation({
      targetNode: {
        targetId: workspaceSupportMainCreatedNode.identity.low,
        targetLabels: workspaceSupportMainCreatedNode.labels,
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
    await this.supportRepository.addRelation({
      targetNode: {
        targetId: createSupportInput.workspace.id,
        targetLabels: createSupportInput.workspace.labels,
      },
      sourceNode: {
        sourceId: workspaceSupportMainCreatedNode.identity.low,
        sourceLabels: workspaceSupportMainCreatedNode.labels,
      },
      relation: {
        relationName: RelationName.PARENT_OF,
      },
    });
    await this.supportRepository.addRelation({
      targetNode: {
        targetId: createSupportInput.workflow.id,
        targetLabels: createSupportInput.workflow.labels,
      },
      sourceNode: {
        sourceId: workspaceSupportMainCreatedNode.identity.low,
        sourceLabels: workspaceSupportMainCreatedNode.labels,
      },
      relation: {
        relationName: RelationName.PARENT_OF,
      },
    });

    const { identity, labels, properties } = workspaceSupportMainCreatedNode;
    return { id: identity.low, labels, ...properties };
  }

  async getPlanWorkflow({ workSpaceSupportMain }) {
    const workflowRecord = await this.supportRepository.getRelatedNodes({
      sourceNode: {
        sourceLabels: workSpaceSupportMain.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: workSpaceSupportMain.id,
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

  async getPlanWorkSpace({ workSpaceSupportMain }) {
    const workspaceRecord = await this.supportRepository.getRelatedNodes({
      sourceNode: {
        sourceLabels: workSpaceSupportMain.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: workSpaceSupportMain.id,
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

  async getPreviewsWorkspaceSupportMain({ preview }) {
    const workspaceSupportMainRecord = await this.supportRepository.getRelatedNodes({
      sourceNode: {
        sourceLabels: preview.labels,
        sourceProps: {
          isDeleted: false,
          isCanceled: false,
        },
        sourceId: preview.id,
      },
      targetNode: {
        targetProps: {
          isDeleted: false,
          isCanceled: false,
        },
        targetLabels: [Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN],
      },
      relation: {
        relationName: RelationName.PARENT_OF,
        relationProperties: {
          isDeleted: false,
          isCanceled: false,
        },
        isReverse: true,
      },
    });

    return workspaceSupportMainRecord[0].get('children');
  }

  async getWorkFlowsTaskType({ workflow }) {
    const workspaceSupportMainRecord = await this.supportRepository.getRelatedNodes({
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

    return workspaceSupportMainRecord[0].get('children');
  }

  /**
   * connects workspace node with the workspace main node
   *
   * @param workSpaceSupportMain - contains id and labels properties
   * @param workSpace - contains contains id and labels properties
   * @returns void
   *
   */
  async connectWorkSpaceWithWorkspaceSupport({ workSpaceSupportMain, workSpace }, headers) {
    await this.supportRepository.addRelation({
      sourceNode: {
        sourceId: workSpace.id,
        sourceLabels: workSpace.labels,
      },
      targetNode: {
        targetId: workSpaceSupportMain.id,
        targetLabels: workSpaceSupportMain.labels,
      },
      relation: {
        relationName: RelationName.HAS_SUPPORT_PLAN,
      },
    });
  }

  //V2
  async createSupportTask({ workSpaceSupportMain, taskName, workflow, woCategory, workspace, taskType, prioritiy, createdUser, responsibleUser }, headers) {
    // const user = headers.user;
    const timeZone = await this.configService.get('TASK_TIMEZONE');
    const { language } = headers;
    let createTaskInput = new TaskCreateEntity();
    createTaskInput["createTaskParamsInput"] = {isMyWork: true};
    createTaskInput["taskPropsInput"] = {name:taskName, description: '', timeZone};
    createTaskInput["createTaskRelationsInCodeInput"] = {woCategory:[woCategory], templatedBy: taskType.code , priority: [prioritiy]};
    createTaskInput["createTaskRelationsOutInput"] = {requestedBy: [responsibleUser]};
    createTaskInput["createTaskRelationsInIdInput"] = {depended_on:workflow?.id?.toString()};

    // create
    const realm = await this.configService.get('KEYCLOAK_REALM');
    const createdTaskNode = await this.taskService.createTaskWithOGM(createTaskInput, {
      ...headers,
      language,
      realm,
    });

    //connect
    const relation = await this.supportRepository.addRelation({
      sourceNode: {
        sourceId: workSpaceSupportMain.id,
        sourceLabels: [Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN],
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
      await this.supportRepository.checkForRootNode(SUPPORT_TASK_NODE_NOT_FOUND, {
        rootNodeId: task.id,
        rootNodeLabels: task.label,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      //connect
      const relation = await this.supportRepository.addRelation({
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

  async addWorkFlowToPreview({ workflow, preview }, headers) {
    try {
      await this.supportRepository.connectWorkflowsWithNode(
        {
          node: {
            id: preview.id,
            labels: preview.labels,
          },
          workflow: {
            id: workflow.id,
            labels: workflow.labels,
          },
        },
        headers,
      );

      await this.supportRepository.updateRelatedNode({
        node: { id: preview.id, labels: preview.labels },
        update: {
          updatedProps: {
            hasWorkflow: true,
          },
        },
      });
      return { preview, workflow };
    } catch (e) {
      throw e;
    }
  }

  async addWorkFlowToSupportTask({ supportTask, workflow }, headers) {
    try {
      await this.supportRepository.connectWorkflowsWithNode(
        {
          node: {
            id: supportTask.id,
            labels: supportTask.labels,
          },
          workflow: {
            id: workflow.id,
            labels: workflow.labels,
          },
        },
        headers,
      );

      return { supportTask, workflow };
    } catch (e) {
      throw e;
    }
  }

  async addChecksToSupportNodes(addChecksToSupportNodesInput: AddChecksToSupportNodesInput, headers) {
    try {
      await this.supportRepository.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: addChecksToSupportNodesInput.support.id,
        rootNodeLabels: addChecksToSupportNodesInput.support.labels,
        rootFilters: { isDeleted: false, isCanceled: false },
      });
      //check if input has singular check inputs and connect them checks node of node
      //check if input has check lists, then clone it's check items and connect to checks node of node
      addChecksToSupportNodesInput?.checkLists &&
        (await Promise.all(
          addChecksToSupportNodesInput.checkLists.map(async (checkListItem) => {
            await this.supportRepository.addRelation({
              sourceNode: {
                sourceId: addChecksToSupportNodesInput.support.id,
                sourceLabels: addChecksToSupportNodesInput.support.labels,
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
      }
    } catch (e) {
      throw e;
    }
  }

  async handleTaskCreation({ payload: { schedulerRecord, targetId, targetLabels } }) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      await this.handleUserLogin();
      const authToken = await this.cacheManager.get('KC_TOKEN');
      const authUserId = await this.cacheManager.get('KC_USER_ID');
      const language = await this.cacheManager.get('KC_USER_LANGUAGE');

      // const realm =await this.configService.get('KEYCLOAK_REALM')
      // await this.handleUserLogin();
      // const authToken = await this.cacheManager.get('KC_TOKEN');
      // const authUserId = await this.cacheManager.get('KC_USER_ID');
      // const language = await this.cacheManager.get('KC_USER_LANGUAGE');

      const workSpace = await this.getPlanWorkSpace({
        workSpaceSupportMain: {
          id: targetId,
          labels: targetLabels,
        },
      });

      const workflow = await this.getPlanWorkflow({
        workSpaceSupportMain: {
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
      const workSpaceSupportMainQ = await this.supportRepository.WorkSpaceSupportMainModel.find({
        selectionSet: `
        {
            supportMains {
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

      const createdTaskNode = await this.createSupportTask(
        {
          taskName: workSpaceSupportMainQ[0].supportMains[0].name + ' (' + schedulerRecord.name + ')',
          workSpaceSupportMain: {
            id: targetId,
            labels: targetLabels,
          },
          woCategory: workSpaceSupportMainQ[0].supportMains[0].woCategory,
          prioritiy: workSpaceSupportMainQ[0].supportMains[0].prioritiy[0]?.code,
          createdUser: {id:workSpaceSupportMainQ[0].supportMains[0].createdbyUsers[0].referenceId, label:["User"]},
         
          responsibleUser: {id:workSpaceSupportMainQ[0].supportMains[0].responsibleUser[0].referenceId, label:["User"]},
         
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
      //connect with plan supportMain
      await this.supportRepository.SupportTaskModel.update({
        where: {
          id: createdTaskNode.id,
        },
        connect: {
          SupportPlan: [
            {
              edge: { isDeleted: false, isCanceled: false },
              where: { node: { id: workSpaceSupportMainQ[0].supportMains[0].id } },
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
      console.error(err);
      throw err;
    }
  }

  async rollbackSupportPlanCreation(workspaceSupportMainId, headers) {
    const user = JSON.parse(headers.user);
    headers.user = user;
    const plan = await this.supportRepository.rollbackSupportPlanCreation({
      workspaceSupportMainId,
      user,
    });
    const trId = plan.trId;
    return await this.schedulerService.deleteByTrId(trId);
  }

  async addFiles(data: FileUploadMetaInput, files: Upload[], header) {
    return await this.supportRepository.addFiles(data, files, header);
  }

  async addFilesV2(body, files: Express.Multer.File[], header) {
    return await this.supportRepository.addFilesV2(body, files, header);
  }

  async cancelSupportPlans(supportMainIds, header) {
    try {
      await this.supportRepository.SupportMainModel.update({
        where: {
          OR: supportMainIds.map((supportMainId) => ({ id: supportMainId, isDeleted: false, isCanceled: false })),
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
      console.log('cancel scheduler');
      const findRecords = await this.supportRepository.SupportMainModel.find({
        selectionSet: `
          {
            WorkSpaceSupportMains {
              previewScheduler {
                subSchedule {
                  id
                }
              }
            }
          }
          `,
        where: {
          OR: supportMainIds.map((supportMainId) => ({ id: supportMainId, isDeleted: false, isCanceled: false })),
          // OR:[{id: 414, isDeleted:false, isCanceled:false}]
        },
      });
      console.log('find records', findRecords);

      await this.schedulerService.cancelSubSchedulersForSupport(
        findRecords[0].WorkSpaceSupportMains[0].previewScheduler[0].subSchedule.map((scheduler) => scheduler.id),
      );
      console.log({ findRecords });
      await this.supportRepository.SupportMainModel.update({
        where: {
          OR: supportMainIds.map((supportMainId) => ({ id: supportMainId, isDeleted: false, isCanceled: false })),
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
      return await this.supportRepository.SupportMainStatusModel.update({
        where: { code: SupportStatusCodesEnum.CANCELED },
        connect: {
          SupportPlan: [
            {
              where: { node: { id_IN: supportMainIds } },
              edge: { isDeleted: false, isCanceled: false },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async ConnectVirtualTaskWithScope(data: any) {
    const trId = 'tr_' + generateUuid();

    const itemKafkaObject: CreateKafkaObjectWithTrId = {
      parentId: data.scopes[0].id,
      parentLabel: data.scopes[0].labels,
      referenceId: data.scopes[0].id,
      referenceLabel: data.scopes[0].labels,
      url: data.task.url,
      relationName: RelationName.SUPPORTS,
      virtualNodeLabels: data.task.labels,
      virtualPropertyFieldForTargetDatabase: '',
      name: data.task.name,
      trId: trId,
    };

    try {
      switch (data.scopes[0].labels[0]) {
        case Neo4jLabelEnum.COMPONENT:
          await this.kafkaService.producerSendMessage('createComponentRelation', JSON.stringify(itemKafkaObject));

          break;

        case Neo4jLabelEnum.SYSTEM:
          await this.kafkaService.producerSendMessage('createSystemRelation', JSON.stringify(itemKafkaObject));

          break;

        case Neo4jLabelEnum.FACILITY_STRUCTURE:
          await this.kafkaService.producerSendMessage('createStructureRelation', JSON.stringify(itemKafkaObject));

          break;
        default:
          throw new Error('Invalid Kafka Endpoint');
          break;
      }
    } catch (error) {
      throw error;
    }
  }
  async updateSupportPlan(updateInput) {
    const { id } = updateInput;

    const workspaceUpdate = updateInput?.workspace;
    const workflowUpdate = updateInput?.workflow;
    const categoryUpdate = updateInput?.supportCategory;
    const priorityUpdate = updateInput?.priority;
    const responsibleUserUpdate = updateInput?.responsibleUser; 

    let updatedScope;
    /**
     * updatedAts
     * priority
     * supportCategory
     */

    //  checkUpdatedScopes
    Object.keys(this.supportScopes).map(async (key) => {
      if (Object.keys(updateInput).includes(key)) {
        updatedScope = key;
      }
    });

    const updatedScopeArgs = this.supportScopes[updatedScope];

    const supportMainNode = await this.supportRepository.SupportMainModel.find({
      selectionSet: `
      {
             SupportTypeConnection (where: {edge: {isDeleted:false, isCanceled:false}}) {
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
        WorkSpaceSupportMains {
      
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
    const mappedAvailableScopeIds = supportMainNode[0][updatedScopeArgs.scopeRoot][0][
      `willBeAppliedTo${updatedScopeArgs.scopeRoot}`
    ].map((scope) => ~~scope.referenceId);
    const mappedNewScopeIds = updateInput[updatedScope].map((scope) => ~~scope.id);

    const scopesToConnect = mappedNewScopeIds.filter((id) => !mappedAvailableScopeIds.includes(id));
    const scopesToDisconnect = mappedAvailableScopeIds.filter((id) => !mappedNewScopeIds.includes(id));
    // workSpace Control
    console.log('supportMainNode[0]', supportMainNode[0]);


 
    

        //responsible user control
        const updatedResponsibleUserPayload =
        responsibleUserUpdate?.id === supportMainNode[0].responsibleUserConnection?.edges?.[0]?.node?.referenceId
          ? []
          : [
              {
                where: { node: { referenceId:  supportMainNode[0].responsibleUserConnection?.edges?.[0]?.node?.referenceId } },
                update: { edge: { isDeleted:true, isCanceled:false } },
              },
              {
                connect: [
                  {
                    edge: { isDeleted:false, isCanceled:false },
                    overwrite:false,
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
      workspaceUpdate?.id === supportMainNode[0].WorkSpaceSupportMains[0].workSpaces[0].id
        ? []
        : [
            {
              where: { node: { id: supportMainNode[0].WorkSpaceSupportMains[0].workSpaces[0].id } },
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
      workflowUpdate?.id === supportMainNode[0].WorkSpaceSupportMains[0].workFlows[0].id
        ? []
        : [
            {
              where: { node: { id: supportMainNode[0].WorkSpaceSupportMains[0].workFlows[0].id } },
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
      categoryUpdate?.code === supportMainNode[0]?.SupportTypeConnection?.[0]?.edges?.[0]?.node?.code
        ? []
        : [
            {
              where: { node: { code: supportMainNode[0]?.SupportTypeConnection?.[0]?.edges?.[0]?.node?.code } },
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
    //   priorityUpdate?.code === supportMainNode[0].prioritiy[0].code
    //     ? []
    //     : [
    //         {
    //           where: { node: { code: supportMainNode[0].prioritiy[0].code } },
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
   
    //
    const supportMain = await this.supportRepository.SupportMainModel.update({
      where: {
        id,
      },
      update: {
        ...(updateInput?.name && { name: updateInput.name }),
        ...(updateInput?.description && { description: updateInput.description }),
        ...(updateInput?.woCategory && { woCategory: updateInput.woCategory }),
        ...(updateInput?.startDate && { startDate: sDate }),
        ...(updateInput?.endDate && { endDate: eDate }),
        ...(updateInput?.tags && { tags: updateInput.tags }),
        //prioritiy: updatedPriorityPayload,
        SupportType: updatedCategoryPayload,
        responsibleUser: updatedResponsibleUserPayload,
        responsibleUserVirtual: updatedResponsibleUserPayload,
        WorkSpaceSupportMains: [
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
