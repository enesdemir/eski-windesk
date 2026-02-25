import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import {
  CheckItem,
  CheckItemRelationInput,
  DeleteCheckItemRelationInput,
  DeleteRegulationRelationInput,
  UpdateCheckListInput,
  CopyChecklistInput,
} from 'src/graphql/gql-types';
import { CheckListsInterface } from 'src/common/interface/checklists.interface';
import { RelationName } from 'src/common/const/relation.name.enum';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Node_Not_Found } from 'src/common/const/custom.classification.error';

import { ConfigService } from '@nestjs/config';
import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import { CheckListValueEffortCreateFieldInput } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

import {
  convertDateTimesInObjectToOtherTimeZone,
  convertDateTimeToOtherTimeZone,
  getCurrentTimeForTimeZone,
} from 'src/common/func/common.func';
import { TaskServiceV2 } from 'src/task/service/V2/task.service';
import { TaskService } from 'src/task/service/V1/task.service';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RedisService } from 'src/redis/service/redis.service';
import { InjectModel } from '@nestjs/mongoose';
import { MongoSchemaEnum } from '../dto/siemens.response.dto';
import { Model } from 'mongoose';
import { KeyValueDocument } from '../schemas/key.value.schema';




function generateUuid() {
  return uuidv4();
}



// import { createClient } from 'redis';
// const client = createClient();
// client.on('error', (err) => console.error('Redis Client Error', err));


@Injectable()
export class CheckListsService {
  constructor(
    @InjectModel(MongoSchemaEnum.KEYVALUE) private readonly  keyValueModel: Model<KeyValueDocument>,
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,
    @Inject(RepositoryEnums.CHECK_LISTS)
    private readonly checkListsRepository: CheckListsInterface<CheckItem>,
   
    private readonly baseRepository: BaseRepository,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly kafkaService: NestKafkaService,
    private readonly taskServiceV2: TaskServiceV2,
    private readonly taskService: TaskService,
    private readonly redisService: RedisService 
  ) {}

  async createCheckList(createCheckListDto, header) {
    convertDateTimesInObjectToOtherTimeZone(createCheckListDto, 'UTC');
    return await this.checkListsRepository.create(createCheckListDto, header);
  }

  async updateCheckItemRelation(updateCheckItemRelationDto: CheckItemRelationInput, header) {
    const { id, labels, checkItems } = updateCheckItemRelationDto;
    const { realm } = header;
    const nodes = await this.baseRepository.findParentsByRealm(Node_Not_Found, {
      sourceNode: { sourceId: +id, sourceLabels: labels, sourceProps: { isDeleted: false, isCanceled: false } },
      targetNode: {
        targetLabels: [Neo4jLabelEnum.CHECKLISTS],
        targetProps: { isDeleted: false, isCanceled: false, realm },
      },
      relation: { relationName: RelationName.PARENT_OF, relationProperties: { isDeleted: false, isCanceled: false } },
    });

    for (let index = 0; index < checkItems.length; index++) {
      return await this.checkListsRepository.updateRelation(
        { mainNodeId: id, mainNodeLabel: labels, mainNodeProps: { isDeleted: false, isCanceled: false } },
        checkItems,
        { isDeleted: false, isCanceled: false, isActive: true },
        RelationName.INCLUDES,
        { isDeleted: false, isCanceled: false },
        { ...checkItems[index].props },
        header,
      );
    }

    return nodes.get('children');
  }

  async deleteCheckItemRelation(deleteCheckItemRelationDto: DeleteCheckItemRelationInput, header) {
    const { id, labels, checkItems } = deleteCheckItemRelationDto;
    return await this.checkListsRepository.updateRelation(
      { mainNodeId: id, mainNodeLabel: labels, mainNodeProps: { isDeleted: false, isCanceled: false } },
      checkItems,
      { isDeleted: false, isCanceled: false, isActive: true },
      RelationName.INCLUDES,
      { isDeleted: false, isCanceled: false },
      { isDeleted: true, isCanceled: false },
      header,
    );
  }

  async deleteRegulationRelation(deleteCheckItemRelationDto: DeleteRegulationRelationInput, header) {
    const { id, labels, regulations } = deleteCheckItemRelationDto;
    const { realm } = header;
    const checkListsNode = await this.baseRepository.findParentsByRealm(Node_Not_Found, {
      sourceNode: { sourceId: +id, sourceLabels: labels, sourceProps: { isDeleted: false, isCanceled: false } },
      targetNode: {
        targetLabels: [Neo4jLabelEnum.CHECKLISTS],
        targetProps: { isDeleted: false, isCanceled: false, realm },
      },
      relation: { relationName: RelationName.PARENT_OF, relationProperties: { isDeleted: false, isCanceled: false } },
    });

    const childrenCount = await this.baseRepository.getRelatedNodes({
      sourceNode: { sourceId: +id, sourceLabels: labels, sourceProps: { isDeleted: false, isCanceled: false } },
      targetNode: { targetLabels: [Neo4jLabelEnum.REGULATION], targetProps: { isDeleted: false, isCanceled: false } },
      relation: { relationName: RelationName.HAS, relationProperties: { isDeleted: false, isCanceled: false } },
    });

    for (let index = 0; index < childrenCount.length; index++) {
      await this.checkListsRepository.updateRelation(
        { mainNodeId: id, mainNodeLabel: labels, mainNodeProps: { isDeleted: false, isCanceled: false } },
        regulations,
        { isDeleted: false, isCanceled: false },
        RelationName.HAS,
        { isDeleted: false, isCanceled: false },
        { isDeleted: true, isCanceled: false },
        header,
      );

      await this.baseRepository.updateRelatedNode({
        node: { id: regulations[index].id, labels: regulations[index].labels },
        update: { updatedProps: { isDeleted: true, isCanceled: false } },
      });
    }
    return checkListsNode.get('children');
  }

  async updateCheckList(updateCheckListDto: UpdateCheckListInput, header) {
    const { id, payload } = updateCheckListDto;
    convertDateTimesInObjectToOtherTimeZone(payload, 'UTC');

    return await this.checkListsRepository.update(id, payload, header);
  }

  async deleteCheckList(id: string, header) {
    return await this.checkListsRepository.delete(id, header);
  }

  async getCheckItemsOfList(id: string, header) {
    return await this.checkListsRepository.getCheckItems(id, header);
  }

  async startCheckListValue(taskType, { scopeId, checkListId, scopeLabel, taskId }, header) {
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const user = JSON.parse(header.user);
    header.user = user;
    const checkListValueQuery = await this.checkListsRepository.CheckListModel.find({
      selectionSet: `
       {
          CheckListValues { 
            id
            labels
            key
          }
      }
        `,
      where: {
        id: checkListId,
        CheckListValues_SOME: {
          ...(taskType === 'Maintenance' && {
            MaintenanceTask_SOME: {
              id: taskId,
            },
          }),
          ...(taskType === 'Support' && {
            SupportTask_SOME: {
              id: taskId,
            },
          }),
          [`${scopeLabel}_SOME`]: {
            id: scopeId,
          },
        },
      },
      context: {
        scopeLabel,
      },
    });
    //already exist
    if (!!checkListValueQuery?.[0]?.CheckListValues?.length) return checkListValueQuery[0].CheckListValues[0];
    else {
      //start a new one
      const created = await this.checkListsRepository.CheckListModel.update({
        selectionSet: `
       {
          checkLists {
          CheckListValues { 
            id
            labels
            key
            Component {
              id
              referenceId
            }
            System {
              id
              referenceId
            }
            FacilityStructure {
              id
              referenceId
            }
          }
        }
    }
        `,
        where: {
          id: checkListId,
        },
        update: {
          CheckListValues: [
            {
              create: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  node: {
                    name: 'List Value',
                    isDeleted: false,
                    isCanceled: false,
                    key: uuidv4(),
                    createdAt: currentDateTimeAsUTC,
                    // CheckList: { connect: [{ where: { node: { id: checkListId } }, edge: { isDeleted:false, isCanceled:false } }] },
                    Status: {
                      connect: [
                        { where: { node: { code: 'Started' } }, edge: { isDeleted: false, isCanceled: false } },
                      ],
                    },
                    ScopeItem: {
                      connect: [{ where: { node: { id: scopeId } }, edge: { isDeleted: false, isCanceled: false } }],
                    },
                    ...(taskType === 'Maintenance' && {
                      MaintenanceTask: {
                        connect: [{ where: { node: { id: taskId } }, edge: { isDeleted: false, isCanceled: false } }],
                      },
                    }),
                    ...(taskType === 'Support' && {
                      SupportTask: {
                        connect: [{ where: { node: { id: taskId } }, edge: { isDeleted: false, isCanceled: false } }],
                      },
                    }),
                    Technician: {
                      connectOrCreate: [
                        {
                          where: {
                            node: { referenceId: user.id },
                          },
                          onCreate: {
                            node: {
                              url: `${await this.configService.get('USER_URL')}/${user.id}`,
                              urlType: 'GET',
                              referenceId: user.id,
                              referenceLabel: [Neo4jLabelEnum.USER],
                            },
                            edge: { isDeleted: false, isCanceled: false },
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
          ],
        },
        context: {
          scopeLabel,
        },
      });
      if (scopeLabel === 'Component') {
        // await this.checkListsRepository.ComponentVirtualTaskModel.update({
        //   where: {
        //     id: created.checkLists[0].CheckListValues?.[0].Component?.[0]?.id, 
        //     referenceId: created.checkLists[0].CheckListValues?.[0].Component?.[0]?.referenceId,
        //     isDeleted:false,
        //     isCanceled:false
        //   },
        //   update: {
        //      start:true
        //   }
        // })
        await this.handleComponentSuppression({
          kind: scopeLabel,
          componentId: created.checkLists[0].CheckListValues?.[0].Component[0]?.referenceId,
          cmd: true,
          key: created.checkLists[0].CheckListValues?.[0].key,
          start: true
        });
      }
      if (scopeLabel === 'FacilityStructure') {
        // await this.checkListsRepository.FacilityStructureVirtualTaskModel.update({
        //   where: {
        //     id: created.checkLists[0].CheckListValues?.[0].FacilityStructure?.[0]?.id, 
        //     referenceId: created.checkLists[0].CheckListValues?.[0].FacilityStructure?.[0]?.referenceId,
        //     isDeleted:false,
        //     isCanceled:false
        //   },
        //   update: {
        //      start:true
        //   }
        // })
        await this.handleComponentSuppression({
          kind: scopeLabel,
          componentId: created.checkLists[0].CheckListValues?.[0].FacilityStructure[0]?.referenceId,
          cmd: true,
          key: created.checkLists[0].CheckListValues?.[0].key,
          start: true
        });
      }

      return created.checkLists[0].CheckListValues[0];
    }
  }

  async updateCheckListValueStatus({ checkListValueId, status }, headers) {
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    await this.checkListsRepository.CheckListValueModel.update({
    
      where: {
        id: checkListValueId,
      },
      update: {
        Status: [
          {
            where: { edge: { isDeleted: false, isCanceled: false } },
            update: { edge: { isDeleted: true, isCanceled: false } },
          },
        ],
        completionTime: currentDateTimeAsUTC,
        // isCompleted: true,
      },
    });
    if (status === 'Finished') {
      const ChecklistValues = await this.getChecklistValueScope({ checkListValueId });
      // const db =  await this.configService.get('INTEGRATION_DB_NAME'); 
      // this.logModel.db = db;
      if (ChecklistValues?.[0]?.Component?.length > 0) {
        // const componentBeginnigAlarmStatus = await this.checkListsRepository.ComponentVirtualTaskModel.find({
        //    where: {
        //     id: ChecklistValues?.[0].Component?.[0]?.id, 
        //     referenceId: ChecklistValues?.[0]?.Component?.[0]?.referenceId,
        //     isDeleted:false,
        //     isCanceled:false
        //    },
        //   selectionSet: `
        //    {
        //     start
        //    }
        //   `
        // });

    
      
        //const componentBeginnigAlarmStatus = await client.get(`'id:${ChecklistValues?.[0]?.Component?.[0]?.referenceId}'`);
        //const componentBeginnigAlarmStatus = await this.redisService.get(`checklist_${ChecklistValues?.[0].key}_device_${ChecklistValues?.[0]?.Component?.[0]?.referenceId}`);

        
        const acckey = `checklist_${ChecklistValues?.[0].key}_device_${ChecklistValues?.[0]?.Component?.[0]?.referenceId}`;
         const componentBeginnigAlarmStatus = await this.keyValueModel.findOne({key: acckey }) 
        
        const cmd = componentBeginnigAlarmStatus?.valueBoolean != null ? componentBeginnigAlarmStatus?.valueBoolean: false; 
        await this.handleComponentSuppression({
          kind: 'Component',
          componentId: ChecklistValues?.[0].Component?.[0]?.referenceId,
          cmd,
          key: ChecklistValues?.[0].key,
          start: false
        });
      }
      if (ChecklistValues?.[0].FacilityStructure?.length > 0) {
        //  const facilityStructureBeginnigAlarmStatus = await this.checkListsRepository.FacilityStructureVirtualTaskModel.find({
        //    where: {
        //     id: ChecklistValues?.[0]?.FacilityStructure?.[0]?.id, 
        //     referenceId: ChecklistValues?.[0].FacilityStructure?.[0]?.referenceId,
        //     isDeleted:false,
        //     isCanceled:false
        //    },
        //   selectionSet: `
        //    {
        //     start
        //    }
        //   `
        // });

        // const facilityStructureBeginnigAlarmStatus = await client.get(`'id:${ChecklistValues?.[0]?.FacilityStructure?.[0]?.referenceId}'`);
        //const facilityStructureBeginnigAlarmStatus = await this.redisService.get(`checklist_${ChecklistValues?.[0].key}_location_${ChecklistValues?.[0]?.FacilityStructure?.[0]?.referenceId}`);
        const akey =  `checklist_${ChecklistValues?.[0].key}_location_${ChecklistValues?.[0]?.FacilityStructure?.[0]?.referenceId}`
        const facilityStructureBeginnigAlarmStatus = await this.keyValueModel.findOne({key: akey})
        const cmd = facilityStructureBeginnigAlarmStatus?.valueBoolean != null ? facilityStructureBeginnigAlarmStatus?.valueBoolean: false;  
        await this.handleComponentSuppression({
          kind: 'FacilityStructure',
          componentId: ChecklistValues?.[0].FacilityStructure?.[0]?.referenceId,
          cmd,
          key: ChecklistValues?.[0].key,
          start:  false
        });
      }

      const materials = await this.getChecklistValueUsedMaterials({ checkListValueId });
      if (
        materials[0]?.UsedResourcesConnection?.edges?.length > 0 ||
        materials[0]?.UsedSpareConnection?.edges?.length > 0
      ) {
        await this.taskService.faultTaskWareHouseAndUserInventoryProcesses(checkListValueId, headers, [
          Neo4jLabelEnum.CHECK_LIST_VALUES,
        ]);
      }
    }
    return await this.checkListsRepository.CheckListValueModel.update({
      where: {
        id: checkListValueId,
      },
      connect: {
        Status: [
          {
            where: { node: { code: status } },
            edge: { isDeleted: false, isCanceled: false },
          },
        ],
      },
    });
  }
  async getChecklistValueUsedMaterials({ checkListValueId }) {
    return await this.checkListsRepository.CheckListValueModel.find({
      selectionSet: `
       {
        UsedResourcesConnection(where:{
          edge: {
            hasApproved: false,
            isCanceled: false,
            isDeleted: false
          },
          node: {
            isCanceled: false,
            isDeleted: false
          }
        }) {
          edges {
            amount
            node {
              referenceId
            }
          }
        }
        UsedSpareConnection(where: {
          edge: {
            isDeleted: false,
            isCanceled: false,
            hasApproved: false
          },
          node: {
            isCanceled: false,
            isDeleted: false
          }
        }) {
          edges {
            amount
            node {
              referenceId
            }
          }
        }
      }
        `,
      where: {
        id: checkListValueId,
        isCanceled: false,
        isDeleted: false,
      },
    });
  }
  async getChecklistValueScope({ checkListValueId }) {
    return await this.checkListsRepository.CheckListValueModel.find({
      selectionSet: `
       {
            key
            Component {
              id
              referenceId
            }
            System {
              id
              referenceId
            }
            FacilityStructure {
              id
              referenceId
            }
      }
        `,
      where: {
        id: checkListValueId,
      },
    });
  }
  async acceptRegulationMessage({ checkListValueId, regulationId }) {
    return await this.checkListsRepository.CheckListValueModel.update({
      where: {
        id: checkListValueId,
      },
      connect: {
        Regulation: [
          {
            where: { node: { id: regulationId } },
            edge: { isDeleted: false, isCanceled: false },
          },
        ],
      },
    });
  }

  async submitChecklistValueEffort(submitChecklistValueEffortInputs, header) {
    const user = JSON.parse(header.user);
    header.user = user;

    convertDateTimesInObjectToOtherTimeZone(submitChecklistValueEffortInputs, 'UTC');

    return await this.checkListsRepository.CheckListValueModel.update({
      where: {
        id: submitChecklistValueEffortInputs[0].checkListValueId,
      },
      update: {
        Effort: [
          {
            create: await Promise.all(
              submitChecklistValueEffortInputs.map(
                async (submitChecklistValueEffortInput): Promise<CheckListValueEffortCreateFieldInput> => ({
                  edge: { isDeleted: false, isCanceled: false },
                  node: {
                    effortOfUsers: {
                      connectOrCreate: [
                        {
                          where: {
                            node: { referenceId: user.id },
                          },
                          onCreate: {
                            node: {
                              url: `${await this.configService.get('USER_URL')}/${user.id}`,
                              urlType: 'GET',
                              referenceId: user.id,
                              referenceLabel: [Neo4jLabelEnum.USER],
                            },
                            edge: { isDeleted: false, isCanceled: false },
                          },
                        },
                      ],
                    },
                    //V2
                    startDate: submitChecklistValueEffortInput?.startDate,
                    endDate: submitChecklistValueEffortInput.endDate,
                    effortType: submitChecklistValueEffortInput.effortType,
                    description: submitChecklistValueEffortInput.description,
                    effortDuration: submitChecklistValueEffortInput.effortDuration,
                  },
                }),
              ),
            ),
          },
        ],
      },
    });
  }
  async copyChecklist(copyChecklistInput: CopyChecklistInput, header) {
    try {
      const { realm } = header;
      const originalChecklist = await this.checkListsRepository.CheckListModel.find({
        where: { id: copyChecklistInput.id },
        selectionSet: `{
    checkItemOrder
    checkListType {
      canDelete
      canDisplay
      code
      createdAt
      isActive
      isDeleted
      key
      language
      name
      owner
      trId
      updatedAt
      realm
    }
    className
    createdAt
    estimatedTime
    description
    hasRegulations {
      id
      canDelete
      canDisplay
      className
      createdAt
      description
      isActive
      isDeleted
      key
      name
      tag
      updatedAt
    }
    key
    isDeleted
    isCanceled
    isActive
    name
    tag
    timeType
    updatedAt
    validityStatus
    versionNo
    includesOfCheckItems {
      id
      canDelete
      canDisplay
      className
      description
      createdAt
      documentRequired
      inputType
      isActive
      isRequired
      isDeleted
      key
      labels
      name
      photoRequired
      sortUUID
      tag
      updatedAt
    }
  }`,
      });

      if (!originalChecklist) {
        throw new Error('Checklist not found');
      }

      const hasRegulationsExists = originalChecklist?.[0]?.hasRegulations?.[0]?.id ? true : false;
      const hasIncludesOfCheckItems = originalChecklist?.[0]?.includesOfCheckItems?.[0]?.id ? true : false;

      const copyChecklist = await this.checkListsRepository.CheckListModel.create({
        input: [
          {
            checkItemOrder: originalChecklist[0].checkItemOrder,
            className: originalChecklist[0].className,
            createdAt: originalChecklist[0].createdAt,
            estimatedTime: originalChecklist[0].estimatedTime,
            description: originalChecklist[0].description,
            key: generateUuid(),
            isDeleted: originalChecklist[0].isDeleted,
            isCanceled: originalChecklist[0].isCanceled,
            isActive: originalChecklist[0].isActive,
            name: originalChecklist[0].name + ' Copy',
            tag: originalChecklist[0].tag,
            timeType: originalChecklist[0].timeType,
            updatedAt: originalChecklist[0].updatedAt,
            validityStatus: originalChecklist[0].validityStatus,
            versionNo: originalChecklist[0].versionNo,
            ...(hasRegulationsExists && {
              hasRegulations: {
                create: [
                  {
                    node: {
                      canDelete: originalChecklist?.[0]?.hasRegulations?.[0]?.canDelete ?? true,
                      canDisplay: originalChecklist?.[0]?.hasRegulations?.[0]?.canDisplay ?? true,
                      className: originalChecklist[0].hasRegulations[0].className,
                      createdAt: originalChecklist[0].hasRegulations[0].createdAt,
                      description: originalChecklist[0].hasRegulations[0].description,
                      isActive: originalChecklist[0].hasRegulations[0].isActive,
                      isDeleted: originalChecklist[0].hasRegulations[0].isDeleted,
                      key: generateUuid(),
                      name: originalChecklist[0].hasRegulations[0].name,
                      tag: originalChecklist[0].hasRegulations[0].tag,
                      updatedAt: originalChecklist[0].hasRegulations[0].updatedAt,
                    },
                    edge: { isDeleted: false, isCanceled: false },
                  },
                ],
              },
            }),
            checkListType: {
              connect: [
                {
                  where: {
                    node: {
                      realm: originalChecklist[0].checkListType[0].realm,
                      isDeleted: false,
                      isCanceled: false,
                      code: originalChecklist[0].checkListType[0].code,
                    },
                  },
                  edge: { isDeleted: false, isCanceled: false },
                },
              ],
            },
            CheckListMain: {
              connect: [
                {
                  where: {
                    node: { realm: originalChecklist[0].checkListType[0].realm },
                  },
                  edge: {
                    isDeleted: false,
                    isCanceled: false,
                  },
                },
              ],
            },
            ...(hasIncludesOfCheckItems && {
              includesOfCheckItems: {
                create: originalChecklist[0].includesOfCheckItems.map((checkItem) => {
                   checkItem.key = generateUuid();
                   checkItem.sortUUID = generateUuid();
                   return { node: {
                      canDelete: checkItem.canDelete,
                      canDisplay: checkItem.canDisplay,
                      className: checkItem.className,
                      description: checkItem.description,
                      createdAt: checkItem.createdAt,
                      documentRequired: checkItem.documentRequired,
                      inputType: checkItem.inputType,
                      isActive: checkItem.isActive,
                      isRequired: checkItem.isRequired,
                      isDeleted: checkItem.isDeleted,
                      key: checkItem.key,
                      labels: checkItem.labels,
                      name: checkItem.name,
                      photoRequired: checkItem.photoRequired,
                      sortUUID: checkItem.sortUUID,
                      tag: checkItem.tag,
                      updatedAt: checkItem.updatedAt,
                    },
                    edge: { isDeleted: false, isCanceled: false }
                  }
                })
              },
            }),
          },
        ],
      });

      return copyChecklist.checkLists[0];
    } catch (error) {
      throw error;
    }
  }

  async handleComponentSuppression({ kind, componentId, cmd, key, start }) {
    //suppress device alarm
    await this.kafkaService.producerSendMessage(
      WintegrationTopics.COMPONENT_SUPPRESSION,
      JSON.stringify({
        cmd,
        ...(kind == 'Component' && { componentType: 'device' }),
        ...(kind == 'FacilityStructure' && { componentType: 'location' }),
        componentId,
        key,
        start
      }),
    );
  }
}
