import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j';

import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';

import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { Task } from '../../entities/task.entity';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { WorkFlowService } from 'src/workflow/services/workflow.service';
import { TaskMobileInterface } from 'src/common/interface/task.mobile.interface';
import { CustomWorkOrderError } from 'src/common/const/custom.error.enum';

/**
 * Task Repository For Database Reactions
 */

@Injectable()
export class TaskMobileRepository implements TaskMobileInterface<Task> {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
  ) {}

  async getTasksByRequestType(header, neo4jQuery, workSpaceId, requestTypeId) {
    try {
      const userId = header.user.id;

      const { realm, language, authorization } = header;
      //let userId = '4e09f7d7-5c07-4c7b-a363-7c355b9c4953';  // atameruser1  ////////////////////// KALKACAK
      //let userId = 'd84ecd6c-2742-4608-a6a0-c88cdd1eee60';  // atameruser2  ////////////////////// KALKACAK
      //let userId = '7665efea-6d25-4b30-b73c-2e34f534d20d';  // atameruser3  ////////////////////// KALKACAK
      let taskStateUsers;
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let totalCount = 0;
      if (workSpaceId && workSpaceId != 'swagger') {
        const workspaceRealmParent = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACES],
          { isDeleted: false, isCanceled: false, realm },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (workspaceRealmParent?.length == 0) {
          throw new HttpException('Workspace not found', HttpStatus.NOT_FOUND);
        }
        taskStateUsers =
          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrensCriteria4AndPagination(
            workSpaceId,
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            '',
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userId },
            [],
            RelationName.CURRENT_STATE,
            //{isDeleted:false, isCanceled:false, hasDone:false, hasAssignedToUser: false},
            { isDeleted: false, isCanceled: false, hasDone: false },
            1,
            RelationName.WILL_ASSIGN_TO,
            { isDeleted: false, isCanceled: false },
            1,
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
            neo4jQuery,
          );
        totalCount = await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrensCriteria4AndPagination(
          workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [],
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          [],
          [Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userId },
          [],
          RelationName.CURRENT_STATE,
          //{isDeleted:false, isCanceled:false, hasDone:false, hasAssignedToUser: false},
          { isDeleted: false, isCanceled: false, hasDone: false },
          1,
          RelationName.WILL_ASSIGN_TO,
          { isDeleted: false, isCanceled: false },
          1,
          RelationName.HAS_MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
          neo4jQuery,
          true,
        );
      } else {
        taskStateUsers =
          await this.neo4jService.findChildrensByLabelAndFiltersWithChildrenOfChildrensCriteria4AndPagination(
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userId },
            [],
            RelationName.CURRENT_STATE,
            //{isDeleted:false, isCanceled:false, hasDone:false, hasAssignedToUser: false},
            { isDeleted: false, isCanceled: false, hasDone: false },
            1,
            RelationName.WILL_ASSIGN_TO,
            { isDeleted: false, isCanceled: false },
            1,
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
            neo4jQuery,
          );

        totalCount =
          await this.neo4jService.findChildrensByLabelAndFiltersWithChildrenOfChildrensCriteria4AndPagination(
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            [],
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userId },
            [],
            RelationName.CURRENT_STATE,
            //{isDeleted:false, isCanceled:false, hasDone:false, hasAssignedToUser: false},
            { isDeleted: false, isCanceled: false, hasDone: false },
            1,
            RelationName.WILL_ASSIGN_TO,
            { isDeleted: false, isCanceled: false },
            1,
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
            neo4jQuery,
            true,
          );
      }
      const workSpaceTaskStateUsers = await Promise.all(
        taskStateUsers.map(async (taskStateUser) => {
          const workspace = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            taskStateUser.get('parent').identity.low,
            taskStateUser.get('parent').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            [],
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            '',
          );
          const calendar = {
            start: new Date(taskStateUser.get('parent').properties.dueDate).toString(),
            end: new Date(taskStateUser.get('relation')[0].properties.startDate).toString(),
            title: taskStateUser.get('parent').properties.name,
          };

          workspace[0].get('parent').properties.id = workspace[0].get('parent').identity.low;
          workspace[0].get('parent').properties.labels = workspace[0].get('parent').labels;
          taskStateUser.get('parent').properties.id = taskStateUser.get('parent').identity.low;
          taskStateUser.get('parent').properties.labels = taskStateUser.get('parent').labels;
          taskStateUser.get('children').properties.id = taskStateUser.get('children').identity.low;
          taskStateUser.get('children').properties.labels = taskStateUser.get('children').labels;

          ////// ayrintilar ///////
          const taskType = await this.neo4jService.findChildrensByIdAndFilters(
            taskStateUser.get('parent').identity.low,
            taskStateUser.get('parent').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted: false, isCanceled: false, language },
            RelationName.TEMPLATEDBY,
            { isDeleted: false, isCanceled: false, taskId: taskStateUser.get('parent').identity.low },
            1,
          );

          if (taskType?.length > 0) {
            taskStateUser.get('parent').properties['templatedBy'] = taskType[0].get('children').properties.code;
            const taskTypeProperties = await this.neo4jService.findChildrensByIdAndFilters(
              taskType[0].get('children').identity.low,
              taskType[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
              { isDeleted: false, isCanceled: false },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1,
            );
            if (taskTypeProperties?.length > 0) {
              for (let i = 0; i < taskTypeProperties.length; i++) {
                if (
                  taskTypeProperties[i].get('children').properties.type == 'relIn' &&
                  taskTypeProperties[i].get('children').properties.relParentNodeLabel == 'Classification'
                ) {
                  const classfiCationNode = await this.neo4jService.findChildrensByIdAndFilters(
                    taskStateUser.get('parent').identity.low,
                    taskStateUser.get('parent').labels,
                    { isDeleted: false, isCanceled: false },
                    [],
                    { isDeleted: false, isCanceled: false, language },
                    taskTypeProperties[i].get('children').properties.variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (classfiCationNode?.length > 0) {
                    taskStateUser.get('parent').properties[
                      taskTypeProperties[i].get('children').properties.variableName
                    ] = {
                      id: classfiCationNode[0].get('children').identity.low,
                      label: classfiCationNode[0].get('children').labels,
                      name: classfiCationNode[0].get('children').properties.name,
                    };
                  }
                } else if (
                  taskTypeProperties[i].get('children').properties.type == 'relOut' &&
                  taskTypeProperties[i].get('children').properties.foreignUrl
                ) {
                  const classfiCationNode = await this.neo4jService.findChildrensByIdAndFilters(
                    taskStateUser.get('parent').identity.low,
                    taskStateUser.get('parent').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.VIRTUAL],
                    { isDeleted: false, isCanceled: false },
                    taskTypeProperties[i].get('children').properties.variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (classfiCationNode?.length > 0) {
                    taskStateUser.get('parent').properties[
                      taskTypeProperties[i].get('children').properties.variableName
                    ] = {
                      id: classfiCationNode[0].get('children').properties.referenceId,
                      label: classfiCationNode[0].get('children').properties.referenceLabel,
                      name: classfiCationNode[0].get('children').properties.name,
                    };
                  }
                }
              }
            }
          }

          if (taskStateUser.get('relation')[0].properties.hasAssignedToUser == false) {
            const willAssignGroups = await this.neo4jService.findChildrensByIdAndFilters(
              taskStateUser.get('children').identity.low,
              taskStateUser.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1,
            );
            if (willAssignGroups?.length > 0) {
              let groups = willAssignGroups[0].get('children').properties.name;
              for (let i = 1; i < willAssignGroups.length; i++) {
                groups += ', ' + willAssignGroups[i].get('children').properties.name;
              }
              taskStateUser.get('parent').properties['userGroups'] = groups;
            }
          } else {
            const assignedUser = await this.neo4jService.findChildrensByIdAndFilters(
              taskStateUser.get('children').identity.low,
              taskStateUser.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.ASSIGNEDTO,
              { isDeleted: false, isCanceled: false, taskId: taskStateUser.get('parent').identity.low },
              1,
            );

            if (assignedUser?.length > 0) {
              let userUrl = await this.configService.get('USER_URL');
              userUrl = userUrl + '/' + assignedUser[0].get('children').properties.referenceId;
              const realUserNode = await this.httpService.get(userUrl, { authorization });
              if (
                realUserNode &&
                (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
              ) {
                taskStateUser.get('parent').properties['user_firstName_lastName'] =
                  realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
                const usr = assignedUser[0].get('children').properties.name;
                taskStateUser.get('parent').properties['user'] = usr;
              } else {
                const usr = assignedUser[0].get('children').properties.name;
                taskStateUser.get('parent').properties['user'] = usr;
              }
              taskStateUser.get('parent').properties['userId'] = assignedUser[0].get('children').properties.referenceId;
            }
          }

          return {
            workspace: { ...workspace[0].get('parent').properties },
            task: { ...taskStateUser.get('parent').properties },
            state: { ...taskStateUser.get('children').properties },
            calendar: calendar,
            totalCount: totalCount[0].get('totalCount'),
          };
        }),
      );

      const result = workSpaceTaskStateUsers.filter(
        (item) => item.task.requestType && item.task.requestType.id == requestTypeId,
      );
      return result.map((item) => ({ ...item, totalCount: { low: result.length, high: 0 } }));
    } catch (error) {
      throw error;
    }
  }

  async getEffortsByTaskId(header, id) {
    try {
      const { realm, language, authorization } = header;
      const task = await this.neo4jService.findByIdAndFilters(id, [Neo4jLabelEnum.TASK], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!task) {
        throw new HttpException('Task not found', HttpStatus.NOT_FOUND);
      }

      const taskEfforts = await this.neo4jService.findChildrensByIdAndFilters(
        task.identity.toInt(),
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.EFFORT],
        { isDeleted: false, isCanceled: false },
        'EFFORT',
        { isDeleted: false, isCanceled: false },
        '',
      );

      const efforts = await Promise.all(
        taskEfforts.map(async (effort) => {
          const effortUser = await this.neo4jService.findChildrensByIdAndFilters(
            effort.get('children').identity.toInt(),
            [Neo4jLabelEnum.EFFORT],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.EFFORT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          let user;
          if (effortUser?.length > 0) {
            let userUrl = await this.configService.get('USER_URL');
            userUrl = userUrl + '/' + effortUser[0].get('children').properties.referenceId;
            const realUserNode = await this.httpService.get(userUrl, { authorization });
            if (
              realUserNode &&
              (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
            ) {
              user = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
            } else {
              user = effortUser[0].get('children').properties.name;
            }
          }

          return {
            id: effort.get('children').identity.toInt(),
            label: effort.get('children').labels,
            startDate: effort.get('children').properties.startDate,
            endDate: effort.get('children').properties.endDate,
            effortDuration: effort.get('children').properties.effortDuration,
            description: effort.get('children').properties.description,
            effortType: effort.get('children').properties.effortType,
            user,
          };
        }),
      );

      return efforts;
    } catch (error) {
      throw error;
    }
  }

  async getSparesByTaskId(header, id) {
    try {
      const { realm, language, authorization } = header;
      const task = await this.neo4jService.findByIdAndFilters(id, [Neo4jLabelEnum.TASK], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!task) {
        throw new HttpException('Task not found', HttpStatus.NOT_FOUND);
      }

      let wareHouse__name;
      let wareHouseId;
      let wareHouseUrl = (await this.configService.get('FACILITY_URL')) + '/graphql';
      let realWareHouseNode;
      realWareHouseNode = await this.httpService.post(
        wareHouseUrl,
        {
          query: 'query WareHouses {\n  wareHouses {\n    id\n    properties {\n      name\n    }\n  }\n}',
          variables: {},
          operationName: 'WareHouses',
        },
        { authorization },
      );
      wareHouse__name = realWareHouseNode.data.wareHouses[0].properties.name;
      wareHouseId = realWareHouseNode.data.wareHouses[0].id;
      let wareHouseSpares;
      const wareHouseDetailUrl = (await this.configService.get('WAREHOUSE_URL')) + '/' + wareHouseId;
      const wareHouseDetail = await this.httpService.get(wareHouseDetailUrl, { authorization });

      const taskSpares = await this.neo4jService.findChildrensByIdAndFilters(
        task.identity.toInt(),
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false },
        RelationName.USEDSPAREOF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      const spares = await Promise.all(
        taskSpares.map(async (spare) => {
          const spareUser = await this.neo4jService.findChildrensByIdAndFilters(
            spare.get('children').identity.toInt(),
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.SPARE_ADDER_FOR_USE,
            { isDeleted: false, isCanceled: false },
            1,
          );

          let user;
          if (spareUser?.length > 0) {
            let userUrl = await this.configService.get('USER_URL');
            userUrl = userUrl + '/' + spareUser[0].get('children').properties.referenceId;
            const realUserNode = await this.httpService.get(userUrl, { authorization });
            if (
              realUserNode &&
              (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
            ) {
              user = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
            } else {
              user = spareUser[0].get('children').properties.name;
            }
          }
          let spareUrl = await this.configService.get('GET_SPARE_URL');
          spareUrl = spareUrl + '/' + spare.get('children').properties.referenceId;
          const realSpareNode = await this.httpService.get(spareUrl, { authorization, language });
          let measurementUnit = '';
          if (realSpareNode && realSpareNode.properties.measurementUnit != null) {
            measurementUnit = realSpareNode.properties.measurementUnit;
          }

          let totamAmount = '';

          if (wareHouseDetail) {
            wareHouseDetail.spares.forEach((wareHouseSpare) => {
              if (spare['_fields'][1].properties.referenceId == wareHouseSpare['_fields'][1].properties.referenceId) {
                totamAmount = wareHouseSpare['_fields'][2][0].properties.amount;
              }
            });
          }

          return {
            nodeId: spare.get('children').identity.low,
            id: spare.get('children').properties.referenceId,
            label: ['SPARE'],
            name: spare.get('children').properties.name,
            amount: spare.get('relation')[0].properties.amount,
            measurementUnit,
            totalAmount: totamAmount,
            materialUsedDate: spare.get('children').properties.createdAt,
            user,
          };
        }),
      );

      return spares;
    } catch (error) {
      throw error;
    }
  }

  async getMaterialRequestByTaskId(header, id) {
    try {
      const { realm, language, authorization } = header;
      const task = await this.neo4jService.findByIdAndFilters(id, [Neo4jLabelEnum.TASK], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!task) {
        throw new HttpException('Task not found', HttpStatus.NOT_FOUND);
      }

      let wareHouse__name;
      let wareHouseId;
      let wareHouseUrl = (await this.configService.get('FACILITY_URL')) + '/graphql';
      let realWareHouseNode;
      realWareHouseNode = await this.httpService.post(
        wareHouseUrl,
        {
          query: 'query WareHouses {\n  wareHouses {\n    id\n    properties {\n      name\n    }\n  }\n}',
          variables: {},
          operationName: 'WareHouses',
        },
        { authorization },
      );
      wareHouse__name = realWareHouseNode.data.wareHouses[0].properties.name;
      wareHouseId = realWareHouseNode.data.wareHouses[0].id;
      let wareHouseSpares;
      const wareHouseDetailUrl = (await this.configService.get('WAREHOUSE_URL')) + '/' + wareHouseId;
      const wareHouseDetail = await this.httpService.get(wareHouseDetailUrl, { authorization });

      const childOfOrigin = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        task.identity.low,
        task.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK, Neo4jLabelEnum.MATERIAL_REQUEST],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.ORIGINIATEDBY,
        { isDeleted: false, isCanceled: false },
        1,
      );

      let result = {
        requestedSpareOf: [],
      };

      if (childOfOrigin?.length > 0) {
        const result_requested = [];
        for (let n = 0; n < childOfOrigin.length; n++) {
          const childOfchildOfOriginal_requested = await this.neo4jService.findChildrensByIdAndFilters(
            childOfOrigin[n].get('parent').identity.low,
            childOfOrigin[n].get('parent').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.REQUESTEDSPAREOF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (childOfchildOfOriginal_requested?.length > 0) {
            const childOfchildOfOriginal_requested_limited = await Promise.all(
              childOfchildOfOriginal_requested.map(async (item) => {
                let spareUrl = await this.configService.get('GET_SPARE_URL');
                spareUrl = spareUrl + '/' + item.get('children').properties.referenceId;
                const realSpareNode = await this.httpService.get(spareUrl, { authorization, language });
                let measurementUnit = '';
                let totalAmount = '';
                if (realSpareNode && realSpareNode.properties.measurementUnit != null) {
                  measurementUnit = realSpareNode.properties.measurementUnit;
                }

                if (wareHouseDetail) {
                  wareHouseDetail.spares.forEach((spare) => {
                    if (spare['_fields'][1].properties.referenceId == item['_fields'][1].properties.referenceId) {
                      totalAmount = spare['_fields'][2][0].properties.amount;
                    }
                  });
                }

                const spareUser = await this.neo4jService.findChildrensByIdAndFilters(
                  item.get('children').identity.low,
                  item.get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                  { isDeleted: false, isCanceled: false },
                  RelationName.SPARE_ADDER_FOR_REQUEST,
                  { isDeleted: false, isCanceled: false, taskId: childOfOrigin[n].get('parent').identity.low },
                  1,
                );

                let usr = '';
                if (spareUser?.length > 0) {
                  let userUrl = await this.configService.get('USER_URL');
                  userUrl = userUrl + '/' + spareUser[0].get('children').properties.referenceId;
                  const realUserNode = await this.httpService.get(userUrl, { authorization });

                  if (
                    realUserNode &&
                    (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
                  ) {
                    usr = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
                  } else {
                    usr = spareUser[0].get('children').properties.name;
                  }
                }

                return {
                  id: item.get('children').identity.low,
                  label: item.get('children').labels,
                  name: item.get('children').properties.name,
                  amount: item.get('relation')[0].properties.amount,
                  measurementUnit: measurementUnit,
                  user: usr,
                  totalAmount: totalAmount,
                  materialRequestedDate: item.get('children').properties.createdAt,
                };
              }),
            );
            if (childOfchildOfOriginal_requested_limited?.length > 0) {
              childOfchildOfOriginal_requested_limited.forEach((item) => {
                result_requested.push(item);
              });
            }
          }
        }
        result['requestedSpareOf'] = result_requested;
      }
      return result['requestedSpareOf'];
    } catch (error) {
      throw error;
    }
  }

  async getMaterialDeliveredByTaskId(header, taskId) {
    try {
      const { realm, language, authorization } = header;
      const task = await this.neo4jService.findByIdAndFilters(taskId, [Neo4jLabelEnum.TASK], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!task) {
        throw new HttpException('Task not found', HttpStatus.NOT_FOUND);
      }

      let wareHouse__name;
      let wareHouseId;
      let wareHouseUrl = (await this.configService.get('FACILITY_URL')) + '/graphql';
      let realWareHouseNode;
      realWareHouseNode = await this.httpService.post(
        wareHouseUrl,
        {
          query: 'query WareHouses {\n  wareHouses {\n    id\n    properties {\n      name\n    }\n  }\n}',
          variables: {},
          operationName: 'WareHouses',
        },
        { authorization },
      );
      wareHouse__name = realWareHouseNode.data.wareHouses[0].properties.name;
      wareHouseId = realWareHouseNode.data.wareHouses[0].id;
      let wareHouseSpares;
      const wareHouseDetailUrl = (await this.configService.get('WAREHOUSE_URL')) + '/' + wareHouseId;
      const wareHouseDetail = await this.httpService.get(wareHouseDetailUrl, { authorization });

      const childOfOrigin = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        task.identity.low,
        task.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK, Neo4jLabelEnum.MATERIAL_REQUEST],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.ORIGINIATEDBY,
        { isDeleted: false, isCanceled: false },
        1,
      );

      let result = {
        requestedSpareOf: [],
      };

      if (childOfOrigin?.length > 0) {
        const result_delivered = [];
        for (let n = 0; n < childOfOrigin.length; n++) {
          const childOfchildOfOriginal_delivered = await this.neo4jService.findChildrensByIdAndFilters(
            childOfOrigin[n].get('parent').identity.low,
            childOfOrigin[n].get('parent').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.DELIVEREDSPAREOF,
            { isDeleted: false, isCanceled: false, hasApproved: true },
            1,
          );
          if (childOfchildOfOriginal_delivered?.length > 0) {
            const childOfchildOfOriginal_delivered_limited = await Promise.all(
              childOfchildOfOriginal_delivered?.map(async (item) => {
                let spareUrl = await this.configService.get('GET_SPARE_URL');
                spareUrl = spareUrl + '/' + item.get('children').properties.referenceId;
                const realSpareNode = await this.httpService.get(spareUrl, { authorization, language });
                let measurementUnit = '';
                let totalAmount = '';
                if (realSpareNode && realSpareNode.properties.measurementUnit != null) {
                  measurementUnit = realSpareNode.properties.measurementUnit;
                }
                // if (wareHouseSpares!= null) {
                //   wareHouseSpares.forEach((spare) => {
                //     if (spare.get('children').properties.refrerenceId == item.get('children').properties.referenceId) {
                //       totalAmount = spare.get('relation')[0].properties.count;
                //     }
                //   })
                // }
                if (wareHouseDetail) {
                  wareHouseDetail.spares.forEach((spare) => {
                    if (spare['_fields'][1].properties.referenceId == item['_fields'][1].properties.referenceId) {
                      totalAmount = spare['_fields'][2][0].properties.amount;
                    }
                  });
                }

                const spareUser = await this.neo4jService.findChildrensByIdAndFilters(
                  item.get('children').identity.low,
                  item.get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                  { isDeleted: false, isCanceled: false },
                  RelationName.SPARE_ADDER_FOR_DELIVER,
                  { isDeleted: false, isCanceled: false, taskId: childOfOrigin[n].get('parent').identity.low },
                  1,
                );

                let usr = '';
                if (spareUser?.length > 0) {
                  let userUrl = await this.configService.get('USER_URL');
                  userUrl = userUrl + '/' + spareUser[0].get('children').properties.referenceId;
                  const realUserNode = await this.httpService.get(userUrl, { authorization });

                  if (
                    realUserNode &&
                    (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
                  ) {
                    usr = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
                  } else {
                    usr = spareUser[0].get('children').properties.name;
                  }
                }

                return {
                  id: item.get('children').identity.low,
                  label: item.get('children').labels,
                  name: item.get('children').properties.name,
                  amount: item.get('relation')[0].properties.amount,
                  wareHouseId: wareHouseId,
                  wareHouse__name: wareHouse__name,
                  measurementUnit: measurementUnit,
                  user: usr,
                  totalAmount: totalAmount,
                  materialDeliveredDate: childOfOrigin[0].get('parent').properties.updatedAt,
                };
              }),
            );
            if (childOfchildOfOriginal_delivered_limited?.length > 0) {
              childOfchildOfOriginal_delivered_limited.forEach((item) => {
                result_delivered.push(item);
              });
            }
          }
        }
        result['deliveredSpareOf'] = result_delivered;
      }
      return result['deliveredSpareOf'];
    } catch (error) {
      throw error;
    }
  }

  async getDocumentsByTaskId(header, taskId) {
    try {
      const { realm, language, authorization } = header;
      const taskRealmParent = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (taskRealmParent.length == 0) {
        throw new HttpException({ message: 'Root not found' }, HttpStatus.NOT_FOUND);
      }

      const taskNode = taskRealmParent[0].get('children');

      let result = {
        documents: [],
      };

      const documentsOfTask = await this.neo4jService.findChildrensByIdAndFilters(
        taskNode.identity.low,
        taskNode.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.DOCUMENT],
        { isDeleted: false, isCanceled: false },
        RelationName.ATTACHEDDOCUMENTS,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (documentsOfTask.length > 0) {
        const documents = await documentsOfTask.map((item) => {
          return {
            url: item.get('children').properties.url,
            id: item.get('children').identity.low,
            name: item.get('children').properties.name,
          };
        });

        result['documents'] = documents;
      }
      return result['documents'];
    } catch (error) {
      throw error;
    }
  }
}
