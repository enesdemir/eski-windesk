import { HttpException, HttpStatus, Injectable, Inject, Logger, forwardRef } from '@nestjs/common';

//const moment = require('moment');
import * as moment from 'moment';

import { BaseCommonObject, BaseObject, BaseVirtualNodeEntityOgm, Task, TaskOgm } from '../../entities/task.entity';
import { TaskInterfaceV2 } from 'src/common/interface/task.interface';

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';

import { PaginationParams } from 'src/common/dto/pagination.query';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

const FormData = require('form-data');

import { v4 as uuidv4 } from 'uuid';
import { VirtualNode } from 'src/common/baseobject/virtual.node';

import { IdentifierLabelVariableNameValueDto } from 'src/common/commonDto/identifier.label.variablename.value.dto';

import { CreateKafkaObjectWithTrId } from 'src/common/const/kafka.object.type';
import { BaseFormdataObject, BaseFormdataObjectOgm } from 'src/common/baseobject/base.formdata.object';

import { CustomTaskError } from 'src/common/const/custom.task.enum';
import {
  there_is_no_task,
  there_is_no_task_object,
  WAREHOUSE_INSUFFICENT_MATERIAL_ERROR,
} from 'src/common/const/custom.task.error';

import { UserMainWareHouseDto } from 'src/common/commonDto/user.main.warehouse.update.dto';

import { RequestStatusEnum } from 'src/common/const/classification.enum';
const DOMParser = require('dom-parser');

import { TaskModelClass } from '../../model/task.model';
import { OgmService } from 'src/ogm/ogm.service';

import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';

import {
  basicAuth,
  convertDateTimesInObjectToOtherTimeZone,
  convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted,
  getCurrentTimeForTimeZone,
  getCurrentTimeForTimeZoneDateTime,
} from 'src/common/func/common.func';

import { CustomWorkOrderError } from 'src/common/const/custom.error.enum';
import { TaskRepository } from '../V1/task.repository';
import { WorkFlowService } from 'src/workflow/services/workflow.service';
import { TaskService } from 'src/task/service/V1/task.service';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
  required_fields_must_entered,
} from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { ConfigService } from '@nestjs/config';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { I18nService } from 'nestjs-i18n';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import eval from '../../dmn-evulator/dmn-eval';
import { Cancel } from 'axios';
import { CancelMaterialReservedDto } from 'src/task/dto/cancel.materials.reserved';
import { sla_not_found } from 'src/common/const/custom.dmn.error';
import { OPTIONAL_ROOT_CAUSE_CUSTOMER } from 'src/common/const/customer.enum';
import { NotificationChannel, NotificationTopic, NotificationUserType } from 'src/common/const/notification.enum';
import { InjectQueue } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { Queue } from 'bull';
import { sendTaskNotification, sendTaskNotificationEmail } from 'src/common/notification/notification.send.func';
import { ClassificationService } from 'src/classification/classification.service';
import { DmnService } from 'src/dmn/dmn.service';
import { FaultSequenceModel, SubSla } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { SlaService } from 'src/sla/sla.service';
import { RedisService } from 'src/redis/service/redis.service';
import { hour, s } from '@breejs/later';
import { override } from 'joi';
import { ReturnStatement } from 'ts-morph';
import { stat } from 'fs';
import { url } from 'inspector';
import { getuid } from 'process';
import { SystemUserEnum } from 'src/common/const/custom.systemuser.enum';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import e from 'express';

const neo4j = require('neo4j-driver');

//import * as moment from 'moment';
function generateUuid() {
  return uuidv4();
}



@Injectable()
export class TaskRepositoryV2 extends TaskModelClass implements TaskInterfaceV2<Task> {
  /**
   * Inject Mongoose User Model
   */
  private readonly USER_CACHE_TTL = 30 * 60 * 1000; // 30 minutes in milliseconds
  private userServiceUrl: string;

  
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,

    public readonly kafkaService: NestKafkaService,
    public readonly httpService: HttpRequestHandler,
    public readonly nodeRelationHandler: NodeRelationHandler,
    public readonly configService: ConfigService,
    public readonly virtualNodeHandler: VirtualNodeHandler,
    public readonly searchStringRepository: SearchStringRepository,
    public readonly lazyLoadingDealer: LazyLoadingRepository,
    public readonly workSpaceService: WorkSpaceService,
    public readonly workFlowService: WorkFlowService,
    public readonly i18n: I18nService,
    public readonly dmnService: DmnService,
    public readonly taskOGMService: TaskOGMService,

    private readonly classificationService: ClassificationService,
    private readonly slaService: SlaService,
       private readonly redisService: RedisService,
    @InjectQueue(Queues.SLA_ESCALATION)
    private readonly slaEscalationQueue: Queue,
   

    @Inject(CACHE_MANAGER) private cacheManager: Cache,


    // private readonly taskRpositoryV1: TaskRepository,
    // private readonly taskServiceV1: TaskService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  private readonly logger = new Logger(TaskRepositoryV2.name);
  mobileNotificationLogger = new Logger('Mobile Notification');

  private readonly ttlSeconds: number = 60*60
  private readonly ttlSecondsForEscalationSequence: number = 90
    


  private async getUserServiceUrl(): Promise<string> {
    if (!this.userServiceUrl) {
      this.userServiceUrl = await this.configService.get('USER_URL');
    }
    return this.userServiceUrl;
  }

  private generateCacheKey(path: string, params?: any): string {
    // Avoid storing sensitive headers like Authorization in cache keys
    const safeParams = params
      ? {
          // include only safe identifiers that affect response selection
          realm: params?.realm ?? params?.headers?.realm,
        }
      : undefined;
    const paramString = safeParams ? JSON.stringify(safeParams) : '';
    return `user_service:${path}:${paramString}`;
  }

  /**
   * GET request to user service with caching
   * @param path - URL path (e.g., '/{userId}' or '/roles/getRolesOfUser/{userId}')
   * @param headers - Request headers
   * @param bypassCache - Skip cache and force fresh request
   */
  async get(path: string, headers: any, bypassCache: boolean = false): Promise<any> {
    const cacheKey = this.generateCacheKey(path, headers);

    if (!bypassCache) {
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const baseUrl = await this.getUserServiceUrl();
    const fullUrl = `${baseUrl}${path}`;
    const result = await this.httpService.get(fullUrl, headers);

    // Cache the result
    await this.cacheManager.set(cacheKey, result, this.USER_CACHE_TTL);

    return result;
  }

  /**
   * POST request to user service with caching (for read operations)
   * @param path - URL path
   * @param data - Request body
   * @param headers - Request headers
   * @param cacheable - Whether to cache this POST request (default: false)
   */
  async post(path: string, data: any, headers: any, cacheable: boolean = false): Promise<any> {
    const baseUrl = await this.getUserServiceUrl();
    const fullUrl = `${baseUrl}${path}`;

    if (cacheable) {
      const cacheKey = this.generateCacheKey(path, { data, realm: headers?.realm });
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        return cached;
      }

      const result = await this.httpService.post(fullUrl, data, headers);
      await this.cacheManager.set(cacheKey, result, this.USER_CACHE_TTL);
      return result;
    }

    return this.httpService.post(fullUrl, data, headers);
  }

  /**
   * Get user by ID (most common operation)
   * @param userId - User reference ID
   * @param headers - Request headers
   */
  async getUserById(userId: string, headers: any): Promise<any> {
    return this.get(`/${userId}`, headers);
  }

  /**
   * Get users by reference IDs (batch operation)
   * @param referenceIds - Array of user reference IDs
   * @param headers - Request headers
   */
  async getUsersByReferenceIds(referenceIds: string[], headers: any): Promise<any> {
    return this.post('/getUsersByReferenceIds', { userArray: referenceIds }, headers, true);
  }

  /**
   * Get roles of a user
   * @param userId - User ID
   * @param headers - Request headers
   */
  async getRolesOfUser(userId: string, headers: any): Promise<any> {
    return this.get(`/roles/getRolesOfUser/${userId}`, headers);
  }

  /**
   * Get folder group
   * @param folderId - Folder ID
   * @param headers - Request headers
   */
  async getFolderGroup(folderId: string, headers: any): Promise<any> {
    return this.get(`/folder/groups/getFolderGroup/${folderId}`, headers);
  }

  /**
   * Get project group
   * @param projectId - Project ID
   * @param headers - Request headers
   */
  async getProjectGroup(projectId: string, headers: any): Promise<any> {
    return this.get(`/project/groups/getProjectGroup/${projectId}`, headers);
  }

  /**
   * Get container groups
   * @param containerId - Container ID
   * @param containerType - Container type
   * @param operationalType - Operational type
   * @param headers - Request headers
   */
  async getContainerGroups(
    containerId: string,
    containerType: string,
    operationalType: string,
    headers: any,
  ): Promise<any> {
    return this.get(
      `/container/groups/${containerId}/${containerType}/${operationalType}?page=1&limit=1000`,
      headers,
    );
  }

  /**
   * Invalidate cache for a specific user
   * @param userId - User reference ID
   */
  async invalidateUserCache(userId: string): Promise<void> {
    const pattern = `*user_service:/${userId}*`;
    const keys = await this.redisService.scanKeys(pattern);
    if (keys?.length) {
      await Promise.all(keys.map((key) => this.redisService.delete(key)));
    }
  }

  /**
   * Clear all user service cache
   */
  async clearAllCache(): Promise<void> {
    const keys = await this.redisService.scanKeys('user_service:*');
    if (keys?.length) {
      await Promise.all(keys.map((key) => this.redisService.delete(key)));
    }
  }

//   async sendCloseTaskNodification(taskId: string, stateId: string, header) {
//     try {
//       const { realm, language, authorization } = header;
//       const task = await this.taskGeneralModel.find({
//         selectionSet: `
//             {
//              key
//              taskCode
//              id
//              name
//              description
//             appointmentDate
//               rootCauseDescription

//             isHelpDesk
//             createdAt

//      taskTypeConnection (where: {
//     edge: {
//       isCanceled: false,
//       isDeleted: false
//     },
//     node: {
//       isCanceled: false,
//       isDeleted: false,
//       language: "${language}"
//     }
//   }) {
//       edges {
//         node {

//           code

//         }
//       }
//     }





//             rootCauseConnection(where:     {
//                 edge: {
//                   isCanceled: false,
//                   isDeleted: false
//                 },
//                 node: {
//                   isCanceled: false,
//                   isDeleted: false,
//                   language: "${language}"
//                 }
//               } ) {
//                   edges {
//                     node {
//                       id
//                       code
//                       language
//                       name
//                     }
//                   }
//                 }

//              requestedByConnection (where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false} } ) {
//                edges {
//                  node {
//                   referenceId
//                  }
//               }
//              }
//              workSpaceDependedOnConnection  (where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false} } ) {
//                edges {
//                  node {
//                   id
//                  }
//               }
//              }
//             }
//            `,
//         where: { id: +taskId, isDeleted: false, isCanceled: false },
//       });

//       //USERS DETAILS ///////////////////////////////////////////////////////
//       const requestedByUser = [];
//       requestedByUser.push(task[0]?.requestedByConnection?.edges[0]?.node?.referenceId);

//       let usersDetailsForRequestBy;
//       let usersDetailsForRequestByEmail;
//       let usersDetailsForRequestByName;

//       let usersDetailsForPidAndRefrenceIdForRequestBy;



//       if (requestedByUser?.length > 0) {
//         usersDetailsForRequestBy = await this.getUsersByReferenceIds(
//           requestedByUser,
//           { authorization },
//         );
//         usersDetailsForRequestByEmail = usersDetailsForRequestBy?.map((item) => {
//           if (item?.email && item?.email != '') {
//             return item?.email;
//           }
//         });

//         usersDetailsForRequestByEmail = usersDetailsForRequestByEmail
//           ? usersDetailsForRequestByEmail.filter((item) => item != undefined)
//           : [];

//         usersDetailsForRequestByName = usersDetailsForRequestBy?.map((item) => {
//           return item?.firstName + ' ' + item?.lastName + ' (' + item?.username + ')';
//         });
//         console.log('=========================usersDetails====>', usersDetailsForRequestBy);


//         usersDetailsForPidAndRefrenceIdForRequestBy =  usersDetailsForRequestBy?.map((item) => {
//             return {...item}  
//         });
//          usersDetailsForPidAndRefrenceIdForRequestBy = usersDetailsForPidAndRefrenceIdForRequestBy ? 
//          usersDetailsForPidAndRefrenceIdForRequestBy?.filter((item) => item != undefined): [];
//       }

//       let rootCause = '';
//       if (task[0]?.rootCauseConnection?.edges?.length > 0) {
//         task[0]?.rootCauseConnection?.edges?.map((item) => {
//           rootCause += item?.node?.name + ', ';
//         });
//       }

//       const templatedBy = task[0]?.taskTypeConnection?.edges?.[0]?.node?.code;
//       const isHelpDsk = task[0]?.isHelpDesk;

//       const [taskWorkSpace] = await this.taskGeneralModel.find({
//         selectionSet:`{
//           workSpace {
//             id
//           }
//         }`,
//         where:{
//           id: +taskId,
//         }
//       })
//       const workspaceId = taskWorkSpace.workSpace[0].id

//       const desicionsForNodifications: any = await this.dmnService.getExactMatches(
//         {
//           inputData:{
//             workflow: task[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id.toString(),
//             //ate: '-',
//             state: stateId
//            },
//            dmnCode:"DMN_WO_GenericV6",
//            workspaceId:workspaceId
//         }

//       )?? []
//       // .catch (err => {sla_not_found()});
//       console.log('=========================nodification dmn values====>', desicionsForNodifications);

//        const smsUrl = "https://n8n-test.kutahyash.com/webhook/c2c646d1-b07f-4e06-bc2b-851c6768464e";

//       if (desicionsForNodifications?.length > 0) {
//         desicionsForNodifications?.map(async (decision) => {
//           if (decision?.notificationChannel == NotificationChannel.MOBILE) {
//             if (decision.notificationUserType == NotificationUserType.REQESTED_BY) {
//               await sendTaskNotification(
//                 this.kafkaService,
//                 NotificationTopic.TASK_UPDATED,
//                 [task[0]?.requestedByConnection?.edges[0]?.node?.referenceId],
//                 decision?.notificationValue,
//                 {
//                   task: {
//                     id: +task[0]?.id,
//                     taskCode: task[0]?.taskCode,
//                     key: task[0]?.key,
//                     isHelpDesk: isHelpDsk,
//                     templatedBy,
//                   },
//                 },
//               );
//             }
//           } else if (decision?.notificationChannel == NotificationChannel.EMAIL) {
//             if (decision.notificationUserType == NotificationUserType.REQESTED_BY) {
//               await sendTaskNotificationEmail(
//                 this.kafkaService,
//                 'sendEmail',
//                 realm,
//                 usersDetailsForRequestByEmail,
//                 decision?.notificationValue,
//                 {
//                   requestedBy: usersDetailsForRequestByName?.[0],
//                   taskCode: task[0]?.taskCode,
//                   description: task[0]?.description,
//                   rootCause,
//                   rootCauseDescription: task[0]?.rootCauseDescription,
//                   templatedBy
//                 },
//                 NotificationTopic.TASK_UPDATED,
//               );
//             }
//           }
//           else if (decision?.notificationChannel == NotificationChannel.SMS) {
//             if (decision.notificationUserType == NotificationUserType.REQESTED_BY) { 


//                const finishedTask = await this.taskGeneralModel.find({
//                 where : {id: +taskId , isDeleted:false, isCanceled:false},
//                 selectionSet: `
//                 {
//                  taskCode
//                  workSpaceCurrrentStateConnection(where: {node:{isDeleted:false, isCanceled:false, id:${+stateId}},
//                   edge:{isDeleted:false, isCanceled:false}}) {
//                     edges {
//                       endDate
//                       node {
//                         name
//                       }
//                     }
//                   }
//                 }
//                 `
//                });

//                 const taskFinishedDate = finishedTask?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.endDate
               
//                if (usersDetailsForPidAndRefrenceIdForRequestBy && usersDetailsForPidAndRefrenceIdForRequestBy?.length > 0) {
//                   for (let i in usersDetailsForPidAndRefrenceIdForRequestBy)   {
//                       let {employeCatergoriesConnection, ...other} = usersDetailsForPidAndRefrenceIdForRequestBy?.[i]  ;
//                       let empCategories = employeCatergoriesConnection?.edges?.map((item) => {
//                           return {code: item.node.code, name: item.node.name}
//                         });
//                         other['employeCatergories'] = empCategories;
//                         other['process']='FINISHED_TASK';
//                         other['userStatu']='REQUEST_BY';
//                         other['taskCode'] = finishedTask?.[0]?.taskCode;
//                         other['state'] = finishedTask?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name;
//                         other['finishedDate'] = convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(taskFinishedDate);
                    
//                         try {
//                       await this.httpService.post(smsUrl, other, {authorization}) ;  
//                         }
//                         catch(e3) {
//                     }
//                   }
//                 }
//               }
//             }
//           });
//         }}
//      catch (error) {
//       throw error;
//     }
//   }

//   async sendRejectTaskNodification(taskId: string, stateId: string, header) {
//     try {
//       const { realm, language, authorization } = header;
//       const task = await this.taskGeneralModel.find({
//         selectionSet: `
//  {



//              taskCode
//              id
//              name
//              description
//             isHelpDesk

//             taskTypeConnection (where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isCanceled: false,
//               isDeleted: false,
//               language: "${language}"
//             }
//           }) {
//               edges {
//                 node {

//                   code

//                 }
//               }
//             }

//         requestedByConnection (where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false} } ) {
//           edges {
//             node {
//             referenceId
//             }
//           }
//         }
//         workSpaceDependedOnConnection  (where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false} } ) {
//                edges {
//                  node {
//                   id
//                  }
//               }
//              }
//          workSpaceCurrrentStateConnection(where: {
//           edge: {
//             isCanceled: false,
//             isDeleted: false
//           },
//           node: {
//              id: ${+stateId},
//             isCanceled: false,
//             isDeleted: false
//           }
//         }) {
//         edges {
//           node {
//             id
//             name


//             rejectedByUserConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false,
//               taskId: ${+taskId}
//             },
//             node: {isCanceled: false, isDeleted: false}

//           }) {
//               edges {
//                 node {
//                   id
//                   name
//                 },

//                   description


//               }
//             }
//          }
//        }
//       }
//   }
//       `,
//         where: { id: +taskId, isDeleted: false, isCanceled: false },
//       });

//       //USERS DETAILS ///////////////////////////////////////////////////////
//       const requestedByUser = [];
//       requestedByUser.push(task[0]?.requestedByConnection?.edges[0]?.node?.referenceId);

//       let usersDetailsForRequestBy;
//       let usersDetailsForRequestByName;

//       if (requestedByUser?.length > 0) {
//         usersDetailsForRequestBy = await this.getUsersByReferenceIds(
//           requestedByUser,
//           { authorization },
//         );
//         usersDetailsForRequestByName = usersDetailsForRequestBy?.map((item) => {
//           return item?.firstName + ' ' + item?.lastName + ' (' + item?.username + ')';
//         });
//         console.log('=========================usersDetails====>', usersDetailsForRequestBy);
//       }

//       const templatedBy = task[0]?.taskTypeConnection?.edges?.[0]?.node?.code;
//       const isHelpDsk = task[0]?.isHelpDesk;

//       const dmnValuesForNodifications = await this.findOneDmnByDmnId('DMN_WO_GenericV6', header);
//       const [taskWorkSpace] = await this.taskGeneralModel.find({
//         selectionSet:`{
//           workSpace {
//             id
//           }
//         }`,
//         where:{
//           id: +taskId,
//         }
//       })
//       const workspaceId = taskWorkSpace.workSpace[0].id

//       const desicionsForNodifications: any = await this.dmnService.getExactMatches(
//         {
//           inputData:{
//             workflow: task[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id.toString(),
//             state: '-',
//            },
//            dmnCode:"DMN_WO_GenericV6",
//            workspaceId:workspaceId
//         }

//       )?? []
//       // .catch (err => {sla_not_found()});
//       console.log('=========================nodification dmn values====>', desicionsForNodifications);
//       if (desicionsForNodifications?.length > 0) {
//         desicionsForNodifications?.map(async (decision) => {
//           if (decision?.notificationChannel == NotificationChannel.MOBILE) {
//             if (decision.notificationUserType == NotificationUserType.REQESTED_BY) {
//               await sendTaskNotification(
//                 this.kafkaService,
//                 NotificationTopic.TASK_REJECTED,
//                 [task[0]?.requestedByConnection?.edges[0]?.node?.referenceId],
//                 decision?.notificationValue,
//                 {
//                   task: {
//                     id: +task[0]?.id,
//                     taskCode: task[0]?.taskCode,
//                     user: usersDetailsForRequestByName?.[0],
//                     description:
//                       task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.rejectedByUserConnection
//                         ?.edges?.[0]?.description,
//                     isHelpDesk: isHelpDsk,
//                     templatedBy,
//                   },
//                 },
//               );
//             }
//           }
//         });
//       }
//     } catch (error) {
//       throw error;
//     }
//   }

//   async sendTaskStateChangeNodification(header, data: IdentifierLabelDto) {
//     try {
//       const { realm, language, authorization } = header;
//       const {
//         identifier: taskId,
//         identifier_target: stateId,
//         identifier_target_target: userGroupId,
//         boolean1: inApprove,
//       } = data;

//       const userGroupCondition = userGroupId ? { id: +userGroupId } : undefined;

//       const task = await this.taskGeneralModel.find({
//         selectionSet: userGroupCondition
//           ? `
//         {
//           id
//           name
//           taskCode
//           key
//           isHelpDesk

//      taskTypeConnection (where: {
//     edge: {
//       isCanceled: false,
//       isDeleted: false
//     },
//     node: {
//       isCanceled: false,
//       isDeleted: false,
//       language: "${language}"
//     }
//   }) {
//       edges {
//         node {

//           code

//         }
//       }
//     }


//           workSpaceDependedOnConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isDeleted: false,
//               isCanceled: false
//             }
//           }) {
//             edges {
//               node {

//                 id
//               }
//             }
//         }




//           requestedByConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isDeleted: false,
//               isCanceled: false
//             }
//           }) {
//             edges {
//               node {
//                 referenceId
//                 id
//               }
//             }
//         }



//          requestedSpacesConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isDeleted: false,
//               isCanceled: false
//             }
//           }) {
//             edges {
//               node {
//                 referenceId
//                 id
//               }
//             }
//         }





//           workSpaceCurrrentStateConnection(where: {
//           edge: {
//             isCanceled: false,
//             isDeleted: false
//           },
//           node: {
//              id: ${+stateId},
//             isCanceled: false,
//             isDeleted: false
//           }
//         }) {
//         edges {
//           node {
//             id
//             name


//             willAssignToUserGroupsConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {id:${+userGroupCondition['id']},isCanceled: false, isDeleted: false}

//           }) {
//               edges {
//                 node {
//                   id
//                   name
//                   hasMemberUsersConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isCanceled: false,
//               isDeleted: false,

//             }
//           }) {
//                     edges {
//                       node {
//                         id
//                         referenceId
//                       }
//                     }
//                   }
//                 }
//               }
//             }




//             willApproveByUserGroupsConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {id:${+userGroupCondition['id']}, isCanceled: false, isDeleted: false}

//           }) {
//               edges {
//                 node {
//                   id
//                   name
//                   hasMemberUsersConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isCanceled: false,
//               isDeleted: false,

//             }
//           }) {
//                     edges {
//                       node {
//                         id
//                         referenceId
//                       }
//                     }
//                   }
//                 }
//               }
//             }




//           }
//         }
//       }
//     }

//         `
//           : `{
//           id
//           name
//           taskCode
//           key
//           isHelpDesk

//      taskTypeConnection (where: {
//     edge: {
//       isCanceled: false,
//       isDeleted: false
//     },
//     node: {
//       isCanceled: false,
//       isDeleted: false,
//       language: "${language}"
//     }
//   }) {
//       edges {
//         node {

//           code

//         }
//       }
//       }
//      workSpaceDependedOnConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isDeleted: false,
//               isCanceled: false
//             }
//           }) {
//             edges {
//               node {

//                 id
//               }
//             }
//         }

//     requestedByConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isDeleted: false,
//               isCanceled: false
//             }
//           }) {
//             edges {
//               node {
//                 referenceId
//                 id
//               }
//             }
//         }



//          requestedSpacesConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isDeleted: false,
//               isCanceled: false
//             }
//           }) {
//             edges {
//               node {
//                 referenceId
//                 id
//               }
//             }
//         }





//           workSpaceCurrrentStateConnection(where: {
//           edge: {
//             isCanceled: false,
//             isDeleted: false
//           },
//           node: {
//              id: ${+stateId},
//             isCanceled: false,
//             isDeleted: false
//           }
//         }) {
//         edges {
//           node {
//             id
//             name


//             willAssignToUserGroupsConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {isCanceled: false, isDeleted: false}

//           }) {
//               edges {
//                 node {
//                   id
//                   name
//                   hasMemberUsersConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isCanceled: false,
//               isDeleted: false,

//             }
//           }) {
//                     edges {
//                       node {
//                         id
//                         referenceId
//                       }
//                     }
//                   }
//                 }
//               }
//             }




//             willApproveByUserGroupsConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {isCanceled: false, isDeleted: false}

//           }) {
//               edges {
//                 node {
//                   id
//                   name
//                   hasMemberUsersConnection(where: {
//             edge: {
//               isCanceled: false,
//               isDeleted: false
//             },
//             node: {
//               isCanceled: false,
//               isDeleted: false,

//             }
//           }) {
//                     edges {
//                       node {
//                         id
//                         referenceId
//                       }
//                     }
//                   }
//                 }
//               }
//             }




//           }
//         }
//       }
//     }
//           `,
//         where: {
//           id: +taskId,
//           isDeleted: false,
//           isCanceled: false,
//         },
//       });

//       let userGroup = '';
//       const taskCode = task[0]?.taskCode;
//       let location = '';
//       let userReferenceIds = [];

//       let locationpath = '';
//       if (task[0]?.requestedSpacesConnection?.edges?.length > 0) {
//         const spaceId = task[0]?.requestedSpacesConnection?.edges[0]?.node?.referenceId;
//         const locationDetailsUrlGet =
//           (await this.configService.get('FACILITY_URL')) +
//           `/structure/get/facilityStructureSpace/tree/1/2/3/${spaceId}`;
//         const locationDetails = await this.httpService.get(locationDetailsUrlGet, { authorization });
//         location = locationDetails;
//         console.log('=========================location Details====>', locationpath);
//       }

//       if (!inApprove) {
//         task[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.willAssignToUserGroupsConnection?.edges?.map(
//           (item) => {
//             userGroup += item?.node?.name + ', ';
//             const users = item?.node?.hasMemberUsersConnection?.edges?.map((item1) => {
//               return item1?.node?.referenceId;
//             });
//             if (users?.length > 0) {
//               for (let user in users) {
//                 userReferenceIds.push(users[user]);
//               }
//             }
//           },
//         );
//       } else {
//         task[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.willApproveByUserGroupsConnection?.edges?.map(
//           (item) => {
//             userGroup += item?.node?.name + ', ';
//             const users = item?.node?.hasMemberUsersConnection?.edges?.map((item1) => {
//               return item1?.node?.referenceId;
//             });
//             if (users?.length > 0) {
//               for (let user in users) {
//                 userReferenceIds.push(users[user]);
//               }
//             }
//           },
//         );
//       }

//       const templatedBy = task[0]?.taskTypeConnection?.edges?.[0]?.node?.code;
//       const isHelpDsk = task[0]?.isHelpDesk;

//       const uniqueUserReferenceIds = [...new Set(userReferenceIds)];

//       const dmnValuesForNodifications = await this.findOneDmnByDmnId('DMN_WO_GenericV6', header);
//       const [taskWorkSpace] = await this.taskGeneralModel.find({
//         selectionSet:`{
//           workSpace {
//             id
//           }
//         }`,
//         where:{
//           id: +taskId,
//         }
//       })
//       const workspaceId = taskWorkSpace.workSpace[0].id

//       const desicionsForNodifications: any = await this.dmnService.getExactMatches(
//         {
//           inputData:{
//             workflow: task[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id.toString(),
//             state: '-',
//            },
//            dmnCode:"DMN_WO_GenericV6",
//            workspaceId:workspaceId
//         }

//       ) ?? []
//       // .catch (err => {sla_not_found()});

//       await Promise.all(
//         desicionsForNodifications?.map(async (decision) => {
//           if (decision?.notificationChannel == NotificationChannel.MOBILE) {
//             if (decision.notificationUserType == NotificationUserType.ASSIGNED_GROUP) {
//               if (!inApprove) {
//                 await sendTaskNotification(
//                   this.kafkaService,
//                   NotificationTopic.TASK_STATE_CHANGED,
//                   uniqueUserReferenceIds,
//                   decision?.notificationValue,
//                   {
//                     task: {
//                       id: +task[0]?.id,
//                       taskCode: task[0]?.taskCode,
//                       key: task[0]?.key,
//                       location,
//                       userGroup,
//                       isHelpDesk: isHelpDsk,
//                       templatedBy,
//                     },
//                   },
//                 );
//               }
//             } else if (decision.notificationUserType == NotificationUserType.ASSIGNED_APPROVE_GROUP) {
//               if (inApprove) {
//                 await sendTaskNotification(
//                   this.kafkaService,
//                   NotificationTopic.TASK_STATE_CHANGED,
//                   uniqueUserReferenceIds,
//                   decision?.notificationValue,
//                   {
//                     task: {
//                       id: +task[0]?.id,
//                       taskCode: task[0]?.taskCode,
//                       key: task[0]?.key,
//                       location,
//                       userGroup,
//                       isHelpDesk: isHelpDsk,
//                       templatedBy,
//                     },
//                   },
//                 );
//               }
//             }
//           }
//         }),
//       );
//     } catch (error) {
//       throw error;
//     }
//   }

  //LocalDateTime refactored  (V2)
  async assignUserToTaskState(idLabels: IdentifierLabelDto, header) {
    let i = 1;
    const {language} = header
                     console.log("---------------------",i); i++;
    const {
      identifier: taskId,
      identifier_target: stateId,
      identifier_target_target: autoUserId,
      boolean1: isEscalation
    } = idLabels;
                     console.log("---------------------",i)
    this.logger.log(`[assignUserToTaskState] Starting - taskId: ${taskId}, stateId: ${stateId}, autoUserId: ${autoUserId}, isEscalation: ${isEscalation}`);
    
    
    // ÇOKLU KULLANICI ATAMA KONTROLÜ
    const taskCurrentStatsControl = await this.taskGeneralModel.find({
      where: {
        id: +taskId,
        isDeleted: false,isCanceled: false},
      selectionSet: `{
        workSpaceCurrrentStateConnection(where: {
          edge: {
            isDeleted:false,isCanceled: false,
            OR: [
                    {
                    hasAssignedToUser: false,
                    },
                    {
                    hasDone: false
                    },
                    {
                      AND: [
                        {
                          hasAssignedToUser: true,
                          hasDone: true,
                          hasApproved: false
                        }
                      ]
                     }
                 ]
            },
            node: {
              isDeleted:false,isCanceled: false
            }
         }) {
            edges {
                hasApproved
                hasDone
                hasAssignedToUser
                node {
                  name
                  id
                }
            }  
         }
       } 
      `
    });
                      console.log("---------------------",i); i++;
    //  if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser)  {
    //     if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasDone)  {
    //         return {taskId,  state: taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name, statu: 'inapprove'};
    //     }
    //     else {
    //       if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id == +stateId) {
    //            if (!idLabels?.identifier_other) {
    //              return {taskId,  state: taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.
    //               edges?.[0]?.node?.name, statu: 'otherusershouldbeselected'};
    //         }
    //       }
    //         else {
    //            return {taskId,  state: taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name, statu: 'innextstategroup'};
    //         }
    //       } 
    //     }
       
    //  else {
    //     const usr = autoUserId ? autoUserId: header?.user?.id;
    //     if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id != +stateId) {
    //       return {taskId,  state: taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.name, statu: 'innextstategroup'};
    //     }
    // }
    // ÇOKLU KULLANICI ATAMA KONTROLÜ  SONU

    

    // const controlUserId = idLabels?.identifier_other ? 
    //                       idLabels?.identifier_other : autoUserId ? 
    //                       autoUserId: header?.user?.id;
    
    ///////////////////////////////////////////////////////////// YUKARIDAKİ KOD KULLANILMIYOR ??? ////////////////////////////////////////////////////////
    
    try {
       const { user } = header;

       if (!taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser) {
         if (idLabels?.identifier_other) {
           if (idLabels?.identifier_other != user.id) {
              user.id = idLabels?.identifier_other;
           } 
           delete idLabels?.identifier_other;
         }
       }
       

      let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      this.logger.debug(`[assignUserToTaskState] Current UTC time: ${currentDateTimeAsUTCStr}, otherServiceDateTimeClass: ${otherServiceDateTimeClass}`);

      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      let taskNodeForLog;
      let usr;
      const { realm, language, authorization } = header;
      
      this.logger.debug(`[assignUserToTaskState] Header info - realm: ${realm}, language: ${language}, userId: ${user?.id}`);

      const {
        identifier_other: otherUserId
      } = idLabels;
 
      if (isEscalation) { //istek eskalasyonda geldi
        this.logger.log(`[assignUserToTaskState] Request from escalation, checking Redis keys`);
        const manual_assign = await this.redisService.get(`manual_assign_${taskId}_${stateId}`);
        this.logger.debug(`[assignUserToTaskState] manual_assign Redis value: ${manual_assign}`);
        
        if (!manual_assign) {
          this.logger.log(`[assignUserToTaskState] No manual assign found, setting escalation_assign in Redis`);
          await this.redisService.set(`escalation_assign_${taskId}_${stateId}`,currentDateTimeAsUTCStr);
        }
        else {
          this.logger.warn(`[assignUserToTaskState] Manual assign exists, skipping escalation assignment`);
          return
        }
      }
      else { //istek manual geldi
        this.logger.log(`[assignUserToTaskState] Request from manual action, checking Redis keys`);
        const escalation_assign = await this.redisService.get(`escalation_assign_${taskId}_${stateId}`);
        this.logger.debug(`[assignUserToTaskState] escalation_assign Redis value: ${escalation_assign}`);
        
        if (!escalation_assign) {
          this.logger.log(`[assignUserToTaskState] No escalation assign found, setting manual_assign in Redis`);
          await this.redisService.set(`manual_assign_${taskId}_${stateId}`,currentDateTimeAsUTCStr);
        }
        else {
          this.logger.warn(`[assignUserToTaskState] Escalation assign exists, skipping manual assignment`);
          return
        }
      }


      

      this.logger.log(`[assignUserToTaskState] Checking for SLA on task`);
      const taskSla = await this.taskGeneralModel.find({
        where: {
          id: +taskId,
          isDeleted: false,  isCanceled: false},
        selectionSet: `
          { 
            rootCauseDescription
            slaConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false
              },
              node: {
                isDeleted: false,
                isCanceled: false
              }
           }) {
               edges {
                  node {
                    id
                  }
               }   
           }
          }
        `
      })

                        console.log("---------------------",i); i++;

                      

      const isThereSla = taskSla?.[0]?.slaConnection?.edges?.[0]?.node?.id ? true : false;
      this.logger.debug(`[assignUserToTaskState] SLA check result - isThereSla: ${isThereSla}, slaId: ${taskSla?.[0]?.slaConnection?.edges?.[0]?.node?.id}`);
      

       
      


      this.logger.log(`[assignUserToTaskState] Fetching workspace of task`);
      const workSpaceOfTask = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
                        console.log("---------------------",i); i++;
      if (workSpaceOfTask?.length == 0) {
        this.logger.error(`[assignUserToTaskState] Workspace not found for taskId: ${taskId}`);
        throw new HttpException('Workspace not found', HttpStatus.NOT_FOUND);
      }

      this.logger.debug(`[assignUserToTaskState] Workspace found for task`);
      
      taskNodeForLog = workSpaceOfTask[0].get('children');
      
      this.logger.log(`[assignUserToTaskState] Fetching workspace of state`);
      const workSpaceOfState = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

                        console.log("---------------------",i); i++;
      if (workSpaceOfState?.length == 0) {
        this.logger.error(`[assignUserToTaskState] Workspace not found for stateId: ${stateId}`);
        throw new HttpException('Workspace not found', HttpStatus.NOT_FOUND);
      }
      this.logger.debug(`[assignUserToTaskState] Workspace found for state`);
      
      if (workSpaceOfState[0].get('parent').identity.low != workSpaceOfTask[0].get('parent').identity.low) {
        this.logger.error(`[assignUserToTaskState] Task and state workspace mismatch - taskWorkspaceId: ${workSpaceOfTask[0].get('parent').identity.low}, stateWorkspaceId: ${workSpaceOfState[0].get('parent').identity.low}`);
        throw new HttpException('Task ve state uyumlu değil', HttpStatus.BAD_REQUEST);
      }
      this.logger.log(`[assignUserToTaskState] Task and state belong to same workspace`);

      this.logger.log(`[assignUserToTaskState] Validating workspace realm`);
      const workSpaceRealmNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        workSpaceOfTask[0].get('parent').identity.low,
        workSpaceOfTask[0].get('parent').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
                  console.log("---------------------",i); i++;
      if (workSpaceRealmNode.length == 0) {
        this.logger.error(`[assignUserToTaskState] Workspace not found in realm: ${realm}`);
        throw new HttpException('Workspace bu realm de yok.', HttpStatus.NOT_FOUND);
      }
      this.logger.debug(`[assignUserToTaskState] Workspace validated in realm: ${realm}`);

      this.logger.log(`[assignUserToTaskState] Fetching task template`);
      const taskTemplate = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false },
        1,
      );
                        console.log("---------------------",i); i++;
      if (taskTemplate?.length == 0) {
        this.logger.error(`[assignUserToTaskState] Task template not found for taskId: ${taskId}`);
        throw new HttpException('Task template not found.', HttpStatus.NOT_FOUND);
      }
      this.logger.debug(`[assignUserToTaskState] Task template found`);

      this.logger.log(`[assignUserToTaskState] Fetching state node`);
      let stNode = await this.neo4jService.findByIdAndFilters(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        [],
      );
                        console.log("---------------------",i); i++;
      let stName = stNode?.properties?.name;
      /////////////////////// Bu task bir başka sistem talebiylemi oluşturuldu (yys vs)
      let n8nAuth;
      let otherSystemTaskInfo;
      if (taskTemplate[0].get('parent').properties.integrationTransactionId) {
        otherSystemTaskInfo = taskTemplate[0].get('parent');
      }

      let otherSystem: boolean = false;
      let otherSystemNode;

      let otherSystemVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false },
        RelationName.OTHER_SYSTEM,
        { isDeleted: false, isCanceled: false },
        1,
      );
                        console.log("---------------------",i); i++;
      let otherSystemUpdateUrl;
      if (otherSystemVirtualNode?.length > 0) {
        otherSystem = true;

        let foreignUrl = await otherSystemVirtualNode[0].get('children').properties.url;
        // const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });

        // if (targetNodeInOtherService) {
        //   otherSystemNode = targetNodeInOtherService;
        // }
        if (otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Yys') {
          let urlParseArr = otherSystemVirtualNode[0].get('children').properties.url.split('/');
          otherSystemUpdateUrl = urlParseArr[0] + '//' + urlParseArr[2] + '/' + urlParseArr[3];
          otherSystemUpdateUrl = otherSystemUpdateUrl + '/send/requestState';
          
          const n8nusername = await this.configService.get("N8N_USER_NAME");
          const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
          const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
          n8nAuth = {
            "Authorization": `Basic ${apikey}`
           };
        }

        //////////////////////////  SIEMENS ALARM KONTROL  ////////////////////////////////////////

        const control = await this.neo4jService.findByIdAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
        );
                          console.log("---------------------",i); i++;
        if (
          otherSystemVirtualNode[0]?.get('parent').properties?.fromIntegration &&
          otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Siemens'
        ) {

            const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });
             let otherSystemNodeSiemens;
            if (targetNodeInOtherService) {
              otherSystemNodeSiemens = targetNodeInOtherService;
            } 

          if (control?.properties?.isFinalState) {
            const checkAlarmStatusUrl =
              (await this.configService.get('WINTEGRATION_SIEMENS_MAIN_URL')) + '/alertStatus';
            const alertStatus = await this.httpService.post(checkAlarmStatusUrl, { pointSystemId: otherSystemNodeSiemens?.pointSystemId, relEventID: otherSystemNodeSiemens?.relEventID}, { authorization });
            if (alertStatus) {
              throw new HttpException('Alarm still active.', HttpStatus.BAD_REQUEST);
            }
          }
        }

        ///////////////////////////////////////////////////////////////////////////////777
      }

      const customer = await this.configService.get('CUSTOMER_CODE');

      //ROOT CAUSE CONTROL FOR FAULT TASK

      if (
        ((!OPTIONAL_ROOT_CAUSE_CUSTOMER[customer] &&
          workSpaceOfTask[0].get('children').labels?.includes(Neo4jLabelEnum.ISSUE)) ||
          workSpaceOfTask[0].get('children').labels?.includes(Neo4jLabelEnum.FAULT)
          //|| workSpaceOfTask[0].get('children').labels?.includes(Neo4jLabelEnum.ADDITIONAL_SUPPORT)
         ) &&
        stNode?.properties?.isFinalState
      ) {
        let rootCauses = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.ROOT_CAUSE],
          { isDeleted: false, isCanceled: false },
          RelationName.ROOT_CAUSE,
          { isDeleted: false, isCanceled: false },
          1,
        );
                          console.log("---------------------",i); i++;
        if (rootCauses?.length == 0 && !idLabels?.isApproveReject) {

          if (language == 'tr') {
              throw new HttpException(
                  {
                    code: "9012",
                    message: "Arıza işlemi için sonlandırma yapabilmek için kök neden eklenmelidir."
                  },
                  HttpStatus.NOT_FOUND,
                );

          } else {

             throw new HttpException(
                  {
                    code: "9012",
                    message: "must be added root cause(s) for finishing to task"
                  },
                  HttpStatus.NOT_FOUND,
                );
          }
        }
      }
      //END OF ROOT CAUSE CONTROL FOR FAULT TASK

      //////////////////////////////////////////////////////////////////////////////////

      let sessionUser;
      sessionUser = await this.neo4jService.findChildrensByIdAndFilters(
        workSpaceOfTask[0].get('parent').identity.low,
        workSpaceOfTask[0].get('parent').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false, referenceId: autoUserId ? autoUserId : user.id },
        RelationName.HAS_MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );
                        console.log("---------------------",i); i++;
      if (sessionUser?.length == 0) {
        throw new HttpException('User not found in workspace.', HttpStatus.NOT_FOUND);
      }
      usr = autoUserId ? autoUserId : user.id;

      let otherUser;
      if (otherUserId) {
        otherUser = await this.neo4jService.findChildrensByIdAndFilters(
          workSpaceRealmNode[0].get('children').identity.low,
          workSpaceRealmNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: otherUserId },
          RelationName.HAS_MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );
                          console.log("---------------------",i); i++;
        if (otherUser?.length == 0) {
          throw new HttpException('User not found in workspace.', HttpStatus.NOT_FOUND);
        }
        usr = otherUserId;
      }

      const stateControl = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.CURRENT_STATE,
        { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId, hasAssignedToUser: false },
        1,
      );

                        console.log("---------------------",i); i++;

      if (stateControl?.length == 0) {
        if (!otherUserId) {
          throw new HttpException('State işlemde veya yok', HttpStatus.NOT_FOUND);
        } else {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            sessionUser[0].get('children').identity.low,
            sessionUser[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            RelationName.ASSIGNEDTO,
            { isDeleted: false, isCanceled: false, taskId: +taskId, hasDone: false },
            { hasDone: true, pre_assignedUser: otherUserId },
            RelationDirection.RIGHT,
          );
                            console.log("---------------------",i); i++;
          const currentState = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.CURRENT_STATE,
            { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId, hasAssignedToUser: true },
            1,
          );
                            console.log("---------------------",i); i++;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            currentState[0].get('children').identity.low,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.CURRENT_STATE,
            { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId, hasAssignedToUser: true },
            { pre_assignedUser: otherUserId },
            RelationDirection.RIGHT,
          );

          await this.taskGeneralModel.update({
            where: {id: +taskId, isDeleted: false,isCanceled: false},
            update: {
              updatedAt: currentDateTimeAsUTC,
            }
          })
        }
      }
                        console.log("---------------------",i); i++;

      const taskWorkFlow = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.DEPENDED_ON,
        { isDeleted: false, isCanceled: false },
        1,
      );
                        console.log("---------------------",i); i++;
      if (taskWorkFlow.length == 0) {
        throw new HttpException('Bağlı workflow bulunamadı.', HttpStatus.NOT_FOUND);
      }

      let assignedUser = '';
      let assignedUserNodeId = '';

      if (otherUserId) {
        assignedUser = otherUserId;
        assignedUserNodeId = otherUser[0].get('children').identity.low;
      } else {
        const usersOrUserGroups = await this.workFlowService.findOneWorkspaceWorkFlowState(
          workSpaceRealmNode[0].get('children').identity.low,
          taskWorkFlow[0].get('children').identity.low,
          stateId,
          header,
        );


                          console.log("---------------------",i); i++;

        if (usersOrUserGroups.assigneNodeArr.length > 0) {
          for (let j = 0; j < usersOrUserGroups.assigneNodeArr.length; j++) {
            if (usersOrUserGroups.assigneNodeArr[j].type == Neo4jLabelEnum.USER) {
              if (
                usersOrUserGroups.assigneNodeArr[j].referenceId == usr //user.id
              ) {
                assignedUser = autoUserId ? autoUserId : user.id;
                assignedUserNodeId = usersOrUserGroups.assigneNodeArr[j].id;
              }
            } else if (usersOrUserGroups.assigneNodeArr[j].type == Neo4jLabelEnum.USER_GROUP) {
              const users = await this.neo4jService.findChildrensByIdAndFilters(
                +usersOrUserGroups.assigneNodeArr[j].id,
                [usersOrUserGroups.assigneNodeArr[j].type],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false },
                RelationName.HAS_MEMBER,
                { isDeleted: false, isCanceled: false },
                1,
              );
                                console.log("---------------------",i); i++;
              if (users.length > 0) {
                for (let i = 0; i < users.length; i++) {
                  if (users[i].get('children').properties.referenceId == usr) {
                    assignedUser = usr;
                    assignedUserNodeId = users[i].get('children').identity.low;
                  }
                }
              }
            }
          }
        } else {
          throw new HttpException('Kullanıcı bulunamadı.', HttpStatus.NOT_FOUND);
        }

        if (assignedUser == '') {
          throw new HttpException('Kullanıcı bulunamadı.', HttpStatus.NOT_FOUND);
        }
      }

      if (otherUserId) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          +assignedUserNodeId,
          [Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          RelationName.ASSIGNEDTO,
          {
            isDeleted: false,
            isCanceled: false,
            taskId: +taskId,
            hasDone: false,
            pre_assignedUser: usr,
            assignedDate: currentDateTimeAsUTC,
          },
          RelationDirection.RIGHT,
        );
                          console.log("---------------------",i); i++;
      } else {
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          RelationName.CURRENT_STATE,
          { isDeleted: false, isCanceled: false, taskId: +taskId, hasDone: false, hasAssignedToUser: false },
          { userStartDate: currentDateTimeAsUTC, hasAssignedToUser: true },
          RelationDirection.RIGHT,
        );
            await this.taskGeneralModel.update({
            where: {id: +taskId, isDeleted: false,isCanceled: false},
            update: {
              updatedAt: currentDateTimeAsUTC,
            }
          })

                          console.log("---------------------",i); i++;
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          +assignedUserNodeId,
          [Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          RelationName.ASSIGNEDTO,
          { isDeleted: false, isCanceled: false, taskId: +taskId, hasDone: false, assignedDate: currentDateTimeAsUTC },
          RelationDirection.RIGHT,
        );
                          console.log("---------------------",i); i++;

        let defaultState = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          RelationName.DEFAULT_STATE,
          { isDeleted: false, isCanceled: false },
          1,
          stateId,
        );

                          console.log("---------------------",i); i++;


        
        // let usr_name = await this.getUserInfo(usr, header);  //Düzeltme1
         if (defaultState?.length > 0) {
          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
            otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

             let usr_name = await this.getUserInfo(usr, header);  //Düzeltme1

                               console.log("---------------------",i); i++;
               
             const body = {
              transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
              task: +taskId,
              state: stName,
              date: otherServiceCurrentDateTimeAsUTC.toString(),
              groups: '',
              user: usr_name,
              activityName: 'Request State',
              ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
            };
              
          if (otherSystem && defaultState[0].get('parent').labels.includes(Neo4jLabelEnum.ISSUE)) {
            const bodyYys = {
              //Id: otherSystemNode.id,
              Id: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
              RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
              State: defaultState[0].get('parent').properties.name,
              StatusDate: '',
              Status_Desc: '',
              transactionId: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
            };
            const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
            console.log(res);
          }

          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
            await this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(body));
          }

          if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
            await this.kafkaService.producerSendMessage(
              WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
              JSON.stringify({ woId: taskId, woStatus: stName }),
            );

            await this.kafkaService.producerSendMessage(
              WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
              JSON.stringify(JSON.stringify(body)),
            );
           }
          } 
        }




      }
      /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
      const nextStates = await this.neo4jService.findChildrensByIdAndFilters(
        +stateId,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.NEXT_STATE,
        { isDeleted: false, isCanceled: false },
        1,
      );
                        console.log("---------------------",i); i++;
      let hasNextState = true;
      if (nextStates.length == 0) {
        hasNextState = false;
      }
      if (!hasNextState) {
        //   // approver kontrol

        const approver = await this.neo4jService.findChildrensByIdAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_APPROVE_BY,
          { isDeleted: false, isCanceled: false, stateId: +stateId },
          1,
        );
                          console.log("---------------------",i); i++;
        if (approver?.length == 0) {
          //imzacı yok

          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            //hali hazırdakl state için
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            +stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.CURRENT_STATE,
            { isDeleted: false, isCanceled: false, hasDone: false },
            { hasDone: true, endDate: currentDateTimeAsUTC, selectedState: +stateId }, //SELECTEDSTATE
          );
              await this.taskGeneralModel.update({
            where: {id: +taskId, isDeleted: false,isCanceled: false},
            update: {
              updatedAt: currentDateTimeAsUTC,
            }
          })  

                            console.log("---------------------",i); i++;
          const usersOfGroup = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            +assignedUserNodeId,
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            [],
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );
                             console.log("---------------------",i); i++;
          //state değişikliğinde
          await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
            +stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +assignedUserNodeId,
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            RelationName.ASSIGNEDTO,
            { isDeleted: false, isCanceled: false, taskId: +taskId },
            { hasDone: true },
          );
                            console.log("---------------------",i); i++;
          await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
            +stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +assignedUserNodeId,
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            RelationName.REJECTEDBY,
            { isDeleted: false, isCanceled: false, taskId: +taskId },
            { hasDone: true },
          );
                            console.log("---------------------",i); i++;
          await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
            +stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            +assignedUserNodeId,
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            RelationName.APPROVEDBY,
            { isDeleted: false, isCanceled: false, taskId: +taskId },
            { hasDone: true },
          );
                            console.log("---------------------",i); i++;
          if (usersOfGroup?.length > 0) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              usersOfGroup[0].get('parent').identity.low,
              usersOfGroup[0].get('parent').labels,
              { isDeleted: false, isCanceled: false },
              RelationName.REJECTEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
                              console.log("---------------------",i); i++;
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              usersOfGroup[0].get('parent').identity.low,
              usersOfGroup[0].get('parent').labels,
              { isDeleted: false, isCanceled: false },
              RelationName.APPROVEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
                              console.log("---------------------",i); i++;
          }

                            console.log("---------------------",i); i++;
          // Material task delivered spare kullanıcıya eklenmesi / fault task used spare kullanıcıdan düşülmesi

          if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
            await this.materialTaskWareHouseAndUserInventoryProcesses(taskId, header);
          } else if (
            taskTemplate[0].get('children').properties.code == 'Fault001' ||
            taskTemplate[0].get('children').properties.code == 'AdditionalSupport001'
          ) {
            await this.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
                              console.log("---------------------",i); i++;
          }

          //Task updatedAt update
          await this.neo4jService.updateByIdAndFilter(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [],
            {
              updatedAt: currentDateTimeAsUTC,
            },
          );

                            console.log("---------------------",i); i++;
        //let usr_name = await this.getUserInfo(usr, header); //Düzeltme2
        
       if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
            otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
         let usr_name = await this.getUserInfo(usr, header); //Düzeltme2


              const body = {
              transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
              task: +taskId,
              state: stName,
              date: otherServiceCurrentDateTimeAsUTC.toString(),
              groups: '',
              user: usr_name,
              activityName: 'Request State',
              ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
            };
                      if (otherSystem && workSpaceOfTask[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
            const bodyYys = {
              // Id: otherSystemNode.id,
              Id: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
              RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
              State: stName,
              StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
              Status_Desc: '',
              transactionId: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
            };
            const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
            console.log(res);
          }
          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
           
            
            await this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N, JSON.stringify(body));
          }
          if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
            await this.kafkaService.producerSendMessage(
              WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
              JSON.stringify({ woId: taskId, woStatus: stName }),
            );

         
            await this.kafkaService.producerSendMessage(
              WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
              JSON.stringify(body),
            );
          }


            }   






          //     ================== SLA ==================
          const currentSla = await this.taskOGMService.slaProcesses(header, taskId, stateId);
          if (currentSla) {
            await this.taskOGMService.setSubSlaEndDate(header, taskId, stateId, currentSla);
            
          }
                            console.log("---------------------",i); i++;
          //==================  SLA SONU ==================
          if (isThereSla) {
              await this.finishedTaskSlaCalculation(header, taskId)
          }
                            console.log("---------------------",i); i++;
 
          //await this.sendCloseTaskNodification(taskId, stateId, header);
             
              //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_CLOSED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // });

                              console.log("---------------------",i); i++;

          await this.taskGeneralModel.update({
            where: { id: +taskId },
            update: {
              finished: true
            }
          });
                            console.log("---------------------",i); i++;
          await this.setCompletedByRelationToTask(header, taskId); 
                            console.log("---------------------",i); i++;
          return 'end';
          ///////////////////////////////////////////////////////////////////////////////////////
        } else {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            //hali hazırdakl state için
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            +stateId,
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.CURRENT_STATE,
            { isDeleted: false, isCanceled: false, hasDone: false },
            {
              hasDone: true,
              userEndDate: currentDateTimeAsUTC,
              hasApproved: false,
              selectedState: +stateId,
            }, //SELECTEDSTATE
          );

              await this.taskGeneralModel.update({
            where: {id: +taskId, isDeleted: false,isCanceled: false},
            update: {
              updatedAt: currentDateTimeAsUTC,
            }
          })

                  console.log("---------------------",i); i++;
          //Task updatedAt update
          await this.neo4jService.updateByIdAndFilter(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [],
            {
              updatedAt: currentDateTimeAsUTC,
            },
          );

                            console.log("---------------------",i); i++;

  
           let taskName = workSpaceOfTask[0].get('children').properties.name;
            let approvers = '';
            if (approver?.length > 0) {
              approvers = approver[0].get('children').properties.name;
              for (let i = 1; i < approver[i]; i++) {
                approvers += ',' + approver[i].get('children').properties.name;
              }
            } 
  
           if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
            otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

           const body = {
              transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
              activityName: 'Request State',
              task: +taskId,
              ...(language == 'en' && { state: stName + ' (after approving)' }),
              ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
              date: otherServiceCurrentDateTimeAsUTC.toString(),
              groups: approvers,
              user: '',
              ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
            };
  

          if (otherSystem && workSpaceOfTask[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
            const bodyYys = {
              // Id: otherSystemNode.id,
              Id: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
              RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
              State: stName,
              StatusDate: '',
              Status_Desc: '',
              transactionId: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
            };
            const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
            console.log(res);
          }

          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
            
           
            await this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N, JSON.stringify(body));
          }
          if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
             await this.kafkaService.producerSendMessage(
              WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
              JSON.stringify({
                woId: taskId,
                ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
              }),
            );
            await this.kafkaService.producerSendMessage(
              WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
              JSON.stringify(body),
            );

          }
              


            }

     


          // STATE CHANGE OR APPROVAL NOTIFICATION
          // const data = new IdentifierLabelDto();
          // data.identifier = taskId;
          // data.identifier_target = stateId;
          // data.boolean1 = true;
          // await this.sendTaskStateChangeNodification(header, data);

          // await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);

            //'noti'
          //   this.taskOGMService.dispatchTaskNotifications({
          //   taskId: taskId,
          //   topic: NotificationTopic.TASK_IN_APPROVE,
          //   language,
          //   header
          // }).catch(error => {
          //   this.logger.error('Failed to dispatch task creation notification:', error);
          // }); 
          return 'pending';
        }
      }

      //Task updatedAt update
      await this.neo4jService.updateByIdAndFilter(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [],
        {
          updatedAt: currentDateTimeAsUTC,
        },
      );
                        console.log("---------------------",i); i++;


      //  let usr_name = await this.getUserInfo(usr, header); //Düzeltme3
      
       if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
            otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

           let usr_name = await this.getUserInfo(usr, header); //Düzeltme3          

        const body = {
          transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
          activityName: 'Request State',
          task: +taskId,
          state: stName,
          date: otherServiceCurrentDateTimeAsUTC.toString(),
          groups: '',
          user: usr_name,
          ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
        };

              if (otherSystem && workSpaceOfTask[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
        const bodyYys = {
          //Id: otherSystemNode.id,
           Id: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
          RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
          State: stName,
          StatusDate: '',
          Status_Desc: '',
          transactionId: workSpaceOfTask[0].get('children').properties.integrationTransactionId,
              rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
        };
        const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
        console.log(res);
      }
      if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {

        await this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N, JSON.stringify(body));
      }
      if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
        await this.kafkaService.producerSendMessage(
          WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
          JSON.stringify({ woId: taskId, woStatus: stName }),
        );

         await this.kafkaService.producerSendMessage(
          WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
          JSON.stringify(body)
        );
      }

      }


                        console.log("---------------------",i); i++;
     
      this.logger.log(`[assignUserToTaskState] User assignment completed successfully for taskId: ${taskId}, stateId: ${stateId}`);
      
      //   //'noti' 
      //   this.taskOGMService.dispatchTaskNotifications({
      //   taskId: taskId,
      //   topic: NotificationTopic.TASK_ASSIGNED_TO_USER,
      //   language,
      //   header
      // }).catch(error => {
      //   this.logger.error('Failed to dispatch task creation notification:', error);
      // });
      
      
      return 'my';
      //return 'State assigned to session user';
    } catch (error) {
      this.logger.error(`[assignUserToTaskState] Error assigning user to task state - taskId: ${idLabels?.identifier}, stateId: ${idLabels?.identifier_target}`, error);
      this.logger.error(`[assignUserToTaskState] Error stack:`, error.stack);
      this.logger.error(`[assignUserToTaskState] Error details:`, JSON.stringify({
        message: error.message,
        name: error.name,
        idLabels
      }));
      throw error;
    }
  }
  //LocalDateTime refactored  (V2)
  async updateStatu(idLabel: IdentifierLabelDto, header) {
    const logTaskId = idLabel?.identifier;
    const logStateId = idLabel?.identifier_target;
    this.logger.log(`[updateStatu] Starting - taskId: ${logTaskId}, stateId: ${logStateId}, idLabel:`, JSON.stringify(idLabel));
    
    try {
      
      let willMakeAssignToRelationHasDoneTrue = true;
      let pendingOrMy = "pending";
      let isSubSlaTimeExtentionSuccess = false;

  let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      this.logger.debug(`[updateStatu] Current UTC time: ${currentDateTimeAsUTCStr}`);
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));
      let taskNodeForLog;
      const { realm, authorization } = header;
      const { user, language } = header;

      const {
        identifier: taskId,
        identifier_target: stateId,
        description: description,
        identifier_target_target_target: escalationState,
         boolean1: isEscalation,
         boolean2: canPassTaskWithoutRootCause
      } = idLabel;
      let { identifier_target_target: selectedUserGroupId } = idLabel; //IFMS-800

     this.logger.debug(`[updateStatu] Extracted params - taskId: ${taskId}, stateId: ${stateId}, escalationState: ${escalationState}, isEscalation: ${isEscalation}, selectedUserGroupId: ${selectedUserGroupId}`);
     this.logger.debug(`[updateStatu] Header info - realm: ${realm}, language: ${language}, userId: ${user?.id}`);

        this.logger.log(`[updateStatu] Fetching task SLA information`);
        const taskSla = await this.taskGeneralModel.find({
        where: {
          id: +taskId,
          isDeleted: false,  isCanceled: false},
        selectionSet: `
          {
           slaType
           rootCauseDescription

            slaConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false
              },
              node: {
                isDeleted: false,
                isCanceled: false
              }
           }) {
               edges {
                  node {
                    id
                  }
               }   
           }


           subSlaConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false
              },
              node: {
                isDeleted: false,
                isCanceled: false
              }
           }) {
               edges {
                  subSlaStartDate
                  subSlaEndDate
                  isDone
                  node {
                    id
                    hasEscalation
                    escalationTime

                    startStateConnection(where: {
                        edge: {
                          isDeleted: false,
                          isCanceled: false
                        },
                        node: {
                          isDeleted: false,
                          isCanceled: false
                        }
                    }) {
                        edges {
                            node {
                              id
                            }
                        }   
                    }
                    

                    endStateConnection(where: {
                        edge: {
                          isDeleted: false,
                          isCanceled: false
                        },
                        node: {
                          isDeleted: false,
                          isCanceled: false
                        }
                    }) {
                        edges {
                            node {
                              id
                            }
                        }   
                    }




                  }
               }   
           }

          requestedSpacesConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}}){
            edges {
              node {
                referenceId
                referenceLabel
              }
            }  
          }

        workSpaceCurrrentStateConnection (where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false, hasDone:false}} ) {
           edges {
               escalationJobId
               node {
                id
    
               }

           }
          }



          }
        `
      })


  console.log("taskSla >>>>>>>>>>>>>>>>>>>>> " , taskSla?.[0]?.rootCauseDescription ) ;


 const isThereSla = taskSla?.[0]?.slaConnection?.edges?.[0]?.node?.id ? true : false;

  const targetState = await this.stateModel.find({
        where: {
          id: +stateId,
          isDeleted: false,
          isCanceled: false,
        },
        selectionSet: `{
          id
          name
          nextStateStatesConnection (where:{
              edge: {isDeleted:false, isCanceled:false},
              node: { isDeleted:false, isCanceled:false}
          })
          {
            edges {
              node {
                id

              }
            }
          }


        statesTaskNextStateConnection (where: {
                      node: {isDeleted: false, isCanceled: false},
                      edge: { isDeleted: false, isCanceled: false, taskId: ${+taskId}}
                    }) {
                       edges {
                         node {
                           id
                         }
                       }
                    }  
      }
         `
      });

    let isStateIdIsPreStateOfSubSlaEndState:boolean = false;
    for (let i in taskSla?.[0]?.subSlaConnection?.edges) {
       const subSla = taskSla?.[0]?.subSlaConnection?.edges[i];
       const endState =  targetState?.[0]?.nextStateStatesConnection?.edges?.filter(st => st?.node?.id == +subSla?.node?.endStateConnection?.edges?.[0]?.node?.id);
       if (endState && endState?.["length"] > 0) {
          isStateIdIsPreStateOfSubSlaEndState=true;
       }
    } 
    
    let isStateIdIsSubSlaEndState:boolean = false;
    let isThereEscalationOnSubla:boolean = false;
    for (let i in taskSla?.[0]?.subSlaConnection?.edges) {
       const subSla = taskSla?.[0]?.subSlaConnection?.edges[i];
       if (!subSla?.isDone &&  +subSla?.node?.endStateConnection?.edges?.[0]?.node?.id == +stateId) {
           
          isThereEscalationOnSubla = subSla?.node?.hasEscalation ? true: false; 
          isStateIdIsSubSlaEndState=true;
       }
    } 

    if (isStateIdIsSubSlaEndState) {
        if (isEscalation) {
          const manual_stateChange = await this.redisService.get(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
          
          if (!manual_stateChange) {

               const escalationSeq = await this.EscalationSequenceModel.update({
               selectionSet: `
                {
                    escalationSequences {
                     escalationSequence (realm: "${realm}", key:"escalationSequence")
                   }
                }
                  `,
             });
    
            const escValue = escalationSeq?.["escalationSequences"]?.[0]?.["escalationSequence"][0];
            await this.redisService.setWithExpiry(`escalation_seq_value_${taskId}_${stateId}`,escValue?.toString(), this.ttlSecondsForEscalationSequence);
            const manValue = await this.redisService.get(`manual_seq_value_${taskId}_${stateId}`);
            if (manValue && manValue !=  '' && +manValue < +escValue) {
               return
            }


              const currentSubSlaEndStateStatus = await this.taskGeneralModel.find({
                where: {
                  id: +taskId,
                  isDeleted: false,
                  isCanceled: false,
                },
                selectionSet: `{
                  workSpaceCurrrentStateConnection(where: {edge: {isDeleted: false, isCanceled: false },
                  node: {isDeleted: false, isCanceled: false, id: ${stateId}}})
                  {
                    edges {
                      node {
                        id
                        name
                      }
                    }
                  }
                }`
              }); 

          if (currentSubSlaEndStateStatus?.[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0) {
            ///(statrDate hatası) await this.redisService.delete(`escalation_stateChange_${taskId}_${stateId}}`);
            return
          }                                                                                           
            let escalation_stateChange_str = await this.redisService.get(`escalation_stateChange_${taskId}_${stateId}`);
            await this.redisService.setWithExpiry(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`,escalation_stateChange_str, this.ttlSeconds);
            ///(statrDate hatası) await this.redisService.delete(`escalation_stateChange_${taskId}_${stateId}}`);

            
            // await this.redisService.delete(`escalation_seq_value_${taskId}_${stateId}`);
            // await this.redisService.delete(`manual_seq_value_${taskId}_${stateId}`);
            
          }
          else {
            ///(statrDate hatası) await this.redisService.delete(`escalation_stateChange_${taskId}_${stateId}}`);
            return
          }
        }
        else {



        const escalation_stateChange = await this.redisService.get(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
        if (isThereEscalationOnSubla) {
            if (!escalation_stateChange) {
          
          
            const escalationSeq = await this.EscalationSequenceModel.update({
               selectionSet: `
                {
                    escalationSequences {
                     escalationSequence (realm: "${realm}", key:"escalationSequence")
                   }
                }
                  `,
             });
    
            const manValue = escalationSeq?.["escalationSequences"]?.[0]?.["escalationSequence"][0];
            await this.redisService.setWithExpiry(`manual_seq_value_${taskId}_${stateId}`,manValue?.toString(), this.ttlSecondsForEscalationSequence);
            const escValue = await this.redisService.get(`escalation_seq_value_${taskId}_${stateId}`);
            if (escValue && escValue !=  '' && +escValue < +manValue) {
               return
            }

             const currentSubSlaEndStateStatus = await this.taskGeneralModel.find({
            where: {
              id: +taskId,
              isDeleted: false,
              isCanceled: false,
            },
            selectionSet: `{
              workSpaceCurrrentStateConnection(where: {edge: {isDeleted: false, isCanceled: false,  hasAssignedToUser:false, hasDone:false},
               node: {isDeleted: false, isCanceled: false, id: ${stateId}}})
              {
                edges {
                  node {
                    id
                    name
                  }
                }
              }
            }`
          }); 

          if (currentSubSlaEndStateStatus?.[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0) {

                return;
           
          }


          const job = await this.slaEscalationQueue.getJob(
                +taskSla?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.escalationJobId,
              );
          if (job) {
            await job.remove();
          };     
          ///(statrDate hatası) await this.redisService.delete(`escalation_stateChange_${taskId}_${stateId}}`);   
          await this.redisService.setWithExpiry(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`,currentDateTimeAsUTCStr, this.ttlSeconds);

          //  await this.redisService.delete(`escalation_seq_value_${taskId}_${stateId}`);
          //   await this.redisService.delete(`manual_seq_value_${taskId}_${stateId}`);

        }
        else {
          //await this.redisService.delete(`escalation_stateChange_${taskId}_${stateId}}`);   
          
          

          const stateApprove = await this.taskGeneralModel.find({
              where: {id:+taskId, isDeleted:false, isCanceled:false},
              selectionSet:`
                {
                  workSpaceCurrrentStateConnection(where: {node:{isDeleted:false, isCanceled:false}, 
                    edge:{isDeleted:false, isCanceled:false, hasApproved:false}}) {
                      edges {
                        node {
                          id
                          
                        }
                          userEndDate
                      }
                    }
                }
              `
            });

            if (!stateApprove?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id) {
                return
            }
            else {
              // await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              // const approveDate=  stateApprove?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.userEndDate; //ESCALATIONAPPROVE
              // await this.redisService.setWithExpiry(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`,approveDate, this.ttlSeconds);
            }
        }
      }

      } 
    }
    else if (isStateIdIsPreStateOfSubSlaEndState) {
      await this.redisService.setWithExpiry(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`,currentDateTimeAsUTCStr, this.ttlSeconds);
    }




    const redisDate = await this.redisService.get(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
    if (redisDate && redisDate != '') {
      currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(redisDate);
    }
  
    


      // get building data from structure
      const requestedSpacesData = taskSla?.[0]?.requestedSpacesConnection?.edges?.map((edge) => edge.node);
      let building;

      
       if(requestedSpacesData?.length > 0){
        try {
          let url = this.configService.get("STRUCTURE_URL") + "/getBuildingByChildId"
          const buildingData = await this.httpService.get(url+ "?childId=" + requestedSpacesData[0]?.referenceId,{authorization})
          building = buildingData;
        } catch (err) {
          console.error('Failed to fetch building data:', err);
        }
      }

      // get zone data from structure
      let zone;

      
      if(requestedSpacesData?.length > 0){
        try {
          let url = this.configService.get("STRUCTURE_URL") + "/getZoneBySpaceId"
          const zoneData = await this.httpService.get(url+ "?spaceId=" + requestedSpacesData[0]?.referenceId,{authorization})
          zone = zoneData;
        } catch (zoneNotFoundWarning) {
           this.logger.warn('Failed to fetch zone data:', zoneNotFoundWarning);
 
        }
      }

       


      const [taskWorkSpace] = await this.taskGeneralModel.find({
        selectionSet:`{
          workSpace {
            id
          }
        }`,
        where:{
          id: +taskId,
        }
      })
      const workspaceId = taskWorkSpace.workSpace[0].id

      const taskTemplate = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (taskTemplate?.length == 0) {
        throw new HttpException('Task template not found.', HttpStatus.NOT_FOUND);
      }
      taskNodeForLog = taskTemplate[0].get('parent');
      let otherSystemTaskInfo;
      if (taskTemplate[0].get('parent').properties.integrationTransactionId) {
        otherSystemTaskInfo = taskTemplate[0].get('parent');
      }

      const taskRealmNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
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
      if (taskRealmNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      }

      const taskCrntForSlaTimeExtentionState = await this.taskGeneralModel.find({
        selectionSet: `{
          workSpaceCurrrentStateConnection (where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false, hasDone:true, hasApproved:false}} ) {
           edges {
               hasDone
               hasAssignedToUser
               escalationJobId

               node {
                id
                isSubSlaTimeExtentionState
               }

           }
          }

          slaConnection(where : {node:{isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}){
            edges {
              node {
                id
                blockStatesConnection(where : {node:{isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}) {
                  edges {
                   node {
                    id
                   }


                  }
                }
              }
            }
         }
        }`,
        where: {
          id: +taskId,
          isDeleted: false,
          isCanceled: false,
        },
      });


      if (taskCrntForSlaTimeExtentionState[0].workSpaceCurrrentStateConnection?.edges?.[0]?.node?.isSubSlaTimeExtentionState) {
        let crntSla = await this.taskOGMService.slaProcesses(
          header,
          taskId,
          taskCrntForSlaTimeExtentionState[0].workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id,
        );
        if (crntSla) {
          isSubSlaTimeExtentionSuccess = false;
          let currentSlaExtendStateIsBlockState = false;
          taskCrntForSlaTimeExtentionState?.[0]?.slaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges?.forEach((blockState) => {
            if (blockState.node.id == taskCrntForSlaTimeExtentionState[0].workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id) {
              currentSlaExtendStateIsBlockState = true;
            }
          });
          if (!currentSlaExtendStateIsBlockState) {
          isSubSlaTimeExtentionSuccess = true;
          }
          else {
          let targetStateIsBlockState = false;
          taskCrntForSlaTimeExtentionState?.[0]?.slaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges?.forEach((blockState) => {
            if (blockState.node.id == +stateId) {
              targetStateIsBlockState = true;
            }
          });
          if (!targetStateIsBlockState) {
            isSubSlaTimeExtentionSuccess = true;
          }
         }
         if (!isSubSlaTimeExtentionSuccess) {
          throw new HttpException(
            'Bu state değişimi yapılamaz, Sla süresi uzatılamaz. Lütfen SLA tanımını kontrol ediniz.',
            HttpStatus.BAD_REQUEST,
          );
         }
        }

      }


      ////////////////////////////   ESCALATION JOB CONTROL AND CANCEL //////////////////////////////////////////////////////////////////////////////////////////////
      const taskCrntState = await this.taskGeneralModel.find({
        selectionSet: `{
          workSpaceCurrrentStateConnection (where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false, hasDone:false}} ) {
           edges {
               hasDone
               hasAssignedToUser
               escalationJobId

               node {
               id
               }

           }
          }
        }`,
        where: {
          id: +taskId,
          isDeleted: false,
          isCanceled: false,
        },
      });


      if (!escalationState) {
        if (taskCrntState?.[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0) {
          const job = await this.slaEscalationQueue.getJob(
            +taskCrntState?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0].escalationJobId,
          );
          if (job) {
            await job.remove();
          }
        }
      } else {
        await this.taskGeneralModel.update({
          where: { id: +taskId },
          update: {
            updatedAt: currentDateTimeAsUTC,
            workSpaceCurrrentState: [
              {
                where: {
                  node: {
                    isDeleted: false,
                    isCanceled: false,
                    id: +taskCrntState?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id,
                  },
                  edge: { isDeleted: false, isCanceled: false, hasDone: false },
                },
                update: {
                  edge: { autoSentToNextState: true },
                },
              },
            ],
          },
        });
      }

      //////////////////////////////   ESCALATION JOB CONTROL AND CANCEL END //////////////////////////////////////////////////////////////////////////////////////////////

      ///////// ISSUEREQUESTTYPE SELECTION MUST BE LEAF NODE CONTROL ///////////////////////////////////////////////////////////
      if (taskTemplate[0]?.get('children')?.properties?.code == 'Issue001') {
        const taskRequestType = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.ISSUE_REQUEST_TYPE],
          { isDeleted: false, isCanceled: false },
          RelationName.ISSUEREQUESTTYPE,
          { isDeleted: false, isCanceled: false },
          1,
        );
        let control = false;
        if (taskRequestType?.length > 0) {
          const leafRequestType = await this.neo4jService.findChildrensByIdAndFilters(
            taskRequestType[0]?.get('children')?.identity.low,
            [Neo4jLabelEnum.ISSUE_REQUEST_TYPE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.ISSUE_REQUEST_TYPE],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (leafRequestType?.length == 0) {
            control = true;
          }
        }
        if (!control) {
          if (language == 'tr') {
            throw new HttpException(
              'Yardım masası işleminde, istek türü en alt kırılımdan seçilmez ise devam edilemez.',
              HttpStatus.BAD_REQUEST,
            );
          } else {
            throw new HttpException(
              'In the help desk process, if the request type is not selected from the lowest breakdown, it cannot continue',
              HttpStatus.BAD_REQUEST,
            );
          }
        }
        const hasSla = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.SLA],
          { isDeleted: false, isCanceled: false },
          [],
          RelationName.SLA_TASK,
          { isDeleted: false, isCanceled: false },
          1,
        );

        // const taskCrntState = await this.taskGeneralModel.find({
        //   selectionSet:`{
        //     workSpaceCurrrentStateConnection

        if (hasSla?.length == 0 && taskCrntState?.[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0) {
          const currentState = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK, Neo4jLabelEnum.ISSUE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.CURRENT_STATE,
            { isDeleted: false, isCanceled: false, hasDone: false },
            1,
          );
          const defaultState = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK, Neo4jLabelEnum.ISSUE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.DEFAULT_STATE,
            { isDeleted: false, isCanceled: false },
            1,
          );
          const workflw = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK, Neo4jLabelEnum.ISSUE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted: false, isCanceled: false },
            RelationName.DEPENDED_ON,
            { isDeleted: false, isCanceled: false },
            1,
          );

          const reqType = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK, Neo4jLabelEnum.ISSUE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.ISSUE_REQUEST_TYPE],
            { isDeleted: false, isCanceled: false },
            RelationName.ISSUEREQUESTTYPE,
            { isDeleted: false, isCanceled: false },
            1,
          );
          const prty = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK, Neo4jLabelEnum.ISSUE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_PRIORITY],
            { isDeleted: false, isCanceled: false },
            RelationName.PRIORITY,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (currentState?.[0].get('children').identity.low == defaultState?.[0].get('children').identity.low) {
            //SLA
            //const dmnValueForSLA = await this.findOneDmnByDmnId('DMN_WO_GenericV4', header);


            const requestedSpaces = taskSla?.[0]?.requestedSpacesConnection?.edges?.map((edge) => edge.node);

            let spacePriority;

            if(requestedSpaces?.length > 0 && requestedSpaces[0]?.referenceLabel.includes("Space")){
              let url = this.configService.get("GET_STRUCTURE_URL")
              const space = await this.httpService.post(url,{
                "identifier": requestedSpaces[0]?.referenceId,
                "label": [
                  "Space"
                ]
              },{authorization})
              spacePriority= space?.properties?.spacePriority;
            }


            let params = {
              workflow: workflw?.[0].get('children')?.identity.low?.toString(),
              requestType: reqType?.[0]?.get('children')?.properties?.code
                ? reqType?.[0]?.get('children')?.properties?.code
                : '-',
              priority: prty?.[0]?.get('children')?.properties?.code
                ? prty?.[0]?.get('children')?.properties?.code
                : '-',
                spacePriority: spacePriority ? spacePriority : '',
                slaType: taskSla?.[0]?.slaType  ? taskSla?.[0]?.slaType: "-"
            };
            const resDecisionForSLA = await this.dmnService.getBestMatch(
              {
                inputData:params,
                dmnCode: 'DMN_WO_GenericV4',
                workspaceId: +workspaceId
              }).catch((err) => {
              sla_not_found();
            });
            // const resDecisionForSLA: any = await this.createTaskByDecisionV2(
            //   dmnValueForSLA,
            //   {
            //     params,
            //   },
            //   header,
            // ).catch((err) => {
            //   sla_not_found();
            // });
            const sla = (resDecisionForSLA && resDecisionForSLA?.sla !== undefined && resDecisionForSLA?.sla !== 'N/A') ? resDecisionForSLA?.sla : undefined;
            //!sla ? sla_not_found(): undefined;
            if (sla) {
              const subSlas = await this.neo4jService.findChildrensByIdAndFilters(
                +sla,
                [Neo4jLabelEnum.SLA],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.SUB_SLA],
                { isDeleted: false, isCanceled: false },
                RelationName.PARENT_OF,
                { isDeleted: false, isCanceled: false },
                1,
              );

              await this.taskCommonModel.update({
                where: { id: +taskId },
                update: {
                  updatedAt: currentDateTimeAsUTC,
                },
                connect: {
                  sla: [
                    {
                      where: { node: { id: +sla } },
                      edge: { isCanceled: false, isDeleted: false },
                    },
                  ],
                  subSla: subSlas?.map((subSla) => {
                    return {
                      where: { node: { id: subSla?.get('children')?.identity.low } },
                      edge: {
                        blockStateRealTime: 0.0,
                        blockStatesTime: 0.0,
                        extendTime: 0.0,
                        isCanceled: false,
                        isContinue: false,
                        isDeleted: false,
                        isDone: false,
                        isRequestedExtendTime: true,
                        isSucces: false,
                        realTime: 0.0,
                        totalTime: 0.0,
                      },
                    };
                  }),
                  subSlaOut: subSlas?.map((subSla) => {
                    return {
                      where: { node: { id: subSla?.get('children')?.identity.low } },
                      edge: { isCanceled: false, isDeleted: false, isDone: false },
                    };
                  }),
                },
                context: {
                  taskTypeLabel: 'Issue',
                },
              });
            }
          }
        }
      }
      //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      let stateNode;
      let stateTarget;
      if (stateId && stateId != '') {
        const st = await this.neo4jService.findByIdAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
        );
        stateTarget = st;

        if (st?.properties?.isDMN) {
          //31-12-2024 de eklendi
          const taskWorkFlow = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted: false, isCanceled: false },
            RelationName.DEPENDED_ON,
            { isDeleted: false, isCanceled: false },
            1,
          );
          let classificationType;
          if (
            taskTemplate[0]?.get('children')?.properties?.code == 'Fault001' ||
            taskTemplate[0]?.get('children')?.properties?.code == 'Maintenance001'
          ) {
            const taskCategory = await this.neo4jService.findChildrensByIdAndFilters(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.WO_CATEGORY],
              { isDeleted: false, isCanceled: false },
              RelationName.WOCATEGORY,
              { isDeleted: false, isCanceled: false },
              1,
            );
            classificationType = taskCategory?.[0]?.get('children')?.properties?.code;
          } else if (taskTemplate[0]?.get('children')?.properties?.code == 'Issue001') {
            const taskRequestTypeIssue = await this.neo4jService.findChildrensByIdAndFilters(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.ISSUE_REQUEST_TYPE],
              { isDeleted: false, isCanceled: false },
              RelationName.ISSUEREQUESTTYPE,
              { isDeleted: false, isCanceled: false },
              1,
            );
            classificationType = taskRequestTypeIssue?.[0]?.get('children')?.properties?.code;
          } else if (taskTemplate[0]?.get('children')?.properties?.code == 'AdditionalSupport001') {
            const taskRequestTypeAdditionalSupport = await this.neo4jService.findChildrensByIdAndFilters(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE],
              { isDeleted: false, isCanceled: false },
              RelationName.ADDITIONALSUPPORTREQUESTTYPE,
              { isDeleted: false, isCanceled: false },
              1,
            );
            classificationType = taskRequestTypeAdditionalSupport?.[0]?.get('children')?.properties.code;
          }

          let resDecisionForUserGroup: any;
          // const dmnValueForUserGroup = await this.findOneDmnByDmnId('DMN_WO_GenericV5', header);
          if (taskTemplate[0]?.get('children')?.properties?.code == 'Issue001') {
            if (classificationType) {
               resDecisionForUserGroup = await this.dmnService.getBestMatch(
                {
                  inputData:    {
                    workflow: taskWorkFlow?.[0].get('children')?.identity.low?.toString(),
                    state: stateId.toString(),
                    category: classificationType,
                    building: building?.id ?? '-',
                    zone: zone?.key ?? '-'
                },
                  dmnCode: 'DMN_WO_GenericV5',
                  workspaceId: +workspaceId
                }).catch((err) => {
                sla_not_found();
              });

              for (let i = 0; i < 10; i++) {
                if (!resDecisionForUserGroup || resDecisionForUserGroup?.length == 0) {
                  classificationType = await this.classificationService.getClassificationNodesUp(
                    header,
                    'IssueRequestTypeModel',
                    classificationType,
                  );
                  if (classificationType) {
                     resDecisionForUserGroup = await this.dmnService.getBestMatch(
                      {
                        inputData:    {
                          workflow: taskWorkFlow?.[0].get('children')?.identity.low?.toString(),
                          state: stateId.toString(),
                          category: classificationType,
                          building: building?.id ?? '-',
                          zone: zone?.key ?? '-'
                      },
                        dmnCode: 'DMN_WO_GenericV5',
                        workspaceId: +workspaceId
                      }).catch((err) => {
                      sla_not_found();
                    });

                  }
                }
              }
            } else {
              resDecisionForUserGroup = await this.dmnService.getBestMatch(
                {
                  inputData:    {
                    workflow: taskWorkFlow?.[0].get('children')?.identity.low?.toString(),
                    state: stateId.toString(),
                    category: classificationType ?? '-',
                    building: building?.id ?? '-',
                    zone: zone?.key ?? '-'
                },
                  dmnCode: 'DMN_WO_GenericV5',
                  workspaceId: +workspaceId
                }).catch((err) => {
                sla_not_found();
              });
            }
          } else {
            if (classificationType) {
              resDecisionForUserGroup = await this.dmnService.getBestMatch(
                {
                  inputData:    {
                    workflow: taskWorkFlow?.[0].get('children')?.identity.low?.toString(),
                    state: stateId.toString(),
                    category: classificationType,
                    building: building?.id ?? '-',
                    zone: zone?.key ?? '-'
                },
                  dmnCode: 'DMN_WO_GenericV5',
                  workspaceId: +workspaceId
                }).catch((err) => {
                sla_not_found();
              });
            }
          }

          const userGroup =
            resDecisionForUserGroup && resDecisionForUserGroup?.userGroup !== undefined
              ? resDecisionForUserGroup?.userGroup
              : undefined;
          //!sla ? sla_not_found(): undefined;
          if (userGroup) {
            selectedUserGroupId = userGroup;
          }
        } else {
          let a = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.STATE],
            { isDeleted: false, isCanceled: false },
            RelationName.CURRENT_STATE,
            { isDeleted: false, isCanceled: false, hasDone: true, hasApproved: false },
            1,
          );
          if (st?.properties) {
            if (!selectedUserGroupId) {
              selectedUserGroupId = a[0]?.get('relation')?.[0]?.properties?.selectedNextStatesGroupId?.toString();
            }
          }
        }



      //  jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj





      } else {
        stateNode = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          RelationName.CURRENT_STATE,
          { isDeleted: false, isCanceled: false, hasDone: true, hasApproved: false },
          1,
        );
      }



      let stName = '';
      if (stateId != '') {
        let stNode = await this.neo4jService.findByIdAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
        );
        stName = stNode?.properties?.name;
      } else {
        stName = stateNode?.[0]?.get('children')?.properties?.name;
      }

      /////////////////////// Bu task bir başka sistem talebiylemi oluşturuldu (yys vs)
          let n8nAuth;
          

      let otherSystem: boolean = false;
      let otherSystemNode;

      let otherSystemVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false },
        RelationName.OTHER_SYSTEM,
        { isDeleted: false, isCanceled: false },
        1,
      );
      let otherSystemUpdateUrl;
      if (otherSystemVirtualNode?.length > 0) {
        otherSystem = true;

        //let foreignUrl =  await this.configService.get('WINTEGRATION_YYS_URL')+'/getRequestInfo/'+otherSystemVirtualNode[0].get('children').properties.referenceId;
    
        // let foreignUrl = await otherSystemVirtualNode[0].get('children').properties.url;
        // const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });

        // if (targetNodeInOtherService) {
        //   otherSystemNode = targetNodeInOtherService;
        // }
        if (otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Yys') {
          let urlParseArr = otherSystemVirtualNode[0].get('children').properties.url.split('/');
          otherSystemUpdateUrl = urlParseArr[0] + '//' + urlParseArr[2] + '/' + urlParseArr[3];


          otherSystemUpdateUrl = otherSystemUpdateUrl + '/send/requestState';

                     
          const n8nusername = await this.configService.get("N8N_USER_NAME");
          const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
          const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
          n8nAuth = {
            "Authorization": `Basic ${apikey}`
           };
        }
      }

      if (stateId && stateId != '') {
        const stateRealmNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACES],
          { isDeleted: false, isCanceled: false, realm },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (stateRealmNode.length == 0) {
          throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
        }
      }

      let taskCurrentState = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.CURRENT_STATE,
        { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId },
        1,
      );

      if (taskCurrentState.length == 0) {
        taskCurrentState = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          RelationName.CURRENT_STATE,
          { isDeleted: false, isCanceled: false, hasApproved: false, taskId: +taskId },
          1,
        );
        if (taskCurrentState.length == 0) {
          throw new HttpException('İçnde bulunulan state bulunamadı', HttpStatus.NOT_FOUND);
        }
      }

      let selectedUserGroupIdForCurrentState;
      if (taskCurrentState[0].get('relation')?.[0]?.properties?.selectedUserGroupId) {
        selectedUserGroupIdForCurrentState = taskCurrentState[0].get('relation')?.[0]?.properties?.selectedUserGroupId;
      }
      else {
        const stateGroups = await this.neo4jService.findChildrensByIdAndFilters(
          +taskCurrentState[0].get('children').identity.low,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_ASSIGN_TO,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (stateGroups?.length > 0) {
          await Promise.all(
            stateGroups.map(async (group) => {
              const stateGroupOfSessionUser = await this.neo4jService.findChildrensByIdAndFilters(
                group.get('children').identity.low,
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false, referenceId: user.id},
                RelationName.HAS_MEMBER,
                { isDeleted: false, isCanceled: false },
                1
              )
              if (stateGroupOfSessionUser?.length > 0) {
                selectedUserGroupIdForCurrentState =  group.get('children').identity.low;
              }
            }),
          )

        }
      }

      //////////////////////////  SIEMENS ALARM KONTROL-1  ////////////////////////////////////////
      let control;
      if (stateId != '') {
        control = await this.neo4jService.findByIdAndFilters(
          +stateId,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
        );
      } else {
        control = await this.neo4jService.findByIdAndFilters(
          taskCurrentState[0]?.get('children').identity.low,
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          [],
        );
      }

      let otherSystemNodeSiemens;
      if (
        otherSystemVirtualNode[0]?.get('parent').properties?.fromIntegration &&
        otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Siemens'
      ) {
        if (control?.properties?.isFinalState) {
          const checkAlarmStatusUrl = (await this.configService.get('WINTEGRATION_SIEMENS_MAIN_URL')) + '/alertStatus';
    
          let foreignUrl = await otherSystemVirtualNode[0].get('children').properties.url;
        const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });

        if (targetNodeInOtherService) {
          otherSystemNodeSiemens = targetNodeInOtherService;
        }

           const alertStatus = await this.httpService.post(checkAlarmStatusUrl, {pointSystemId: otherSystemNodeSiemens?.pointSystemId, relEventID: otherSystemNodeSiemens?.relEventID}, { authorization });

          if (alertStatus) {
            throw new HttpException('Alarm still active.', HttpStatus.BAD_REQUEST);
          }
        }
      }
      //////////////////////////////////////////////////////////////////////////////////////////
      const customer = await this.configService.get('CUSTOMER_CODE');
      console.log(OPTIONAL_ROOT_CAUSE_CUSTOMER[customer]);
      //ROOT CAUSE CONTROL FOR FAULT/ISSUE TASK-1
      if (
        (
          taskRealmNode[0].get('children').labels?.includes?.(Neo4jLabelEnum.ISSUE) ||
          taskRealmNode[0].get('children').labels?.includes(Neo4jLabelEnum.FAULT)
        ) 
        &&
        control?.properties?.isFinalState
      ) {
        let rootCauses = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.ROOT_CAUSE],
          { isDeleted: false, isCanceled: false },
          RelationName.ROOT_CAUSE,
          { isDeleted: false, isCanceled: false },
          1,
        );




        if (rootCauses?.length == 0 && !idLabel?.isApproveReject) {
            if (canPassTaskWithoutRootCause && OPTIONAL_ROOT_CAUSE_CUSTOMER[customer])  {
              //CONTINUE
            }
            else {
              if (language == 'tr') {
               throw new HttpException(
              {
                code: "9012",
                message: "'Arıza işlemi için sonlandırma yapabilmek için kök neden eklenmelidir."
              },
              HttpStatus.NOT_FOUND,
            );

            } else {
               throw new HttpException(
                  {
                    code: "9012",
                    message: "must be added root cause(s) for finishing to task"
                  },
                  HttpStatus.NOT_FOUND,
                );
             }
            }
        }
      }
      //END OF ROOT CAUSE CONTROL FOR FAULT TASK -1
      ///////////////////////////////////////////////////////////////////////////////777

     if (
         taskRealmNode[0].get('children').labels?.includes(Neo4jLabelEnum.FAULT)  &&
         control?.properties?.isFinalState
      ) {
        let effort = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.FAULT],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.EFFORT],
          { isDeleted: false, isCanceled: false },
          'EFFORT',
          { isDeleted: false, isCanceled: false },
         1,
        );

        if (effort?.length == 0) {
          if (language == 'tr') {
            throw new HttpException(
              'Arıza işlemi için sonlandırma yapabilmek için efor eklenmelidir.',
              HttpStatus.BAD_REQUEST,
            );
          } else {
            throw new HttpException('must be added efforts for finishing to task', HttpStatus.BAD_REQUEST);
          }
        }
      }

      const nextStates = await this.neo4jService.findChildrensByIdAndFilters(
        taskCurrentState[0].get('children').identity.low,
        taskCurrentState[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.NEXT_STATE,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const nextRejectStates = await this.neo4jService.findChildrensByIdAndFilters(
        taskCurrentState[0].get('children').identity.low,
        taskCurrentState[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_ALLOWED_REJECT_STATE,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (nextRejectStates?.length > 0) {
        for (let i = 0; i < nextRejectStates.length; i++) {
          nextStates.push(nextRejectStates[i]);
        }
      }
      let hasNextState = true;
      if (nextStates.length == 0) {
        hasNextState = false;
      }

      ///////////////////////////////////////////////////////////////////////////////////////////

      let counter = 0;

      if (hasNextState) {
        nextStates.forEach((next) => {                                //17.09.2025 statein kendine gitmesi için
          if (next.get('children').identity.low == +stateId || +stateId == taskCurrentState[0].get('children').identity.low) {
            counter = 1;
          }
        });
        if (counter == 0) {
          if (stateId && stateId != '') {
            throw new HttpException('Hatalı state id', HttpStatus.BAD_REQUEST);
          }
        }

        let has_next_next_state = false;
        await Promise.all(
          nextStates.map(async (next) => {
            let next_next = await this.neo4jService.findChildrensByIdAndFilters(
              next.get('children').identity.low,
              next.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.NEXT_STATE,
              { isDeleted: false, isCanceled: false },
              1,
            );
            next_next.length > 0 ? (has_next_next_state = true) : undefined;
          }),
        );

        //ROOT CAUSE CONTROL FOR FAULT/ISSUE TASK - 2


        if (  
            (taskRealmNode[0].get('children').labels?.includes?.(Neo4jLabelEnum.ISSUE) ||
            taskRealmNode[0].get('children').labels?.includes(Neo4jLabelEnum.FAULT))
            &&
            !has_next_next_state
          ) 
        {
          let rootCauses = await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.ROOT_CAUSE],
            { isDeleted: false, isCanceled: false },
            RelationName.ROOT_CAUSE,
            { isDeleted: false, isCanceled: false },
            1
          );
          if (rootCauses?.length == 0 && !idLabel?.isApproveReject) {
   
            if (canPassTaskWithoutRootCause && OPTIONAL_ROOT_CAUSE_CUSTOMER[customer])  {
              //CONTINUE
            }
            else {
              if (language == 'tr') {
               throw new HttpException(
              {
                code: "9012",
                message: "'Arıza işlemi için sonlandırma yapabilmek için kök neden eklenmelidir."
              },
              HttpStatus.NOT_FOUND,
            );

            } else {
               throw new HttpException(
                  {
                    code: "9012",
                    message: "must be added root cause(s) for finishing to task"
                  },
                  HttpStatus.NOT_FOUND,
                );
             }
            }
          }
        }
        //END OF ROOT CAUSE CONTROL FOR FAULT TASK - 2

        if (
         taskRealmNode[0].get('children').labels?.includes(Neo4jLabelEnum.FAULT)  &&
         control?.properties?.isFinalState
      ) {
        let effort = await this.neo4jService.findChildrensByIdAndFilters(
          +taskId,
          [Neo4jLabelEnum.FAULT],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.EFFORT],
          { isDeleted: false, isCanceled: false },
          'EFFORT',
          { isDeleted: false, isCanceled: false },
         1,
        );

        if (effort?.length == 0) {
          if (language == 'tr') {
            throw new HttpException(
              'Arıza işlemi için sonlandırma yapabilmek için efor eklenmelidir.',
              HttpStatus.BAD_REQUEST,
            );
          } else {
            throw new HttpException('must be added efforts for finishing to task', HttpStatus.BAD_REQUEST);
          }
        }
      }
        //////////////////////////  SIEMENS ALARM KONTROL  ////////////////////////////////////////
        if (
          otherSystemVirtualNode[0]?.get('parent').properties?.fromIntegration &&
          otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Siemens'
        ) {
          if (!has_next_next_state) {
            const checkAlarmStatusUrl =
              (await this.configService.get('WINTEGRATION_SIEMENS_MAIN_URL')) + '/alertStatus';
         
             let foreignUrl = await otherSystemVirtualNode[0].get('children').properties.url;
        const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });

        if (targetNodeInOtherService) {
          otherSystemNodeSiemens = targetNodeInOtherService;
        }  
              
            const alertStatus = await this.httpService.post(checkAlarmStatusUrl, {pointSystemId: otherSystemNodeSiemens?.pointSystemId, relEventID: otherSystemNodeSiemens?.relEventID }, { authorization });
            if (alertStatus) {
              throw new HttpException('Alarm still active.', HttpStatus.BAD_REQUEST);
            }
          }
        }
      } else if (!hasNextState && stateId && stateId != '') {
        throw new HttpException('Bu taskın sonraki state i yoktur.', HttpStatus.BAD_REQUEST);
      }

      let taskCurrentStateApproverGroups = await this.neo4jService.findChildrensByIdAndFilters(
        taskCurrentState[0].get('children').identity.low,
        taskCurrentState[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        RelationName.WILL_APPROVE_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (taskCurrentStateApproverGroups.length == 0) {
        //throw new HttpException(  'Stae ile ilgili İmzacı bulunmuyor', HttpStatus.NOT_FOUND);
      }
      const taskCurrentStateUser = await this.neo4jService.findChildrensByIdAndFilters(
        taskCurrentState[0].get('children').identity.low,
        taskCurrentState[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        RelationName.ASSIGNEDTO,
        { isDeleted: false, isCanceled: false, taskId: +taskId, hasDone: false },
        1,
      );
      if (!taskCurrentState[0].get('relation')[0].properties.hasDone && taskCurrentStateUser?.length == 0) {
        throw new HttpException('Bu task için ilgili state e atanmış kullanıcı bulunmuyor', HttpStatus.NOT_FOUND);
      }

      if (
        //IFIFIF
        taskCurrentStateUser?.length > 0 &&
        taskCurrentStateUser[0].get('children').properties.referenceId == user.id
      ) {
        const usersOfGroup = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          taskCurrentStateUser[0].get('children').identity.low,
          [Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          [],
          RelationName.HAS_MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (!taskCurrentState[0].get('relation')[0].properties.hasDone) {
          if (taskCurrentStateApproverGroups.length > 0) {
            let i = 0;
            taskCurrentStateApproverGroups.forEach((item) => {
              if (item.get('relation')[0].properties.nextStateId == +stateId) {
                i = 1;
              }
            });
            if (i == 0) {
              taskCurrentStateApproverGroups = [];
            }
          }

          if (taskCurrentStateApproverGroups.length == 0) {
            //imzacı yok .. state değiştir.
            let nextStateGroups;
            if (selectedUserGroupId) {
            nextStateGroups = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1,
              selectedUserGroupId,
            );
            } else {
              nextStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
              //IFMS-800
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1
            );
            }
            const nextStateApproverGroups = await this.neo4jService.findChildrensByIdAndFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              { isDeleted: false, isCanceled: false },
              1,
            );
            let stateId1 = stateId;
            if (stateId == '') {
              stateId1 = taskCurrentState[0].get('children').identity.low;
            }

            // await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            //   //hali hazırdakl state için
            //   +taskId,
            //   [Neo4jLabelEnum.TASK],
            //   { isDeleted: false, isCanceled: false },
            //   taskCurrentState[0].get('children').identity.low,
            //   taskCurrentState[0].get('children').labels,
            //   { isDeleted: false, isCanceled: false },
            //   RelationName.CURRENT_STATE,
            //   { isDeleted: false, isCanceled: false, hasDone: false },
            //   { hasDone: true, endDate: currentDateTimeAsUTC, selectedState: +stateId1 },
            // ); //-----------------------------------------------------------------------------> Bu kısım aşağıya koşullu olarak yerleştirildi


             if (hasNextState) {
              if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) { //extendend time state tekrar bak

                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(        //------------------->
                  //hali hazırdakl state için
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  { isDeleted: false, isCanceled: false, hasDone: false },
                  { hasDone: true, endDate: currentDateTimeAsUTC, selectedState: +stateId1 },
                );

                await this.taskGeneralModel.update({
                  where: {id: +taskId, isDeleted: false,isCanceled: false},
                  update: {
                    updatedAt: currentDateTimeAsUTC,
                  }
                })


                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  +stateId,
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  {
                    isDeleted: false,
                    isCanceled: false,
                    taskId: +taskId,
                    startDate: currentDateTimeAsUTC,
                    userStartDate: currentDateTimeAsUTC,
                    hasAssignedToUser: true,
                    hasDone: true,
                    endDate: currentDateTimeAsUTC,
                    selectedState: +stateId1,
                    valid:true,
                     readedForExtendedTimeReCalculate: false,
                    key:generateUuid()
                  },
                  RelationDirection.RIGHT,
                );
                  await this.taskGeneralModel.update({
                where: {id: +taskId, isDeleted: false,isCanceled: false},
                update: {
                  updatedAt: currentDateTimeAsUTC,
            }
          })
              } else {
                if (nextStateGroups?.length > 0) {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(      //------------------->
                    //hali hazırdakl state için
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.CURRENT_STATE,
                    { isDeleted: false, isCanceled: false, hasDone: false },
                    { hasDone: true, endDate: currentDateTimeAsUTC, selectedState: +stateId1 },
                  );

                  await this.taskGeneralModel.update({
                  where: {id: +taskId, isDeleted: false,isCanceled: false},
                  update: {
                    updatedAt: currentDateTimeAsUTC,
                  }
                })

                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    +stateId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.CURRENT_STATE,
                    {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      hasDone: false,
                      hasAssignedToUser: false,
                      startDate: currentDateTimeAsUTC,
                      selectedState: +stateId1,
                      valid:true,
                      key:generateUuid(),
                       readedForExtendedTimeReCalculate: false,
                      ...(selectedUserGroupId && {selectedUserGroupId: +selectedUserGroupId}),
                      ...(selectedUserGroupId && {isGroupSelected: true}),

                    },
                    RelationDirection.RIGHT,
                  );
                   await this.taskGeneralModel.update({
                    where: {id: +taskId, isDeleted: false,isCanceled: false},
                    update: {
                      updatedAt: currentDateTimeAsUTC,
                    }
          })
                } 
                else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length > 0) {

                  const nextNextStates = await this.neo4jService.findChildrensByIdAndFilters(
                    +stateId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.NEXT_STATE,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );

                  let realNextNextStates =  nextNextStates?.filter(item => !item?.get('children')?.properties?.isDefault);
                    if (realNextNextStates?.length == 1) {
                      let next;
                      let userGroupIdsForNextNextState;
                      let userGroupId;

                      if (realNextNextStates?.[0]?.get('children').identity.low == taskCurrentState[0].get('children').identity.low) {
                        next = taskCurrentState[0].get('children').identity.low;
                        userGroupId = selectedUserGroupIdForCurrentState;
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(      //------------------->
                              //hali hazırdakl state için
                              +taskId,
                              [Neo4jLabelEnum.TASK],
                              { isDeleted: false, isCanceled: false },
                              taskCurrentState[0].get('children').identity.low,
                              taskCurrentState[0].get('children').labels,
                              { isDeleted: false, isCanceled: false },
                              RelationName.CURRENT_STATE,
                              { isDeleted: false, isCanceled: false, hasDone: false },
                              { hasDone: true, endDate: currentDateTimeAsUTC, selectedState: +stateId1 },
                            );

                          await this.taskGeneralModel.update({
                            where: {id: +taskId, isDeleted: false,isCanceled: false},
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                            }
                          })
                          
                          ////////////////////  SLA ////////////////////////////////
                            const currentSla = await this.taskOGMService.slaProcesses(
                            header,
                            taskId,
                            taskCurrentState[0].get('children').identity.low,
                            );
                            if (currentSla) {
                              await this.taskOGMService.setSubSlaEndDate(header, taskId, taskCurrentState[0].get('children').identity.low, currentSla); //stateId
                            }
                          /////////////////////SLA sonu ///////////////////////////////


                          
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            +taskId,
                            [Neo4jLabelEnum.TASK],
                            { isDeleted: false, isCanceled: false },
                            +stateId,
                            [Neo4jLabelEnum.STATE],
                            { isDeleted: false, isCanceled: false },
                            RelationName.CURRENT_STATE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +taskId,
                              startDate: currentDateTimeAsUTC,
                              hasAssignedToUser: true,
                              userStartDate: currentDateTimeAsUTC,
                              hasDone: true,
                              userEndDate: currentDateTimeAsUTC,
                              hasApproved: false,
                              valid:true,
                              key:generateUuid(),
                              readedForExtendedTimeReCalculate: false,
                              selectedState: next,
                              ...(userGroupId && {selectedNextStatesGroupId : userGroupId}),
                
                              ...(stateTarget?.properties?.isSubSlaTimeExtentionState &&
                              {requestedUserBy:  user.id,
                              ...(selectedUserGroupIdForCurrentState && {requestedGroupBy: selectedUserGroupIdForCurrentState}),
                              requestedAt: currentDateTimeAsUTC,
                              stateWhicCalledSubSlaTimeExtentionState:taskCurrentState[0].get('children').identity.low,
                                time: idLabel?.identifier_other,
                                deliveredTime: idLabel?.identifier_other,
                            }),
                        },

                          RelationDirection.RIGHT
                       )
                         await this.taskGeneralModel.update({
                            where: {id: +taskId, isDeleted: false,isCanceled: false},
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                            }
                          })

                      }
                      else {

                            userGroupIdsForNextNextState = await this.stateModel.find({
                          where : {
                            id: +realNextNextStates?.[0]?.get('children').identity.low ,
                            isDeleted: false,
                            isCanceled: false
                          },
                          selectionSet: `{
                                  willAssignToUserGroupsConnection (where: {edge:{isCanceled:false, isDeleted:false},
                                  node:{isCanceled:false, isDeleted:false}}) {
                                    edges {
                                      node {
                                      id
                                      name
                                      }
                                    }
                                  }
                                }   
                              `
                        });

                        if (userGroupIdsForNextNextState?.[0]?.willAssignToUserGroupsConnection?.edges?.length < 2) {

                            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(      //------------------->
                              //hali hazırdakl state için
                              +taskId,
                              [Neo4jLabelEnum.TASK],
                              { isDeleted: false, isCanceled: false },
                              taskCurrentState[0].get('children').identity.low,
                              taskCurrentState[0].get('children').labels,
                              { isDeleted: false, isCanceled: false },
                              RelationName.CURRENT_STATE,
                              { isDeleted: false, isCanceled: false, hasDone: false },
                              { hasDone: true, endDate: currentDateTimeAsUTC, selectedState: +stateId1 },
                            );
                             await this.taskGeneralModel.update({
                            where: {id: +taskId, isDeleted: false,isCanceled: false},
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                            }
                          })
                          
                          ////////////////////  SLA ////////////////////////////////
                            const currentSla = await this.taskOGMService.slaProcesses(
                            header,
                            taskId,
                            taskCurrentState[0].get('children').identity.low,
                            );
                            if (currentSla) {
                              await this.taskOGMService.setSubSlaEndDate(header, taskId, taskCurrentState[0].get('children').identity.low, currentSla); //stateId
                            }
                          /////////////////////SLA sonu ///////////////////////////////




                          userGroupId = userGroupIdsForNextNextState?.[0]?.willAssignToUserGroupsConnection?.edges?.[0]?.node?.id;

                          next = +realNextNextStates?.[0]?.get('children').identity.low;
                          
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            +taskId,
                            [Neo4jLabelEnum.TASK],
                            { isDeleted: false, isCanceled: false },
                            +stateId,
                            [Neo4jLabelEnum.STATE],
                            { isDeleted: false, isCanceled: false },
                            RelationName.CURRENT_STATE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +taskId,
                              startDate: currentDateTimeAsUTC,
                              hasAssignedToUser: true,
                              userStartDate: currentDateTimeAsUTC,
                              hasDone: true,
                              userEndDate: currentDateTimeAsUTC,
                              hasApproved: false,
                              valid:true,
                              key:generateUuid(),
                              readedForExtendedTimeReCalculate: false,
                              selectedState: next,
                              ...(userGroupId && {selectedNextStatesGroupId : userGroupId}),
                
                            
                              ...(stateTarget?.properties?.isSubSlaTimeExtentionState &&
                              {requestedUserBy:  user.id,
                              ...(selectedUserGroupIdForCurrentState && {requestedGroupBy: selectedUserGroupIdForCurrentState}),
                              requestedAt: currentDateTimeAsUTC,
                              stateWhicCalledSubSlaTimeExtentionState:taskCurrentState[0].get('children').identity.low,
                                time: idLabel?.identifier_other,
                                deliveredTime: idLabel?.identifier_other,
                            }),
                        },

                          RelationDirection.RIGHT
                      );
                       await this.taskGeneralModel.update({
                            where: {id: +taskId, isDeleted: false,isCanceled: false},
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                            }
                          })
                    } else {
                      return     
                    }
                      }
                    }
                  }
                }
              }








            //state değişikliğinde
            if (willMakeAssignToRelationHasDoneTrue) {

              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                taskCurrentStateUser[0].get('children').identity.low,
                [Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false },
                RelationName.ASSIGNEDTO,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
            }
            willMakeAssignToRelationHasDoneTrue = true;

            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              taskCurrentStateUser[0].get('children').identity.low,
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.REJECTEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              taskCurrentStateUser[0].get('children').identity.low,
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.APPROVEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );

            if (usersOfGroup?.length > 0) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                usersOfGroup[0].get('parent').identity.low,
                usersOfGroup[0].get('parent').idLabelSearchString,
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                usersOfGroup[0].get('parent').identity.low,
                usersOfGroup[0].get('parent').idLabelSearchString,
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
            }

            //Task updatedAt update
            await this.neo4jService.updateByIdAndFilter(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
              {
                updatedAt: currentDateTimeAsUTC,
              },
            );

            //return 'State Changed'
            let users = [];

            if (nextStateGroups?.length > 0) {
              for (let i = 0; i < nextStateGroups.length; i++) {
                const nexStateUsers = await this.neo4jService.findChildrensByIdAndFilters(
                  nextStateGroups[i].get('children').identity.low,
                  nextStateGroups[i].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER],
                  { isDeleted: false, isCanceled: false },
                  RelationName.HAS_MEMBER,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                if (nexStateUsers?.length > 0) {
                  for (let j = 0; j < nexStateUsers.length; j++) {
                    users.push(nexStateUsers[j].get('children').properties.referenceId);
                  }
                }
              }
            }
            users = [...new Set(users)];
            const resultObject = {
              taskName: taskCurrentState[0]?.get('parent').properties.name,
              stateName: nextStateGroups[0]?.get('parent').properties.name,
              users: users,
              currentUser: user.id,
              language,
              authorization,
            };

            await this.kafkaService.producerSendMessage(
              'sendNotificationWhenTaskStateChanged',
              JSON.stringify(resultObject),
            );

            // users arrayindeki kullanıcılara BİLDİRİM yollanacak
            if (!hasNextState || (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0)) {
              // Material task delivered spare kullanıcıya eklenmesi / fault task used spare kullanıcıdan düşülmesi
              if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                await this.materialTaskWareHouseAndUserInventoryProcesses(taskId, header);
              } else if (
                taskTemplate[0].get('children').properties.code == 'Fault001' ||
                taskTemplate[0].get('children').properties.code == 'AdditionalSupport001'
              ) {
                await this.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
              }




    
      // let usr_name = await this.getUserInfo(
      //   taskCurrentStateUser[0].get('children').properties.referenceId,
      //   header,
      // ); //Düzeltme4
       if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
            otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

          let usr_name = await this.getUserInfo(
            taskCurrentStateUser[0].get('children').properties.referenceId,
            header,
          ); //Düzeltme4
 
                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  state: stName,
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: '',
                  user: usr_name,
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };

              if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  
                  // Id: otherSystemNode.id,
                  Id:taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                  State: stName,
                  StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };

                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
    
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );

         
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({ woId: taskId, woStatus: stName }),
                );

                
                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                   JSON.stringify(body),
                );
              }

            }





              //==================  SLA      ================== 1
              const currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low

              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(header, taskId, stateId, currentSla);
                
              }
              //==================  SLA SONU ==================



              if (isThereSla) {
                await this.finishedTaskSlaCalculation(header, taskId)
              }
              //await this.sendCloseTaskNodification(taskId, stateId, header);

              //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_CLOSED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // });

               await this.taskGeneralModel.update({
                where: { id: +taskId },
                update: {
                  finished: true,
                  updatedAt: currentDateTimeAsUTC
                }
              });
               await this.setCompletedByRelationToTask(header, taskId); 

              // /////////////////////////////////////////////////////////////////////////////////////////////////////////
              // if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
              //     await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
              // }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
             
              
              // /////////////////////////////////////////////////////////////////////////////////////////////////////////
                

              return 'end';
            } else if (nextStateGroups?.length > 0) {

               let assig_ners = await this.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER_GROUP],
                  { isDeleted: false, isCanceled: false },
                  RelationName.WILL_ASSIGN_TO,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                let assigners = '';
                if (assig_ners?.length > 0) {
                  assigners = assig_ners[0].get('children').properties.name;
                  for (let i = 1; i < assig_ners[i]; i++) {
                    assigners += ',' + assig_ners[i].get('children').properties.name;
                  }
                }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                    otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                      
                       

                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  state: stName,
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: assigners,
                  user: '',
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };

              if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  //Id: otherSystemNode.id,
                  Id:taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: stName,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
   
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
            }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({ woId: taskId, woStatus: stName }),
                );
               
                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body)
                );
              }
                   
             }


              




              //==================  SLA      ================== 2
              const currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low,
              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(header, taskId, stateId, currentSla); //stateId
              }
              const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stateId);
              if (nextSubSla) {
                await this.taskOGMService.setSubSlaStartDate(header, taskId, stateId, nextSubSla);
              }
              //==================  SLA SONU ==================

              // STATE CHANGE OR APPROVAL NOTIFICATION
              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = stateId;
              // data.identifier_target_target = selectedUserGroupId;

              // await this.sendTaskStateChangeNodification(header, data);

                /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                 
              }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////

              // const stateDetail = await this.taskGeneralModel.find({
              //   where: {id:+taskId, isCanceled:false, isDeleted:false},
              //   selectionSet: `{
              //      workSpaceCurrrentStateConnection(where: {node:{id:${+stateId}, isDeleted:false, isCanceled:false}, 
              //      edge:{isDeleted:false, isCanceled:false, hasAssignedToUser:false}}) {
              //         edges {
              //           node {
              //             isAutoAssign
              //           }
              //         }
              //      }
              //   }`

              // });
              const stateDetails = await this.taskGeneralModel.find({
                where: {id:+taskId, isCanceled:false, isDeleted:false},
                selectionSet: `{
                   workSpaceCurrrentStateConnection(where: {node:{id:${+stateId}, isDeleted:false, isCanceled:false}, 
                   edge:{isDeleted:false, isCanceled:false, hasAssignedToUser:false}}) {
                      edges {
                        node {
                          isAutoAssign
                        }
                      }
                   }
                }`

              });
              if (stateDetails?.[0].workSpaceCurrrentStateConnection?.edges?.[0]?.node?.isAutoAssign) {
                let idLabels = new IdentifierLabelDto();
                 idLabels.identifier = taskId;
                 idLabels.identifier_target= stateId;
                 idLabels.identifier_target_target = user.id

                
                // const isUserSystemUser = await this.userVirtualWorkSpaceModel.find({
                //   where:  {referenceId:user.id, isDeleted:false, isCanceled:false },
                //   selectionSet:`
                //    {
                //     isSytemUser
                //    }
                //   `
                // }) ;
                // if (!isUserSystemUser?.[0]?.isSystemUser) {
                //    await this.assignUserToTaskState(idLabels, header);
                //    return 'my'; 
                // }
                const u = await this.neo4jService.findByLabelAndFilters(
                  [Neo4jLabelEnum.USER],
                  {isDeleted:false,isCanceled:false, referenceId:user.id},
                  []
                );
                if (!u?.[0]?.get('n')?.properties?.isSystemUser) {
                    await this.assignUserToTaskState(idLabels, header);

                    //'noti' 
                  //   this.taskOGMService.dispatchTaskNotifications({
                  //   taskId: taskId,
                  //   topic: NotificationTopic.TASK_ASSIGNED_TO_USER,
                  //   language,
                  //   header
                  // }).catch(error => {
                  //   this.logger.error('Failed to dispatch task creation notification:', error);
                  // });

                    return 'my'; 
                }
              }
               //'noti'
              this.taskOGMService.dispatchTaskNotifications({
              taskId: taskId,
              topic: NotificationTopic.TASK_STATE_CHANGED,
              language,
              header
            }).catch(error => {
              this.logger.error('Failed to dispatch task creation notification:', error);
            }); 
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_STATE_CHANGED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // }); 
              return 'our';
            } else if (nextStateApproverGroups?.length > 0) {


            

                   let taskName = taskTemplate[0].get('parent').properties.name;

                let appro_vers = await this.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER_GROUP],
                  { isDeleted: false, isCanceled: false },
                  RelationName.WILL_APPROVE_BY,
                  { isDeleted: false, isCanceled: false, nextStateId: stateId1 },
                  1,
                );
                let approvers = '';
                if (appro_vers?.length > 0) {
                  approvers = appro_vers[0].get('children').properties.name;
                  for (let i = 1; i < appro_vers[i]; i++) {
                    approvers += ',' + appro_vers[i].get('children').properties.name;
                  }
                }
                  if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                    otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                 const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  activityName: 'Request State',
                  task: +taskId,

                  ...(language == 'en' && { state: stName + ' (after approving)' }),
                  ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: approvers,
                  user: '',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };

              if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                 const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: taskCurrentState[0].get('children').properties.name,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };

                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
       
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
               


                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({
                    woId: taskId,
                    ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                    ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                  }),
                );
                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }



             }



              // STATE CHANGE OR APPROVAL NOTIFICATION  tested

              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = stateId?.toString(); //dzeltildi 9-2-25  (önceden current state idi)
              // data.boolean1 = true;
              // data.identifier_target_target = selectedUserGroupId;
              // await this.sendTaskStateChangeNodification(header, data);


                /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                  
              }
               if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////

              if (pendingOrMy == 'pending') {
                //   //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_IN_APPROVE,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // }); 
              }
              else {
                 //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_ASSIGNED_TO_USER,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // }); 
              }

              return  pendingOrMy;

            }
          } else {
            // imzacı var
            let stateId1 = stateId;
            if (stateId == '') {
              stateId1 = taskCurrentState[0].get('children').identity.low;

              let stNode = await this.neo4jService.findByIdAndFilters(
                +stateId1,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [],
              );
              stName = stNode?.properties?.name;
            }

            if (selectedUserGroupId || +selectedUserGroupId > 0) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                //hali hazırdakl state için
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CURRENT_STATE,
                { isDeleted: false, isCanceled: false, hasDone: false },
                {
                  hasDone: true,
                  userEndDate: currentDateTimeAsUTC,
                  hasApproved: false,
                  selectedState: +stateId1,
                  ...(selectedUserGroupId && {selectedNextStatesGroupId: +selectedUserGroupId})
                },
                
              );
               await this.taskGeneralModel.update({
                            where: {id: +taskId, isDeleted: false,isCanceled: false},
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                            }
                          })
            } else {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                //hali hazırdakl state için
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CURRENT_STATE,
                { isDeleted: false, isCanceled: false, hasDone: false },
                {
                  hasDone: true,
                  userEndDate: currentDateTimeAsUTC,
                  hasApproved: false,
                  selectedState: +stateId1,
                },
              );
               await this.taskGeneralModel.update({
                            where: {id: +taskId, isDeleted: false,isCanceled: false},
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                            }
                          })
            }

            //Task updatedAt update
            await this.neo4jService.updateByIdAndFilter(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
              {
                updatedAt: currentDateTimeAsUTC,
              },
            );

          
            let taskName = taskTemplate[0].get('parent').properties.name;

              let appro_vers = await this.findChildrensByIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                { isDeleted: false, isCanceled: false, nextStateId: stateId1 },
                1,
              );
              let approvers = '';
              if (appro_vers?.length > 0) {
                approvers = appro_vers[0].get('children').properties.name;
                for (let i = 1; i < appro_vers[i]; i++) {
                  approvers += ',' + appro_vers[i].get('children').properties.name;
                }
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                    otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

              const body = {
                transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                activityName: 'Request State',
                task: +taskId,

                ...(language == 'en' && { state: stName + ' (after approving)' }),
                ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                date: otherServiceCurrentDateTimeAsUTC.toString(),
                groups: approvers,
                user: '',
                ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
              };


            if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
              const bodyYys = {
                // Id: otherSystemNode.id,
                 Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                State: taskCurrentState[0].get('children').properties.name,
                StatusDate: '',
                Status_Desc: '',
                transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
              };
       
              const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );

            }

            if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
              

              
              await this.kafkaService.producerSendMessage(
                WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                JSON.stringify(body),
              );
            }
            if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
              await this.kafkaService.producerSendMessage(
                WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                JSON.stringify({
                  woId: taskId,
                  ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                  ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                }),
              );

                  await this.kafkaService.producerSendMessage(
                WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                JSON.stringify(body),
              );
            }

           }


            // STATE CHANGE OR APPROVAL NOTIFICATION tested
            // const data = new IdentifierLabelDto();
            // data.identifier = taskId;
            // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
            // data.boolean1 = true;
            // data.identifier_target_target = selectedUserGroupId;
            // await this.sendTaskStateChangeNodification(header, data);

              /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
    
              }
               if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////
          //  if(stateId && stateId != '')  {
          //      await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
          //  }   
          //  else {
          //    await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId1}`);
          //  }


        //   //'noti'
        //   this.taskOGMService.dispatchTaskNotifications({
        //   taskId: taskId,
        //   topic: NotificationTopic.TASK_IN_APPROVE,
        //   language,
        //   header
        // }).catch(error => {
        //   this.logger.error('Failed to dispatch task creation notification:', error);
        // }); 
      
           
            return 'pending';
          }
        } else {
          // State tamamlanmış ama imzacısı varmı?

          if (taskCurrentStateApproverGroups.length == 0) {
            //imzacı yok
            // next state işlemleri burada yapılmalı mı, yoksa zaten yapıldımı ?.... (hasDone = true zaten yapılmış ama diğerleri ??)
            let nextStateGroups;
            if (selectedUserGroupId) {
              nextStateGroups = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1,
              selectedUserGroupId,
            );
            }
            else {
             nextStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1
            );

            }

            const nextStateApproverGroups = await this.neo4jService.findChildrensByIdAndFilters(
              +stateId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              { isDeleted: false, isCanceled: false },
              1,
            );

            //state değişikliğinde
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              taskCurrentStateUser[0].get('children').identity.low,
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.ASSIGNEDTO,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              taskCurrentStateUser[0].get('children').identity.low,
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.REJECTEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              taskCurrentStateUser[0].get('children').identity.low,
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.APPROVEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
            if (usersOfGroup?.length > 0) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                usersOfGroup[0].get('parent').identity.low,
                usersOfGroup[0].get('parent').idLabelSearchString,
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                usersOfGroup[0].get('parent').identity.low,
                usersOfGroup[0].get('parent').idLabelSearchString,
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
            }

            //Task updatedAt update
            await this.neo4jService.updateByIdAndFilter(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
              {
                updatedAt: currentDateTimeAsUTC,
              },
            );
            //return 'State Changed'
            let users = [];

            if (nextStateGroups?.length > 0) {
              for (let i = 0; i < nextStateGroups.length; i++) {
                const nexStateUsers = await this.neo4jService.findChildrensByIdAndFilters(
                  nextStateGroups[i].get('children').identity.low,
                  nextStateGroups[i].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER],
                  { isDeleted: false, isCanceled: false },
                  RelationName.HAS_MEMBER,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                if (nexStateUsers?.length > 0) {
                  for (let j = 0; j < nexStateUsers.length; j++) {
                    users.push(nexStateUsers[j].get('children').properties.referenceId);
                  }
                }
              }
            }
            users = [...new Set(users)];
            const resultObject = {
              taskName: taskCurrentState[0]?.get('parent').properties.name,
              stateName: nextStateGroups[0]?.get('parent').properties.name,
              users: users,
              currentUser: user.id,
              language,
              authorization,
            };

            await this.kafkaService.producerSendMessage(
              'sendNotificationWhenTaskStateChanged',
              JSON.stringify(resultObject),
            );
            // users arrayindeki kullanıcılara BİLDİRİM yollanacak

            if (!hasNextState || (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0)) {
              // Material task delivered spare kullanıcıya eklenmesi / fault task used spare kullanıcıdan düşülmesi
              if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                await this.materialTaskWareHouseAndUserInventoryProcesses(taskId, header);
              } else if (
                taskTemplate[0].get('children').properties.code == 'Fault001' ||
                taskTemplate[0].get('children').properties.code == 'AdditionalSupport001'
              ) {
                await this.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
              }


            //   let usr_name = await this.getUserInfo(
            //   taskCurrentStateUser[0].get('children').properties.referenceId,
            //   header,
            // ); //Düzeltme5
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                    otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

            let usr_name = await this.getUserInfo(
              taskCurrentStateUser[0].get('children').properties.referenceId,
              header,
            ); //Düzeltme5      

                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  state: stName,
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: '',
                  user: usr_name,
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };


              if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  //Id: otherSystemNode.id,
                  Id:taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                  State: stName,
                  StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
         
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
      
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
       
                
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({ woId: taskId, woStatus: stName }),
                );

                 
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }
              }


              //==================  SLA      ================== 3
              const currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low,
              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                  currentSla,
                );
                
              }

              //==================  SLA SONU ==================

               if (isThereSla) {
                 await this.finishedTaskSlaCalculation(header, taskId)
               }

              // await this.sendCloseTaskNodification(
              //   taskId,
              //   taskCurrentState[0].get('children').identity.low.toString(),
              //   header,
              // );


              //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_CLOSED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // });


               await this.taskGeneralModel.update({
                where: { id: +taskId },
                update: {
                  finished: true
                }
              });
               await this.setCompletedByRelationToTask(header, taskId); 

              //   /////////////////////////////////////////////////////////////////////////////////////////////////////////
              // if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
              //     await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
              // }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              // /////////////////////////////////////////////////////////////////////////////////////////////////////////



              return 'end';
            } else if (nextStateGroups?.length > 0) {

         
              let taskName = taskTemplate[0].get('parent').properties.name;

              let appro_vers = await this.findChildrensByIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                { isDeleted: false, isCanceled: false, nextStateId: stateId },
                1,
              );
              let approvers = '';
              if (appro_vers?.length > 0) {
                approvers = appro_vers[0].get('children').properties.name;
                for (let i = 1; i < appro_vers[i]; i++) {
                  approvers += ',' + appro_vers[i].get('children').properties.name;
                }
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  activityName: 'Request State',
                  task: +taskId,

                  ...(language == 'en' && { state: stName + ' (after approving)' }),
                  ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: approvers,
                  user: '',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };
              if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: stName,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
    
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
              
              }
              

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {

                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({
                    woId: taskId,
                    ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                    ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                  }),
                );

                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }

              }



              // STATE CHANGE OR APPROVAL NOTIFICATION
              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
              // data.boolean1 = true;
              // data.identifier_target_target = selectedUserGroupId;
              // await this.sendTaskStateChangeNodification(header, data);

                /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                  
              }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////
             
              //  await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);

               //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_IN_APPROVE,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // }); 
       
              return 'pending'; // ------------------------------------------------- our iken pending yaptım ?? atamer
            } else if (nextStateApproverGroups?.length > 0) {


              let approvers = '';
                if (nextStateApproverGroups?.length > 0) {
                  approvers = nextStateApproverGroups[0].get('children').properties.name;
                  for (let i = 1; i < nextStateApproverGroups[i]; i++) {
                    approvers += ',' + nextStateApproverGroups[i].get('children').properties.name;
                  }
                }
               if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                   const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  ...(language == 'en' && { state: stName + ' (after approving)' }),
                  ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: approvers,
                  user: '',
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };

             if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: taskCurrentState[0].get('children').properties.name,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
     
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
     
              }

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {   
                

               
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({
                    woId: taskId,
                    ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                    ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                  }),
                );

                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }

                }





              // STATE CHANGE OR APPROVAL NOTIFICATION
              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
              // data.boolean1 = true;
              // data.identifier_target_target = selectedUserGroupId;
              // await this.sendTaskStateChangeNodification(header, data);

                /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                  
              }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////

              //  await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);


               //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_IN_APPROVE,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // }); 

              return 'pending';
            }
            //==================  SLA      ================== 4
            const currentSla = await this.taskOGMService.slaProcesses(
              header,
              taskId,
              taskCurrentState[0].get('children').identity.low,
            );
            if (currentSla) {
              await this.taskOGMService.setSubSlaEndDate(header, taskId, stateId, currentSla); //stateId
            }
            const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stateId);
            if (nextSubSla) {
              await this.taskOGMService.setSubSlaStartDate(header, taskId, stateId, nextSubSla);
            }
            //==================  SLA SONU ==================

            // // STATE CHANGE OR APPROVAL NOTIFICATION
            // const data = new IdentifierLabelDto();
            // data.identifier = taskId;
            // data.identifier_target = stateId;
            // data.identifier_target_target = selectedUserGroupId;
            // await this.sendTaskStateChangeNodification(header, data);
                /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                 
              }
           if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
                const stateDetail = await this.taskGeneralModel.find({
                where: {id:+taskId, isCanceled:false, isDeleted:false},
                selectionSet: `{
                   workSpaceCurrrentStateConnection(where: {node:{id:${+stateId}, isDeleted:false, isCanceled:false}, 
                   edge:{isDeleted:false, isCanceled:false, hasAssignedToUser:false}}) {
                      edges {
                        node {
                          isAutoAssign
                        }
                      }
                   }
                }`

              });
              /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (stateDetail?.[0].workSpaceCurrrentStateConnection?.edges?.[0]?.node?.isAutoAssign) {
                let idLabels = new IdentifierLabelDto();
                 idLabels.identifier = taskId;
                 idLabels.identifier_target= stateId;
                 idLabels.identifier_target_target = user.id

              //  const isUserSystemUser = await this.userVirtualWorkSpaceModel.find({
              //     where:  {referenceId:user.id, isDeleted:false, isCanceled:false },
              //     selectionSet:`
              //      {
              //       isSytemUser
              //      }
              //     `
              //   }) ;
              //   if (!isUserSystemUser?.[0]?.isSystemUser) {
              //      await this.assignUserToTaskState(idLabels, header);
              //      return 'my'; 
              //   }
              const u = await this.neo4jService.findByLabelAndFilters(
                  [Neo4jLabelEnum.USER],
                  {isDeleted:false,isCanceled:false, referenceId:user.id},
                  []
                );
                if (!u?.[0]?.get('n')?.properties?.isSystemUser) {
                    await this.assignUserToTaskState(idLabels, header);


                     //'noti' 
                  //   this.taskOGMService.dispatchTaskNotifications({
                  //   taskId: taskId,
                  //   topic: NotificationTopic.TASK_ASSIGNED_TO_USER,
                  //   language,
                  //   header
                  // }).catch(error => {
                  //   this.logger.error('Failed to dispatch task creation notification:', error);
                  // });  
                    return 'my'; 
                }
              }
             //'noti' 
              this.taskOGMService.dispatchTaskNotifications({
              taskId: taskId,
              topic: NotificationTopic.TASK_STATE_CHANGED,
              language,
              header
            }).catch(error => {
              this.logger.error('Failed to dispatch task creation notification:', error);
            });   
            return 'our';
          } else {
            // imzacı araştır
            const result = await this.approve(
              taskId,
              stateId,
              user.id,
              taskCurrentState,
              nextStates,
              hasNextState,
              taskCurrentStateApproverGroups,
              taskCurrentStateUser,
              header,
              selectedUserGroupId, //IFMS-800

              description,
              otherSystemTaskInfo,
            );

              /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (result != 'end' && isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                  
              }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////

            return result;
          }
        }
      } else if (!taskCurrentState[0].get('relation')[0].properties.hasDone) {
        throw new HttpException('State değitirme hakkınız bulunmuyor', HttpStatus.BAD_REQUEST);
      } else {
        //imzacı mı

        const result = await this.approve(
          taskId,
          stateId,
          user.id,
          taskCurrentState,
          nextStates,
          hasNextState,
          taskCurrentStateApproverGroups,
          taskCurrentStateUser,
          header,
          selectedUserGroupId, //IFMS-800

          description,
          otherSystemTaskInfo,
        );
          /////////////////////////////////////////////////////////////////////////////////////////////////////////
              if (result != 'end' &&  isThereSla && isStateIdIsPreStateOfSubSlaEndState) {
                  await this.escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header);
                  
              }
              if (!isThereSla) {
                   ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
              }
              /////////////////////////////////////////////////////////////////////////////////////////////////////////
        return result;
      }
    } catch (error) {
      {
        console.log(
          '-----------------------------------------------------------------------------------------------',
          error?.response,
        );
        if (error?.response?.code == "9012") {
            throw new HttpException(
          { message: error.response, code: 9012, params: {} },
          400,
        );
        }
        throw new HttpException(
          { message: error?.response, code: CustomWorkOrderError.CANNOT_DELETE_DUE_TO_USED_IN_CHILD_NODES, params: {} },
          400,
        );
      }
    }
  }


  
  //LocalDateTime refactored  (V2)
  async approve(
    taskId: string,
    stId: string,
    userId: string,
    taskCurrentState,
    nextStates,
    hasNextState,
    taskCurrentStateApproverGroups,
    taskCurrentStateUser,
    header,
    selectedUserGroupId: string,

    description?: string,
    otherSystemTaskInfo?,
  ) {
    try {
       let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      const taskSla = await this.taskGeneralModel.find({
        where: {
          id: +taskId,
          isDeleted: false,  isCanceled: false},
        selectionSet: `
          {
            rootCauseDescription 
            slaConnection(where: {
              edge: {
                isDeleted: false,
                isCanceled: false
              },
              node: {
                isDeleted: false,
                isCanceled: false
              }
           }) {
               edges {
                  node {
                    id
                  }
               }   
           }
          }
        `
      })
      const isThereSla = taskSla?.[0]?.slaConnection?.edges?.[0]?.node?.id ? true : false; 

      // let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      const { language, authorization, user } = header;

      let taskNodeForLog;
      /////////////////////// Bu task bir başka sistem talebiylemi oluşturuldu (yys vs)

      let n8nAuth;
 

      let otherSystem: boolean = false;
      let otherSystemNode;

      let otherSystemVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false },
        RelationName.OTHER_SYSTEM,
        { isDeleted: false, isCanceled: false },
        1,
      );
      let otherSystemUpdateUrl;
      if (otherSystemVirtualNode?.length > 0) {
        otherSystem = true;

        // let foreignUrl = await otherSystemVirtualNode[0].get('children').properties.url;
        // const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });

        // if (targetNodeInOtherService) {
        //   otherSystemNode = targetNodeInOtherService;
        // }
        if (otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Yys') {
          let urlParseArr = otherSystemVirtualNode[0].get('children').properties.url.split('/');
          otherSystemUpdateUrl = urlParseArr[0] + '//' + urlParseArr[2] + '/' + urlParseArr[3];
          otherSystemUpdateUrl = otherSystemUpdateUrl + '/send/requestState';
                    
          const n8nusername = await this.configService.get("N8N_USER_NAME");
          const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
          const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
          n8nAuth = {
            "Authorization": `Basic ${apikey}`
           };
        }
      }
      //////////////////////////////////////////////////////////////////////////////////

      let stId1 = stId;
      if (stId == '') {
        stId1 = taskCurrentState[0].get('children').identity.low;
      }

      let stName = '';

      let stNode = await this.neo4jService.findByIdAndFilters(
        +stId1,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        [],
      );
      stName = stNode?.properties?.name;

      const taskTemplate = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (taskTemplate?.length == 0) {
        throw new HttpException('Task template not found.', HttpStatus.NOT_FOUND);
      }

      taskNodeForLog = taskTemplate[0].get('parent');

      let willApprovedBy;
      let approveType;
      let canBeReject = false;
      let willReject;
      if (hasNextState && stId) {
        const nextStatesWithoutRejectStates = await this.neo4jService.findChildrensByIdAndFilters(
          taskCurrentState[0].get('children').identity.low,
          taskCurrentState[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false },
          RelationName.NEXT_STATE,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (nextStatesWithoutRejectStates?.length == 0) {
          //current state son state dir.
          //stId  rejected state id dir.

          willApprovedBy = await this.neo4jService.findChildrensByIdAndFilters(
            taskCurrentState[0].get('children').identity.low,
            taskCurrentState[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_APPROVE_BY,
            {
              isDeleted: false,
              isCanceled: false,
              stateId: taskCurrentState[0].get('children').identity.low,
              nextStateId: taskCurrentState[0].get('children').identity.low,
            },
            1,
          );

          approveType = willApprovedBy[0].get('relation')[0].properties.approveType;
          canBeReject = true;
        } else {
          //current state ara state dir.
          willApprovedBy = await this.neo4jService.findChildrensByIdAndFilters(
            taskCurrentState[0].get('children').identity.low,
            taskCurrentState[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_APPROVE_BY,
            {
              isDeleted: false,
              isCanceled: false,
              stateId: taskCurrentState[0].get('children').identity.low,
              nextStateId: +stId,
            },
            1,
          );
          if (willApprovedBy?.length > 0) {
            //stId  approve edilerek gidilen bir state
            approveType = willApprovedBy[0].get('relation')[0].properties.approveType;
          } else {
            willReject = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ALLOWED_REJECT_STATE,
              { isDeleted: false, isCanceled: false },
              1,
              stId,
            );

            if (willReject?.length > 0) {
              //stId  rejecet state dir
              willApprovedBy = await this.neo4jService.findChildrensByIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                {
                  isDeleted: false,
                  isCanceled: false,
                  stateId: taskCurrentState[0].get('children').identity.low,
                  nextStateId: +willReject[0].get('relation')[0].properties.nextStateId,
                },
                1,
              );
              if (willApprovedBy?.length > 0) {
                approveType = willApprovedBy[0].get('relation')[0].properties.approveType;
                canBeReject = true;
              }
            }
          }
        }
      } else if (!stId) {
        willApprovedBy = await this.neo4jService.findChildrensByIdAndFilters(
          taskCurrentState[0].get('children').identity.low,
          taskCurrentState[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_APPROVE_BY,
          {
            isDeleted: false,
            isCanceled: false,
            stateId: taskCurrentState[0].get('children').identity.low,
            nextStateId: taskCurrentState[0].get('children').identity.low,
          },
          1,
        );
        if (willApprovedBy?.length > 0) {
          approveType = willApprovedBy[0].get('relation')[0].properties.approveType;
        }
      }

      if (approveType != undefined && approveType == 'Serial') {
        /////////////////////////////////  SERIAL APPROVE ///////////////////
        const approvers = [];

        let nextApprovedBys;
        if (willApprovedBy?.length > 0) {
          approvers.push(willApprovedBy[0].get('children'));
          nextApprovedBys = await this.neo4jService.findChildrensByIdAndFilters(
            willApprovedBy[0].get('children').identity.low,
            willApprovedBy[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            RelationName.WILL_NEXT_APPROVER,
            {
              isDeleted: false,
              isCanceled: false,
              nextStateId: willApprovedBy[0].get('relation')[0].properties.nextStateId,
            },
            '',
          );
          for (let i = 0; i < nextApprovedBys.length; i++) {
            approvers.push(nextApprovedBys[i].get('children'));
          }
        } else {
          throw new HttpException('İmzacı bulunamadı', HttpStatus.NOT_FOUND);
        }

        let currentApproverGroupId;
        for (let j = 0; j < approvers.length; j++) {
          const approvedBy = await this.neo4jService.findChildrensByIdAndFilters(
            taskCurrentState[0].get('children').identity.low,
            taskCurrentState[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            RelationName.APPROVEDBY,
            {
              isDeleted: false,
              isCanceled: false,
              taskId: +taskId,
              groupId: approvers[j].identity.low,
              hasDone: false,
            },
            1,
          );
          if (approvedBy?.length == 0) {
            currentApproverGroupId = approvers[j].identity.low;
            j = approvers.length;
          }
        }

        let isCurrenUser = false;
        let userWhichCurrentUser = '';
        let userGroupOfCurrentUser = '';
        if (currentApproverGroupId != undefined) {
          const usersOfGroup = await this.neo4jService.findChildrensByIdAndFilters(
            currentApproverGroupId,
            [Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userId },
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (usersOfGroup?.length > 0) {
            isCurrenUser = true;
            userWhichCurrentUser = usersOfGroup[0].get('children');
            userGroupOfCurrentUser = usersOfGroup[0].get('parent');
          }
        }
        if (isCurrenUser) {
          if (canBeReject) {
            ///reject ///

            const isReject = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ALLOWED_REJECT_STATE,
              { isDeleted: false, isCanceled: false },
              1,
              stId,
            );
            if (isReject?.length > 0) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                userWhichCurrentUser['identity'].low,
                userWhichCurrentUser['labels'],
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskId: +taskId,
                  groupId: currentApproverGroupId,
                  hasDone: false,
                  ...(!!description && { description: description }),
                  rejectedDate: currentDateTimeAsUTC,
                },
                RelationDirection.RIGHT,
              );
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                userGroupOfCurrentUser['identity'].low,
                userGroupOfCurrentUser['labels'],
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskId: +taskId,
                  hasDone: false,
                  ...(!!description && { description: description }),
                  rejectedDate: currentDateTimeAsUTC,
                },
                RelationDirection.RIGHT,
              );

              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CURRENT_STATE,
                { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false },
                {
                  hasApproved: true,
                  hasRejected: true,
                  rejectedDate: currentDateTimeAsUTC,
                  endDate: currentDateTimeAsUTC,
                  selectedState: +stId1, //SELECTEDSTATE
                },
              );
              await this.taskGeneralModel.update({
                where: { id: +taskId, isDeleted: false, isCanceled: false },
                update: { updatedAt: currentDateTimeAsUTC },
              }) 

              const parentState = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.DONESTATES],
                { isDeleted: false, isCanceled: false },
                [],
                RelationName.PARENT_OF,
                { isDeleted: false, isCanceled: false },
                1,
              );


              if (parentState?.length == 0) {  //task will continue

                 const wswf = await this.taskGeneralModel.find({
                 where: {id: +taskId, isCanceled:false, isDeleted:false},
                 selectionSet:`{
                   
                    workSpaceDependedOnConnection(where: {node:{isDeleted:false, isCanceled:false},
                     edge:{isDeleted:false, isCanceled:false}}) {
                       edges {
                         node {
                           id
                         }
                       }
                     }
                    workSpaceConnection(where: {node:{isDeleted:false, isCanceled:false}, 
                     edge:{isDeleted:false, isCanceled:false}}) {
                       edges {
                         node {
                           id
                         }
                       }
                     }
                 }`
              })

     
                 const rejectStateGroups = await this.stateModel.find({
                   where: {id:+stId, isCanceled:false, isDeleted:false},
                   selectionSet: `{
                      isDMN
                      willAssignToUserGroupsConnection(where: {node:{isDeleted:false, isCanceled:false}, 
                       edge:{isDeleted:false, isCanceled:false}}) {
                        edges {
                         node {
                           id
                           
                         }
                        }
                       }
                   }` 
                 });

                  if (rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 0) {
                        throw new HttpException('Reject unsucces, because there in no user group in target state ', HttpStatus.BAD_REQUEST);
                  }      
                  else {
                     if (!selectedUserGroupId) {
                        if (rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 1) {
                            selectedUserGroupId = rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.[0]?.node?.id?.toString();
                        }
                        else {
                             //DMN
                             if (rejectStateGroups?.[0]?.isDMN) {

                                 const resDecisionForUserGroup = await this.dmnService.getBestMatch(
                                    {
                                      inputData:    {
                                        workflow: wswf?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id?.toString(),
                                        state: stId.toString(),
                                        category: '-',
                                        building: '-',
                                        zone:     '-'
                                    },
                                      dmnCode: 'DMN_WO_GenericV5',
                                      workspaceId: +wswf?.[0]?.workSpaceConnection?.edges?.[0]?.node?.id?.toString()
                                    }).catch((err) => {
                                      throw new HttpException('Reject unsucces, because there in no user group in target state ', HttpStatus.BAD_REQUEST);
                                    });
                                  
                                  const selectedUserGroupId =
                                  resDecisionForUserGroup && resDecisionForUserGroup?.userGroup !== undefined
                                    ? resDecisionForUserGroup?.userGroup
                                    : undefined;
                                  if (!selectedUserGroupId) {
                                    throw new HttpException('Reject unsucces, because there in no user group in target state ', HttpStatus.BAD_REQUEST);
                                  }  
                             }
                        }
                    } 
                  } 
            
             


                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  +stId,
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  {
                    isDeleted: false,
                    isCanceled: false,
                    taskId: +taskId,
                    hasDone: false,
                    hasAssignedToUser: false,
                    startDate: currentDateTimeAsUTC,
                    valid:true,
                    key:generateUuid(),
                     readedForExtendedTimeReCalculate: false,

                    ...(selectedUserGroupId && { selectedUserGroupId: +selectedUserGroupId }),
                    ...(selectedUserGroupId && { isGroupSelected: true }),
                    ...(!selectedUserGroupId && { isGroupSelected: false }),
                  },
                  RelationDirection.RIGHT,
                );
                await this.taskGeneralModel.update({
                where: { id: +taskId, isDeleted: false, isCanceled: false },
                update: { updatedAt: currentDateTimeAsUTC },
              }) 

                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );
                const rejectedDescriptions = await this.neo4jService.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                  { isDeleted: false, isCanceled: false },
                  RelationName.REJECTEDBY,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  1,
                );

                let descriptions = '';
                if (rejectedDescriptions?.length > 0) {
                  descriptions = rejectedDescriptions[0].get('relation')[0].properties.description;

                  for (let i = 1; i < rejectedDescriptions.length; i++) {
                    if (rejectedDescriptions[i].get('relation')[0].properties.description) {
                      descriptions += ' - ' + rejectedDescriptions[i].get('relation')[0].properties.description;
                    }
                  }
                }

               
                let assig_ners = await this.findChildrensByIdAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_ASSIGN_TO,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  let assigners = '';
                  if (assig_ners?.length > 0) {
                    assigners = assig_ners[0].get('children').properties.name;
                    for (let i = 1; i < assig_ners[i]; i++) {
                      assigners += ',' + assig_ners[i].get('children').properties.name;
                    }
                  }

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                    
                  const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    ...(language == 'en' && { state: stName + ' (process will be renewed)' }),
                    ...(language == 'tr' && { state: stName + ' (süreç yenilenecek)' }),
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: assigners,
                    user: '',
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                                 if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                   // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                    State: stName,
                    StatusDate: '',
                    Status_Desc: descriptions,
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );

                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                  

                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({
                      woId: taskId,
                      ...(language == 'en' && { woStatus: stName + ' (process will be renewed)' }),
                      ...(language == 'tr' && { woStatus: stName + ' (süreç yenilenecek)' }),
                    }),
                  );

                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }

                }
  

 
                //==================  SLA      ==================
                // const currentSla = await this.taskOGMService.slaProcesses(
                //   header,
                //   taskId,
                //   taskCurrentState[0].get('children').identity.low,
                // );
                // if (currentSla) {
                //   await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                // }
                // const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                // if (nextSubSla) {
                //   await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                // }
                
                // iptal edildi aşağıda var  
                



                //==================  SLA SONU ==================
                //rejected ve  our a düştü

                // STATE CHANGE OR APPROVAL NOTIFICATION   (başka state e gönderen reject our)

                // const data = new IdentifierLabelDto();
                // data.identifier = taskId;
                // data.identifier_target = stId;
                // data.identifier_target_target = selectedUserGroupId;
                // await this.sendTaskStateChangeNodification(header, data);


              //'noti' 
              this.taskOGMService.dispatchTaskNotifications({
              taskId: taskId,
              topic: NotificationTopic.TASK_STATE_CHANGED,
              language,
              header
            }).catch(error => {
              this.logger.error('Failed to dispatch task creation notification:', error);
            }); 
              } else {                      //task will finish 
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  +stId,
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  {
                    isDeleted: false,
                    isCanceled: false,
                    taskId: +taskId,
                    hasDone: true,
                    endDate: currentDateTimeAsUTC,
                    hasApproved: true,
                    hasRejected: true,
                    approvedDate: currentDateTimeAsUTC,
                    userStartDate: currentDateTimeAsUTC,
                    startDate: currentDateTimeAsUTC,
                    userEndDate: currentDateTimeAsUTC,
                    hasAssignedToUser: true,
                    selectedState: +stId1,
                    valid:true,
                     readedForExtendedTimeReCalculate: false,
                    key:generateUuid()
                  },
                  RelationDirection.RIGHT,
                );
                await this.taskGeneralModel.update({
                where: { id: +taskId, isDeleted: false, isCanceled: false },
                update: { updatedAt: currentDateTimeAsUTC },
              }) 
                //BERKAY (material donestates altındki state e reject edilirse)
                if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                  const rejectedDescriptions = await this.neo4jService.findChildrensByIdAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                    { isDeleted: false, isCanceled: false },
                    RelationName.REJECTEDBY,
                    { isDeleted: false, isCanceled: false, taskId: +taskId },
                    1,
                  );
                  const descriptions = [];
                  if (rejectedDescriptions?.length > 0) {
                    for (let i = 0; i < rejectedDescriptions.length; i++) {
                      if (rejectedDescriptions[i].get('relation')[0].properties.description) {
                        descriptions.push(rejectedDescriptions[i].get('relation')[0].properties.description);
                      }
                    }
                  }
                  const users = [];
                  const requestedMaterial = await this.neo4jService.findChildrensByIdAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.SPARE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.REQUESTEDSPAREOF,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (requestedMaterial?.length > 0) {
                    const user = await this.neo4jService.findChildrensByIdAndFilters(
                      requestedMaterial[0].get('children').identity.low,
                      requestedMaterial[0].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      [Neo4jLabelEnum.USER],
                      { isDeleted: false, isCanceled: false },
                      RelationName.SPARE_ADDER_FOR_REQUEST,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );
                    if (user?.length > 0) {
                      users.push(user[0].get('children').properties.referenceId);
                    }
                  }
                  const requestedMaterialResource = await this.neo4jService.findChildrensByIdAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.RESOURCE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.REQUESTEDRESOURCESOF,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (requestedMaterialResource?.length > 0) {
                    const userRes = await this.neo4jService.findChildrensByIdAndFilters(
                      requestedMaterialResource[0].get('children').identity.low,
                      requestedMaterialResource[0].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      [Neo4jLabelEnum.USER],
                      { isDeleted: false, isCanceled: false },
                      RelationName.RESOURCE_ADDER_FOR_REQUEST,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );
                    if (userRes?.length > 0) {
                      users.push(userRes[0].get('children').properties.referenceId);
                    }
                  }

                  let usersUnique = new Set(users);

                  const resultObject = {
                    taskName: taskTemplate[0].get('parent').properties.name,
                    users: usersUnique,
                    currentUser: user.id,
                    language,
                    authorization,
                    //reason: descriptions
                  };
                  //BERKAY (malzeme yoksa)
                  await this.kafkaService.producerSendMessage(
                    'sendNotificationWhenMaterialRequestRejected',
                    JSON.stringify(resultObject),
                  );

                  //Delivered edilen spare ve resorucelarını rezervlerini workorder-task'da task-spare, task-resource ve asset'de, , warehose da  ilişkilerinden kadır has approvedları true yap

                  await this.materialTaskReserveCancel(taskId, header);

                  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////7
                }

                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );

                const rejectedDescriptions = await this.neo4jService.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                  { isDeleted: false, isCanceled: false },
                  RelationName.REJECTEDBY,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  1,
                );

                let descriptions = '';
                if (rejectedDescriptions?.length > 0) {
                  descriptions = rejectedDescriptions[0].get('relation')[0].properties.description;

                  for (let i = 1; i < rejectedDescriptions.length; i++) {
                    if (rejectedDescriptions[i].get('relation')[0].properties.description) {
                      descriptions += ' - ' + rejectedDescriptions[i].get('relation')[0].properties.description;
                    }
                  }
                }

                //let usr_name = await this.getUserInfo(userId, header); //Düzeltme6

                 if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                    let usr_name = await this.getUserInfo(userId, header); //Düzeltme6
                  const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    ...(language == 'en' && { state: stName + ' (rejected)' }),
                    ...(language == 'tr' && { state: stName + ' (iptal)' }),
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: '',
                    user: usr_name,
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };
                if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS4,
                    State: stName,
                    StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                    Status_Desc: descriptions,
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                  
                 
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({
                      woId: taskId,
                      ...(language == 'en' && { woStatus: stName + ' (rejected)' }),
                      ...(language == 'tr' && { woStatus: stName + ' (iptal)' }),
                    }),
                  );

                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }
 
                }

                //==================  SLA      ==================
                // const currentSla = await this.taskOGMService.slaProcesses(
                //   header,
                //   taskId,
                //   taskCurrentState[0].get('children').identity.low,
                // );
                // if (currentSla) {
                //   await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                // }
                // const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                // if (nextSubSla) {
                //   await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                //   await this.taskOGMService.slaProcesses(header, taskId, stId);
                // }
                //iptal edildi aşağıda var


                await this.taskGeneralModel.update({
                  where: {id: +taskId},
                  update: {
                    finished:true,
                    rejected:true,
                    updatedAt: currentDateTimeAsUTC
                  } 
                });


                //==================  SLA SONU ==================

                //WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();

                // STATE CHANGE OR APPROVAL NOTIFICATION   (taskı bitiren reject --> nodification kime olacak)

                //REQUEST BY  notification

                //REAL REJECT NOTIFICATION
                // await this.sendRejectTaskNodification(
                //   taskId,
                //   taskCurrentState?.[0]?.get('children')?.identity?.low?.toString(),
                //   header,
                // );

              //'noti' 
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_REJECTED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // }); 
              }

              const isRelationExist = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                RelationName.TASK_NEXT_STATE,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                1,
                stId,
              );
               const isRelationExistWithAnyOtherState = await this.stateModel.find({
                where: {
                  id: taskCurrentState[0].get('children').identity.low,
                  isDeleted: false,
                  isCanceled: false},
                  selectionSet: `{
                    taskNextStateStatesConnection (where: {
                      node: {NOT: {id: ${+stId}}, isDeleted: false, isCanceled: false},
                      edge: { isDeleted: false, isCanceled: false}
                    }) {
                       edges {
                         node {
                           id
                         }
                       }
                    }
                  
                  }`
                });
                if (isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.length > 0) {
                  for(let i in isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges) {
                    const oldTaskNextState = isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges[i];
                    await this.stateModel.update({
                       where: {
                         id: taskCurrentState[0].get('children').identity.low,
                         isDeleted: false,
                         isCanceled: false
                       },
                       update: {
                          nextStateStates: isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.map((taskNextState) => {
                           return  {where: {
                             node: {id: taskNextState.node.id, isCanceled:false, isDeleted:false},
                             edge: { isDeleted: false, isCanceled: false}
                           },
                           update: {
                             edge: { isDeleted: true }
                           }
                         }
                        })
                       }
                    })
                  }
                }
              if (isRelationExist?.length == 0) {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  +stId,
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.TASK_NEXT_STATE,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  RelationDirection.RIGHT,
                );
              }

              if (taskTemplate[0].get('children').properties.code == 'Fault001') {
                const assignedUser = await this.neo4jService.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                  { isDeleted: false, isCanceled: false },
                  RelationName.ASSIGNEDTO,
                  { isDeleted: false, isCanceled: false, hasDone: false },
                  1,
                );
                const rejectedBy = await this.neo4jService.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                  { isDeleted: false, isCanceled: false },
                  RelationName.REJECTEDBY,
                  { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId },
                  1,
                );
                const users = [];
                if (assignedUser?.length > 0) {
                  users.push(assignedUser[0].get('children').properties.referenceId);
                }

                const resultObject = {
                  taskName: taskTemplate[0].get('parent').properties.name,
                  stateName: taskCurrentState[0].get('children').properties.name,
                  users: users,
                  currentUser: user.id,
                  language,
                  authorization,
                  rejectDescription: rejectedBy[0].get('relation')[0].properties.description,
                  ...(!!rejectedBy[0].get('relation')[0].properties.description && {
                    response: rejectedBy[0].get('relation')[0].properties.description,
                  }),
                };
                //BERKAY  (Fault task için)
                await this.kafkaService.producerSendMessage(
                  'sendNotificationWhenTaskHadRejected',
                  JSON.stringify(resultObject),
                );
              }

              //state değişikliğinde
              if (taskCurrentStateUser?.length > 0) {
                await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  taskCurrentStateUser[0].get('children').identity.low,
                  [Neo4jLabelEnum.USER],
                  { isDeleted: false, isCanceled: false },
                  RelationName.ASSIGNEDTO,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  { hasDone: true },
                );
              }
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                userWhichCurrentUser['identity'].low,
                userWhichCurrentUser['labels'],
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                userGroupOfCurrentUser['identity'].low,
                userGroupOfCurrentUser['labels'],
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                userWhichCurrentUser['labels'],
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                userGroupOfCurrentUser['labels'],
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              //Task updatedAt update
              await this.neo4jService.updateByIdAndFilter(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
                {
                  updatedAt: currentDateTimeAsUTC,
                },
              );

              //return 'state rejected';

              //==================  SLA      ==================
              const currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low,
              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
              }
              const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
              if (nextSubSla) {
                await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);

                if (parentState?.length > 0) {
                  await this.taskOGMService.slaProcesses(header, taskId, stId);
                }
              }
              //==================  SLA SONU ==================


              





              //Buraya reject sonunda gelindiği için taskı bitiren reject  mi,  yoksa başka state e gönderen reject mi olmasına göre nodificasyonları
              // ayıra bilmek için  nodifikasyonlar burada değil yukarıdaki kısımlarda konuldu.
              
            //    //'noti' 
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_STATE_CHANGED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // }); 

              return 'our';
            }
          } /// reject sonu

          //reject değilse approve................................................
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            taskCurrentState[0].get('children').identity.low,
            taskCurrentState[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            userWhichCurrentUser['identity'].low,
            userWhichCurrentUser['labels'],
            { isDeleted: false, isCanceled: false },
            RelationName.APPROVEDBY,
            { isDeleted: false, isCanceled: false, taskId: +taskId, groupId: currentApproverGroupId, hasDone: false, approvedDate: currentDateTimeAsUTC },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            taskCurrentState[0].get('children').identity.low,
            taskCurrentState[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            userGroupOfCurrentUser['identity'].low,
            userGroupOfCurrentUser['labels'],
            { isDeleted: false, isCanceled: false },
            RelationName.APPROVEDBY,
            { isDeleted: false, isCanceled: false, taskId: +taskId, hasDone: false, approvedDate: currentDateTimeAsUTC },
            RelationDirection.RIGHT,
          );

          let nextApproverGroupId;
          for (let j = 0; j < approvers.length; j++) {
            const approvedBy = await this.neo4jService.findChildrensByIdAndFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.APPROVEDBY,
              {
                isDeleted: false,
                isCanceled: false,
                taskId: +taskId,
                groupId: approvers[j].identity.low,
                hasDone: false,
              },
              1,
            );
            if (approvedBy?.length == 0) {
              nextApproverGroupId = approvers[j].identity.low;
              j = approvers.length;
            }
          }

          if (nextApproverGroupId == undefined) {

             const hasSelectedStateId = await this.taskGeneralModel.find({
               where: {id: +taskId, isDeleted:false, isCanceled:false},
                selectionSet: `{
                  workSpaceCurrrentStateConnection (where: {edge: {isDeleted:false, isCanceled:false, hasApproved:false},
                    node: {isDeleted:false, isCanceled:false , id:${ taskCurrentState[0].get('children').identity.low}}
             }) {
                    edges {
                      selectedState
                    }
                }
              }`
             }) 



            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              RelationName.CURRENT_STATE,
              { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false },
              {
                hasApproved: true,
                approvedDate: currentDateTimeAsUTC,
                endDate: currentDateTimeAsUTC,
                ...(!hasSelectedStateId?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.selectedState && {selectedState: +stId1}),
              },
            );
            await this.taskGeneralModel.update({
                where: { id: +taskId, isDeleted: false, isCanceled: false },
                update: { updatedAt: currentDateTimeAsUTC },
              }) 
            if (!selectedUserGroupId) {
              selectedUserGroupId = taskCurrentState?.[0]?.get('relation')?.[0]?.properties?.selectedNextStatesGroupId;
            }
            let nextStateGroups;
            if (selectedUserGroupId) {
             nextStateGroups = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              +stId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1,
              selectedUserGroupId?.toString(),
            );
            }
            else {
              nextStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
              +stId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1
             );
            }

            const nextStateApproverGroups = await this.neo4jService.findChildrensByIdAndFilters(
              +stId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              { isDeleted: false, isCanceled: false },
              1,
            );
            let isEndedState = false;
            if (hasNextState && stId) {
              if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  +stId,
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  {
                    isDeleted: false,
                    isCanceled: false,
                    taskId: +taskId,
                    startDate: currentDateTimeAsUTC,
                    userStartDate: currentDateTimeAsUTC,
                    hasAssignedToUser: true,
                    hasDone: true,
                    endDate: currentDateTimeAsUTC,
                    selectedState: +stId1,
                    valid:true,
                     readedForExtendedTimeReCalculate: false,
                    key:generateUuid()
                  },
                  RelationDirection.RIGHT,
                );
                await this.taskGeneralModel.update({
                where: { id: +taskId, isDeleted: false, isCanceled: false },
                update: { updatedAt: currentDateTimeAsUTC },
              }) ;
                isEndedState = true;
              } else {

                ////////  SUB SLA EXTEND TIME /////////////////////////////////////////////////////
                if (taskCurrentState[0].get('children')?.properties?.isSubSlaTimeExtentionState) {
                  // let currentSla = await this.taskOGMService.slaProcesses(
                  //   header,
                  //   taskId,
                  //   taskCurrentState[0].get('children').identity.low,
                  // );

                   const currentSla = await this.taskOGMService.getSubSlaOfState(header, +taskId,taskCurrentState[0].get('children').identity.low)


                  if (currentSla) {

                    const baseObject = new BaseObject();

                    const createdExtendedTimeNode= await this.subSlaExtendedTimeModel.create({

                       input: [{
                         ...baseObject,
                         time: taskCurrentState[0].get('relation')?.[0]?.properties?.time,
                         deliveredTime: taskCurrentState[0].get('relation')?.[0]?.properties?.deliveredTime,
                         requestedAt: taskCurrentState[0].get('relation')?.[0]?.properties?.requestedAt,

                         subSla: {
                           connect: {
                             where: {
                              node: {
                               id: +currentSla
                              }
                             },
                             edge: {isCanceled:false, isDeleted:false}
                           }
                         },

                         requestedUserBy: {
                           connect: {
                             where: {
                               node: {isCanceled:false, isDeleted:false,
                                  referenceId: taskCurrentState[0].get('relation')?.[0]?.properties?.requestedUserBy}
                             },
                             edge: {isCanceled:false, isDeleted:false}
                           }
                         },

                         requestedGroupBy: {
                           connect: {
                             where: {
                               node: {isCanceled:false, isDeleted:false,
                                  id: taskCurrentState[0].get('relation')?.[0]?.properties?.requestedGroupBy}
                             },
                             edge: {isCanceled:false, isDeleted:false}
                           }
                         }
                       }]
                    });
                    await this.taskGeneralModel.update({
                      where: {id:+taskId},
                      update: { updatedAt: currentDateTimeAsUTC }, 
                      connect: {
                        subSlaExtendedTime: [{
                          where: {node: {key: createdExtendedTimeNode.subSlaExtendedTimes?.[0]?.key , isCanceled:false, isDeleted:false}},
                          edge: {isCanceled:false, isDeleted:false}
                        }]
                      }
                    });

                    const subSlaExtendedTimes = await this.taskGeneralModel.find({
                      selectionSet:`
                        {
                          id
                          subSlaExtendedTimeConnection(where: {
                          edge: {
                            isCanceled: false,
                            isDeleted: false
                          },
                          node: {
                            isCanceled: false,
                            isDeleted: false
                          }
                        }) {
                            edges {
                              node {
                                id
                                deliveredTime
                                key
                                requestedAt
                                time
                                subSlaConnection(where: {
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false
                                  },
                                  node: {
                                    id: ${+currentSla},
                                    isDeleted: false,
                                    isCanceled: false
                                  }
                                }) {
                                  edges {
                                    node {
                                      id
                                      key
                                      time
                                    }
                                  }
                                }
                              }
                            }
                          }
                          slaConnection(where : {node:{isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}){
                             edges {
                               node {
                                 id
                                 blockStatesConnection(where : {node:{isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}) {
                                   edges {
                                     node {
                                      id
                                     }


                                   }
                                 }
                               }
                             }
                          }
                        }
                      `,
                      where: {id:+taskId, isDeleted:false, isCanceled:false}
                    });

                    let finalDeliveredTime = "000:00:00";
                    let totalMinute = 0;

                    for  (let deliveredTime in subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges) {
                      if (subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges[deliveredTime].node?.subSlaConnection?.edges?.length > 0) {
                         const splitedDeliveredTime = subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges[deliveredTime]?.node?.deliveredTime?.split(":");
                         const delivTime =parseInt(splitedDeliveredTime[0]) * 24 * 60 + parseInt(splitedDeliveredTime[1]) * 60 + parseInt(splitedDeliveredTime[2]) ;
                         totalMinute +=delivTime;

                      }
                    }

                         const minute = totalMinute%60;
                         const hourTemp = parseInt(((totalMinute) / 60).toString()) ;
                         const hour = hourTemp%24;
                         const day =  parseInt(((hourTemp) / 24).toString()) ;
                         finalDeliveredTime = String(day).padStart(3, '0')+':' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');


                         let currentSlaExtendStateIsBlockState = false;
                         subSlaExtendedTimes?.[0]?.slaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges?.forEach((blockState) => {
                            if (blockState.node.id == taskCurrentState[0].get('children').identity.low) {
                              currentSlaExtendStateIsBlockState = true;
                            }
                         });
                         if (!currentSlaExtendStateIsBlockState) {
                          await this.taskOGMService.extendSubSlaTime(header, taskId, taskCurrentState[0]?.get('children').identity.low, currentSla, finalDeliveredTime);

                         }
                         else {
                          let targetStateIsBlockState = false;
                          subSlaExtendedTimes?.[0]?.slaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges?.forEach((blockState) => {
                            if (blockState.node.id == +stId) {
                              targetStateIsBlockState = true;
                            }
                          });
                          if (!targetStateIsBlockState) {
                            await this.taskOGMService.extendSubSlaTime(header, taskId, +stId, currentSla, finalDeliveredTime);
                          }

                         }



                  }
                }
                //////////  SUB SLA EXTEND TIME /////////////////// SONU //////////////////////////////////

                if (nextStateGroups?.length > 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.CURRENT_STATE,
                    {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      hasDone: false,
                      hasAssignedToUser: false,
                      startDate: currentDateTimeAsUTC,
                      valid:true,
                       readedForExtendedTimeReCalculate: false,
                      key:generateUuid(),
                      ...(selectedUserGroupId && {selectedUserGroupId: +selectedUserGroupId}) ,
                      ...(selectedUserGroupId && {isGroupSelected: true}) ,

                    },
                    RelationDirection.RIGHT,
                  );
                  await this.taskGeneralModel.update({
                where: { id: +taskId, isDeleted: false, isCanceled: false },
                update: { updatedAt: currentDateTimeAsUTC },
              }) ;

                } else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length > 0) {
                  const nextNextStates = await this.neo4jService.findChildrensByIdAndFilters(
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.NEXT_STATE,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );

                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.CURRENT_STATE,
                    {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      startDate: currentDateTimeAsUTC,
                      valid:true,
                      key:generateUuid(),
                       readedForExtendedTimeReCalculate: false,
                      ...(nextNextStates?.length == 1 && {hasAssignedToUser: true}),
                      ...(nextNextStates?.length == 1 && {hasDone: true}),
                      ...(nextNextStates?.length == 1 && {userStartDate: currentDateTimeAsUTC}),
                      ...(nextNextStates?.length == 1 && {userEndDate: currentDateTimeAsUTC}),
                      ...(nextNextStates?.length == 1 && {hasApproved: false}),

                      ...(nextNextStates?.length > 1 && {hasAssignedToUser: false}),
                      ...(nextNextStates?.length > 1 && {hasDone: false}),

                      selectedState: +stId1,
                    },
                    RelationDirection.RIGHT,
                  );

                  await this.taskGeneralModel.update({
                    where: { id: +taskId, isDeleted: false, isCanceled: false },
                    update: { updatedAt: currentDateTimeAsUTC },
                  }) ;
                }




              }

              const isRelationExist = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                RelationName.TASK_NEXT_STATE,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                1,
                stId,
              );
              const isRelationExistWithAnyOtherState = await this.stateModel.find({
                where: {
                  id: taskCurrentState[0].get('children').identity.low,
                  isDeleted: false,
                  isCanceled: false},
                  selectionSet: `{
                    taskNextStateStatesConnection (where: {
                      node: {NOT: {id: ${+stId}}, isDeleted: false, isCanceled: false},
                      edge: { isDeleted: false, isCanceled: false}
                    }) {
                       edges {
                         node {
                           id
                         }
                       }
                    }
                  
                  }`
                });
                if (isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.length > 0) {
                  for(let i in isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges) {
                    const oldTaskNextState = isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges[i];
                    await this.stateModel.update({
                       where: {
                         id: taskCurrentState[0].get('children').identity.low,
                         isDeleted: false,
                         isCanceled: false
                       },
                       update: {
                          nextStateStates: isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.map((taskNextState) => {
                           return  {where: {
                             node: {id: taskNextState.node.id, isCanceled:false, isDeleted:false},
                             edge: { isDeleted: false, isCanceled: false}
                           },
                           update: {
                             edge: { isDeleted: true }
                           }
                         }
                        })
                       }
                    })
                  }
                }
              if (isRelationExist?.length == 0) {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  +stId,
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.TASK_NEXT_STATE,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  RelationDirection.RIGHT,
                );
              }
            }

            if (!hasNextState || (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0)) {
              // Material task delivered spare kullanıcıya eklenmesi / fault task used spare kullanıcıdan düşülmesi
              if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                await this.materialTaskWareHouseAndUserInventoryProcesses(taskId, header);
              } else if (
                taskTemplate[0].get('children').properties.code == 'Fault001' ||
                taskTemplate[0].get('children').properties.code == 'AdditionalSupport001'
              ) {
                await this.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
              }
            }

            //state değişikliğinde
            if (taskCurrentStateUser?.length > 0) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                taskCurrentStateUser[0].get('children').identity.low,
                [Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false },
                RelationName.ASSIGNEDTO,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );
            }

            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              userWhichCurrentUser['identity'].low,
              userWhichCurrentUser['labels'],
              { isDeleted: false, isCanceled: false },
              RelationName.REJECTEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
            await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              userGroupOfCurrentUser['identity'].low,
              userGroupOfCurrentUser['labels'],
              { isDeleted: false, isCanceled: false },
              RelationName.REJECTEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );

            await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              userWhichCurrentUser['labels'],
              { isDeleted: false, isCanceled: false },
              RelationName.APPROVEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );

            await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              userGroupOfCurrentUser['labels'],
              { isDeleted: false, isCanceled: false },
              RelationName.APPROVEDBY,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              { hasDone: true },
            );
            //Task updatedAt update
            await this.neo4jService.updateByIdAndFilter(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
              {
                updatedAt: currentDateTimeAsUTC,
              },
            );

            //return 'state changed';
            let users = [];
            let nexStateGroups;
            if (selectedUserGroupId) {
              nexStateGroups = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              +stId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1,
              selectedUserGroupId,
            );
            }
            else {
               nexStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
              +stId,
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_ASSIGN_TO,
              { isDeleted: false, isCanceled: false },
              1
            );
            }

            if (nexStateGroups?.length > 0) {
              for (let i = 0; i < nexStateGroups.length; i++) {
                const nexStateUsers = await this.neo4jService.findChildrensByIdAndFilters(
                  nexStateGroups[i].get('children').identity.low,
                  nexStateGroups[i].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER],
                  { isDeleted: false, isCanceled: false },
                  RelationName.HAS_MEMBER,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                if (nexStateUsers?.length > 0) {
                  for (let j = 0; j < nexStateUsers.length; j++) {
                    users.push(nexStateUsers[j].get('children').properties.referenceId);
                  }
                }
              }
            }
            users = [...new Set(users)];
            const resultObject = {
              taskName: taskCurrentState[0]?.get('parent').properties.name,
              stateName: nexStateGroups[0]?.get('parent').properties.name,
              users: users,
              currentUser: userId,
              language,
              authorization,
            };

            await this.kafkaService.producerSendMessage(
              'sendNotificationWhenTaskStateChanged',
              JSON.stringify(resultObject),
            );
            // users arrayindeki kullanıcılara BİLDİRİM yollanacak

            if (!hasNextState) {
              const taskLabels = await this.neo4jService.findByIdAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
              );

              
                // let usr_name = '-';
                // if (!taskCurrentStateUser[0]?.get('children')?.properties?.referenceId) {
                //   let findApproverUserGroup = await this.findChildrensByIdAndFilters(
                //     +stId,
                //     [Neo4jLabelEnum.STATE],
                //     { isDeleted: false, isCanceled: false },
                //     [Neo4jLabelEnum.USER_GROUP],
                //     { isDeleted: false, isCanceled: false },
                //     RelationName.WILL_APPROVE_BY,
                //     { isDeleted: false, isCanceled: false },
                //     1,
                //   );
                //   if (findApproverUserGroup?.length > 0) {
                //     usr_name = findApproverUserGroup[0]?.get('children')?.properties?.name;
                //   }
                // } else {
                //   usr_name = await this.getUserInfo(
                //     taskCurrentStateUser[0].get('children').properties.referenceId, // taskCurrentStateUser[0].get('children').properties.referenceId null ise  user ı başka şekilde bul
                //     header,
                //   );
                // }          //Düzeltme7

               if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {


              let usr_name = '-';
                if (!taskCurrentStateUser[0]?.get('children')?.properties?.referenceId) {
                  let findApproverUserGroup = await this.findChildrensByIdAndFilters(
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_APPROVE_BY,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (findApproverUserGroup?.length > 0) {
                    usr_name = findApproverUserGroup[0]?.get('children')?.properties?.name;
                  }
                } else {
                  usr_name = await this.getUserInfo(
                    taskCurrentStateUser[0].get('children').properties.referenceId, // taskCurrentStateUser[0].get('children').properties.referenceId null ise  user ı başka şekilde bul
                    header,
                  );
                }  //Düzeltme7

                                  
               
                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  state: stName,
                  date: otherServiceCurrentDateTimeAsUTC.toString() ,
                  groups: '',
                  user: usr_name,
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };

              if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                  State: stName,
                  StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth) ;
                console.log(res);
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {

                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({ woId: taskId, woStatus: stName }),
                );

                  await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }

             }


              // ==================  SLA ==================
              let currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low,
              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                  currentSla,
                );
                
              }
              //  if (currentSla) {
              //    await this. taskOGMService.setSubSlaStartDate(header, taskId, stId, currentSla);
              //    if (isEndedState)  {
              //    await this. taskOGMService.slaProcesses(header,taskId, stId);
              //    }

              //  }
              //==================  SLA SONU ==================

              if (isThereSla) {
                await this.finishedTaskSlaCalculation(header, taskId);
              }
              // await this.sendCloseTaskNodification(
              //   taskId,
              //   taskCurrentState[0].get('children').identity.low.toString(),
              //   header,
              // );

                //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_CLOSED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // });

               await this.taskGeneralModel.update({
                where: { id: +taskId },
                update: {
                  finished: true, 
                  updatedAt: currentDateTimeAsUTC
                }
              });
               await this.setCompletedByRelationToTask(header, taskId); 
              return 'end';
            } else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) {
              const taskLabels = await this.neo4jService.findByIdAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
              );
              
           
              //  let usr_name = await this.getUserInfo(
              //     taskCurrentStateUser[0].get('children').properties.referenceId,
              //     header,
              //   );  //Düzeltme8

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                let usr_name = await this.getUserInfo(
                  taskCurrentStateUser[0].get('children').properties.referenceId,
                  header,
                );  //Düzeltme8

                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  state: stName,
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: '',
                  user: usr_name,
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };

                if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                  State: stName,
                  StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
                console.log(res);
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
               
                
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({ woId: taskId, woStatus: stName }),
                );

                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }


             }


              
              //==================  SLA      ==================
              const currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low,
              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
           
              }
              const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
              if (nextSubSla) {
                await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                if (isEndedState) {
                  await this.taskOGMService.slaProcesses(header, taskId, stId);
               
                }
              }
              //==================  SLA SONU ==================
              if (isThereSla) {
                await this.finishedTaskSlaCalculation(header, taskId);
              }

              // await this.sendCloseTaskNodification(taskId, stId, header);
                //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_CLOSED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // });

               await this.taskGeneralModel.update({
                where: { id: +taskId },
                update: {
                  finished: true,
                  updatedAt: currentDateTimeAsUTC
                }
              });
               await this.setCompletedByRelationToTask(header, taskId); 
              return 'end';
            } else if (nextStateGroups?.length > 0) {
              const taskLabels = await this.neo4jService.findByIdAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
              );

            
              let assig_ners = await this.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER_GROUP],
                  { isDeleted: false, isCanceled: false },
                  RelationName.WILL_ASSIGN_TO,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                let assigners = '';
                if (assig_ners?.length > 0) {
                  assigners = assig_ners[0].get('children').properties.name;
                  for (let i = 1; i < assig_ners[i]; i++) {
                    assigners += ',' + assig_ners[i].get('children').properties.name;
                  }
                }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  task: +taskId,
                  state: stName,
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: assigners,
                  user: '',
                  activityName: 'Request State',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };

            if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  //Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: stName,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                console.log(res);
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({ woId: taskId, woStatus: stName }),
                );

                  
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }

            }


                                                                      
              //==================  SLA      ==================
              const currentSla = await this.taskOGMService.slaProcesses(
                header,
                taskId,
                taskCurrentState[0].get('children').identity.low,
              );
              if (currentSla) {
                await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
              }
              const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
              if (nextSubSla) {
                await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
              }
              //==================  SLA SONU ==================
              // STATE CHANGE OR APPROVAL NOTIFICATION
              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = stId;
              // data.identifier_target_target = selectedUserGroupId;
              // await this.sendTaskStateChangeNodification(header, data);

               //'noti' 
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_STATE_CHANGED,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // }); 

              return 'our';
            } else if (nextStateApproverGroups?.length > 0) {
              const taskLabels = await this.neo4jService.findByIdAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
              );


               let taskName = taskTemplate[0].get('parent').properties.name;

                let appro_vers = await this.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER_GROUP],
                  { isDeleted: false, isCanceled: false },
                  RelationName.WILL_APPROVE_BY,
                  { isDeleted: false, isCanceled: false, nextStateId: stId1 },
                  1,
                );
                let approvers = '';
                if (appro_vers?.length > 0) {
                  approvers = appro_vers[0].get('children').properties.name;
                  for (let i = 1; i < appro_vers[i]; i++) {
                    approvers += ',' + appro_vers[i].get('children').properties.name;
                  }
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                      const body = {
                      transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                      activityName: 'Request State',
                      task: +taskId,
                      ...(language == 'en' && { state: stName + ' (after approving)' }),
                      ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                      date: otherServiceCurrentDateTimeAsUTC.toString(),
                      groups: approvers,
                      user: '',
                      ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                    };

                 if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: taskCurrentState[0].get('children').properties.name,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
                console.log(res);
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
               
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({
                    woId: taskId,
                    ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                    ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                  }),
                );

                  await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }

            }




              // STATE CHANGE OR APPROVAL NOTIFICATION
              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
              // data.boolean1 = true;
              // data.identifier_target_target = selectedUserGroupId;
              // await this.sendTaskStateChangeNodification(header, data);


         
              //'noti' 
              this.taskOGMService.dispatchTaskNotifications({
              taskId: taskId,
              topic: NotificationTopic.TASK_STATE_CHANGED,
              language,
              header
            }).catch(error => {
              this.logger.error('Failed to dispatch task creation notification:', error);
            });  

              return 'pending';
            }

            //return 'our';
          } else {
            //Task updatedAt update
            await this.neo4jService.updateByIdAndFilter(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
              {
                updatedAt: currentDateTimeAsUTC,
              },
            );

            const taskLabels = await this.neo4jService.findByIdAndFilters(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
            );


          
              let taskName = taskTemplate[0].get('parent').properties.name;

              let appro_vers = await this.findChildrensByIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                { isDeleted: false, isCanceled: false, nextStateId: stId1 },
                1,
              );
              let approvers = '';
              if (appro_vers?.length > 0) {
                approvers = appro_vers[0].get('children').properties.name;
                for (let i = 1; i < appro_vers[i]; i++) {
                  approvers += ',' + appro_vers[i].get('children').properties.name;
                }
              }
             if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                                   

              const body = {
                transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                activityName: 'Request State',
                task: +taskId,

                ...(language == 'en' && { state: stName + ' (after approving)' }),
                ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                date: otherServiceCurrentDateTimeAsUTC.toString(),
                groups: approvers,
                user: '',
                ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
              };
              if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
              const bodyYys = {
                // Id: otherSystemNode.id,
                Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                State: taskCurrentState[0].get('children').properties.name,
                StatusDate: '',
                Status_Desc: '',
                transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
              };
              const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
              console.log(res);
            }
            if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {

              await this.kafkaService.producerSendMessage(
                WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                JSON.stringify(body),
              );
            }
            if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
              await this.kafkaService.producerSendMessage(
                WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                JSON.stringify({
                  woId: taskId,
                  ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                  ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                }),
              );

               await this.kafkaService.producerSendMessage(
                WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                JSON.stringify(body),
              );
            }
            }

            // STATE CHANGE OR APPROVAL NOTIFICATION
            // const data = new IdentifierLabelDto();
            // data.identifier = taskId;
            // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
            // data.boolean1 = true;
            // data.identifier_target_target = selectedUserGroupId;
            // await this.sendTaskStateChangeNodification(header, data);

        // if(stId && stId != '')  {
        //   await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId}`);
        //    }   
        //    else {
        //      await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId1}`);
        //    }


        //   //'noti'
        //   this.taskOGMService.dispatchTaskNotifications({
        //   taskId: taskId,
        //   topic: NotificationTopic.TASK_IN_APPROVE,
        //   language,
        //   header
        // }).catch(error => {
        //   this.logger.error('Failed to dispatch task creation notification:', error);
        // }); 

            return 'pending';
          }
        } else {
          throw new HttpException('Yetkisiz Kullanıcı', HttpStatus.NOT_FOUND);
        }
      } else if (approveType != undefined && approveType == 'Parallel') {
        let isApprowed = false;

        const approvers = [];
        let willApprovedBy = await this.neo4jService.findChildrensByIdAndFilters(
          taskCurrentState[0].get('children').identity.low,
          taskCurrentState[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          RelationName.WILL_APPROVE_BY,
          {
            isDeleted: false,
            isCanceled: false,
            stateId: taskCurrentState[0].get('children').identity.low,
            nextStateId: +stId,
          },
          1,
        );

        if (willApprovedBy?.length > 0) {
          for (let i = 0; i < willApprovedBy.length; i++) {
            approvers.push(willApprovedBy[i].get('children'));
          }
        } else {
          if (canBeReject) {
            //5-8-23
            willApprovedBy = await this.neo4jService.findChildrensByIdAndFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              { isDeleted: false, isCanceled: false, stateId: taskCurrentState[0].get('children').identity.low },
              1,
            );
          }
          if (willApprovedBy?.length > 0) {
            for (let i = 0; i < willApprovedBy.length; i++) {
              approvers.push(willApprovedBy[i].get('children'));
            }
          } else {
            throw new HttpException('İmzacı bulunamadı', HttpStatus.NOT_FOUND);
          }
        }

        const canApproveGroupIds = [];
        for (let j = 0; j < approvers.length; j++) {
          const approvedBy = await this.neo4jService.findChildrensByIdAndFilters(
            taskCurrentState[0].get('children').identity.low,
            taskCurrentState[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            RelationName.APPROVEDBY,
            {
              isDeleted: false,
              isCanceled: false,
              taskId: +taskId,
              groupId: approvers[j].identity.low,
              hasDone: false,
            },
            1,
          );
          if (approvedBy?.length == 0) {
            canApproveGroupIds.push(approvers[j].identity.low);
          }
        }

        const ws = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        let currentUserVirtualNode;
        let groupOfCurrentUserId;
        let groupOfCurrentUserLabel;
        if (ws?.length > 0) {
          currentUserVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
            ws[0].get('parent').identity.low,
            ws[0].get('parent').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false, referenceId: userId },
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (currentUserVirtualNode?.length > 0) {
            const groupsOfCurrentUser = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
              currentUserVirtualNode[0].get('children').identity.low,
              currentUserVirtualNode[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              [],
              RelationName.HAS_MEMBER,
              { isDeleted: false, isCanceled: false },
              1,
            );
            if (groupsOfCurrentUser?.length > 0) {
              for (let i = 0; i < groupsOfCurrentUser.length; i++) {
                for (let j = 0; j < canApproveGroupIds.length; j++) {
                  if (groupsOfCurrentUser[i].get('parent').identity.low == canApproveGroupIds[j]) {
                    //reject
                    if (canBeReject) {
                      const isReject = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                        taskCurrentState[0].get('children').identity.low,
                        taskCurrentState[0].get('children').labels,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.STATE],
                        { isDeleted: false, isCanceled: false },
                        RelationName.WILL_ALLOWED_REJECT_STATE,
                        { isDeleted: false, isCanceled: false },
                        1,
                        stId,
                      );
                      if (isReject?.length > 0) {
                        const taskEndedControlQuery = await this.neo4jService.findChildrensByIdAndFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.STATE],
                          { isDeleted: false, isCanceled: false },
                          RelationName.NEXT_STATE,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (taskEndedControlQuery?.length == 0) {
                          throw new HttpException('Alarm still active.', HttpStatus.BAD_REQUEST);
                        }

                        /////////////////////////////////////////////////////////////////////////////////////

                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          currentUserVirtualNode[0].get('children').identity.low,
                          currentUserVirtualNode[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.REJECTEDBY,
                          {
                            isDeleted: false,
                            isCanceled: false,
                            taskId: +taskId,
                            groupId: groupsOfCurrentUser[i].get('parent').identity.low,
                            hasDone: false,
                            ...(!!description && { description: description }),
                            rejectedDate: currentDateTimeAsUTC,
                          },
                          RelationDirection.RIGHT,
                        );
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          groupsOfCurrentUser[i].get('parent').identity.low,
                          groupsOfCurrentUser[i].get('parent').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.REJECTEDBY,
                          {
                            isDeleted: false,
                            isCanceled: false,
                            taskId: +taskId,
                            hasDone: false,
                            ...(!!description && { description: description }),
                            rejectedDate: currentDateTimeAsUTC,
                          },
                          RelationDirection.RIGHT,
                        );

                        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                          +taskId,
                          [Neo4jLabelEnum.TASK],
                          { isDeleted: false, isCanceled: false },
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.CURRENT_STATE,
                          { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false },
                          {
                            hasApproved: true,
                            hasRejected: true,
                            rejectedDate: currentDateTimeAsUTC,
                            endDate: currentDateTimeAsUTC,
                            selectedState: +stId1, //SELECTEDSTATE
                          },
                        );

                        await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                        const parentState = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
                          +stId,
                          [Neo4jLabelEnum.STATE],
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.DONESTATES],
                          { isDeleted: false, isCanceled: false },
                          [],
                          RelationName.PARENT_OF,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );


                         


                if (parentState?.length == 0) {

                  const wswf = await this.taskGeneralModel.find({
                            where: {id: +taskId, isCanceled:false, isDeleted:false},
                            selectionSet:`{
                              
                                workSpaceDependedOnConnection(where: {node:{isDeleted:false, isCanceled:false},
                                edge:{isDeleted:false, isCanceled:false}}) {
                                  edges {
                                    node {
                                      id
                                    }
                                  }
                                }
                                workSpaceConnection(where: {node:{isDeleted:false, isCanceled:false}, 
                                edge:{isDeleted:false, isCanceled:false}}) {
                                  edges {
                                    node {
                                      id
                                    }
                                  }
                                }
                            }`
                      })




                const rejectStateGroups = await this.stateModel.find({
                   where: {id:+stId, isCanceled:false, isDeleted:false},
                   selectionSet: `{
                      isDMN
                      willAssignToUserGroupsConnection(where: {node:{isDeleted:false, isCanceled:false}, 
                       edge:{isDeleted:false, isCanceled:false}}) {
                        edges {
                         node {
                           id
                           
                         }
                        }
                       }
                   }` 
                 });

                  if (rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 0) {
                        throw new HttpException('Reject unsucces, because there in no user group in target state ', HttpStatus.BAD_REQUEST);
                  }      
                  else {
                     if (!selectedUserGroupId) {
                        if (rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 1) {
                            selectedUserGroupId = rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.[0]?.node?.id?.toString();
                        }
                        else {
                             //DMN
                             if (rejectStateGroups?.[0]?.isDMN) {

                                 const resDecisionForUserGroup = await this.dmnService.getBestMatch(
                                    {
                                      inputData:    {
                                        workflow: wswf?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id?.toString(),
                                        state: stId.toString(),
                                        category: '-',
                                        building: '-',
                                        zone:     '-'
                                    },
                                      dmnCode: 'DMN_WO_GenericV5',
                                      workspaceId: +wswf?.[0]?.workSpaceConnection?.edges?.[0]?.node?.id?.toString()
                                    }).catch((err) => {
                                      throw new HttpException('Reject unsucces, because there in no user group in target state ', HttpStatus.BAD_REQUEST);
                                    });
                                  
                                  const selectedUserGroupId =
                                  resDecisionForUserGroup && resDecisionForUserGroup?.userGroup !== undefined
                                    ? resDecisionForUserGroup?.userGroup
                                    : undefined;
                                  if (!selectedUserGroupId) {
                                    throw new HttpException('Reject unsucces, because there in no user group in target state ', HttpStatus.BAD_REQUEST);
                                  }  
                             }
                        }
                    } 
                  } 



                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            +taskId,
                            [Neo4jLabelEnum.TASK],
                            { isDeleted: false, isCanceled: false },
                            +stId,
                            [Neo4jLabelEnum.STATE],
                            { isDeleted: false, isCanceled: false },
                            RelationName.CURRENT_STATE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +taskId,
                              hasDone: false,
                              hasAssignedToUser: false,
                              startDate: currentDateTimeAsUTC,
                              valid:true,
                              key:generateUuid(),
                               readedForExtendedTimeReCalculate: false,
                              ...(selectedUserGroupId && { selectedUserGroupId: +selectedUserGroupId }),
                              ...(selectedUserGroupId && { isGroupSelected: true }),
                              ...(!selectedUserGroupId && { isGroupSelected: false }),
                            },
                            RelationDirection.RIGHT,
                          );

                          await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                          const taskLabels = await this.neo4jService.findByIdAndFilters(
                            +taskId,
                            [Neo4jLabelEnum.TASK],
                            { isDeleted: false, isCanceled: false },
                            [],
                          );
                          const rejectedDescriptions = await this.neo4jService.findChildrensByIdAndFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                            { isDeleted: false, isCanceled: false },
                            RelationName.REJECTEDBY,
                            { isDeleted: false, isCanceled: false, taskId: +taskId },
                            1,
                          );

                          let descriptions = '';
                          if (rejectedDescriptions?.length > 0) {
                            descriptions = rejectedDescriptions[0].get('relation')[0].properties.description;

                            for (let i = 1; i < rejectedDescriptions.length; i++) {
                              if (rejectedDescriptions[i].get('relation')[0].properties.description) {
                                descriptions +=
                                  ' - ' + rejectedDescriptions[i].get('relation')[0].properties.description;
                              }
                            }
                          }

                         
                           let assig_ners = await this.findChildrensByIdAndFilters(
                              taskCurrentState[0].get('children').identity.low,
                              taskCurrentState[0].get('children').labels,
                              { isDeleted: false, isCanceled: false },
                              [Neo4jLabelEnum.USER_GROUP],
                              { isDeleted: false, isCanceled: false },
                              RelationName.WILL_ASSIGN_TO,
                              { isDeleted: false, isCanceled: false },
                              1,
                            );
                            let assigners = '';
                            if (assig_ners?.length > 0) {
                              assigners = assig_ners[0].get('children').properties.name;
                              for (let i = 1; i < assig_ners[i]; i++) {
                                assigners += ',' + assig_ners[i].get('children').properties.name;
                              }
                            }

                          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                     const body = {
                              transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                              task: +taskId,
                              ...(language == 'en' && { state: stName + ' (process will be renewed)' }),
                              ...(language == 'tr' && { state: stName + ' (süreç yenilenecek)' }),
                              date: otherServiceCurrentDateTimeAsUTC.toString(),
                              groups: assigners,
                              user: '',
                              activityName: 'Request State',
                              ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                            };
                        if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                            const bodyYys = {
                              // Id: otherSystemNode.id,
                              Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                              RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                              State: stName,
                              StatusDate: '',
                              Status_Desc: descriptions,
                              transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                            };
                            const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                            console.log(res);
                          }
                          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                           
                           
                            await this.kafkaService.producerSendMessage(
                              WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                              JSON.stringify(body),
                            );
                          }
                          if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                            await this.kafkaService.producerSendMessage(
                              WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                              JSON.stringify({
                                woId: taskId,
                                ...(language == 'en' && { woStatus: stName + ' (process will be renewed)' }),
                                ...(language == 'tr' && { woStatus: stName + ' (süreç yenilenecek)' }),
                              }),
                            );
                             await this.kafkaService.producerSendMessage(
                              WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                              JSON.stringify(body),
                            );
                          }
                   }


                          // STATE CHANGE OR APPROVAL NOTIFICATION  reject edildi bir state e gitti*
                          // const data = new IdentifierLabelDto();
                          // data.identifier = taskId;
                          // data.identifier_target = stId;
                          // data.identifier_target_target = selectedUserGroupId;
                          // await this.sendTaskStateChangeNodification(header, data);

                          //reject edildi ama our
                          //==================  SLA      ==================
                          // const currentSla = await this.taskOGMService.slaProcesses(
                          //   header,
                          //   taskId,
                          //   taskCurrentState[0].get('children').identity.low,
                          // );
                          // if (currentSla) {
                          //   await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                          // }
                          // const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                          // if (nextSubSla) {
                          //   await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                          // }
                          
                          //==================  SLA SONU ==================
                          // iptal edildi aşağıda var 


                           //'noti' 
                            this.taskOGMService.dispatchTaskNotifications({
                            taskId: taskId,
                            topic: NotificationTopic.TASK_STATE_CHANGED,
                            language,
                            header
                          }).catch(error => {
                            this.logger.error('Failed to dispatch task creation notification:', error);
                          }); 



                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            +taskId,
                            [Neo4jLabelEnum.TASK],
                            { isDeleted: false, isCanceled: false },
                            +stId,
                            [Neo4jLabelEnum.STATE],
                            { isDeleted: false, isCanceled: false },
                            RelationName.CURRENT_STATE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +taskId,
                              hasDone: true,
                              endDate: currentDateTimeAsUTC,
                              hasApproved: true,
                              hasRejected: true,
                              approvedDate: currentDateTimeAsUTC,
                              userStartDate: currentDateTimeAsUTC,
                              startDate: currentDateTimeAsUTC,
                              userEndDate: currentDateTimeAsUTC,
                              hasAssignedToUser: true,
                              selectedState: +stId1,
                              valid:true,
                               readedForExtendedTimeReCalculate: false,
                              key:generateUuid()
                            },
                            RelationDirection.RIGHT,
                          );
                           await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 


                          //BERKAY (material donestates altındki state e reject edilirse)
                          if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                            const rejectedDescriptions = await this.neo4jService.findChildrensByIdAndFilters(
                              taskCurrentState[0].get('children').identity.low,
                              taskCurrentState[0].get('children').labels,
                              { isDeleted: false, isCanceled: false },
                              [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                              { isDeleted: false, isCanceled: false },
                              RelationName.REJECTEDBY,
                              { isDeleted: false, isCanceled: false, taskId: +taskId },
                              1,
                            );
                            const descriptions = [];
                            if (rejectedDescriptions?.length > 0) {
                              for (let i = 0; i < rejectedDescriptions.length; i++) {
                                if (rejectedDescriptions[i].get('relation')[0].properties.description) {
                                  descriptions.push(rejectedDescriptions[i].get('relation')[0].properties.description);
                                }
                              }
                            }
                            const users = [];
                            const requestedMaterial = await this.neo4jService.findChildrensByIdAndFilters(
                              +taskId,
                              [Neo4jLabelEnum.TASK],
                              { isDeleted: false, isCanceled: false },
                              [Neo4jLabelEnum.SPARE],
                              { isDeleted: false, isCanceled: false },
                              RelationName.REQUESTEDSPAREOF,
                              { isDeleted: false, isCanceled: false },
                              1,
                            );
                            if (requestedMaterial?.length > 0) {
                              const user = await this.neo4jService.findChildrensByIdAndFilters(
                                requestedMaterial[0].get('children').identity.low,
                                requestedMaterial[0].get('children').labels,
                                { isDeleted: false, isCanceled: false },
                                [Neo4jLabelEnum.USER],
                                { isDeleted: false, isCanceled: false },
                                RelationName.SPARE_ADDER_FOR_REQUEST,
                                { isDeleted: false, isCanceled: false },
                                1,
                              );
                              if (user?.length > 0) {
                                users.push(user[0].get('children').properties.referenceId);
                              }
                            }

                            const requestedMaterialResource = await this.neo4jService.findChildrensByIdAndFilters(
                              +taskId,
                              [Neo4jLabelEnum.TASK],
                              { isDeleted: false, isCanceled: false },
                              [Neo4jLabelEnum.RESOURCE],
                              { isDeleted: false, isCanceled: false },
                              RelationName.REQUESTEDRESOURCESOF,
                              { isDeleted: false, isCanceled: false },
                              1,
                            );
                            if (requestedMaterialResource?.length > 0) {
                              const userRes = await this.neo4jService.findChildrensByIdAndFilters(
                                requestedMaterialResource[0].get('children').identity.low,
                                requestedMaterialResource[0].get('children').labels,
                                { isDeleted: false, isCanceled: false },
                                [Neo4jLabelEnum.USER],
                                { isDeleted: false, isCanceled: false },
                                RelationName.RESOURCE_ADDER_FOR_REQUEST,
                                { isDeleted: false, isCanceled: false },
                                1,
                              );
                              if (userRes?.length > 0) {
                                users.push(userRes[0].get('children').properties.referenceId);
                              }
                            }

                            let usersUnique = new Set(users);

                            const resultObject = {
                              taskName: taskTemplate[0].get('parent').properties.name,
                              users: usersUnique,
                              currentUser: user.id,
                              language,
                              authorization,
                              //reason: descriptions
                            };
                            //BERKAY (malzeme yoksa)
                            await this.kafkaService.producerSendMessage(
                              'sendNotificationWhenMaterialRequestRejected',
                              JSON.stringify(resultObject),
                            );

                            //Delivered edilen spare ve resorucelarını rezervlerini workorder-task'da task-spare, task-resource ve asset'de,
                            // warehose da  ilişkilerinden kadır has approvedları true yap

                            await this.materialTaskReserveCancel(taskId, header);

                            //WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
                          }
                          const taskLabels = await this.neo4jService.findByIdAndFilters(
                            +taskId,
                            [Neo4jLabelEnum.TASK],
                            { isDeleted: false, isCanceled: false },
                            [],
                          );

                          const rejectedDescriptions = await this.neo4jService.findChildrensByIdAndFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                            { isDeleted: false, isCanceled: false },
                            RelationName.REJECTEDBY,
                            { isDeleted: false, isCanceled: false, taskId: +taskId },
                            1,
                          );

                          let descriptions = '';
                          if (rejectedDescriptions?.length > 0) {
                            descriptions = rejectedDescriptions[0].get('relation')[0].properties.description;

                            for (let i = 1; i < rejectedDescriptions.length; i++) {
                              if (rejectedDescriptions[i].get('relation')[0].properties.description) {
                                descriptions +=
                                  ' - ' + rejectedDescriptions[i].get('relation')[0].properties.description;
                              }
                            }
                          }

                          let assig_ners = await this.findChildrensByIdAndFilters(
                              taskCurrentState[0].get('children').identity.low,
                              taskCurrentState[0].get('children').labels,
                              { isDeleted: false, isCanceled: false },
                              [Neo4jLabelEnum.USER_GROUP],
                              { isDeleted: false, isCanceled: false },
                              RelationName.WILL_ASSIGN_TO,
                              { isDeleted: false, isCanceled: false },
                              1,
                            );
                            let assigners = '';
                            if (assig_ners?.length > 0) {
                              assigners = assig_ners[0].get('children').properties.name;
                              for (let i = 1; i < assig_ners[i]; i++) {
                                assigners += ',' + assig_ners[i].get('children').properties.name;
                              }
                            }
                               if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                          const body = {
                              transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                              task: +taskId,
                              ...(language == 'en' && { state: stName + ' (rejected)' }),
                              ...(language == 'tr' && { state: stName + ' (iptal)' }),
                              date: otherServiceCurrentDateTimeAsUTC.toString(),
                              groups: assigners,
                              user: '',
                              activityName: 'Request State',
                              ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                            };

                        
                          if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                            const bodyYys = {
                              // Id: otherSystemNode.id,
                              Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                              RequestStatus: RequestStatusEnum.REQUEST_STATUS4,
                              State: stName,
                              StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                              Status_Desc: descriptions,
                              transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                                  rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                            };
                            const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                            console.log(res);
                          }
                          if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                            

                           
                            await this.kafkaService.producerSendMessage(
                              WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                              JSON.stringify(body),
                            );
                          }
                          if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                            await this.kafkaService.producerSendMessage(
                              WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                              JSON.stringify({
                                woId: taskId,
                                ...(language == 'en' && { woStatus: stName + ' (rejected)' }),
                                ...(language == 'tr' && { woStatus: stName + ' (iptal)' }),
                              }),
                            );
                              await this.kafkaService.producerSendMessage(
                              WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                              JSON.stringify(body),
                            );
                          }    
                   }

                          //==================  SLA      ==================
                          // const currentSla = await this.taskOGMService.slaProcesses(
                          //   header,
                          //   taskId,
                          //   taskCurrentState[0].get('children').identity.low,
                          // );
                          // if (currentSla) {
                          //   await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                          // }
                          // const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                          // if (nextSubSla) {
                          //   await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                          //   await this.taskOGMService.slaProcesses(header, taskId, stId);
                          // }
                          //==================  SLA SONU ==================
                          //iptal edildi aşağıda var

                            await this.taskGeneralModel.update({
                              where: {id: +taskId},
                              update: {
                                finished:true,
                                rejected:true,
                                updatedAt: currentDateTimeAsUTC
                              } 
                            });

                          // STATE CHANGE OR APPROVAL NOTIFICATION  reject edildi ve bitti
                          //REQUEST BY notification

                          //REAL REJECT NOTIFICATION
                          // await this.sendRejectTaskNodification(
                          //   taskId,
                          //   taskCurrentState?.[0]?.get('children')?.identity?.low?.toString(),
                          //   header,
                          // );

                           //'noti' 
                            this.taskOGMService.dispatchTaskNotifications({
                            taskId: taskId,
                            topic: NotificationTopic.TASK_REJECTED,
                            language,
                            header
                          }).catch(error => {
                            this.logger.error('Failed to dispatch task creation notification:', error);
                          }); 
                        }

                        RelationName.ASSIGNEDTO
                        const isRelationExist = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.STATE],
                          { isDeleted: false, isCanceled: false },
                          RelationName.TASK_NEXT_STATE,
                          { isDeleted: false, isCanceled: false, taskId: +taskId },
                          1,
                          stId,
                        );
                        const isRelationExistWithAnyOtherState = await this.stateModel.find({
                where: {
                  id: taskCurrentState[0].get('children').identity.low,
                  isDeleted: false,
                  isCanceled: false},
                  selectionSet: `{
                    taskNextStateStatesConnection (where: {
                      node: {NOT: {id: ${+stId}}, isDeleted: false, isCanceled: false},
                      edge: { isDeleted: false, isCanceled: false}
                    }) {
                       edges {
                         node {
                           id
                         }
                       }
                    }
                  
                  }`
                });
                if (isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.length > 0) {
                  for(let i in isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges) {
                    const oldTaskNextState = isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges[i];
                    await this.stateModel.update({
                       where: {
                         id: taskCurrentState[0].get('children').identity.low,
                         isDeleted: false,
                         isCanceled: false
                       },
                       update: {
                          nextStateStates: isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.map((taskNextState) => {
                           return  {where: {
                             node: {id: taskNextState.node.id, isCanceled:false, isDeleted:false},
                             edge: { isDeleted: false, isCanceled: false}
                           },
                           update: {
                             edge: { isDeleted: true }
                           }
                         }
                        })
                       }
                    })
                  }
                }
                        if (isRelationExist?.length == 0) {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            +stId,
                            [Neo4jLabelEnum.STATE],
                            { isDeleted: false, isCanceled: false },
                            RelationName.TASK_NEXT_STATE,
                            { isDeleted: false, isCanceled: false, taskId: +taskId },
                            RelationDirection.RIGHT,
                          );
                        }
                        if (taskTemplate[0].get('children').properties.code == 'Fault001') {
                          const assignedUser = await this.neo4jService.findChildrensByIdAndFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                            { isDeleted: false, isCanceled: false },
                            RelationName.ASSIGNEDTO,
                            { isDeleted: false, isCanceled: false, hasDone: false },
                            1,
                          );

                          const rejectedBy = await this.neo4jService.findChildrensByIdAndFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                            { isDeleted: false, isCanceled: false },
                            RelationName.REJECTEDBY,
                            { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId },
                            1,
                          );

                          const users = [];
                          if (assignedUser?.length > 0) {
                            users.push(assignedUser[0].get('children').properties.referenceId);
                          }

                          const resultObject = {
                            taskName: taskTemplate[0].get('parent').properties.name,
                            stateName: taskCurrentState[0].get('children').properties.name,
                            users: users,
                            currentUser: user.id,
                            language,
                            authorization,
                            rejectDescription: rejectedBy[0].get('relation')[0].properties.description,
                            ...(!!rejectedBy[0].get('relation')[0].properties.description && {
                              response: rejectedBy[0].get('relation')[0].properties.description,
                            }),
                          };
                          //BERKAY  (FAulTask için)
                          await this.kafkaService.producerSendMessage(
                            'sendNotificationWhenTaskHadRejected',
                            JSON.stringify(resultObject),
                          );
                        }
                        //state değişikliğinde
                        if (taskCurrentStateUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            taskCurrentStateUser[0].get('children').identity.low,
                            [Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false },
                            RelationName.ASSIGNEDTO,
                            { isDeleted: false, isCanceled: false, taskId: +taskId },
                            { hasDone: true },
                          );
                        }
                        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          currentUserVirtualNode[0].get('children').identity.low,
                          currentUserVirtualNode[0].get('children').labels,
                          // taskCurrentStateUser[0].get('children').identity.low,
                          // [Neo4jLabelEnum.USER],
                          { isDeleted: false, isCanceled: false },
                          RelationName.REJECTEDBY,
                          { isDeleted: false, isCanceled: false, taskId: +taskId },
                          { hasDone: true },
                        );

                        await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          currentUserVirtualNode[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.APPROVEDBY,
                          { isDeleted: false, isCanceled: false, taskId: +taskId },
                          { hasDone: true },
                        );

                        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          groupsOfCurrentUser[i].get('parent').identity.low,
                          groupsOfCurrentUser[i].get('parent').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.REJECTEDBY,
                          { isDeleted: false, isCanceled: false, taskId: +taskId },
                          { hasDone: true },
                        );

                        await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                          taskCurrentState[0].get('children').identity.low,
                          taskCurrentState[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          groupsOfCurrentUser[i].get('parent').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.APPROVEDBY,
                          { isDeleted: false, isCanceled: false, taskId: +taskId },
                          { hasDone: true },
                        );

                        //Task updatedAt update
                        await this.neo4jService.updateByIdAndFilter(
                          +taskId,
                          [Neo4jLabelEnum.TASK],
                          { isDeleted: false, isCanceled: false },
                          [],
                          { updatedAt: currentDateTimeAsUTC },
                        );
                        //return 'state rejected';

                        //Burada yys den gelen issue task reject olunca;

                        // if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                        //   const body = {
                        //     Id: otherSystemNode.id,
                        //     RequestStatus: RequestStatusEnum.REQUEST_STATUS4,
                        //     State: stName,
                        //     StatusDate: currentDateTimeAsUTC,
                        //     Status_Desc: descriptions,
                        //     transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        //   };
                        //   const res = await this.httpService.post(otherSystemUpdateUrl, body, { authorization });
                        //   console.log(res);
                        // }

                        //şeklide yys tarafına aşağıdaki loglama için gönderilen tyopicden başka yys tarafını güncelleyen istek atılmamış (?????)

              
                   let assig_ners = await this.findChildrensByIdAndFilters(
                            taskCurrentState[0].get('children').identity.low,
                            taskCurrentState[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            [Neo4jLabelEnum.USER_GROUP],
                            { isDeleted: false, isCanceled: false },
                            RelationName.WILL_ASSIGN_TO,
                            { isDeleted: false, isCanceled: false },
                            1,
                          );
                          let assigners = '';
                          if (assig_ners?.length > 0) {
                            assigners = assig_ners[0].get('children').properties.name;
                            for (let i = 1; i < assig_ners[i]; i++) {
                              assigners += ',' + assig_ners[i].get('children').properties.name;
                            }
                          }


                  if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                       const body = {
                            transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                            task: +taskId,
                            state: stName,
                            date: otherServiceCurrentDateTimeAsUTC.toString(),
                            groups: assigners,
                            user: '',
                            activityName: 'Request State',
                            ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                          };

                        if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                          await this.kafkaService.producerSendMessage(
                            WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                            JSON.stringify(body),
                          );
                        }
                        if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                            await this.kafkaService.producerSendMessage(
                            WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                            JSON.stringify(body),
                          );
                        }
                   }


                       

                        //==================  SLA      ==================
                        const currentSla = await this.taskOGMService.slaProcesses(
                          header,
                          taskId,
                          taskCurrentState[0].get('children').identity.low,
                        );
                        if (currentSla) {
                          await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                        }
                        const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                        if (nextSubSla) {
                          await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                          if (parentState?.length > 0) {
                             await this.taskOGMService.slaProcesses(header, taskId, stId);
                          }
                        }



                        


                        //==================  SLA SONU ==================
                        // yukarıda,  reject türüne göre notification gönderildi

                        //  //'noti' 
                        //   this.taskOGMService.dispatchTaskNotifications({
                        //   taskId: taskId,
                        //   topic: NotificationTopic.TASK_REJECTED,
                        //   language,
                        //   header
                        // }).catch(error => {
                        //   this.logger.error('Failed to dispatch task creation notification:', error);
                        // }); 
                        return 'our';
                      }
                    }

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      taskCurrentState[0].get('children').identity.low,
                      taskCurrentState[0].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      currentUserVirtualNode[0].get('children').identity.low,
                      currentUserVirtualNode[0].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      RelationName.APPROVEDBY,
                      {
                        isDeleted: false,
                        isCanceled: false,
                        taskId: +taskId,
                        groupId: canApproveGroupIds[j],
                        hasDone: false,
                         approvedDate: currentDateTimeAsUTC
                      },
                      RelationDirection.RIGHT,
                    );

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      taskCurrentState[0].get('children').identity.low,
                      taskCurrentState[0].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      groupsOfCurrentUser[i].get('parent').identity.low,
                      groupsOfCurrentUser[i].get('parent').labels,
                      { isDeleted: false, isCanceled: false },
                      RelationName.APPROVEDBY,
                      { isDeleted: false, isCanceled: false, taskId: +taskId, hasDone: false, approvedDate: currentDateTimeAsUTC },
                      RelationDirection.RIGHT,
                    );
                    groupOfCurrentUserId = groupsOfCurrentUser[i].get('parent').identity.low;
                    groupOfCurrentUserLabel = groupsOfCurrentUser[i].get('parent').labels;
                    j = canApproveGroupIds.length;
                    i = groupsOfCurrentUser.length;
                    isApprowed = true;
                  }
                }
              }
            }
          } else {
            throw new HttpException('Yetkisiz kullanıcı', HttpStatus.BAD_REQUEST);
          }

          if (isApprowed) {
            const approvers = [];
            const willApprovedByMandatory = await this.neo4jService.findChildrensByIdAndFilters(
              taskCurrentState[0].get('children').identity.low,
              taskCurrentState[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              RelationName.WILL_APPROVE_BY,
              {
                isDeleted: false,
                isCanceled: false,
                signIsRequired: true,
                stateId: taskCurrentState[0].get('children').identity.low,
                nextStateId: +stId,
              },
              1,
            );

            if (willApprovedByMandatory?.length > 0) {
              for (let i = 0; i < willApprovedByMandatory.length; i++) {
                approvers.push(willApprovedByMandatory[i].get('children'));
              }
            } else {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CURRENT_STATE,
                { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false, selectedState: +stId1 },
                {
                  hasApproved: true,
                  approvedDate: currentDateTimeAsUTC,
                  endDate: currentDateTimeAsUTC,
                },
              );
               await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

              if (!selectedUserGroupId) {
                selectedUserGroupId =
                  taskCurrentState?.[0]?.get('relation')?.[0]?.properties?.selectedNextStatesGroupId;
              }
              let nextStateGroups;
              if (selectedUserGroupId) {
                nextStateGroups = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_ASSIGN_TO,
                { isDeleted: false, isCanceled: false },
                1,
                selectedUserGroupId,
              );
              }
              else {
                nextStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_ASSIGN_TO,
                { isDeleted: false, isCanceled: false },
                1
              );
              }

              const nextStateApproverGroups = await this.neo4jService.findChildrensByIdAndFilters(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                { isDeleted: false, isCanceled: false },
                1,
              );
              let isEndedState = false;
              if (hasNextState && stId) {
                if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.CURRENT_STATE,
                    {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      startDate: currentDateTimeAsUTC,
                      userStartDate: currentDateTimeAsUTC,
                      hasAssignedToUser: true,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stId1,
                      valid:true,
                       readedForExtendedTimeReCalculate: false,
                      key:generateUuid()
                    },
                    RelationDirection.RIGHT,
                  );
                   await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                  isEndedState = true;
                } else {
                  if (nextStateGroups?.length > 0) {
                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +taskId,
                      [Neo4jLabelEnum.TASK],
                      { isDeleted: false, isCanceled: false },
                      +stId,
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.CURRENT_STATE,
                      {
                        isDeleted: false,
                        isCanceled: false,
                        taskId: +taskId,
                        hasDone: false,
                        hasAssignedToUser: false,
                        startDate: currentDateTimeAsUTC,
                        valid:true,
                         readedForExtendedTimeReCalculate: false,
                        key:generateUuid(),
                        ...(selectedUserGroupId && {selectedUserGroupId: +selectedUserGroupId}),
                          ...(selectedUserGroupId && {isGroupSelected: true}),

                      },
                      RelationDirection.RIGHT,
                    );
                    await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 
                  } else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length > 0) {

                    const nextNextStates = await this.neo4jService.findChildrensByIdAndFilters(
                      +stId,
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.NEXT_STATE,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +taskId,
                      [Neo4jLabelEnum.TASK],
                      { isDeleted: false, isCanceled: false },
                      +stId,
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.CURRENT_STATE,
                      {
                        isDeleted: false,
                        isCanceled: false,
                        taskId: +taskId,
                        startDate: currentDateTimeAsUTC,
                        valid:true,
                        key:generateUuid(),
                         readedForExtendedTimeReCalculate: false,
                        ...(nextNextStates?.length == 1 && {hasAssignedToUser: true}),
                        ...(nextNextStates?.length == 1 && {hasDone: true}),
                        ...(nextNextStates?.length == 1 && {userStartDate: currentDateTimeAsUTC}),
                        ...(nextNextStates?.length == 1 && {userEndDate: currentDateTimeAsUTC}),
                        ...(nextNextStates?.length == 1 && {hasApproved: false}),

                        ...(nextNextStates?.length > 1 && {hasAssignedToUser: false}),
                        ...(nextNextStates?.length > 1 && {hasDone: false}),

                        selectedState: +stId1,

                      },
                      RelationDirection.RIGHT,
                    );
                     await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 



                  }
                }

                const isRelationExist = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.TASK_NEXT_STATE,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  1,
                  stId,
                );
                const isRelationExistWithAnyOtherState = await this.stateModel.find({
                where: {
                  id: taskCurrentState[0].get('children').identity.low,
                  isDeleted: false,
                  isCanceled: false},
                  selectionSet: `{
                    taskNextStateStatesConnection (where: {
                      node: {NOT: {id: ${+stId}}, isDeleted: false, isCanceled: false},
                      edge: { isDeleted: false, isCanceled: false}
                    }) {
                       edges {
                         node {
                           id
                         }
                       }
                    }
                  
                  }`
                });
                if (isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.length > 0) {
                  for(let i in isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges) {
                    const oldTaskNextState = isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges[i];
                    await this.stateModel.update({
                       where: {
                         id: taskCurrentState[0].get('children').identity.low,
                         isDeleted: false,
                         isCanceled: false
                       },
                       update: {
                          nextStateStates: isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.map((taskNextState) => {
                           return  {where: {
                             node: {id: taskNextState.node.id, isCanceled:false, isDeleted:false},
                             edge: { isDeleted: false, isCanceled: false}
                           },
                           update: {
                             edge: { isDeleted: true }
                           }
                         }
                        })
                       }
                    })
                  }
                }
                if (isRelationExist?.length == 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.TASK_NEXT_STATE,
                    { isDeleted: false, isCanceled: false, taskId: +taskId },
                    RelationDirection.RIGHT,
                  );
                }
              }

              if (!hasNextState || (nextStateGroups?.length == 0 && nextStateApproverGroups?.length > 0)) {
                // Material task delivered spare kullanıcıya eklenmesi / fault task used spare kullanıcıdan düşülmesi

                if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                  await this.materialTaskWareHouseAndUserInventoryProcesses(taskId, header);
                } else if (
                  taskTemplate[0].get('children').properties.code == 'Fault001' ||
                  taskTemplate[0].get('children').properties.code == 'AdditionalSupport001'
                ) {
                  await this.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
                }
              }

              //state değişikliğinde
              if (taskCurrentStateUser?.length > 0) {
                await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  taskCurrentStateUser[0].get('children').identity.low,
                  [Neo4jLabelEnum.USER],
                  { isDeleted: false, isCanceled: false },
                  RelationName.ASSIGNEDTO,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  { hasDone: true },
                );
              }
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                currentUserVirtualNode[0].get('children').identity.low,
                currentUserVirtualNode[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                currentUserVirtualNode[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                groupOfCurrentUserId,
                groupOfCurrentUserLabel,
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                groupOfCurrentUserLabel,
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              //Task updatedAt update
              await this.neo4jService.updateByIdAndFilter(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
                {
                  updatedAt: currentDateTimeAsUTC,
                },
              );
              //return 'state changed';

              let users = [];

              if (nextStateGroups?.length > 0) {
                for (let i = 0; i < nextStateGroups.length; i++) {
                  const nexStateUsers = await this.neo4jService.findChildrensByIdAndFilters(
                    nextStateGroups[i].get('children').identity.low,
                    nextStateGroups[i].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER],
                    { isDeleted: false, isCanceled: false },
                    RelationName.HAS_MEMBER,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (nexStateUsers?.length > 0) {
                    for (let j = 0; j < nexStateUsers.length; j++) {
                      users.push(nexStateUsers[j].get('children').properties.referenceId);
                    }
                  }
                }
              }
              users = [...new Set(users)];
              const resultObject = {
                taskName: taskCurrentState[0]?.get('parent').properties.name,
                stateName: nextStateGroups[0]?.get('parent').properties.name,
                users: users,
                currentUser: userId,
                language,
                authorization,
              };

              await this.kafkaService.producerSendMessage(
                'sendNotificationWhenTaskStateChanged',
                JSON.stringify(resultObject),
              );
              // users arrayindeki kullanıcılara BİLDİRİM yollanacak

              if (!hasNextState) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );

                 
                 
                //  let usr_name = await this.getUserInfo(
                //     taskCurrentStateUser[0].get('children').properties.referenceId,
                //     header,
                //   );    //Düzeltme9

                 if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                     let usr_name = await this.getUserInfo(
                    taskCurrentStateUser[0].get('children').properties.referenceId,
                    header,
                  );    //Düzeltme9

                  const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    state: stName,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: '',
                    user: usr_name,
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                 if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                    State: stName,
                    StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                  

                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({ woId: taskId, woStatus: stName }),
                  );
                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }   

                   } 

                //==================  SLA      ==================
                const currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                );
                if (currentSla) {
                  await this.taskOGMService.setSubSlaEndDate(
                    header,
                    taskId,
                    taskCurrentState[0].get('children').identity.low,
                    currentSla,
                  );
        
                }

                //==================  SLA SONU ==================
                if (isThereSla) {
                   await this.finishedTaskSlaCalculation(header, taskId);
                }

                // await this.sendCloseTaskNodification(
                //   taskId,
                //   taskCurrentState[0].get('children').identity.low.toString(),
                //   header,
                // );

                //   //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_CLOSED,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // });

                 await this.taskGeneralModel.update({
                  where: { id: +taskId },
                  update: {
                    finished: true,
                    updatedAt: currentDateTimeAsUTC
                  }
                });
                 await this.setCompletedByRelationToTask(header, taskId); 
                return 'end';
              } else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );

               
                //  let usr_name = await this.getUserInfo(
                //     taskCurrentStateUser[0].get('children').properties.referenceId,
                //     header,
                //   ); //Düzeltme10

                 if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                  let usr_name = await this.getUserInfo(
                    taskCurrentStateUser[0].get('children').properties.referenceId,
                    header,
                  ); //Düzeltme10

                  const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    state: stName,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: '',
                    user: usr_name,
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                   if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                    State: stName,
                    StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 
                  
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                 
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({ woId: taskId, woStatus: stName }),
                  );
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }
            }

               
                //==================  SLA      ==================
                const currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                );
                if (currentSla) {
                  await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                   
                }
                const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                if (nextSubSla) {
                  await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                  if (isEndedState) {
                    await this.taskOGMService.slaProcesses(header, taskId, stId);
                 
                  }
                }
                //==================  SLA SONU ==================

                if (isThereSla) {
                   await this.finishedTaskSlaCalculation(header, taskId);
                }

                // await this.sendCloseTaskNodification(taskId, stId, header);
                  //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_CLOSED,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // });

                 await this.taskGeneralModel.update({
                  where: { id: +taskId },
                  update: {
                    finished: true,
                    updatedAt: currentDateTimeAsUTC
                  }
                });
                 await this.setCompletedByRelationToTask(header, taskId); 
                return 'end';
              } else if (nextStateGroups?.length > 0) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );

              
                 let assig_ners = await this.findChildrensByIdAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_ASSIGN_TO,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  let assigners = '';
                  if (assig_ners?.length > 0) {
                    assigners = assig_ners[0].get('children').properties.name;
                    for (let i = 1; i < assig_ners[i]; i++) {
                      assigners += ',' + assig_ners[i].get('children').properties.name;
                    }
                  }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                    const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    state: stName,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: assigners,
                    user: '',
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                    State: stName,
                    StatusDate: '',
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 
                  
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({ woId: taskId, woStatus: stName }),
                  );

                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }

              }


                //==================  SLA      ==================
                const currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                );
                if (currentSla) {
                  await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                }
                const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                if (nextSubSla) {
                  await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                }
                //==================  SLA SONU ==================

                // STATE CHANGE OR APPROVAL NOTIFICATION
                // const data = new IdentifierLabelDto();
                // data.identifier = taskId;
                // data.identifier_target = stId;
                // data.identifier_target_target = selectedUserGroupId;
                // await this.sendTaskStateChangeNodification(header, data);
                 //'noti' 
                  this.taskOGMService.dispatchTaskNotifications({
                  taskId: taskId,
                  topic: NotificationTopic.TASK_STATE_CHANGED,
                  language,
                  header
                }).catch(error => {
                  this.logger.error('Failed to dispatch task creation notification:', error);
                }); 
                
                return 'our';
              } else if (nextStateApproverGroups?.length > 0) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );


                 
                  let taskName = taskTemplate[0].get('parent').properties.name;

                  let appro_vers = await this.findChildrensByIdAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_APPROVE_BY,
                    { isDeleted: false, isCanceled: false, nextStateId: stId1 },
                    1,
                  );
                  let approvers = '';
                  if (appro_vers?.length > 0) {
                    approvers = appro_vers[0].get('children').properties.name;
                    for (let i = 1; i < appro_vers[i]; i++) {
                      approvers += ',' + appro_vers[i].get('children').properties.name;
                    }
                  }

                 if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                        const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    activityName: 'Request State',
                    task: +taskId,

                    ...(language == 'en' && { state: stName + ' (after approving)' }),
                    ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: approvers,
                    user: '',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                    State: taskCurrentState[0].get('children').name,
                    StatusDate: '',
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
                  console.log(res);
                }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 

                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({
                      woId: taskId,
                      ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                      ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                    }),
                  );
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );

                }

                   }


                // STATE CHANGE OR APPROVAL NOTIFICATION
                // const data = new IdentifierLabelDto();
                // data.identifier = taskId;
                // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
                // data.boolean1 = true;
                // data.identifier_target_target = selectedUserGroupId;
                // await this.sendTaskStateChangeNodification(header, data);

                //  if(stId && stId  != '')  {
                //   await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId}`);
                //   }   
                //   else {
                //     await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId1}`);
                //   }

                 //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_IN_APPROVE,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // }); 

                return 'pending';
              }
            }

            //Daha paralel imza var....
            const canApproveGroupIds = [];
            for (let j = 0; j < approvers.length; j++) {
              const approvedBy = await this.neo4jService.findChildrensByIdAndFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                {
                  isDeleted: false,
                  isCanceled: false,
                  taskId: +taskId,
                  groupId: approvers[j].identity.low,
                  hasDone: false,
                },
                1,
              );
              if (approvedBy?.length == 0) {
                canApproveGroupIds.push(approvers[j].identity.low);
              }
            }
            if (canApproveGroupIds.length == 0) {
              // change state
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CURRENT_STATE,
                { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false },
                {
                  hasApproved: true,
                  approvedDate: currentDateTimeAsUTC,
                  endDate: currentDateTimeAsUTC,
                  selectedState: +stId1, //SELECTEDSTATE
                },
              );
               await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

              let nextStateGroups;
              if (selectedUserGroupId) {
                nextStateGroups = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_ASSIGN_TO,
                { isDeleted: false, isCanceled: false },
                1,
                selectedUserGroupId,
              );
              }
              else {
                nextStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_ASSIGN_TO,
                { isDeleted: false, isCanceled: false },
                1
              );
              }

              const nextStateApproverGroups = await this.neo4jService.findChildrensByIdAndFilters(
                +stId,
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false },
                RelationName.WILL_APPROVE_BY,
                { isDeleted: false, isCanceled: false },
                1,
              );
              let isEndedState = false;
              if (hasNextState && stId) {
                if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.CURRENT_STATE,
                    {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      startDate: currentDateTimeAsUTC,
                      userStartDate: currentDateTimeAsUTC,
                      hasAssignedToUser: true,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stId1,
                      valid:true,
                       readedForExtendedTimeReCalculate: false,
                      key:generateUuid()
                    },
                    RelationDirection.RIGHT,
                  );
                   await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                  let isEndedState = true;
                } else {
                  if (nextStateGroups?.length > 0) {
                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +taskId,
                      [Neo4jLabelEnum.TASK],
                      { isDeleted: false, isCanceled: false },
                      +stId,
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.CURRENT_STATE,
                      {
                        isDeleted: false,
                        isCanceled: false,
                        taskId: +taskId,
                        hasDone: false,
                        hasAssignedToUser: false,
                        startDate: currentDateTimeAsUTC,
                        valid:true,
                         readedForExtendedTimeReCalculate: false,
                        key:generateUuid(),
                        ...(selectedUserGroupId && {selectedUserGroupId: +selectedUserGroupId}),
                        ...(selectedUserGroupId && {isGroupSelected: true})

                      },
                      RelationDirection.RIGHT,
                    );
                     await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                  } else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length > 0) {
                    const nextNextStates = await this.neo4jService.findChildrensByIdAndFilters(
                      +stId,
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.NEXT_STATE,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +taskId,
                      [Neo4jLabelEnum.TASK],
                      { isDeleted: false, isCanceled: false },
                      +stId,
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.CURRENT_STATE,
                      {
                        isDeleted: false,
                        isCanceled: false,
                        taskId: +taskId,
                        startDate: currentDateTimeAsUTC,
                        valid:true,
                         readedForExtendedTimeReCalculate: false,
                        key:generateUuid(),
                        ...(nextNextStates?.length == 1 && {hasAssignedToUser: true}),
                        ...(nextNextStates?.length == 1 && {hasDone: true}),
                        ...(nextNextStates?.length == 1 && {userStartDate: currentDateTimeAsUTC}),
                        ...(nextNextStates?.length == 1 && {userEndDate: currentDateTimeAsUTC}),
                        ...(nextNextStates?.length == 1 && {hasApproved: false}),

                        ...(nextNextStates?.length > 1 && {hasAssignedToUser: false}),
                        ...(nextNextStates?.length > 1 && {hasDone: false}),

                        selectedState: +stId1,

                      },
                      RelationDirection.RIGHT,
                    );
                     await this.taskGeneralModel.update({
                          where: { id: +taskId, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 


                  }
                }

                const isRelationExist = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.TASK_NEXT_STATE,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  1,
                  stId,
                );
                const isRelationExistWithAnyOtherState = await this.stateModel.find({
                where: {
                  id: taskCurrentState[0].get('children').identity.low,
                  isDeleted: false,
                  isCanceled: false},
                  selectionSet: `{
                    taskNextStateStatesConnection (where: {
                      node: {NOT: {id: ${+stId}}, isDeleted: false, isCanceled: false},
                      edge: { isDeleted: false, isCanceled: false}
                    }) {
                       edges {
                         node {
                           id
                         }
                       }
                    }
                  
                  }`
                });
                if (isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.length > 0) {
                  for(let i in isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges) {
                    const oldTaskNextState = isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges[i];
                    await this.stateModel.update({
                       where: {
                         id: taskCurrentState[0].get('children').identity.low,
                         isDeleted: false,
                         isCanceled: false
                       },
                       update: {
                          nextStateStates: isRelationExistWithAnyOtherState?.[0]?.nextStateStatesConnection?.edges?.map((taskNextState) => {
                           return  {where: {
                             node: {id: taskNextState.node.id, isCanceled:false, isDeleted:false},
                             edge: { isDeleted: false, isCanceled: false}
                           },
                           update: {
                             edge: { isDeleted: true }
                           }
                         }
                        })
                       }
                    })
                  }
                }
                if (isRelationExist?.length == 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    +stId,
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.TASK_NEXT_STATE,
                    { isDeleted: false, isCanceled: false, taskId: +taskId },
                    RelationDirection.RIGHT,
                  );
                }
              }

              if (!hasNextState || (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0)) {
                // Material task delivered spare kullanıcıya eklenmesi / fault task used spare kullanıcıdan düşülmesi

                if (taskTemplate[0].get('children').properties.code == 'MaterialRequest001') {
                  await this.materialTaskWareHouseAndUserInventoryProcesses(taskId, header);
                } else if (
                  taskTemplate[0].get('children').properties.code == 'Fault001' ||
                  taskTemplate[0].get('children').properties.code == 'AdditionalSupport001'
                ) {
                  await this.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
                }
              }
              //state değişikliğinde
              if (taskCurrentStateUser?.length > 0) {
                await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  taskCurrentStateUser[0].get('children').identity.low,
                  [Neo4jLabelEnum.USER],
                  { isDeleted: false, isCanceled: false },
                  RelationName.ASSIGNEDTO,
                  { isDeleted: false, isCanceled: false, taskId: +taskId },
                  { hasDone: true },
                );
              }
              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                //taskCurrentStateUser[0].get('children').identity.low,
                //[Neo4jLabelEnum.USER],
                currentUserVirtualNode[0].get('children').identity.low,
                currentUserVirtualNode[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                currentUserVirtualNode[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                // usersOfGroup[0].get('parent').identity.low,
                // usersOfGroup[0].get('parent').labels,
                groupOfCurrentUserId,
                groupOfCurrentUserLabel,
                { isDeleted: false, isCanceled: false },
                RelationName.REJECTEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                taskCurrentState[0].get('children').identity.low,
                taskCurrentState[0].get('children').labels,
                { isDeleted: false, isCanceled: false },
                groupOfCurrentUserLabel,
                { isDeleted: false, isCanceled: false },
                RelationName.APPROVEDBY,
                { isDeleted: false, isCanceled: false, taskId: +taskId },
                { hasDone: true },
              );

              //Task updatedAt update
              await this.neo4jService.updateByIdAndFilter(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
                {
                  updatedAt: currentDateTimeAsUTC,
                },
              );
              //return 'state changed';
              let users = [];
              // const nexStateGroups = await this.neo4jService.findChildrensByIdAndFilters(
              //   +stId,
              //   [Neo4jLabelEnum.STATE],
              //   { isDeleted:false, isCanceled:false },
              //   [Neo4jLabelEnum.USER_GROUP],
              //   { isDeleted:false, isCanceled:false },
              //   RelationName.WILL_ASSIGN_TO,
              //   { isDeleted:false, isCanceled:false },
              //   1,
              // );
              if (nextStateGroups?.length > 0) {
                for (let i = 0; i < nextStateGroups.length; i++) {
                  const nexStateUsers = await this.neo4jService.findChildrensByIdAndFilters(
                    nextStateGroups[i].get('children').identity.low,
                    nextStateGroups[i].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER],
                    { isDeleted: false, isCanceled: false },
                    RelationName.HAS_MEMBER,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  if (nexStateUsers?.length > 0) {
                    for (let j = 0; j < nexStateUsers.length; j++) {
                      users.push(nexStateUsers[j].get('children').properties.referenceId);
                    }
                  }
                }
              }
              users = [...new Set(users)];
              const resultObject = {
                taskName: taskCurrentState[0]?.get('parent').properties.name,
                stateName: nextStateGroups[0]?.get('parent').properties.name,
                users: users,
                currentUser: userId,
                language,
                authorization,
              };

              await this.kafkaService.producerSendMessage(
                'sendNotificationWhenTaskStateChanged',
                JSON.stringify(resultObject),
              );
              // users arrayindeki kullanıcılara BİLDİRİM yollanacak
              if (!hasNextState) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );


            
                  // let usr_name = await this.getUserInfo(
                  //   taskCurrentStateUser[0].get('children').properties.referenceId,
                  //   header,
                  // );  //Düzeltme11

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                    let usr_name = await this.getUserInfo(
                    taskCurrentStateUser[0].get('children').properties.referenceId,
                    header,
                  );  //Düzeltme11

                     const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    state: stName,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: '',
                    user: usr_name,
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                 if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                    State: stName,
                    StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
                  console.log(res);
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                
                  
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({ woId: taskId, woStatus: stName }),
                  );

                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }

                   }



                // ==================  SLA ==================
                let currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                );
                if (currentSla) {
                  await this.taskOGMService.setSubSlaEndDate(
                    header,
                    taskId,
                    taskCurrentState[0].get('children').identity.low,
                    currentSla,
                  );
                 
                }

                //==================  SLA SONU ==================
                if (isThereSla) {
                  await this.finishedTaskSlaCalculation(header, taskId);
                }
                // await this.sendCloseTaskNodification(
                //   taskId,
                //   taskCurrentState[0].get('children').identity.low.toString(),
                //   header,
                // );

                  //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_CLOSED,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // });

                 await this.taskGeneralModel.update({
                  where: { id: +taskId },
                  update: {
                    finished: true,
                    updatedAt: currentDateTimeAsUTC
                  }
                });
                 await this.setCompletedByRelationToTask(header, taskId); 
                return 'end';
              } else if (nextStateGroups?.length == 0 && nextStateApproverGroups?.length == 0) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );


                // let usr_name = await this.getUserInfo(
                //     taskCurrentStateUser[0].get('children').properties.referenceId,
                //     header,
                //   );  //Düzeltme12

               if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                          let usr_name = await this.getUserInfo(
                    taskCurrentStateUser[0].get('children').properties.referenceId,
                    header,
                  );  //Düzeltme12


                  const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    state: stName,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: '',
                    user: usr_name,
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                if (otherSystem && taskLabels[0].labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS3,
                    State: stName,
                    StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({ woId: taskId, woStatus: stName }),
                  );
                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }
              }   



                //==================  SLA      ==================
                const currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                );
                if (currentSla) {
                  await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                 
                }
                const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                if (nextSubSla) {
                  await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                  if (isEndedState) {
                    await this.taskOGMService.slaProcesses(header, taskId, stId);
               
                  }
                }
                //==================  SLA SONU ==================
               if (isThereSla) {
                   await this.finishedTaskSlaCalculation(header, taskId);
               }

                // await this.sendCloseTaskNodification(taskId, stId, header);

                  //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_CLOSED,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // });

                  await this.taskGeneralModel.update({
                  where: { id: +taskId },
                  update: {
                    finished: true,
                    updatedAt: currentDateTimeAsUTC
                  }
                });
                 await this.setCompletedByRelationToTask(header, taskId); 
                return 'end';
              } else if (nextStateGroups?.length > 0) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                )
                
              
                 let assig_ners = await this.findChildrensByIdAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_ASSIGN_TO,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  let assigners = '';
                  if (assig_ners?.length > 0) {
                    assigners = assig_ners[0].get('children').properties.name;
                    for (let i = 1; i < assig_ners[i]; i++) {
                      assigners += ',' + assig_ners[i].get('children').properties.name;
                    }
                  }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                    const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: +taskId,
                    state: stName,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: assigners,
                    user: '',
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };
               if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                    State: stName,
                    StatusDate: '',
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 

                  
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({ woId: taskId, woStatus: stName }),
                  );

                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }
              }


                //==================  SLA      ==================
                const currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  taskCurrentState[0].get('children').identity.low,
                );
                if (currentSla) {
                  await this.taskOGMService.setSubSlaEndDate(header, taskId, stId, currentSla); //stateId
                }
                const nextSubSla = await this.taskOGMService.getSubSlaOfState(header, taskId, stId);
                if (nextSubSla) {
                  await this.taskOGMService.setSubSlaStartDate(header, taskId, stId, nextSubSla);
                }
                //==================  SLA SONU ==================

                // STATE CHANGE OR APPROVAL NOTIFICATION
                // const data = new IdentifierLabelDto();
                // data.identifier = taskId;
                // data.identifier_target = stId;
                // data.identifier_target_target = selectedUserGroupId;
                // await this.sendTaskStateChangeNodification(header, data);

                 //'noti' 
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_STATE_CHANGED,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // });

                return 'our';
              } else if (nextStateApproverGroups?.length > 0) {
                const taskLabels = await this.neo4jService.findByIdAndFilters(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                );

                
                 let taskName = taskTemplate[0].get('parent').properties.name;

                  let appro_vers = await this.findChildrensByIdAndFilters(
                    taskCurrentState[0].get('children').identity.low,
                    taskCurrentState[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_APPROVE_BY,
                    { isDeleted: false, isCanceled: false, nextStateId: stId1 },
                    1,
                  );
                  let approvers = '';
                  if (appro_vers?.length > 0) {
                    approvers = appro_vers[0].get('children').properties.name;
                    for (let i = 1; i < appro_vers[i]; i++) {
                      approvers += ',' + appro_vers[i].get('children').properties.name;
                    }
                  }

               if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                        const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    activityName: 'Request State',
                    task: +taskId,

                    ...(language == 'en' && { state: stName + ' (after approving)' }),
                    ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: approvers,
                    user: '',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };

                if (otherSystem && taskLabels[0].labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const bodyYys = {
                    // Id: otherSystemNode.id,
                    Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                    State: taskCurrentState[0].get('children').properties.name,
                    StatusDate: '',
                    Status_Desc: '',
                    transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                        rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys,  n8nAuth );
                  console.log(res);
                }
                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 

                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                    JSON.stringify({
                      woId: taskId,
                      ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                      ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                    }),
                  );

                   await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }

                   }   
               
               


                // STATE CHANGE OR APPROVAL NOTIFICATION
                // const data = new IdentifierLabelDto();
                // data.identifier = taskId;
                // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString();
                // data.boolean1 = true;
                // data.identifier_target_target = selectedUserGroupId;
                // await this.sendTaskStateChangeNodification(header, data);

                //  if(stId && stId  != '')  {
                //   await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId}`);
                //   }   
                //   else {
                //     await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId1}`);
                //   }

                 //'noti'
                //   this.taskOGMService.dispatchTaskNotifications({
                //   taskId: taskId,
                //   topic: NotificationTopic.TASK_IN_APPROVE,
                //   language,
                //   header
                // }).catch(error => {
                //   this.logger.error('Failed to dispatch task creation notification:', error);
                // }); 
                return 'pending';
              }
            } else {
              //Task updatedAt update
              await this.neo4jService.updateByIdAndFilter(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
                {
                  updatedAt: currentDateTimeAsUTC,
                },
              );
              //return 'approved';

              const taskLabels = await this.neo4jService.findByIdAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [],
              );

             let taskName = taskTemplate[0].get('parent').properties.name;

                let appro_vers = await this.findChildrensByIdAndFilters(
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.USER_GROUP],
                  { isDeleted: false, isCanceled: false },
                  RelationName.WILL_APPROVE_BY,
                  { isDeleted: false, isCanceled: false, nextStateId: stId1 },
                  1,
                );
                let approvers = '';
                if (appro_vers?.length > 0) {
                  approvers = appro_vers[0].get('children').properties.name;
                  for (let i = 1; i < appro_vers[i]; i++) {
                    approvers += ',' + appro_vers[i].get('children').properties.name;
                  }
                }


            if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {

                const body = {
                  transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                  activityName: 'Request State',
                  task: +taskId,

                  ...(language == 'en' && { state: stName + ' (after approving)' }),
                  ...(language == 'tr' && { state: stName + ' (imza sonrası)' }),
                  date: otherServiceCurrentDateTimeAsUTC.toString(),
                  groups: approvers,
                  user: '',
                  ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                };

              if (otherSystem && taskLabels.labels.includes(Neo4jLabelEnum.ISSUE)) {
                const bodyYys = {
                  // Id: otherSystemNode.id,
                  Id: taskTemplate[0].get('parent').properties.integrationTransactionId,
                  RequestStatus: RequestStatusEnum.REQUEST_STATUS2,
                  State: taskCurrentState[0].get('children').properties.name,
                  StatusDate: '',
                  Status_Desc: '',
                  transactionId: taskTemplate[0].get('parent').properties.integrationTransactionId,
                      rootCauseDescription : taskSla?.[0]?.rootCauseDescription,
                };
                const res = await this.httpService.post(otherSystemUpdateUrl, bodyYys, n8nAuth );
                console.log(res);
              }

              if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
               
               
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                  JSON.stringify(body),
                );
              }
              if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                await this.kafkaService.producerSendMessage(
                  WintegrationTopics.SIEMENS_TASK_STATE_CHANGE_TOPIC,
                  JSON.stringify({
                    woId: taskId,
                    ...(language == 'en' && { woStatus: stName + ' (after approving)' }),
                    ...(language == 'tr' && { woStatus: stName + ' (imza sonrası)' }),
                  }),
                );

                 await this.kafkaService.producerSendMessage(
                  WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                  JSON.stringify(body),
                );
              }
               }

              // STATE CHANGE OR APPROVAL NOTIFICATION
              // const data = new IdentifierLabelDto();
              // data.identifier = taskId;
              // data.identifier_target = taskCurrentState[0].get('children').identity.low.toString().toString();
              // data.boolean1 = true;
              // data.identifier_target_target = selectedUserGroupId;
              // await this.sendTaskStateChangeNodification(header, data);


              //  if(stId && stId  != '')  {
              //     await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId}`);
              //     }   
              //     else {
              //       await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stId1}`);
              //     }

               //'noti'
            //   this.taskOGMService.dispatchTaskNotifications({
            //   taskId: taskId,
            //   topic: NotificationTopic.TASK_IN_APPROVE,
            //   language,
            //   header
            // }).catch(error => {
            //   this.logger.error('Failed to dispatch task creation notification:', error);
            // });  
              return 'pending';
            }
          }
        }
      } else {
        throw new HttpException('Hatalı Durum', HttpStatus.BAD_REQUEST);
      }
  } catch (error) {
      throw error;
    }
  }

  //LocalDateTime refactored  (V2)
  async update(dataAll: IdentifierLabelVariableNameValueDto[] | any, header) {
    try {
      // dataAll.push({ variableName: 'callId', value: "2393"});        //TEST
      // dataAll.push({ variableName: 'otherCallId', value: ["2388", "2389"]});  //TEST

      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      dataAll.push({ variableName: 'subSla', value: [] });

      //let forSla = dataAll.filter(({variableName}) =>variableName == 'woCategory' || variableName == 'priority' || variableName == 'requestedSpaces')
      let requestTypeforSla =
        dataAll.find(({ variableName }) => variableName == 'requestType') ? dataAll.find(({ variableName }) => variableName == 'requestType')['value'] :
        dataAll.find(({ variableName }) => variableName == 'issueRequestType') ? dataAll.find(({ variableName }) => variableName == 'issueRequestType')['value']:
        dataAll.find(({ variableName }) => variableName == 'additionalSupportRequestType') ? dataAll.find(({ variableName }) =>
          variableName == 'additionalSupportRequestType')['value']: undefined

      let priorityForSla =
        dataAll.find(({ variableName }) => variableName == 'priority') &&
        dataAll.find(({ variableName }) => variableName == 'priority')['value'];
      let requestedSpacesForSla =
        dataAll.find(({ variableName }) => variableName == 'requestedSpaces') &&
        dataAll.find(({ variableName }) => variableName == 'requestedSpaces')['value'][0]['id'];



      let taskNodeForLog;
      let defState = '';
      const trId = 'tr_' + generateUuid();
      const { language, realm, authorization } = header;

      const user = header.user;

      const taskRealmNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (taskRealmNode?.length == 0) {
        throw new HttpException('Ana node bulunamadı', HttpStatus.NOT_FOUND);
      }
      taskNodeForLog = taskRealmNode[0].get('children');
      const workSpaceNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (workSpaceNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      }

      /////////////////////// Bu task bir başka sistem talebiylemi oluşturuldu (yys vs)
        let n8nAuth;
         

      let otherSystem: boolean = false;
      let otherSystemNode;

      let otherSystemVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false },
        RelationName.OTHER_SYSTEM,
        { isDeleted: false, isCanceled: false },
        1,
      );
      let otherSystemUpdateUrl;
      if (otherSystemVirtualNode?.length > 0) {
        otherSystem = true;

        // let foreignUrl = otherSystemVirtualNode[0].get('children').properties.url;
        // const targetNodeInOtherService = await this.httpService.get(foreignUrl, { authorization });

        // if (targetNodeInOtherService) {
        //   otherSystemNode = targetNodeInOtherService;
        // }

        for (let index = 0; index < dataAll?.length; index++) {
          if (dataAll[index]['variableName'] == 'url') {
            otherSystemUpdateUrl = dataAll[index]['value'];
          }
        }
        dataAll = dataAll.filter((item) => item['variableName'] != 'url');
        if (otherSystemVirtualNode[0]?.get('parent').properties?.integrationSource == 'Yys') {
          otherSystemUpdateUrl = await this.configService.get(otherSystemUpdateUrl);
          otherSystemUpdateUrl += '/send/requestState';

           const n8nusername = await this.configService.get("N8N_USER_NAME");
          const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
          const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
          n8nAuth = {
            "Authorization": `Basic ${apikey}`
           };
        }
      }
      //////////////////////////////////////////////////////////////////////////////////

      let templatedBy;
      let depended_on;
      let originiatedBy;
      for (let i = 0; i < dataAll.length; i++) {
        if (dataAll[i].variableName == 'templatedBy') {
          templatedBy = dataAll[i];
        } else {
          let tmp = await this.neo4jService.findChildrensByIdAndFilters(
            +dataAll[0].identifier,
            dataAll[0].label,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted: false, isCanceled: false, language },
            RelationName.TEMPLATEDBY,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (tmp.length > 0) {
            templatedBy = {};
            templatedBy['value'] = [tmp[0].get('children').properties.code];
          }
        }
        if (dataAll[i].variableName == 'depended_on') {
          depended_on = dataAll[i];
        }
        if (dataAll[i].variableName == 'originiatedBy') {
          originiatedBy = dataAll[i];
        }
      }
      if (depended_on) {
        const typeWorkFlowControl = await this.neo4jService.findChildrensByIdAndFilters(
          +depended_on?.value[0],
          [Neo4jLabelEnum.WORKFLOW],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.TASK_TYPE],
          { isDeleted: false, isCanceled: false, code: templatedBy?.value[0] },
          RelationName.WORKFLOW_TASK_TYPE,
          { isDeleted: false, isCanceled: false, workSpaceId: +workSpaceNode[0].get('parent').identity.low },
          1,
        );
        if (typeWorkFlowControl?.length == 0) {
          throw new HttpException('Task tip ile iş akışı uyumsuz', HttpStatus.NOT_FOUND);
        }
      }

      let typeNode;
      let workFlowNode;
      let originiatedByNode;

      if (originiatedBy != undefined && originiatedBy?.value) {
        //for task                                            //gecici olarak konuldu
        if (
          originiatedBy?.value?.labels?.includes('Task') ||
          originiatedBy?.value?.labels?.includes('CheckListValue')
        ) {
          let originNode = [];

          originNode = await Promise.all(
            originiatedBy?.value?.labels?.includes('Task')
              ? await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
                  +originiatedBy.value.id,
                  originiatedBy.value.labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.WORK_SPACES],
                  { isDeleted: false, isCanceled: false, realm },
                  [],
                  RelationName.PARENT_OF,
                  { isDeleted: false, isCanceled: false },
                  '',
                )
              : (
                  await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
                    +originiatedBy.value.id,
                    originiatedBy.value.labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    [],
                    RelationName.HAS_CHECKED_CHECKLIST,
                    { isDeleted: false, isCanceled: false },
                    1,
                  )
                ).map(async (item) => {
                  const workspaceMainNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
                    item.get('parent').identity.low,
                    item.get('parent').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.WORK_SPACES],
                    { isDeleted: false, isCanceled: false, realm },
                    [],
                    RelationName.PARENT_OF,
                    { isDeleted: false, isCanceled: false },
                    '',
                  );
                  if (workspaceMainNode?.length > 0) {
                    return item;
                  } else {
                    return undefined;
                  }
                }),
          );

          if (originNode.length > 0) {
            originiatedByNode = originNode[0].get('children');
          } else {
            originiatedBy = undefined;
          }
        } else {
          originiatedByNode = await this.neo4jService.findByIdAndFilters(
            +originiatedBy.value.id,
            originiatedBy.value.labels,
            { isDeleted: false, isCanceled: false },
            [],
          );
        }
      }

      if (templatedBy != undefined) {
        const typNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.TASK_TYPE + '_' + language],
          { isDeleted: false, isCanceled: false, realm, language },
          [Neo4jLabelEnum.TASK_TYPE],
          { isDeleted: false, isCanceled: false, language, code: templatedBy.value[0] },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (typNode.length == 0) {
          throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
        } else {
          typeNode = typNode[0].get('children');
        }
        const oldTaskTypes = await this.neo4jService.findChildrensByIdAndFilters(
          +dataAll[0].identifier,
          dataAll[0].label,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.TASK_TYPE],
          { isDeleted: false, isCanceled: false },
          RelationName.TEMPLATEDBY,
          { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
          1,
        );

        let oldTypePropertyNodes;
        const oldTypePropProperties = [];
        if (oldTaskTypes.length > 0) {
          oldTypePropertyNodes = await this.neo4jService.findChildrensByIdAndFilters(
            oldTaskTypes[0].get('children').identity.low,
            oldTaskTypes[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (oldTypePropertyNodes.length > 0) {
            for (let n = 0; n < oldTypePropertyNodes.length; n++) {
              if (oldTypePropertyNodes[n].get('children').properties.type == 'prop') {
                oldTypePropProperties.push(oldTypePropertyNodes[n].get('children').properties.variableName);
              }
            }
          }
        }

        //************************************************************************************ */

        //////////////////// eski task type ın kaldırılması  //////////

        const taskCurrentState = await this.neo4jService.findChildrensByIdAndFilters(
          +dataAll[0].identifier,
          dataAll[0].label,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.STATE],
          { isDeleted: false, isCanceled: false, isDefault: true },
          RelationName.CURRENT_STATE,
          { isDeleted: false, isCanceled: false, hasAssignedToUser: false },
          1,
        );

        const isTemplateUpdate = false;
        if (oldTaskTypes?.length > 0) {
          if (oldTaskTypes[0].get('children').properties.code != templatedBy['value'][0]) {
            throw new HttpException('Taskın tipi (şablonu) değiştirilemez', HttpStatus.NOT_FOUND);
          }

          if (depended_on) {
            const wflwNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              taskRealmNode[0].get('parent').identity.low,
              taskRealmNode[0].get('parent').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.WORKFLOW],
              { isDeleted: false, isCanceled: false },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              '',
              depended_on?.value[0],
            );
            if (wflwNode.length == 0) {
              throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
            } else {
              workFlowNode = wflwNode[0].get('children');
            }

            const oldTaskWorkFlow = await this.neo4jService.findChildrensByIdAndFilters(
              +dataAll[0].identifier,
              dataAll[0].label,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.WORKFLOW],
              { isDeleted: false, isCanceled: false },
              RelationName.DEPENDED_ON,

              { isDeleted: false, isCanceled: false },
              1,
            );
            if (oldTaskWorkFlow?.length > 0) {
              if (
                taskCurrentState?.length == 0 &&
                oldTaskWorkFlow[0].get('children').identity.low != workFlowNode.identity.low
              ) {
                throw new HttpException('Bu taskın iş akışı değiştirilemez', HttpStatus.NOT_FOUND);
              }

              if (oldTaskWorkFlow[0].get('children').identity.low != wflwNode[0].get('children').identity.low) {
                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  oldTaskWorkFlow[0].get('children').identity.low,
                  oldTaskWorkFlow[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.DEPENDED_ON,

                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false },
                  RelationDirection.RIGHT,
                );

                const taskCurrentState = await this.neo4jService.findChildrensByIdAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false, isDefault: true },
                  RelationName.CURRENT_STATE,
                  { isDeleted: false, isCanceled: false, hasAssignedToUser: false },
                  1,
                );

                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false },
                  RelationDirection.RIGHT,
                );
                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  taskCurrentState[0].get('children').identity.low,
                  taskCurrentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.DEFAULT_STATE,
                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false },
                  RelationDirection.RIGHT,
                );

                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  workFlowNode.identity.low,
                  workFlowNode.labels,
                  { isDeleted: false, isCanceled: false },
                  'DEPENDED_ON',

                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT,
                );

                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 


                ////////////////////// template by end /////////////////////////

                const workFlowSubStates = await this.neo4jService.findChildrensByIdAndFilters(
                  workFlowNode.identity.low,
                  workFlowNode.labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.PARENT_OF,
                  { isDeleted: false, isCanceled: false },
                  2,
                );

                //Initial relations between task node and workflow states, is created.
                for (let i = 0; i < workFlowSubStates.length; i++) {
                  if (workFlowSubStates[i].get('children').properties.isDefault) {
                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +dataAll[0].identifier,
                      dataAll[0].label,
                      { isDeleted: false, isCanceled: false },
                      workFlowSubStates[i].get('children').identity.low,
                      workFlowSubStates[i].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      RelationName.DEFAULT_STATE,
                      { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
                      RelationDirection.RIGHT,
                    );
                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +dataAll[0].identifier,
                      dataAll[0].label,
                      { isDeleted: false, isCanceled: false },
                      workFlowSubStates[i].get('children').identity.low,
                      workFlowSubStates[i].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      RelationName.CURRENT_STATE,
                      {
                        isDeleted: false,
                        isCanceled: false,
                        taskId: +dataAll[0].identifier,
                        hasAssignedToUser: false,
                        hasDone: false,
                        startDate: currentDateTimeAsUTC,
                        isGroupSelected: false,
                        valid:true,
                         readedForExtendedTimeReCalculate: false,
                        key:generateUuid()
                      },
                      RelationDirection.RIGHT,
                    );

                    
                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                    const stNode = await this.neo4jService.findByIdAndFilters(
                      workFlowSubStates[i].get('children').identity.low,
                      workFlowSubStates[i].get('children').labels,
                      { isDeleted: false, isCanceled: false },
                      [],
                    );
                    defState = stNode.properties.name;

                    //DEFAULT_STATE_ISSUE
                    if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                      const body = {
                        //Id: otherSystemNode.id,
                        Id:taskRealmNode[0].get('children').properties.integrationTransactionId,
                        RequestStatus: RequestStatusEnum.REQUEST_STATUS1,
                        State: defState,
                        StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                        Status_Desc: '',
                        transactionId: taskRealmNode[0].get('children').properties.integrationTransactionId,
                      };
                      const res = await this.httpService.post(otherSystemUpdateUrl, body, { authorization });
                      console.log(res);
                    }

                    let otherSystemTaskInfo;
                    if (taskRealmNode[0].get('children').properties.integrationTransactionId) {
                      otherSystemTaskInfo = taskRealmNode[0].get('children');
                    }

                    let stName = await this.neo4jService.findChildrensByIdAndFilters(
                      +dataAll[0].identifier,
                      dataAll[0].label,
                      { isDeleted: false, isCanceled: false },
                      [Neo4jLabelEnum.STATE],
                      { isDeleted: false, isCanceled: false },
                      RelationName.DEFAULT_STATE,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );
                    let stnm = '';
                    if (stName?.length > 0) {
                      stnm = stName[0].get('children').properties.name;
                    }


                 
                  let assig_ners = await this.findChildrensByIdAndFilters(
                        stName[0].get('children').identity.low,
                        stName[0].get('children').labels,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.USER_GROUP],
                        { isDeleted: false, isCanceled: false },
                        RelationName.WILL_ASSIGN_TO,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let assigners = '';
                      if (assig_ners?.length > 0) {
                        assigners = assig_ners[0].get('children').properties.name;
                        for (let i = 1; i < assig_ners[i]; i++) {
                          assigners += ',' + assig_ners[i].get('children').properties.name;
                        }
                      }

                  if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                     const body = {
                        transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                        task: taskRealmNode[0].get('children').identity.low,
                        state: stnm,
                        date: otherServiceCurrentDateTimeAsUTC.toString(),
                        groups: assigners,
                        user: '',
                        activityName: 'Request State',
                        ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                      };

                    if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                      await this.kafkaService.producerSendMessage(
                        WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                        JSON.stringify(body),
                      );
                    }
                  if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                      await this.kafkaService.producerSendMessage(
                        WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                        JSON.stringify(body),
                      );
                    }  
                   }


                  }
                }
              }

              const isThereDefaultStateRelation = await this.neo4jService.findChildrensByIdAndFilters(
                +dataAll[0].identifier,
                dataAll[0].label,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                RelationName.DEFAULT_STATE,
                { isDeleted: false, isCanceled: false },
                1,
              );
              if (isThereDefaultStateRelation?.length == 0) {
                // default state relation u oluşmamış demektir.

                const taskWorkFlow = await this.neo4jService.findChildrensByIdAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.WORKFLOW],
                  { isDeleted: false, isCanceled: false },
                  RelationName.DEPENDED_ON,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                if (taskWorkFlow?.length > 0) {
                  const taskWorkFlowSubStates = await this.neo4jService.findChildrensByIdAndFilters(
                    taskWorkFlow[0].get('children').identity.low,
                    taskWorkFlow[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.STATE],
                    { isDeleted: false, isCanceled: false },
                    RelationName.PARENT_OF,
                    { isDeleted: false, isCanceled: false },
                    2,
                  );
                  if (taskWorkFlowSubStates?.length > 0) {
                    for (let i = 0; i < taskWorkFlowSubStates.length; i++) {
                      if (taskWorkFlowSubStates[i].get('children').properties.isDefault) {
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          +dataAll[0].identifier,
                          dataAll[0].label,
                          { isDeleted: false, isCanceled: false },
                          taskWorkFlowSubStates[i].get('children').identity.low,
                          taskWorkFlowSubStates[i].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.DEFAULT_STATE,
                          { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
                          RelationDirection.RIGHT,
                        );
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          +dataAll[0].identifier,
                          dataAll[0].label,
                          { isDeleted: false, isCanceled: false },
                          taskWorkFlowSubStates[i].get('children').identity.low,
                          taskWorkFlowSubStates[i].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.CURRENT_STATE,
                          {
                            isDeleted: false,
                            isCanceled: false,
                            taskId: +dataAll[0].identifier,
                            hasAssignedToUser: false,
                            hasDone: false,
                            startDate: currentDateTimeAsUTC,
                            isGroupSelected: false,
                            valid:true,
                             readedForExtendedTimeReCalculate: false,
                            key:generateUuid()
                          },
                          RelationDirection.RIGHT,
                        );

                       await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                        const stNode = await this.neo4jService.findByIdAndFilters(
                          taskWorkFlowSubStates[i].get('children').identity.low,
                          taskWorkFlowSubStates[i].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [],
                        );
                        defState = stNode.properties.name;

                        //DEFAULT_STATE_ISSUE
                        if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                          const body = {
                            Id: taskRealmNode[0].get('children').properties.integrationTransactionId,
                            //Id: otherSystemNode.id,
                            RequestStatus: RequestStatusEnum.REQUEST_STATUS1,
                            State: defState,
                            StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                            Status_Desc: '',
                            transactionId: taskRealmNode[0].get('children').properties.integrationTransactionId,
                          };
                          const res = await this.httpService.post(otherSystemUpdateUrl, body, { authorization });
                          console.log(res);
                        }

                        let otherSystemTaskInfo;
                        if (taskRealmNode[0].get('children').properties.integrationTransactionId) {
                          otherSystemTaskInfo = taskRealmNode[0].get('children');
                        }

                        let stName = await this.neo4jService.findChildrensByIdAndFilters(
                          +dataAll[0].identifier,
                          dataAll[0].label,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.STATE],
                          { isDeleted: false, isCanceled: false },
                          RelationName.DEFAULT_STATE,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        let stnm = '';
                        if (stName?.length > 0) {
                          stnm = stName[0].get('children').properties.name;
                        }

              
                let assig_ners = await this.findChildrensByIdAndFilters(
                            stName[0].get('children').identity.low,
                            stName[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            [Neo4jLabelEnum.USER_GROUP],
                            { isDeleted: false, isCanceled: false },
                            RelationName.WILL_ASSIGN_TO,
                            { isDeleted: false, isCanceled: false },
                            1,
                          );
                          let assigners = '';
                          if (assig_ners?.length > 0) {
                            assigners = assig_ners[0].get('children').properties.name;
                            for (let i = 1; i < assig_ners[i]; i++) {
                              assigners += ',' + assig_ners[i].get('children').properties.name;
                            }
                          }


                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                   otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                       const body = {
                            transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                            task: taskRealmNode[0].get('children').identity.low,
                            state: stnm,
                            date: otherServiceCurrentDateTimeAsUTC.toString(),
                            groups: assigners,
                            user: '',
                            activityName: 'Request State',
                            ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                          };

                      if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {   
                          await this.kafkaService.producerSendMessage(
                            WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                            JSON.stringify(body),
                          );
                        }
                        if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                          await this.kafkaService.producerSendMessage(
                            WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                            JSON.stringify(body),
                          );
                        }
                   }  


                      }
                    }
                  }
                }
              }

              // ********************************************************************//
            }
          }
          // }
        } else {
          //create task ise

          if (originiatedBy != undefined && originiatedBy?.value) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              +dataAll[0].identifier,
              dataAll[0].label,
              { isDeleted: false, isCanceled: false },
              +originiatedByNode.identity.low,
              originiatedByNode.identity.labels,
              { isDeleted: false, isCanceled: false },
              RelationName.ORIGINIATEDBY,
              { isDeleted: false, isCanceled: false },
              RelationDirection.RIGHT,
            );


                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 
          }

          const taskTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TASK_TYPES],
            { isDeleted: false, isCanceled: false, realm },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted: false, isCanceled: false, code: templatedBy.value[0] },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            '',
          );

          if (taskTypes?.length > 0) {
            await Promise.all(
              taskTypes.map(async (item) => {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  item.get('children').identity.low,
                  item.get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.TEMPLATEDBY,
                  { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
                  RelationDirection.RIGHT,
                );

                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 
              }),
            );
          }

          if (depended_on) {
            const wflwNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
              taskRealmNode[0].get('parent').identity.low,
              taskRealmNode[0].get('parent').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.WORKFLOW],
              { isDeleted: false, isCanceled: false },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              '',
              depended_on?.value[0],
            );
            if (wflwNode.length == 0) {
              throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
            } else {
              workFlowNode = wflwNode[0].get('children');
            }

            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              +dataAll[0].identifier,
              dataAll[0].label,
              { isDeleted: false, isCanceled: false },
              workFlowNode.identity.low,
              workFlowNode.labels,
              { isDeleted: false, isCanceled: false },
              RelationName.DEPENDED_ON,
              { isDeleted: false, isCanceled: false },
              RelationDirection.RIGHT,
            );

                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

            const workFlowSubStates = await this.neo4jService.findChildrensByIdAndFilters(
              workFlowNode.identity.low,
              workFlowNode.labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              2,
            );

            //Initial relations between task node and workflow states, is created.
            for (let i = 0; i < workFlowSubStates.length; i++) {
              if (workFlowSubStates[i].get('children').properties.isDefault) {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  workFlowSubStates[i].get('children').identity.low,
                  workFlowSubStates[i].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.DEFAULT_STATE,
                  { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
                  RelationDirection.RIGHT,
                );

                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  workFlowSubStates[i].get('children').identity.low,
                  workFlowSubStates[i].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.CURRENT_STATE,
                  {
                    isDeleted: false,
                    isCanceled: false,
                    taskId: +dataAll[0].identifier,
                    hasAssignedToUser: false,
                    hasDone: false,
                    startDate: currentDateTimeAsUTC,
                    isGroupSelected: false,
                    valid:true,
                     readedForExtendedTimeReCalculate: false,
                    key:generateUuid()
                  },
                  RelationDirection.RIGHT,
                );


                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                const stNode = await this.neo4jService.findByIdAndFilters(
                  workFlowSubStates[i].get('children').identity.low,
                  workFlowSubStates[i].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [],
                );
                defState = stNode.properties.name;

                //DEFAULT_STATE_ISSUE
                if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                  const body = {
                    //Id: otherSystemNode.id,
                    Id:taskRealmNode[0].get('children').properties.integrationTransactionId,
                    RequestStatus: RequestStatusEnum.REQUEST_STATUS1,
                    State: defState,
                    StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                    Status_Desc: '',
                    transactionId: taskRealmNode[0].get('children').properties.integrationTransactionId,
                  };
                  const res = await this.httpService.post(otherSystemUpdateUrl, body, { authorization });
                  console.log(res);
                }

                let otherSystemTaskInfo;
                if (taskRealmNode[0].get('children').properties.integrationTransactionId) {
                  otherSystemTaskInfo = taskRealmNode[0].get('children');
                }
                let stname = await this.neo4jService.findChildrensByIdAndFilters(
                  +dataAll[0].identifier,
                  dataAll[0].label,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.DEFAULT_STATE,
                  { isDeleted: false, isCanceled: false },
                  1,
                );
                let stnm;
                if (stname?.length > 0) {
                  stnm = stname[0].get('children').properties.name;
                }
 
                 let assig_ners = await this.findChildrensByIdAndFilters(
                    stname[0].get('children').identity.low,
                    stname[0].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.USER_GROUP],
                    { isDeleted: false, isCanceled: false },
                    RelationName.WILL_ASSIGN_TO,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  let assigners = '';
                  if (assig_ners?.length > 0) {
                    assigners = assig_ners[0].get('children').properties.name;
                    for (let i = 1; i < assig_ners[i]; i++) {
                      assigners += ',' + assig_ners[i].get('children').properties.name;
                    }
                  }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                  otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                     const body = {
                    transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                    task: taskRealmNode[0].get('children').identity.low,
                    state: stnm,
                    date: otherServiceCurrentDateTimeAsUTC.toString(),
                    groups: assigners,
                    user: '',
                    activityName: 'Request State',
                    ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                  };
                 if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                 
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                    JSON.stringify(body),
                  );
                }

                 if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                 
                  await this.kafkaService.producerSendMessage(
                    WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                    JSON.stringify(body),
                  );
                }
               }
              }
            }

            const isThereDefaultStateRelation = await this.neo4jService.findChildrensByIdAndFilters(
              +dataAll[0].identifier,
              dataAll[0].label,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.DEFAULT_STATE,
              { isDeleted: false, isCanceled: false },
              1,
            );
            if (isThereDefaultStateRelation?.length == 0) {
              // default state relation u oluşmamış demektir.

              const taskWorkFlow = await this.neo4jService.findChildrensByIdAndFilters(
                +dataAll[0].identifier,
                dataAll[0].label,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.WORKFLOW],
                { isDeleted: false, isCanceled: false },
                RelationName.DEPENDED_ON,
                { isDeleted: false, isCanceled: false },
                1,
              );
              if (taskWorkFlow?.length > 0) {
                const taskWorkFlowSubStates = await this.neo4jService.findChildrensByIdAndFilters(
                  taskWorkFlow[0].get('children').identity.low,
                  taskWorkFlow[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  [Neo4jLabelEnum.STATE],
                  { isDeleted: false, isCanceled: false },
                  RelationName.PARENT_OF,
                  { isDeleted: false, isCanceled: false },
                  2,
                );
                if (taskWorkFlowSubStates?.length > 0) {
                  for (let i = 0; i < taskWorkFlowSubStates.length; i++) {
                    if (taskWorkFlowSubStates[i].get('children').properties.isDefault) {
                      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +dataAll[0].identifier,
                        dataAll[0].label,
                        { isDeleted: false, isCanceled: false },
                        taskWorkFlowSubStates[i].get('children').identity.low,
                        taskWorkFlowSubStates[i].get('children').labels,
                        { isDeleted: false, isCanceled: false },
                        RelationName.DEFAULT_STATE,
                        { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
                        RelationDirection.RIGHT,
                      );
                      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +dataAll[0].identifier,
                        dataAll[0].label,
                        { isDeleted: false, isCanceled: false },
                        taskWorkFlowSubStates[i].get('children').identity.low,
                        taskWorkFlowSubStates[i].get('children').labels,
                        { isDeleted: false, isCanceled: false },
                        RelationName.CURRENT_STATE,
                        {
                          isDeleted: false,
                          isCanceled: false,
                          taskId: +dataAll[0].identifier,
                          hasAssignedToUser: false,
                          hasDone: false,
                          startDate: currentDateTimeAsUTC,
                          isGroupSelected: false,
                          valid:true,
                           readedForExtendedTimeReCalculate: false,
                          key:generateUuid()
                        },
                        RelationDirection.RIGHT,
                      );

                 await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 

                      const stNode = await this.neo4jService.findByIdAndFilters(
                        taskWorkFlowSubStates[i].get('children').identity.low,
                        taskWorkFlowSubStates[i].get('children').labels,
                        { isDeleted: false, isCanceled: false },
                        [],
                      );
                      defState = stNode.properties.name;

                      //DEFAULT_STATE_ISSUE
                      if (otherSystem && taskRealmNode[0].get('children').labels.includes(Neo4jLabelEnum.ISSUE)) {
                        const body = {
                          // Id: otherSystemNode.id,
                          Id: taskRealmNode[0].get('children').properties.integrationTransactionId,
                          RequestStatus: RequestStatusEnum.REQUEST_STATUS1,
                          State: defState,
                          StatusDate: otherServiceCurrentDateTimeAsUTC.toString(),
                          Status_Desc: '',
                          transactionId: taskRealmNode[0].get('children').properties.integrationTransactionId,
                        };
                        const res = await this.httpService.post(otherSystemUpdateUrl, body, { authorization });
                        console.log(res);
                      }

                      let otherSystemTaskInfo;
                      if (taskRealmNode[0].get('children').properties.integrationTransactionId) {
                        otherSystemTaskInfo = taskRealmNode[0].get('children');
                      }

                      let stName = await this.neo4jService.findChildrensByIdAndFilters(
                        +dataAll[0].identifier,
                        dataAll[0].label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.STATE],
                        { isDeleted: false, isCanceled: false },
                        RelationName.DEFAULT_STATE,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let stnm = '';
                      if (stName?.length > 0) {
                        stnm = stName[0].get('children').properties.name;
                      }

               
                let assig_ners = await this.findChildrensByIdAndFilters(
                          stName[0].get('children').identity.low,
                          stName[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.USER_GROUP],
                          { isDeleted: false, isCanceled: false },
                          RelationName.WILL_ASSIGN_TO,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        let assigners = '';
                        if (assig_ners?.length > 0) {
                          assigners = assig_ners[0].get('children').properties.name;
                          for (let i = 1; i < assig_ners[i]; i++) {
                            assigners += ',' + assig_ners[i].get('children').properties.name;
                          }
                        }

                if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys' ||
                  otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                     const body = {
                          transactionId: otherSystemTaskInfo?.properties?.integrationTransactionId,
                          task: taskRealmNode[0].get('children').identity.low,
                          state: stnm,
                          date: otherServiceCurrentDateTimeAsUTC.toString(),
                          groups: assigners,
                          user: '',
                          activityName: 'Request State',
                          ...(taskNodeForLog?.labels && { taskType: taskNodeForLog?.labels }),
                        };
                      if (otherSystemTaskInfo?.properties?.integrationSource == 'Yys') {
                     
                        await this.kafkaService.producerSendMessage(
                          WintegrationTopics.INTEGRATION_LOG_TOPIC_N8N,
                          JSON.stringify(body),
                        );
                      }
                      if (otherSystemTaskInfo?.properties?.integrationSource == 'Siemens') {
                        await this.kafkaService.producerSendMessage(
                          WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS,
                          JSON.stringify(body),
                        );
                      }
                  } 

                    }
                  }
                }
              }
            }

            // ********************************************************************//
          }
        }
      } else {
        const typNode = await this.neo4jService.findChildrensByIdAndFilters(
          +dataAll[0].identifier,
          dataAll[0].label,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.TASK_TYPE],
          { isDeleted: false, isCanceled: false, language },
          RelationName.TEMPLATEDBY,
          { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
          1,
        );
      }

      let updProps;
      const requestedMaterials = []; // task material request taskı ise  rrequested material leri create metoduna döndürmek için aşağda kullanılır,
      // material task update edildiğinde de response da döner. (Gerekirse kullanılabilir)
      let requestedMaterial = [];
      let materialTaskSpareNodeId;
      //let newSlaFromWorkFlow_id;

      for (let i = 0; i < dataAll.length; i++) {
        const data = dataAll[i];
        const variableName = data['variableName'];

        const propNode = await this.neo4jService.findChildrensByIdAndFilters(
          // resourcesOf da patladı......
          typeNode.identity.low,
          typeNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
          { isDeleted: false, isCanceled: false, language, variableName },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (propNode.length > 0 && propNode[0].get('children').properties.type == 'prop') {
          if (!updProps) {
            updProps = {};
          }

          if (data['value'] != null && data['value'] != undefined) {
            updProps[variableName] = data['value'];
          }
        } else if (
          propNode.length > 0 &&
          propNode[0].get('children').properties.type == 'relIn' &&
          propNode[0].get('children').properties.relParentNodeLabel == Neo4jLabelEnum.CLASSIFICATION
        ) {
          /////////////////////////////////////  relin classification //////////////////////////////////////
          let isValueArray = Array.isArray(data['value']);
          const categories = !isValueArray ? [data['value']] : data['value'];

          const categoriesArr = [];
          const oldCategories = await this.nodeRelationHandler.getOldCategoriesById(
            data.identifier,
            data.label,
            variableName.toUpperCase(),
          );

          if (oldCategories?.length > 0) {
            await Promise.all(
              oldCategories.map(async (oldCategory) => {
                const oldCategoryNode =
                  await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    oldCategory.get('children').identity.low,
                    oldCategory.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    { isDeleted: true },
                    RelationDirection.RIGHT,
                  );
              }),
            );
          }

          let relationArr = [];
          let _root_idArr = [];

          const newCategoriesArr = await Promise.all(
            categories.map(async (category) => {
              const newCategory = await this.nodeRelationHandler.getNewCategories(
                realm,
                category,
                propNode[0].get('children').properties.relParentNodeLabel,
              );
              return newCategory;
            }),
          );
          if (newCategoriesArr?.length > 0) {
            for (let i = 0; i < newCategoriesArr?.length; i++) {
              relationArr.push(variableName.toUpperCase());
              _root_idArr.push({ identifier: data.identifier, label: data.label });
            }
          }

          await this.nodeRelationHandler.manageNodesRelations(
            categoriesArr,
            newCategoriesArr,
            relationArr,
            _root_idArr,
          );



          ///////////////////////// 25 ocak 2026 taska bağlanan bir classification'a kimin eklediğini (session user bağlamak)  ////

          if  (variableName == 'issueRequestType' && newCategoriesArr.length > 0 ) {

                  await this.taskGeneralModel.update({
                    where: {
                      id: +data.identifier, isCanceled:false, isDeleted:false
                    },
                    update: {
                      issueRequestType: [{
                        where: { edge: { isDeleted: false, isCanceled: false },
                          node: { isDeleted: false, isCanceled: false, code: newCategoriesArr[0][0]['_fields'][1].properties?.code }
                        },
                        update: {
                          node: {
                            addedByToTask: [{
                              connect: [{
                                where: {
                                  node: {
                                    referenceId: user.id,isDeleted: false, isCanceled: false
                                  },
                                },
                                edge: { isDeleted: false, isCanceled: false, taskId: +data.identifier}
                            }]
                          }]
                        }
                        
                      }
                    }]
                  }
                 })
          }
        }
        /////////////////////////////////////  relin classification end //////////////////////////////////////
        else if (
          propNode.length > 0 &&
          propNode[0].get('children').properties.type == 'relIn' &&
          propNode[0].get('children').properties.relNodeLabel
        ) {
          //relin  classification dışı
          
         

          if (
            propNode[0].get('children').properties.variableName != 'templatedBy' &&
            propNode[0].get('children').properties.variableName != 'depended_on' &&
            propNode[0].get('children').properties.variableName != 'originiatedBy'
          ) {
            // const dmnValueForSLA = await this.findOneDmnByDmnId('DMN_WO_GenericV4', header);

            // // // // const resDecisionForSLA = await this.dmnService.getBestMatch(
            // // // //   {
            // // // //     inputData:    {
            // // // //       workflow: depended_on ? depended_on['value'][0].toString() : '',
            // // // //       requestType: requestTypeforSla != undefined ? requestTypeforSla : '',
            // // // //       location: requestedSpacesForSla != undefined ? requestedSpacesForSla : '',
            // // // //       priority: priorityForSla != undefined ? priorityForSla : '',
            // // // //   },
            // // // //     dmnCode: 'DMN_WO_GenericV4',
            // // // //     workspaceId: +workSpaceNode[0].get('parent').identity.low
            // // // //   })

            // const resDecisionForSLA: any = await this.createTaskByDecisionV2(
            //   dmnValueForSLA,
            //   {
            //     params: {
            //       workflow: depended_on ? depended_on['value'][0].toString() : '',
            //       requestType: requestTypeforSla != undefined ? requestTypeforSla : '',
            //       location: requestedSpacesForSla != undefined ? requestedSpacesForSla : '',
            //       priority: priorityForSla != undefined ? priorityForSla : '',
            //     },
            //   },
            //   header,
            // ).catch((err) => {
            //   return err;
            // });

            // // // // newSlaFromWorkFlow_id =
            // // // //   resDecisionForSLA && resDecisionForSLA?.sla !== undefined && resDecisionForSLA?.sla !== 'N/A' ? resDecisionForSLA?.sla : null;

            ////////////////////////////////////////////       TASK OLUŞTUKDAN SONRA SLA ve SUB SLA BAĞLANTILARI DEĞİŞTİRİLEMEZ
            //sla sub sla
            //  if (propNode[0].get('children').properties.variableName == 'sla') {

            //   const oldSla =  await this.taskGeneralModel.find({
            //     selectionSet: `
            //     {
            //       slaConnection(where: {edge: {isDeleted:false, isCanceled:false} , node: {isDeleted:false, isCanceled:false}}) {
            //         edges {
            //           node {
            //             id
            //             name
            //           }
            //        }
            //       }
            //    }
            //     `
            //     ,
            //     where: { id: +dataAll[0].identifier }
            //   });

            //   const newSlaFromWorkFlow = await this.taskGeneralModel.find({
            //     selectionSet: `
            //     {
            //       workSpaceDependedOnConnection(where: {
            //         edge: {
            //           isDeleted:false, isCanceled:false
            //         },
            //         node: {
            //           isDeleted:false, isCanceled:false
            //         }
            //       }) {
            //         edges {
            //           node {
            //             slasConnection(where: {
            //               edge: {
            //                 isDeleted:false, isCanceled:false
            //               },
            //               node: {
            //                 isDeleted:false, isCanceled:false
            //               }
            //             }) {
            //               edges {
            //                 node {
            //                   id
            //                   name
            //                 }
            //               }
            //             }
            //           }
            //         }
            //       }
            //    }
            //     `
            //     ,
            //     where: { id: +dataAll[0].identifier, isDeleted:false, isCanceled:false }
            //   })
            //   //Burada sla id seçiminde dmn kullanılacak. Çünkü yukarıdaki sorgu birden çok sla döndürür
            //   //newSlaFromWorkFlow_id = newSlaFromWorkFlow[0]?.workSpaceDependedOnConnection?.edges[0]?.node?.slasConnection?.edges[0]?.node?.id

            //   const slaNode = await this.taskGeneralModel.update(
            //     {

            //       where: {
            //         id:+dataAll[0].identifier
            //       },

            //       update: {
            //         ...(newSlaFromWorkFlow[0]?.workSpaceDependedOnConnection?.edges[0]?.node?.slasConnection?.edges?.length > 0 && oldSla[0]?.slaConnection?.edges?.length > 0  && {
            //           sla: oldSla[0]?.slaConnection?.edges?.map((oldNode) => {
            //             let isOldNodeEqualToNewNode = true;
            //             if (oldNode.node.id && oldNode.node.id !== newSlaFromWorkFlow_id) {
            //               isOldNodeEqualToNewNode = false;
            //             }

            //             if (!isOldNodeEqualToNewNode) {
            //               return {
            //                 where: { node: { id: +oldNode.node.id } },
            //                 update: {
            //                   edge: {
            //                     isDeleted:true, isCanceled:false
            //                   },
            //                 },
            //               }
            //             }
            //           }).filter((item) => item != null)

            //         }),
            //       },
            //       connect: {

            //         sla:
            //         !newSlaFromWorkFlow_id ? [] :
            //           [newSlaFromWorkFlow_id].map((newNodeId) => {
            //             let isOldNodeEqualToNewNode = false;

            //             if (oldSla[0]?.slaConnection?.edges[0]?.node.id == newNodeId) {
            //               isOldNodeEqualToNewNode = true;
            //             }

            //             if (!isOldNodeEqualToNewNode) {
            //               return {
            //                 overwrite: false,
            //                 where: { node: { id: +newNodeId, } },
            //                 edge: {
            //                   isDeleted:false, isCanceled:false
            //                 },
            //               }
            //             }

            //           }).filter((item) => item != null),

            //       }
            //     }
            //    )
            //  }

            //  else if (propNode[0].get('children').properties.variableName == 'subSla') {
            //   if (newSlaFromWorkFlow_id) {

            //     const oldSubSlas =  await this.taskGeneralModel.find({
            //       selectionSet: `
            //       {
            //         subSlaConnection(where: {edge: {isDeleted:false, isCanceled:false}, node: {isDeleted:false, isCanceled:false}}) {
            //           edges {
            //             node {
            //               id
            //               name
            //             }
            //          }
            //         }
            //      }
            //       `
            //       ,
            //       where: { id: +dataAll[0].identifier }
            //     });

            //     const newSubSlas = await this.taskGeneralModel.find({
            //       selectionSet: `
            //       {
            //         workSpaceDependedOnConnection(where: {
            //           edge: {
            //             isDeleted:false, isCanceled:false
            //           },
            //           node: {
            //             isDeleted:false, isCanceled:false
            //           }
            //         }) {
            //           edges {
            //             node {
            //               slasConnection(where:     {edge: {
            //                 isDeleted:false, isCanceled:false

            //               }
            //                ,
            //               node: {
            //                 isDeleted:false, isCanceled:false
            //                 id: ${newSlaFromWorkFlow_id}
            //               }
            //                })
            //                 {
            //                 edges {
            //                   node {
            //                     id
            //                     name
            //                     subSlaConnection(where: {
            //                       edge: {
            //                         isDeleted:false, isCanceled:false
            //                       },
            //                       node: {
            //                         isDeleted:false, isCanceled:false
            //                       }
            //                     },sort: [
            //                       {
            //                         node: {
            //                           id: ASC
            //                         }
            //                       }
            //                     ]) {
            //                       edges {
            //                         node {
            //                           id
            //                           name
            //                         }
            //                       }
            //                     }
            //                   }
            //                 }
            //               }
            //             }
            //           }
            //         }
            //      }
            //       `
            //       ,
            //       where: { id: +dataAll[0].identifier, isDeleted:false, isCanceled:false }
            //     });
            //     const newEdges = newSubSlas[0]?.workSpaceDependedOnConnection?.edges[0]?.node?.slasConnection?.edges[0]?.node?.subSlaConnection?.edges;

            //     let updateOldSubSlas;
            //     if (newEdges?.length > 0 && oldSubSlas[0]?.subSlaConnection?.edges?.length > 0) {
            //       updateOldSubSlas = oldSubSlas[0]?.subSlaConnection?.edges?.map((oldNode) => {
            //           let isOldNodeEqualToNewNode = true;
            //           for (let i=0; i<newEdges.length;i++) {
            //             if (oldNode.node.id && oldNode.node.id !== +newEdges[i]?.node?.id) {
            //               isOldNodeEqualToNewNode = false;
            //             }
            //           }

            //           if (!isOldNodeEqualToNewNode) {
            //             return {
            //               where: { node: { id: +oldNode.node.id } },
            //               update: {
            //                 edge: {
            //                   isDeleted:true, isCanceled:false
            //                 },
            //               },
            //             }
            //           }

            //       }).filter((item) => item != null);
            //     }
            //     let connectNewSubSlas;
            //     if (newEdges?.length > 0) {
            //       connectNewSubSlas =newEdges?.map((newNode) => {
            //             let isOldNodeEqualToNewNode = false;
            //             if (oldSubSlas) {
            //               for (let i=0; i<oldSubSlas[0]?.subSlaConnection?.edges.length; i++) {
            //                   if (oldSubSlas[0]?.subSlaConnection?.edges[i]?.node.id == +newNode?.node?.id) {
            //                     isOldNodeEqualToNewNode = true;
            //                   }
            //               }
            //             }

            //         if (!isOldNodeEqualToNewNode) {
            //           return {
            //             overwrite: false,
            //             where: { node: { id: +newNode?.node?.id, } },
            //             edge: {
            //               isDeleted:false, isCanceled:false,
            //               totalTime: 0,
            //               realTime: 0,
            //               blockStatesTime: 0,
            //               blockStateRealTime: 0,
            //               isDone: false,
            //               isSucces: false,
            //               // subSlaStartDate: LocalDateTime,
            //               // subSlaEndDate: LocalDateTime,
            //               isContinue: false,
            //               isRequestedExtendTime: true,
            //               extendTime: 0,
            //               //expectedEndTime: LocalDateTime currentDateTimeAsUTC // as dummy initial

            //             },
            //           }
            //         }

            //       }).filter((item) => item != null);

            //       const subSlasNodes = await this.taskGeneralModel.update(
            //         {

            //           where: {
            //             id:+dataAll[0].identifier
            //           },

            //           update: {
            //             ...(updateOldSubSlas && { subSla : updateOldSubSlas} )
            //           },
            //           connect: {

            //             ...(connectNewSubSlas && { subSla : connectNewSubSlas} )

            //           }
            //         }
            //        )

            //     }

            //   }

            //  }
          }

          ////////////////////////////////////////////
        } else if (propNode.length > 0 && propNode[0].get('children').properties.type == 'relOut') {
          //taska ait, users/userGroups içeren en yakın container in users/userGrroup ları. (önceden usergroup lar taska bağlanıyordu)
          const userGroups = await this.workSpaceService.getUsersOrUserGroupsOfContainer(
            { identifier: dataAll[0].identifier, label: dataAll[0].label },
            header,
          );

          const virtualNodeRelationName = propNode[0].get('children').properties.variableName.toUpperCase();

          if (!propNode[0].get('children').properties.foreignUrl) {
            // Aslında workorder da tanımlı, herhangi bir hazır virtual node a bağlantı yapılma durumu.
            //Ancak;
            // container e bağlı user user grouplara (AssignTo) taskatan bağlantı için ayarlanarak kullanıldı ve vazgeçildi.
            // Şimdi ise requested by vb  user ilişkileri için kullanılyor olacak

            const relatedNodes = await this.neo4jService.findChildrensByIdAndFilters(
              +data.identifier,
              data.label,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum[virtualNodeRelationName]],
              { isDeleted: false, isCanceled: false },
              virtualNodeRelationName,
              { isDeleted: false, isCanceled: false },
              1,
            );

            for (let t = 0; t < data.value?.length; t++) {
              let k = 0;
              for (let j = 0; j < relatedNodes?.length; j++) {
                if (
                  (data.value[t] &&
                    data.value[t].id &&
                    relatedNodes[j].get('children').properties.referenceId == data.value[t].id) ||
                  (!data.value[t].id && relatedNodes[j].get('children').properties.referenceId == data.value[t])
                ) {
                  k = 1;
                }
              }
              if (k == 0) {
                let nodeId;
                let nodeLabel;
                for (let a = 0; a < userGroups.users.length; a++) {
                  if (
                    (data.value[t] && data.value[t].id && userGroups.users[a].referenceId == data.value[t].id) ||
                    (data.value[t] && !data.value[t].id && userGroups.users[a].referenceId == data.value[t])
                  ) {
                    nodeId = userGroups.users[a].id;
                    nodeLabel = userGroups.users[a].labels;
                  }
                }

                if (data.value[t] && data.value[t].id) {
                  nodeId = data.value[t].id;
                  nodeLabel = data.value[t].labels;
                } else if (data.value[t]) {
                  nodeId = data.value[t];
                  nodeLabel = [];
                }

                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +data.identifier,
                  data.label,
                  { isDeleted: false, isCanceled: false },
                  nodeId,
                  nodeLabel,
                  { isDeleted: false, isCanceled: false },
                  virtualNodeRelationName,
                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT,
                );

                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +data.identifier,
                  data.label,
                  { isDeleted: false, isCanceled: false },
                  nodeId,
                  nodeLabel,
                  { isDeleted: false, isCanceled: false },
                  RelationName.HAS_VIRTUAL_RELATION,
                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT,
                );
              }
            }

            for (let j = 0; j < relatedNodes?.length; j++) {
              let z = 0;
              for (let t = 0; t < data.value?.length; t++) {
                if (
                  (data.value[t] &&
                    data.value[t].id &&
                    relatedNodes[j].get('children').properties.referenceId == data.value[t].id) ||
                  (data.value[t] &&
                    !data.value[t].id &&
                    relatedNodes[j].get('children').properties.referenceId == data.value[t])
                ) {
                  z = 1;
                }
              }
              if (z == 0) {
                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +data.identifier,
                  data.label,
                  { isDeleted: false, isCanceled: false },
                  relatedNodes[j].get('children').identity.low,
                  relatedNodes[j].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  virtualNodeRelationName,
                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false, deletedDate: currentDateTimeAsUTC },
                );
                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +data.identifier,
                  data.label,
                  { isDeleted: false, isCanceled: false },
                  relatedNodes[j].get('children').identity.low,
                  relatedNodes[j].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.HAS_VIRTUAL_RELATION,
                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false, deletedDate: currentDateTimeAsUTC },
                );
              }
            }
          } else if (propNode[0].get('children').properties.foreignUrl) {
            const foreignUrl = await this.configService.get(propNode[0].get('children').properties.foreignUrl);
            const urlType = propNode[0].get('children').properties.urlType;

            if (propNode[0].get('children').properties.uniqueRel) {
              const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
                +data.identifier,
                data.label,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.VIRTUAL], //, Neo4jLabelEnum[virtualNodeRelationName]], örneğin requestedSpaces geldiğinde aynı ilişki adı
                //  enumdan farklı labellar getiremeyeceğinden dolayı (Space,Buiding...) şimdilik kaldırıldı
                { isDeleted: false, isCanceled: false },
                virtualNodeRelationName,
                { isDeleted: false, isCanceled: false },
                1,
              );

              for (let t = 0; t < data?.value?.length; t++) {
                let l = 0;
                let rf = 0;
                if (data?.value[t]) {
                  if (data?.value[t]?.id) {
                    rf = 1;
                  } else {
                    if (typeof data?.value[t] != 'object' && data.value[t] != '' && data.value[t] != undefined) {
                      rf = 1;
                    }
                  }
                }

                virtualNodes.forEach((element) => {
                  if (
                    data.value[t] &&
                    data.value[t].id &&
                    element.get('children').properties.referenceId == data.value[t].id
                  ) {
                    if (
                      propNode[0].get('children').properties.variableName == 'requestedSpareOf' ||
                      propNode[0].get('children').properties.variableName == 'requestedResourcesOf'
                    ) {
                      if (propNode[0].get('children').properties.relProp) {
                        propNode[0].get('children').properties.relProp.forEach((rp) => {
                          const relPropValue = data.value[t][rp];
                          if (relPropValue == element.get('relation')[0].properties[rp]) {
                            l = 1;
                          }
                        });
                      } else {
                        l = 1;
                      }
                    } else {
                      l = 1;
                    }
                  } else if (
                    data.value[t] &&
                    !data.value[t].id &&
                    data.value[t] == element.get('children').properties.referenceId
                  ) {
                    l = 1;
                  }
                });

                if (l == 0 && rf == 1) {
                  let referenceId;
                  let referenceLabel;
                  const relProp = [];
                  if (data.value[t] && data.value[t].id) {
                    referenceId = data.value[t].id.toString();
                    if (propNode[0].get('children').properties.multiLabel) {
                      referenceLabel = data.value[t].labels;
                    } else {
                      referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                    }

                    if (propNode[0].get('children').properties.relProp) {
                      propNode[0].get('children').properties.relProp.forEach((rp) => {
                        if (data.value[t][rp]) {
                          relProp.push({ [rp]: data.value[t][rp] });
                        }
                      });
                    }
                  } else if (data.value[t]) {
                    referenceId = data.value[t].toString();
                    referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                  }

                  if (referenceId && referenceId != undefined && referenceLabel && referenceLabel != undefined) {
                    // create or find UNIQUE VIRTUAL NODE and make relation with task
                    ////////////////////////////////////////////////////////// 9-4-24 //////////////////////////////////////////////////////////////////////////////
                    let createdVirtualNode;
                    let virtualNode;

                    let vnMainLabel =
                      variableName == 'createdBy' ||
                      variableName == 'requestedBy' ||
                      variableName == 'executedBy' ||
                      variableName == 'followedBy' ||
                      variableName == 'lastModifiedBy'
                        ? [Neo4jLabelEnum.USERS]
                        : [Neo4jLabelEnum[variableName.toUpperCase()] + 'Main'];

                    virtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
                      vnMainLabel,
                      { isDeleted: false, isCanceled: false, realm },
                      [Neo4jLabelEnum[variableName.toUpperCase()], Neo4jLabelEnum.VIRTUAL],
                      { isDeleted: false, isCanceled: false, referenceId: referenceId },
                      RelationName.PARENT_OF,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );

                    if (!virtualNode || virtualNode?.length == 0) {
                      //const newVirtualNode = new VirtualNode();
                      //V2
                      const newVirtualNode = new BaseVirtualNodeEntityOgm();

                      //V2
                      newVirtualNode.urlType = urlType;
                      newVirtualNode.type = variableName;
                      newVirtualNode.referenceId = referenceId;
                      newVirtualNode.referenceLabel = referenceLabel;

                      // newVirtualNode['urlType'] = urlType;
                      // newVirtualNode['referenceId'] = referenceId;
                      // newVirtualNode['referenceLabel'] = referenceLabel;
                      // newVirtualNode['type'] = variableName;

                      let targetNodeInOtherService;

                      if (urlType === 'POST') {
                        newVirtualNode.url = foreignUrl;
                        targetNodeInOtherService = await this.httpService.post(
                          foreignUrl,
                          {
                            identifier: referenceId,
                            label: referenceLabel,
                          },
                          { authorization },
                        );
                      } else {
                        newVirtualNode.url = foreignUrl + '/' + referenceId;
                        targetNodeInOtherService = await this.httpService.get(newVirtualNode['url'], { authorization });
                      }
                      if (targetNodeInOtherService) {
                        newVirtualNode.name = targetNodeInOtherService.properties.name;
                      } else {
                        newVirtualNode.name = referenceLabel + ' Virtual Node';
                      }
                      createdVirtualNode = await this.neo4jService.createNode(newVirtualNode, [
                        Neo4jLabelEnum[virtualNodeRelationName],
                        'Virtual',
                      ]);

                      let virtualMainNode = await this.neo4jService.findByLabelAndFilters(
                        vnMainLabel,
                        { isDeleted: false, isCanceled: false, realm },
                        [],
                      );
                      if (virtualMainNode?.length > 0) {
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          virtualMainNode[0].get('n').identity.low,
                          virtualMainNode[0].get('n').labels,
                          { isDeleted: false, isCanceled: false },
                          createdVirtualNode.identity.low,
                          createdVirtualNode.labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.PARENT_OF,
                          { isDeleted: false, isCanceled: false },
                        );
                      }
                    } else {
                      createdVirtualNode = virtualNode[0].get('children');
                    }

                    ////////////////////////////////////////////////////////// 9-4-24 sonu //////////////////////////////////////////////////////////////////////////////

                    const relCondition = { isDeleted: false, isCanceled: false };
                    if (relProp != undefined) {
                      relProp.forEach((rp) => {
                        relCondition[Object.keys(rp)[0]] = Object.values(rp)[0];
                      });
                    }

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +data.identifier,
                      data.label,
                      { isDeleted: false, isCanceled: false },
                      createdVirtualNode.identity.low,
                      createdVirtualNode.labels,
                      { isDeleted: false, isCanceled: false },
                      virtualNodeRelationName,
                      relCondition,
                      RelationDirection.RIGHT,
                    );

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +data.identifier,
                      data.label,
                      { isDeleted: false, isCanceled: false },
                      createdVirtualNode.identity.low,
                      createdVirtualNode.labels,
                      { isDeleted: false, isCanceled: false },
                      RelationName.HAS_VIRTUAL_RELATION,
                      { isDeleted: false, isCanceled: false },
                      RelationDirection.RIGHT,
                    );

                    //create virtual node in other db ////

                    if (propNode[0].get('children').properties.kafkaEvent) {
                      const taskUrl = (await this.configService.get('TASK_URL')) + '/' + data.identifier;
                      const virtualPropertyFieldForTargetDatabase = 'name';
                      let taskName = taskRealmNode[0].get('children').properties[virtualPropertyFieldForTargetDatabase];
                      dataAll.forEach((item) => {
                        if (item.variableName == virtualPropertyFieldForTargetDatabase) {
                          taskName = item.value;
                        }
                      });

                      const itemKafkaObject: CreateKafkaObjectWithTrId = {
                        parentId: referenceId,
                        parentLabel: referenceLabel,
                        referenceId: data.identifier.toString(),
                        referenceLabel: data.label,
                        url: taskUrl,
                        relationName: RelationName.PROCESSED_BY,
                        virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.TASK, typeNode.properties.type],
                        virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
                        name: taskName,
                        trId: trId,
                      };

                      await this.kafkaService.producerSendMessage(
                        propNode[0].get('children').properties.kafkaEvent,
                        JSON.stringify(itemKafkaObject),
                      );
                    }
                  }
                }
              }

              for (let t = 0; t < virtualNodes?.length; t++) {
                let l = 0;
                data.value.forEach((element) => {
                  if (element && element.id && element.id == virtualNodes[t].get('children').properties.referenceId) {
                    if (
                      propNode[0].get('children').properties.variableName == 'requestedSpareOf' ||
                      propNode[0].get('children').properties.variableName == 'requestedResourcesOf'
                    ) {
                      if (propNode[0].get('children').properties.relProp) {
                        propNode[0].get('children').properties.relProp.forEach((rp) => {
                          const relPropValue = element[rp];
                          if (relPropValue == virtualNodes[t].get('relation')[0].properties[rp]) {
                            l = 1;
                          }
                        });
                      } else {
                        l = 1;
                      }
                    } else {
                      l = 1;
                    }
                  } else if (
                    element &&
                    !element.id &&
                    element == virtualNodes[t].get('children').properties.referenceId
                  ) {
                    l = 1;
                  }
                });

                if (l == 0) {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    virtualNodes[t].get('children').identity.low,
                    virtualNodes[t].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    virtualNodeRelationName,
                    { isDeleted: false, isCanceled: false },
                    { isDeleted: true, isCanceled: false, deletedDate: currentDateTimeAsUTC },
                  );
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    virtualNodes[t].get('children').identity.low,
                    virtualNodes[t].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.HAS_VIRTUAL_RELATION,
                    { isDeleted: false, isCanceled: false },
                    { isDeleted: true, isCanceled: false, deletedDate: currentDateTimeAsUTC },
                  );
                  if (data.variableName == 'requestedComponents') {
                    await this.kafkaService.producerSendMessage(
                      'deleteVirtualNodeOfComponent',
                      JSON.stringify({
                        exParentId: +virtualNodes[t].get('children').properties.referenceId,
                        referenceId: data.identifier.toString(),
                      }),
                    );
                  } else if (data.variableName == 'requestedSpaces') {
                    await this.kafkaService.producerSendMessage(
                      'deleteVirtualNodeOfSpace',
                      JSON.stringify({
                        exParentId: +virtualNodes[t].get('children').properties.referenceId,
                        exParentLabel: virtualNodes[t].get('children').properties.referenceLabel,
                        referenceId: data.identifier.toString(),
                      }),
                    );
                  }
                }
              }
            } else {
              ////////////// şimdilik uniquerel = true ile aynı ///// kafları vs kapattım////////////KONTROL ET /////
              const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
                +data.identifier,
                data.label,
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.VIRTUAL], //, Neo4jLabelEnum[virtualNodeRelationName]], örneğin requestedSpaces geldiğinde aynı ilişki adı
                //  enumdan farklı labellar getiremeyeceğinden dolayı (Space,Buiding...) şimdilik kaldırıldı
                { isDeleted: false, isCanceled: false },
                virtualNodeRelationName,
                { isDeleted: false, isCanceled: false },
                1,
              );

              for (let t = 0; t < data?.value?.length; t++) {
                let l = 0;
                let rf = 0;
                if (data?.value[t]) {
                  if (data?.value[t]?.id) {
                    rf = 1;
                  } else {
                    if (typeof data?.value[t] != 'object' && data.value[t] != '' && data.value[t] != undefined) {
                      rf = 1;
                    }
                  }
                }

                virtualNodes.forEach((element) => {
                  if (
                    data.value[t] &&
                    data.value[t].id &&
                    element.get('children').properties.referenceId == data.value[t].id
                  ) {
                    if (
                      propNode[0].get('children').properties.variableName == 'requestedSpareOf' ||
                      propNode[0].get('children').properties.variableName == 'requestedResourcesOf'
                    ) {
                      if (propNode[0].get('children').properties.relProp) {
                        propNode[0].get('children').properties.relProp.forEach((rp) => {
                          const relPropValue = data.value[t][rp];
                          if (relPropValue == element.get('relation')[0].properties[rp]) {
                            l = 1;
                          }
                        });
                      } else {
                        l = 1;
                      }
                    } else {
                      l = 1;
                    }
                  } else if (
                    data.value[t] &&
                    !data.value[t].id &&
                    data.value[t] == element.get('children').properties.referenceId
                  ) {
                    l = 1;
                  }
                });

                if (l == 0 && rf == 1) {
                  let referenceId;
                  let referenceLabel;
                  const relProp = [];
                  if (data.value[t] && data.value[t].id) {
                    referenceId = data.value[t].id.toString();
                    if (propNode[0].get('children').properties.multiLabel) {
                      referenceLabel = data.value[t].labels;
                    } else {
                      referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                    }

                    if (propNode[0].get('children').properties.relProp) {
                      propNode[0].get('children').properties.relProp.forEach((rp) => {
                        if (data.value[t][rp]) {
                          relProp.push({ [rp]: data.value[t][rp] });
                        }
                      });
                      if (
                        propNode[0].get('children').properties.variableName == 'requestedSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'requestedResourcesOf'
                      ) {
                        requestedMaterial = relProp;
                      }
                    }
                  } else if (data.value[t]) {
                    referenceId = data.value[t].toString();
                    referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                  }

                  if (referenceId && referenceId != undefined && referenceLabel && referenceLabel != undefined) {
                    // create or find UNIQUE VIRTUAL NODE and make relation with task

                    ////////////////////////////////////////////////////////// 9-4-24 //////////////////////////////////////////////////////////////////////////////
                    let createdVirtualNode;
                    let virtualNode;

                    let vnMainLabel =
                      variableName == 'createdBy' ||
                      variableName == 'requestedBy' ||
                      variableName == 'executedBy' ||
                      variableName == 'followedBy' ||
                      variableName == 'lastModifiedBy'
                        ? [Neo4jLabelEnum.USERS]
                        : [Neo4jLabelEnum[variableName.toUpperCase()] + 'Main'];

                    virtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
                      vnMainLabel,
                      { isDeleted: false, isCanceled: false, realm },
                      [Neo4jLabelEnum[variableName.toUpperCase()], Neo4jLabelEnum.VIRTUAL],
                      { isDeleted: false, isCanceled: false, referenceId: referenceId },
                      RelationName.PARENT_OF,
                      { isDeleted: false, isCanceled: false },
                      1,
                    );

                    if (!virtualNode || virtualNode?.length == 0) {
                      //const newVirtualNode = new VirtualNode();
                      //V2
                      const newVirtualNode = new BaseVirtualNodeEntityOgm();

                      //V2
                      newVirtualNode.urlType = urlType;
                      newVirtualNode.type = variableName;
                      newVirtualNode.referenceId = referenceId;
                      newVirtualNode.referenceLabel = referenceLabel;

                      // newVirtualNode['urlType'] = urlType;
                      // newVirtualNode['referenceId'] = referenceId;
                      // newVirtualNode['referenceLabel'] = referenceLabel;
                      // newVirtualNode['type'] = variableName;

                      let targetNodeInOtherService;

                      if (urlType === 'POST') {
                        newVirtualNode.url = foreignUrl;
                        targetNodeInOtherService = await this.httpService.post(
                          foreignUrl,
                          {
                            identifier: referenceId,
                            label: referenceLabel,
                          },
                          { authorization },
                        );
                      } else {
                        newVirtualNode.url = foreignUrl + '/' + referenceId;
                        targetNodeInOtherService = await this.httpService.get(newVirtualNode['url'], { authorization });
                      }
                      if (targetNodeInOtherService) {
                        newVirtualNode.name = targetNodeInOtherService.properties.name;
                      } else {
                        newVirtualNode.name = referenceLabel + ' Virtual Node';
                      }

                      if (
                        propNode[0].get('children').properties.variableName == 'requestedSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'requestedResourcesOf'
                      ) {
                        const obj = {};
                        if (newVirtualNode['name']) {
                          obj['name'] = newVirtualNode['name'];
                          //obj["spareReferenceId"]= virtualNode['referenceId'];
                        }
                        requestedMaterial.forEach((material) => {
                          Object.keys(material).forEach((key) => {
                            obj[key] = material[key];
                          });
                        });
                        requestedMaterials.push(obj);
                      }

                      createdVirtualNode = await this.neo4jService.createNode(newVirtualNode, [
                        Neo4jLabelEnum[virtualNodeRelationName],
                        'Virtual',
                      ]);

                      let virtualMainNode = await this.neo4jService.findByLabelAndFilters(
                        vnMainLabel,
                        { isDeleted: false, isCanceled: false, realm },
                        [],
                      );
                      if (virtualMainNode?.length > 0) {
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          virtualMainNode[0].get('n').identity.low,
                          virtualMainNode[0].get('n').labels,
                          { isDeleted: false, isCanceled: false },
                          createdVirtualNode.identity.low,
                          createdVirtualNode.labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.PARENT_OF,
                          { isDeleted: false, isCanceled: false },
                        );
                      }
                    } else {
                      createdVirtualNode = virtualNode[0].get('children');
                    }
                    ///////////////////////////////////////////// 9-4-24 son///////////////////////////////////////////////////////////////////////////

                    const relCondition = { isDeleted: false, isCanceled: false };

                    if (relProp != undefined) {
                      relProp.forEach((rp) => {
                        relCondition[Object.keys(rp)[0]] = Object.values(rp)[0];
                      });
                    }

                    materialTaskSpareNodeId = createdVirtualNode.identity.low;

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +data.identifier,
                      data.label,
                      { isDeleted: false, isCanceled: false },
                      createdVirtualNode.identity.low,
                      createdVirtualNode.labels,
                      { isDeleted: false, isCanceled: false },
                      virtualNodeRelationName,
                      relCondition,
                      RelationDirection.RIGHT,
                    );

                    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                      +data.identifier,
                      data.label,
                      { isDeleted: false, isCanceled: false },
                      createdVirtualNode.identity.low,
                      createdVirtualNode.labels,
                      { isDeleted: false, isCanceled: false },
                      RelationName.HAS_VIRTUAL_RELATION,
                      { isDeleted: false, isCanceled: false },
                      RelationDirection.RIGHT,
                    );
                    if (propNode[0].get('children').properties.relatedNode) {
                      propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                        const childNodefilter = { isDeleted: false, isCanceled: false };
                        if (relatedNode == 'user') {
                          childNodefilter['referenceId'] = user.id;

                          const crntUser = await this.neo4jService.findChildrensByLabelsAndFilters(
                            [Neo4jLabelEnum.USERS],
                            { isDeleted: false, isCanceled: false, realm },
                            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                            childNodefilter,
                            RelationName.PARENT_OF,
                            { isDeleted: false, isCanceled: false },
                            1,
                          );
                          if (crntUser?.length > 0) {
                            if (propNode[0].get('children').properties.variableName == 'requestedSpareOf') {
                              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                createdVirtualNode.identity.low,
                                createdVirtualNode.labels,
                                { isDeleted: false, isCanceled: false },
                                crntUser[0].get('children').identity.low,
                                crntUser[0].get('children').labels,
                                { isDeleted: false, isCanceled: false },
                                RelationName.SPARE_ADDER_FOR_REQUEST,
                                { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                                RelationDirection.RIGHT,
                              );
                            } else if (propNode[0].get('children').properties.variableName == 'requestedResourcesOf') {
                              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                createdVirtualNode.identity.low,
                                createdVirtualNode.labels,
                                { isDeleted: false, isCanceled: false },
                                crntUser[0].get('children').identity.low,
                                crntUser[0].get('children').labels,
                                { isDeleted: false, isCanceled: false },
                                RelationName.RESOURCE_ADDER_FOR_REQUEST,
                                { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                                RelationDirection.RIGHT,
                              );
                            }
                          }
                        }

                        //else ..
                      });
                    }
                    //create virtual node in other db ////

                    // if (propNode[0].get('children').properties.kafkaEvent) {
                    //   const taskUrl = await this.configService.get('TASK_URL')+'/'+data.identifier;
                    //   let  virtualPropertyFieldForTargetDatabase = 'name';
                    //   let taskName = taskRealmNode[0].get('children').properties[virtualPropertyFieldForTargetDatabase];
                    //   dataAll.forEach((item) => {
                    //      if (item.variableName == virtualPropertyFieldForTargetDatabase ) {
                    //       taskName = item.value;
                    //      }
                    //   });

                    //   const itemKafkaObject: CreateKafkaObjectWithTrId = {
                    //     parentId: referenceId,
                    //     parentLabel: referenceLabel,
                    //     referenceId: data.identifier.toString(),
                    //     referenceLabel: data.label,
                    //     url: taskUrl,
                    //     relationName: RelationName.PROCESSED_BY,
                    //     virtualNodeLabels:[Neo4jLabelEnum.VIRTUAL,Neo4jLabelEnum.TASK,typeNode.properties.type],
                    //     virtualPropertyFieldForTargetDatabase:virtualPropertyFieldForTargetDatabase,
                    //     name:taskName,
                    //     trId:trId
                    //   };

                    //   await this.kafkaService.producerSendMessage(propNode[0].get('children').properties.kafkaEvent, JSON.stringify(itemKafkaObject));
                    // }
                  }
                }
              }

              for (let t = 0; t < virtualNodes?.length; t++) {
                let l = 0;
                data.value.forEach((element) => {
                  if (element && element.id && element.id == virtualNodes[t].get('children').properties.referenceId) {
                    if (
                      propNode[0].get('children').properties.variableName == 'requestedSpareOf' ||
                      propNode[0].get('children').properties.variableName == 'requestedResourcesOf'
                    ) {
                      if (propNode[0].get('children').properties.relProp) {
                        propNode[0].get('children').properties.relProp.forEach((rp) => {
                          const relPropValue = element[rp];
                          if (relPropValue == virtualNodes[t].get('relation')[0].properties[rp]) {
                            l = 1;
                          }
                        });
                      } else {
                        l = 1;
                      }
                    } else {
                      l = 1;
                    }
                  } else if (
                    element &&
                    !element.id &&
                    element == virtualNodes[t].get('children').properties.referenceId
                  ) {
                    l = 1;
                  }
                });

                if (l == 0) {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    virtualNodes[t].get('children').identity.low,
                    virtualNodes[t].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    virtualNodeRelationName,
                    { isDeleted: false, isCanceled: false },
                    { isDeleted: true, isCanceled: false, deletedDate: currentDateTimeAsUTC },
                  );
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    virtualNodes[t].get('children').identity.low,
                    virtualNodes[t].get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.HAS_VIRTUAL_RELATION,
                    { isDeleted: false, isCanceled: false },
                    { isDeleted: true, isCanceled: false, deletedDate: currentDateTimeAsUTC },
                  );
                }
              }
              ///////////////////////////////////////////////////////////////////////////////////
            }
          }
        } else {
          //type ağacına ekli olmayanlar için (21.07.2025)

          if (data['variableName'] == 'callId') {
            await this.taskGeneralModel.update({
              where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false   },

              connect: {
               call: [data?.value]?.map((item) => {
               return { where: { node: { uid: item}},
                  edge: { isDeleted: false, isCanceled: false }
                  
                 }
                })
              }
            })
          }

          if (data['variableName'] == 'otherCallId') {
            await this.taskGeneralModel.update({
              where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false   },

              connect: {
               otherCall: data?.value?.map((item) => {
               return { where: { node: { uid: item}},
                  edge: { isDeleted: false, isCanceled: false }
                  
                 }
                })
              }
            })
          }
        }
      }

      await this.taskGeneralModel.update({
        where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
        update: { updatedAt: currentDateTimeAsUTC },
      }); 

      if (updProps) {
        //V2
        convertDateTimesInObjectToOtherTimeZone(updProps, 'UTC');

        updProps['trId'] = trId;
        await this.neo4jService.updateByIdAndFilter(
          +dataAll[0].identifier,
          dataAll[0].label,
          { isDeleted: false, isCanceled: false },
          [],
          updProps,
        );

        await this.taskGeneralModel.update({
        where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
        update: { updatedAt: currentDateTimeAsUTC },
      }); 



      } else {
        const updProps = { trId: trId };
        await this.neo4jService.updateByIdAndFilter(
          +dataAll[0].identifier,
          dataAll[0].label,
          { isDeleted: false, isCanceled: false },
          [],
          updProps,
        );

        await this.taskGeneralModel.update({
        where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
        update: { updatedAt: currentDateTimeAsUTC },
      }); 
      }

      //Task updatedAt update
      await this.neo4jService.updateByIdAndFilter(
        +dataAll[0].identifier,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [],
        { updatedAt: currentDateTimeAsUTC },
      );

      const neo4jQuery: PaginationParams = new PaginationParams();
      const currentSt = await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrensCriteria(
        dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        RelationName.CURRENT_STATE,
        { isDeleted: false, isCanceled: false, hasAssignedToUser: false, hasDone: false },
        1,
        [Neo4jLabelEnum.STATE],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.WILL_ASSIGN_TO,
        { isDeleted: false, isCanceled: false },
        '',
        RelationName.HAS_MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      let  returnedRespose = { users: [] };
      if (currentSt?.length > 0) {
        let users = currentSt.map((user) => {
          return user.get('children_children').properties.referenceId;
        });
        users = [...new Set(users)];
        returnedRespose = { users: users };
        if (requestedMaterials && requestedMaterials?.length > 0) {
          returnedRespose['requestedMaterials'] = requestedMaterials;
          returnedRespose['taskId'] = 'WO' + dataAll[0].identifier;

          const technicalUser = await this.neo4jService.findChildrensByIdAndFilters(
            +materialTaskSpareNodeId,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.SPARE_ADDER_FOR_REQUEST,
            { isDeleted: false, isCanceled: false },
            1,
          );
          const supportUser = await this.neo4jService.findChildrensByIdAndFilters(
            +materialTaskSpareNodeId,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.RESOURCE_ADDER_FOR_REQUEST,
            { isDeleted: false, isCanceled: false },
            1,
          );

          let usr = '';
          if (technicalUser?.length > 0) {
            const realUserNode = await this.getUserById(
              technicalUser[0].get('children').properties.referenceId,
              { authorization }
            );

            if (
              realUserNode &&
              (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
            ) {
              usr = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
              returnedRespose['technicalUser'] = usr + ' (' + technicalUser[0].get('children').properties.name + ')';
            } else {
              usr = technicalUser[0].get('children').properties.name;
              returnedRespose['technicalUser'] = usr;
            }
          }

          let usrSupport = '';
          if (supportUser?.length > 0) {
            const realUserNode = await this.getUserById(
              supportUser[0].get('children').properties.referenceId,
              { authorization }
            );

            if (
              realUserNode &&
              (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null)
            ) {
              usrSupport = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
              returnedRespose['supportUser'] = usr + ' (' + supportUser[0].get('children').properties.name + ')';
            } else {
              usr = supportUser[0].get('children').properties.name;
              returnedRespose['supportUser'] = usrSupport;
            }
          }
        }
      }
  if (templatedBy?.value[0] == 'Issue001'){
   if (!dataAll?.[0]?.updateType || dataAll?.[0]?.updateType != 'rootCause' ) {
     
      
    ////////////// SLA DEĞİŞİKLİĞİ (VARSA) ///////////////////////////////////////////////////////
      if (!depended_on) {
         const relatedWorkFlow = await this.taskGeneralModel.find({
          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
          selectionSet: `
          {
             workSpaceDependedOnConnection(where: {

                node: {isDeleted: false, isCanceled: false},
                edge: {isDeleted: false, isCanceled: false}

             }) {
                edges {
                  node {
                    id
                    referenceId
                  }
                }
             }
           }
          `
         });
         depended_on = relatedWorkFlow?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id;
      }

      let spacePriority;

      if(requestedSpacesForSla){
        const space = await this.httpService.post(this.configService.get("GET_STRUCTURE_URL"),{
          "identifier": requestedSpacesForSla,
          "label": [
            "Space"
          ]
        },{authorization})
        spacePriority= space?.properties?.spacePriority;
      }

      const resDecisionForSLA = await this.dmnService.getBestMatch(
        {
          inputData:    {
            workflow: depended_on?.['value']?.[0] ? depended_on?.['value']?.[0]?.toString():  depended_on ? depended_on.toString() : '',
            requestType: requestTypeforSla != undefined ? requestTypeforSla : '',
            location: requestedSpacesForSla != undefined ? requestedSpacesForSla : '',
            priority: priorityForSla != undefined ? priorityForSla : '',
            spacePriority: spacePriority ? spacePriority : '',
             slaType: workSpaceNode?.[0]?.get('children')?.properties?.slaType  ? workSpaceNode?.[0]?.get('children')?.properties?.slaType : "-",
        },
          dmnCode: 'DMN_WO_GenericV4',
          workspaceId: +workSpaceNode[0].get('parent').identity.low
        })

        let newSlaFromDMN =
        resDecisionForSLA && resDecisionForSLA?.sla !== undefined && resDecisionForSLA?.sla !== 'N/A' ? resDecisionForSLA?.sla : undefined;

        const slaInInput = dataAll.find(({ variableName }) => variableName == 'sla') ? dataAll.find(({ variableName }) =>
          variableName == 'sla')['value']: undefined;

        const currentSlaQuery = await this.taskGeneralModel.find({
          where: {
            id: +dataAll[0].identifier,
            isCanceled:false,
            isDeleted: false
          },
          selectionSet: `
           {
            slaConnection(where: {
            node:{isDeleted: false, isCanceled: false},
            edge: {isDeleted: false, isCanceled: false}
            })
            {
              edges {
                node {
                  id
                }
              }
            }
          }
          `
        });
        const currentSla = currentSlaQuery?.[0]?.slaConnection?.edges?.length > 0 ? currentSlaQuery?.[0]?.slaConnection?.edges[0]?.node?.id : undefined;

        let finalSla;
        if (!currentSla) {
          if (slaInInput) {
             finalSla = slaInInput;
          }
          else if (newSlaFromDMN) {
             finalSla = newSlaFromDMN;
          }
        }
        else {
           if (slaInInput) {
             if (slaInInput != currentSla) {
                 finalSla = slaInInput;
             }
             else {
               if (newSlaFromDMN) {
                 if (newSlaFromDMN != currentSla) {
                   finalSla = newSlaFromDMN;
                 }
               }
             }
           }
           else {

               if (newSlaFromDMN) {
                 if (newSlaFromDMN != currentSla) {
                   finalSla = newSlaFromDMN;
                 }
               }
           }
        };

        if (finalSla)  {
           const currentst = await this.taskGeneralModel.find({
            where: {id:+dataAll[0].identifier, isDeleted: false, isCanceled: false },
            selectionSet: `{
              workSpaceCurrrentStateConnection (where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false, hasDone:false}}) {
              edges {node {
                id
              }}
              }
           }
            `
           })

          const redisKeys = await this.redisService.scanKeys(`*updateStatuCurrentDateTimeAsUTC_${dataAll[0].identifier}*`);
          if (redisKeys?.length > 0) {
            for (let i in redisKeys) {    
              await this.redisService.delete(redisKeys[i]);
            }
          }
          
        
            // currentSla varsa cancel et  final sla i ekle,  current sla yoksa sadece final sla i ekle
          if (currentSla) {   //cancel currentsla
             await this.taskGeneralModel.update({
              where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC,
                sla: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false},
                    edge: {isDeleted: false, isCanceled: false}
                  },
                  update: {
                    edge: {isCanceled: true, canceledDate: currentDateTimeAsUTC},
                  }
                }],
                subSla: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false},
                    edge: {isDeleted: false, isCanceled: false}
                  },
                  update: {
                    edge: {isCanceled: true},
                  }
                }],
                 subSlaOut: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false},
                    edge: {isDeleted: false, isCanceled: false}
                  },
                  update: {
                    edge: {isCanceled: true},
                  }
                }]
              },
              connect:  {
                sla: [{
                  where: {
                    node: { id: finalSla, isDeleted: false, isCanceled: false }
                   },
                   edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC},
                   overwrite:false
               }]
              }
             })
          }
          else {
            await this.taskGeneralModel.update({
              where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC
              },
              connect:  {
                sla: [{
                  where: {
                    node: { id: finalSla, isDeleted: false, isCanceled: false }
                   },
                   edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC},
                   overwrite:false
               }]
              }
              
             })
          }

          // yeni subSla ları bağla

          const newSubSlas = await this.taskGeneralModel.find({
            where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
            selectionSet: ` {
              slaConnection(where: {
                node: {isDeleted: false, isCanceled: false, id: ${finalSla}},
                edge: {isDeleted: false, isCanceled: false}
              }) {
                 edges {
                   node {
                     subSlaConnection(where: {
                      node: {isDeleted: false, isCanceled: false},
                      edge: {isDeleted: false, isCanceled: false}
                     })

                     {
                       edges {
                         node {
                           id
                         }
                       }
                     }

                   }
                 }
              }
          }
            `
          });


      await Promise.all(newSubSlas?.[0]?.slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges.map(async (subSla) => {

            await this.taskGeneralModel.update({
              where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC
              },
              connect: {
                subSla: [{
                  where: { node: { id: subSla?.node?.id, isDeleted: false, isCanceled: false } },

                  edge: { blockStateRealTime:	0.0,
                          blockStatesTime:	0.0,
                          extendTime:	0.0,
                          isCanceled:	false,
                          isContinue:	false,
                          isDeleted:	false,
                          isDone:	false,
                          isRequestedExtendTime:	true,
                          isSucces:	false,
                          realTime:	0.0,
                          totalTime:	0.0 },
                overwrite:false          
             }],

                subSlaOut: [{
                  where: { node: { id: subSla?.node?.id, isDeleted: false, isCanceled: false } },

                  edge: {   isCanceled:	false,
                            isDeleted:	false,
                            isDone:	false },
                overwrite:false
             }]
            }
            })

          }),)





          // Default state e gidiş
          const currentStateQuery = await this.taskGeneralModel.find({
            where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
            selectionSet: `
            {
              workSpaceCurrrentStateConnection(where: {
                node: {isDeleted: false, isCanceled: false},
                edge: {isDeleted: false, isCanceled: false, hasAssignedToUser: true, hasDone: false}
              }) {
                edges {
                   node {id, referenceId,name}
                 }
             },

             workSpaceDefaultStateConnection(where: {
                node: {isDeleted: false, isCanceled: false, isDefault: true},
                edge: {isDeleted: false, isCanceled: false}
              }) {
                edges {
                   node {id, referenceId,name}
                 }
             }

           }

            `
          });

          if (currentStateQuery?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id) {

           let idLabel = new IdentifierLabelDto();
           idLabel.identifier  = dataAll[0].identifier;
           idLabel.identifier_target = currentStateQuery?.[0]?.workSpaceDefaultStateConnection?.edges?.[0]?.node?.id?.toString()

           await this.taskGeneralModel.update({
             where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
             update: {
                updatedAt: currentDateTimeAsUTC,
                workSpaceCurrrentState:[{
                  where: {node: {isDeleted: false, isCanceled: false}, edge: {isDeleted: false, isCanceled: false} },
                  update: {edge: {valid: false}}
                }]
             }
           });

            const statu = await this.updateStatu(idLabel, header);
            returnedRespose["statu"] = statu;
          }

        }

      ////////////// SLA DEĞİŞİKLİĞİ (VARSA) SONU //////////////////////////////////////////////////

    }
      const hasDoneFalse =  await this.taskGeneralModel.find({
        where: {
           id: +dataAll[0].identifier, isCanceled:false, isDeleted:false
        },
        selectionSet: `
          {
            workSpaceCurrrentStateConnection (where: {node: {isDeleted: false, isCanceled:false}, edge:{isDeleted: false, isCanceled:false, hasDone: false  }} ) {
              edges {
                node {
                  nextStateStatesConnection (where: {node: {isDeleted: false, isCanceled:false}, edge:{isDeleted: false, isCanceled:false}} ) {
                    edges {
                     node {
                      id
                     }
                      
                    }
                  }
                }
              }
            }
          }
        `
      })

      const hasApprovedFalse =  await this.taskGeneralModel.find({
        where: {
           id: +dataAll[0].identifier, isCanceled:false, isDeleted:false
        },
        selectionSet: `
          {
            workSpaceCurrrentStateConnection (where: {node: {isDeleted: false, isCanceled:false}, edge:{isDeleted: false, isCanceled:false, hasApproved:false  }} ){
              edges {
                node {
                  nextStateStatesConnection (where: {node: {isDeleted: false, isCanceled:false}, edge:{isDeleted: false, isCanceled:false}} ) {
                    edges {
                     node {
                     id
                     }
                     
                    }
                  }
                }
              }
            }
          }
        `
      })
     if (hasDoneFalse?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.nextStateStatesConnection?.edges?.length > 0) {
        await Promise.all(hasDoneFalse?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.nextStateStatesConnection?.edges?.map(async (item) => {
         if (item?.node?.id) {
           await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${dataAll[0].identifier}_${item?.node?.id?.toString()}`);
         } 
      }),);
     }

     if (hasApprovedFalse?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.nextStateStatesConnection?.edges?.length > 0) {
       await Promise.all(hasApprovedFalse?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.nextStateStatesConnection?.edges?.map(async (item) => {
         if (item?.node?.id) {
           await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${dataAll[0].identifier}_${item?.node?.id?.toString()}`);
         } 
      }),)

    }


  }
  



      return returnedRespose;

    } catch (error) {
      throw new HttpException(
        { message: error.response, code: CustomWorkOrderError.CANNOT_DELETE_DUE_TO_USED_IN_CHILD_NODES, params: {} },
        400,
      );
    }
  }

  //LocalDateTime refactored  (V2)
  async addNodeToTask(dataAll: IdentifierLabelVariableNameValueDto[], header) {
    try {
      dataAll?.forEach((item) => {
        item?.value['amount'] ? (item.value['amount'] = parseFloat(item?.value['amount'])) : undefined;
        item?.value['reserved'] ? (item.value['reserved'] = parseFloat(item?.value['reserved'])) : undefined;
        item?.value['delivered'] ? (item.value['delivered'] = parseFloat(item?.value['delivered'])) : undefined;
        item?.value['count'] ? (item.value['count'] = parseFloat(item?.value['count'])) : undefined;
      });

      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      const trId = 'tr_' + generateUuid();
      const { language, realm, authorization } = header;
      const { user } = header;

      const childNodefilter = { isDeleted: false, isCanceled: false };
      childNodefilter['referenceId'] = user.id;
      const crntUser = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        childNodefilter,
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      const taskRealmNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (taskRealmNode?.length == 0) {
        throw new HttpException('Ana node bulunamadı', HttpStatus.NOT_FOUND);
      }
      const workSpaceNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (workSpaceNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      }

      let typeNode = await this.neo4jService.findChildrensByIdAndFilters(
        +dataAll[0].identifier,
        dataAll[0].label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false, taskId: +dataAll[0].identifier },
        1,
      );
      if (typeNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      } else {
        typeNode = typeNode[0].get('children');
      }

      ///////////////////////////////////////////////  SPARE ////////////////////////////////////////////////////
      if (dataAll[0].variableName == 'usedSpareOf') {
        const userSpareControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((spare) => {
          userSpareControl.push({
            wareHouseId: user.id,
            materialId: spare.id,
            // taskId: dataAll[0].identifier,
            materialLabels: ['Spare', 'Virtual'],
            materialAmount: spare.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('INVENTORY_URL')}/materials/check-existence`;
        const spareAmountControlList = await this.httpService.post(url, userSpareControl, { authorization });
        if (spareAmountControlList?.length > 0) {
          spareAmountControlList.forEach((spareAmount) => {
            if (!spareAmount.materialStatu) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      } else if (dataAll[0].variableName == 'deliveredSpareOf') {
        const wareHouseSpareControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((spare) => {
          wareHouseSpareControl.push({
            wareHouseId: spare.wareHouseId,
            materialId: spare.id,
            taskId: dataAll[0].identifier,
            materialLabels: ['Spare', 'Virtual'],
            materialAmount: spare.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('WAREHOUSE_MAIN_URL')}/materials/check-existence`;
        const spareAmountControlList = await this.httpService.post(url, wareHouseSpareControl, { authorization });
        if (spareAmountControlList?.length > 0) {
          spareAmountControlList.forEach((spareAmount) => {
            if (!spareAmount.status) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      }
      ///////////////////////////////////////////////////////////// RESOURCE ////////////////// /////////////////////
      else if (dataAll[0].variableName == 'usedResourcesOf') {
        const userResourceControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((resource) => {
          userResourceControl.push({
            wareHouseId: user.id,
            materialId: resource.id,
            materialLabels: ['Resource', 'Virtual'],
            materialAmount: resource.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('INVENTORY_URL')}/materials/check-existence/for/resource`;
        const resourceAmountControlList = await this.httpService.post(url, userResourceControl, { authorization });
        if (resourceAmountControlList?.length > 0) {
          resourceAmountControlList.forEach((resourceAmount) => {
            if (!resourceAmount.materialStatu) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      } else if (dataAll[0].variableName == 'deliveredResourcesOf') {
        const wareHouseResourceControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((resource) => {
          wareHouseResourceControl.push({
            wareHouseId: resource.wareHouseId,
            materialId: resource.id,
            taskId: dataAll[0].identifier,
            materialLabels: ['Resource', 'Virtual'],
            materialAmount: resource.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('WAREHOUSE_MAIN_URL')}/materials/check-existence/for/resource`;
        const resourceAmountControlList = await this.httpService.post(url, wareHouseResourceControl, { authorization });
        if (resourceAmountControlList?.length > 0) {
          resourceAmountControlList.forEach((resourceAmount) => {
            if (!resourceAmount.status) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      }
      /////////////////////////////////////////////// spare & resource end //////////////////////////////////////////

      let updProps;
      for (let i = 0; i < dataAll.length; i++) {
        const data = dataAll[i];
        const variableName = data['variableName'];

        const propNode = await this.neo4jService.findChildrensByIdAndFilters(
          typeNode.identity.low,
          typeNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
          { isDeleted: false, isCanceled: false, language, variableName },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (
          propNode.length > 0 &&
          propNode[0].get('children').properties.type == 'relIn' &&
          propNode[0].get('children').properties.relNodeLabel
        ) {
          //relin  classification dışı

          if (propNode[0].get('children').properties.nodePropArray) {
            data.value.forEach(async (effor) => {
              if (propNode[0].get('children').properties.variableName == 'effort') {
                const createEfforEntity = new TaskOgm();
               ;
                let crEffort = {};
                propNode[0].get('children').properties.nodePropArray.forEach((prp) => {
                  crEffort[prp] = effor[prp];
                });

                convertDateTimesInObjectToOtherTimeZone(crEffort, 'UTC');
                 let createEffor = assignDtoPropToEntity(createEfforEntity, crEffort);

                const createEfforNode = await this.neo4jService.createNode(createEffor, [
                  propNode[0].get('children').properties.relNodeLabel,
                ]);

                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +data.identifier,
                  data.label,
                  { isDeleted: false, isCanceled: false },
                  createEfforNode.identity.low,
                  createEfforNode.labels,
                  { isDeleted: false, isCanceled: false },
                  propNode[0].get('children').properties.variableName.toUpperCase(),
                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT,
                );

                await this.taskGeneralModel.update({
                  where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                  update: { updatedAt: currentDateTimeAsUTC },
                }); 

                if (propNode[0].get('children').properties.relatedNode) {
                  propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                    const childNodefilter = { isDeleted: false, isCanceled: false };
                    if (relatedNode == 'user') {
                      childNodefilter['referenceId'] = effor.userId;
                      const crntUser = await this.neo4jService.findChildrensByIdAndFilters(
                        workSpaceNode[0].get('parent').identity.low,
                        workSpaceNode[0].get('parent').labels,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                        childNodefilter,
                        RelationName.HAS_MEMBER,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      if (crntUser?.length > 0) {
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          createEfforNode.identity.low,
                          createEfforNode.labels,
                          { isDeleted: false, isCanceled: false },
                          crntUser[0].get('children').identity.low,
                          crntUser[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.EFFORT_OF,
                          { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                          RelationDirection.RIGHT,
                        );
                      }
                    }
                    //else ..
                  });
                }
              } else if (propNode[0].get('children').properties.variableName == 'note') {
                const createNote = new TaskOgm();
                createNote['note'] = effor;
                data.value.forEach(async (effor) => {
                  propNode[0].get('children').properties.nodePropArray.forEach((prp) => {
                    createNote[prp];
                    createNote[prp] = currentDateTimeAsUTC;
                  });

                  const createNoteNode = await this.neo4jService.createNode(createNote, [
                    propNode[0].get('children').properties.relNodeLabel,
                  ]);

                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    createNoteNode.identity.low,
                    createNoteNode.labels,
                    { isDeleted: false, isCanceled: false },
                    propNode[0].get('children').properties.variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    RelationDirection.RIGHT,
                  );

                 

                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    createNoteNode.identity.low,
                    createNoteNode.labels,
                    { isDeleted: false, isCanceled: false },
                    propNode[0].get('children').properties.variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    RelationDirection.RIGHT,
                  );

                   await this.taskGeneralModel.update({
                  where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                  update: { updatedAt: currentDateTimeAsUTC },
                }); 

                  if (propNode[0].get('children').properties.relatedNode) {
                    propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                      const childNodefilter = { isDeleted: false, isCanceled: false };
                      if (relatedNode == 'user') {
                        childNodefilter['referenceId'] = user.id;
                        const crntUser = await this.neo4jService.findChildrensByIdAndFilters(
                          workSpaceNode[0].get('parent').identity.low,
                          workSpaceNode[0].get('parent').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                          childNodefilter,
                          RelationName.HAS_MEMBER,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (crntUser?.length > 0) {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            createNoteNode.identity.low,
                            createNoteNode.labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0].get('children').identity.low,
                            crntUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.NOTE_OF,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                            RelationDirection.RIGHT,
                          );
                        }
                      }
                      //else ..
                    });
                  }

                  const isStateChangeNote = data?.metadata?.operationType === 'stateChange';

                  // Fetch task's current state and create HAS_STATE_CHANGE relation only if operationType is 'stateChange'
                  if (isStateChangeNote) {
                    // let taskCurrentState = await this.neo4jService.findChildrensByIdAndFilters(
                    //   +data.identifier,
                    //   data.label,
                    //   { isDeleted: false, isCanceled: false },
                    //   [Neo4jLabelEnum.STATE],
                    //   { isDeleted: false, isCanceled: false },
                    //   RelationName.CURRENT_STATE,
                    //   { isDeleted: false, isCanceled: false, hasDone: false, taskId: +data.identifier },
                    //   1,
                    // );

                    // // If not found, try with hasApproved: false
                    // if (taskCurrentState.length == 0) {
                    //   taskCurrentState = await this.neo4jService.findChildrensByIdAndFilters(
                    //     +data.identifier,
                    //     data.label,
                    //     { isDeleted: false, isCanceled: false },
                    //     [Neo4jLabelEnum.STATE],
                    //     { isDeleted: false, isCanceled: false },
                    //     RelationName.CURRENT_STATE,
                    //     { isDeleted: false, isCanceled: false, hasApproved: false, taskId: +data.identifier },
                    //     1,
                    //   );
                    // }

                    // // Create HAS_STATE_CHANGE relation from note to current state if state exists
                    // if (taskCurrentState?.length > 0) {
                    //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    //     createNoteNode.identity.low,
                    //     createNoteNode.labels,
                    //     { isDeleted: false, isCanceled: false },
                    //     taskCurrentState[0].get('children').identity.low,
                    //     taskCurrentState[0].get('children').labels,
                    //     { isDeleted: false, isCanceled: false },
                    //     RelationName.HAS_STATE_CHANGE,
                    //     { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                    //     RelationDirection.RIGHT,
                    //   );
                    // }

                     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +data?.metadata?.stateId,
                        ["State"],
                        { isDeleted: false, isCanceled: false },
                         createNoteNode.identity.low,
                        createNoteNode.labels,
                        { isDeleted: false, isCanceled: false },
                        RelationName.HAS_STATE_CHANGE,
                        { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                        RelationDirection.RIGHT,
                      );
                  }
                });

                  //'noti'
                    this.taskOGMService.dispatchTaskNotifications({
                    taskId: data.identifier,
                    topic: NotificationTopic.TASK_NOTE_ADDED,
                    language,
                    header
                  }).catch(error => {
                    this.logger.error('Failed to dispatch task creation notification:', error);
                  }); 
                }   
            });
          }
        } else if (propNode.length > 0 && propNode[0].get('children').properties.type == 'relOut') {
          const userGroups = await this.workSpaceService.getUsersOrUserGroupsOfContainer(
            { identifier: dataAll[0].identifier, label: dataAll[0].label },
            header,
          );

          const virtualNodeRelationName = propNode[0].get('children').properties.variableName.toUpperCase();

          if (propNode[0].get('children').properties.foreignUrl) {
            const foreignUrl = await this.configService.get(propNode[0].get('children').properties.foreignUrl);
            const urlType = propNode[0].get('children').properties.urlType;
            if (!propNode[0].get('children').properties.uniqueRel) {
              for (let t = 0; t < data?.value?.length; t++) {
                const l = 0;
                let rf = 0;
                if (data?.value[t]) {
                  if (data?.value[t]?.id) {
                    rf = 1;
                  } else {
                    if (typeof data?.value[t] != 'object' && data.value[t] != '' && data.value[t] != undefined) {
                      rf = 1;
                    }
                  }
                }

                if (rf == 1) {
                  let referenceId;
                  let referenceLabel;
                  let spareOrResourceAmount = 0.0;

                  let delivered_wareHouseId;
                  const relProp = [];
                  if (data.value[t] && data.value[t].id) {
                    referenceId = data.value[t].id.toString();
                    if (propNode[0].get('children').properties.multiLabel) {
                      referenceLabel = data.value[t].labels;
                    } else {
                      referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                    }

                    if (propNode[0].get('children').properties.relProp) {
                      propNode[0].get('children').properties.relProp.forEach((rp) => {
                        if (data.value[t][rp]) {
                          if (
                            (propNode[0].get('children').properties.variableName == 'deliveredSpareOf' ||
                              propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') &&
                            rp == 'wareHouseId'
                          ) {
                            relProp.push({ [rp]: data.value[t][rp] });
                            delivered_wareHouseId = data.value[t][rp];
                          } else if (
                            (propNode[0].get('children').properties.variableName == 'usedSpareOf' ||
                              propNode[0].get('children').properties.variableName == 'usedResourcesOf') &&
                            rp == 'hasApproved'
                          ) {
                            data.value[t][rp] = false;
                            relProp.push({ [rp]: data.value[t][rp] });
                          } else {
                            relProp.push({ [rp]: data.value[t][rp] });
                            if (rp == 'amount') {
                              spareOrResourceAmount = parseFloat(data.value[t][rp].toString() ?? '0.0');
                            }
                          }
                        }
                      });

                      if (
                        propNode[0].get('children').properties.variableName == 'deliveredSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'deliveredResourcesOf'
                      ) {
                        let i = 0;
                        relProp.forEach((rp) => {
                          if (rp['hasApproved'] != undefined) {
                            i = 1;
                          }
                        });
                        if (i == 0) {
                          relProp.push({ hasApproved: false });
                        }
                      }

                      if (
                        propNode[0].get('children').properties.variableName == 'usedSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'usedResourcesOf'
                      ) {
                        let i = 0;
                        relProp.forEach((rp) => {
                          if (rp['hasApproved'] != undefined) {
                            i = 1;
                          }
                        });
                        if (i == 0) {
                          relProp.push({ hasApproved: false });
                        }
                      }
                    }
                  } else if (data.value[t]) {
                    referenceId = data.value[t].toString();
                    referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                  }

                  if (referenceId && referenceId != undefined && referenceLabel && referenceLabel != undefined) {
                    //create virtual node in this db
                    const virtualNode = new BaseVirtualNodeEntityOgm();

                    virtualNode.urlType = urlType;
                    virtualNode.type = variableName;
                    virtualNode.referenceId = referenceId;
                    virtualNode.referenceLabel = referenceLabel;

                    let targetNodeInOtherService;

                    if (urlType === 'POST') {
                      virtualNode.url = foreignUrl;
                      targetNodeInOtherService = await this.httpService.post(
                        foreignUrl,
                        {
                          identifier: referenceId,
                          label: referenceLabel,
                        },
                        { authorization },
                      );
                    } else {
                      virtualNode.url = foreignUrl + '/' + referenceId;
                      targetNodeInOtherService = await this.httpService.get(virtualNode['url'], { authorization });
                    }
                    if (targetNodeInOtherService) {
                      virtualNode.name = targetNodeInOtherService.properties.name;
                    } else {
                      virtualNode.name = referenceLabel + ' Virtual Node';
                    }

                    const relCondition = { isDeleted: false, isCanceled: false };

                    if (relProp != undefined) {
                      relProp.forEach((rp) => {
                        relCondition[Object.keys(rp)[0]] = Object.values(rp)[0];
                      });
                    }

                    let spareVirtualNodeForCurrentUser;
                    let spareVirtualNode;
                    let spareTaskUseRelation;
                    let spareVirtualNodeAll;

                    let resourceVirtualNodeForCurrentUser;
                    let resourceVirtualNode;
                    let resourceTaskUseRelation;
                    let resourceVirtualNodeAll;

                    if (propNode[0].get('children').properties.variableName == 'deliveredSpareOf') {
                      spareVirtualNodeAll = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.DELIVEREDSPAREOF,
                        { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                        1,
                      );
                      if (spareVirtualNodeAll?.length > 0) {
                        spareVirtualNode = spareVirtualNodeAll[0].get('relation');

                        spareVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.REQUESTEDSPAREOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.SPARE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            1,
                          );
                      }
                    } else if (propNode[0].get('children').properties.variableName == 'usedSpareOf') {
                      spareTaskUseRelation = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.USEDSPAREOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );

                      if (spareTaskUseRelation?.length > 0) {
                        spareVirtualNode = spareTaskUseRelation[0].get('relation');

                        spareVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.USEDSPAREOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.SPARE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            1,
                          );
                      }
                    } else if (propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') {
                      resourceVirtualNodeAll = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.DELIVEREDRESOURCESOF,
                        { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                        1,
                      );
                      if (resourceVirtualNodeAll?.length > 0) {
                        resourceVirtualNode = resourceVirtualNodeAll[0].get('relation');

                        resourceVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.REQUESTEDRESOURCESOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.RESOURCE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            1,
                          );
                      }
                    } else if (propNode[0].get('children').properties.variableName == 'usedResourcesOf') {
                      resourceTaskUseRelation = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.USEDRESOURCESOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );

                      if (resourceTaskUseRelation?.length > 0) {
                        resourceVirtualNode = resourceTaskUseRelation[0].get('relation');
                        resourceVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.USEDRESOURCESOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.RESOURCE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            1,
                          );
                      }
                    }

                    if (
                      (spareVirtualNode && spareVirtualNode?.length > 0) ||
                      (resourceVirtualNode && resourceVirtualNode?.length > 0)
                    ) {
                      if (propNode[0].get('children').properties.variableName == 'deliveredSpareOf') {
                        let usr;
                        await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                          { isDeleted: false, isCanceled: false, referenceId: referenceId },
                          RelationName.DELIVEREDSPAREOF,
                          { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                          {
                            amount:
                              spareVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          },
                          RelationDirection.RIGHT,
                        );
                         await this.taskGeneralModel.update({
                          where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                          update: { updatedAt: currentDateTimeAsUTC },
                        }); 
                        if (spareVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            spareVirtualNodeForCurrentUser[0].get('children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            spareVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            {
                              amount:
                                spareVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = spareVirtualNodeForCurrentUser[0].get('children_children').identity.low;
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            spareVirtualNodeAll[0].get('children').identity.low,
                            spareVirtualNodeAll[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = crntUser[0]?.get('children')?.identity.low;
                        }
                        //depodan çokışı onaylanan miktarın hangi tarihte onaylandığı bilgisi, depo id  ve miktar  bir node a yazılarak kullanıcı node una bağlanır. 18 kasım 24

                        const detail = new BaseCommonObject();

                        await this.userMaterialDeliverDetailModel.create({
                          input: [
                            {
                              ...detail,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              deliveredDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                getCurrentTimeForTimeZone('UTC'),
                              )),
                              parentOfUser: {
                                connect: {
                                  where: {
                                    node: {
                                      id: usr,
                                    },
                                  },
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false,
                                  },
                                },
                              },
                              parentOfSpare: {
                                connect: {
                                  where: {
                                    node: {
                                      referenceId: referenceId,
                                      isCanceled: false,
                                      isDeleted: false,
                                      parentOfSpareConnection: {
                                        node: { realm, isCanceled: false, isDeleted: false },
                                        edge: { isCanceled: false, isDeleted: false },
                                      },
                                    },
                                  },
                                  edge: { isCanceled: false, isDeleted: false },
                                },
                              },
                            },
                          ],
                        });
                        /////////////////////////////////////////////////////////////////////////////////////////////////////////////////  18 kasım 24
                      } else if (propNode[0].get('children').properties.variableName == 'usedSpareOf') {
                        let usr;
                        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          spareTaskUseRelation[0].get('children').identity.low,
                          spareTaskUseRelation[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.USEDSPAREOF,
                          { isDeleted: false, isCanceled: false },
                          {
                            amount:
                              spareVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          },
                          RelationDirection.RIGHT,
                        );

                         await this.taskGeneralModel.update({
                  where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                  update: { updatedAt: currentDateTimeAsUTC },
                }); 

                        if (spareVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            spareVirtualNodeForCurrentUser[0].get('children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            spareVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            {
                              amount:
                                spareVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = spareVirtualNodeForCurrentUser[0].get('children_children').identity.low;
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            spareTaskUseRelation[0].get('children').identity.low,
                            spareTaskUseRelation[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_USE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = crntUser[0]?.get('children')?.identity.low;
                        }

                        const detail = new BaseCommonObject();

                        await this.userMaterialUseDetailModel.create({
                          input: [
                            {
                              ...detail,
                              taskId: +data.identifier,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'), //+relCondition['amount'],
                              usedDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                getCurrentTimeForTimeZone('UTC'),
                              )),
                              parentOfUser: {
                                connect: {
                                  where: {
                                    node: {
                                      id: usr,
                                    },
                                  },
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false,
                                  },
                                },
                              },
                              parentOfSpare: {
                                connect: {
                                  where: {
                                    node: {
                                      referenceId: referenceId,
                                      isCanceled: false,
                                      isDeleted: false,
                                      parentOfSpareConnection: {
                                        node: { realm, isCanceled: false, isDeleted: false },
                                        edge: { isCanceled: false, isDeleted: false },
                                      },
                                    },
                                  },
                                  edge: { isCanceled: false, isDeleted: false },
                                },
                              },
                            },
                          ],
                        });
                      } else if (propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') {
                        let usr;
                        await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                          { isDeleted: false, isCanceled: false, referenceId: referenceId },
                          RelationName.DELIVEREDRESOURCESOF,
                          { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                          {
                            amount:
                              resourceVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          },
                          RelationDirection.RIGHT,
                        );
                         await this.taskGeneralModel.update({
                  where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                  update: { updatedAt: currentDateTimeAsUTC },
                }); 
                        if (resourceVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            resourceVirtualNodeForCurrentUser[0].get('children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            {
                              amount:
                                resourceVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low;
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            resourceVirtualNodeAll[0].get('children').identity.low,
                            resourceVirtualNodeAll[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = crntUser[0]?.get('children')?.identity.low;
                        }

                        //depodan çıkışı onaylanan miktarın hangi tarihte onaylandığı bilgisi, depo id  ve miktar  bir node a yazılarak kullanıcı node una bağlanır. 18 kasım 24

                        const detail = new BaseCommonObject();

                        await this.userMaterialDeliverDetailModel.create({
                          input: [
                            {
                              ...detail,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'), //+relCondition['amount'],
                              deliveredDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                getCurrentTimeForTimeZone('UTC'),
                              )),
                              parentOfUser: {
                                connect: {
                                  where: {
                                    node: {
                                      id: usr,
                                    },
                                  },
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false,
                                  },
                                },
                              },
                              parentOfResource: {
                                connect: {
                                  where: {
                                    node: {
                                      referenceId: referenceId,
                                      isCanceled: false,
                                      isDeleted: false,
                                      parentOfResourceConnection: {
                                        node: { realm, isCanceled: false, isDeleted: false },
                                        edge: { isCanceled: false, isDeleted: false },
                                      },
                                    },
                                  },
                                  edge: { isCanceled: false, isDeleted: false },
                                },
                              },
                            },
                          ],
                        });
                        /////////////////////////////////////////////////////////////////////////////////////////////////////////////////  18 kasım 24
                      } else if (propNode[0].get('children').properties.variableName == 'usedResourcesOf') {
                        let usr;
                        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          resourceTaskUseRelation[0].get('children').identity.low,
                          resourceTaskUseRelation[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.USEDRESOURCESOF,
                          { isDeleted: false, isCanceled: false },
                          {
                            amount:
                              resourceVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          }, //+relCondition['amount'] },
                          RelationDirection.RIGHT,
                        );

                         await this.taskGeneralModel.update({
                  where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                  update: { updatedAt: currentDateTimeAsUTC },
                }); 

                        if (resourceVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            resourceVirtualNodeForCurrentUser[0].get('children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            {
                              amount:
                                resourceVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low;
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            resourceTaskUseRelation[0].get('children').identity.low,
                            resourceTaskUseRelation[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_USE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = crntUser[0]?.get('children')?.identity.low;
                        }

                        const detail = new BaseCommonObject();

                        await this.userMaterialUseDetailModel.create({
                          input: [
                            {
                              ...detail,
                              taskId: +data.identifier,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'), //+relCondition['amount'],
                              usedDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                getCurrentTimeForTimeZone('UTC'),
                              )),
                              parentOfUser: {
                                connect: {
                                  where: {
                                    node: {
                                      id: usr,
                                    },
                                  },
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false,
                                  },
                                },
                              },
                              parentOfResource: {
                                connect: {
                                  where: {
                                    node: {
                                      referenceId: referenceId,
                                      isCanceled: false,
                                      isDeleted: false,
                                      parentOfResourceConnection: {
                                        node: { realm, isCanceled: false, isDeleted: false },
                                        edge: { isCanceled: false, isDeleted: false },
                                      },
                                    },
                                  },
                                  edge: { isCanceled: false, isDeleted: false },
                                },
                              },
                            },
                          ],
                        });
                      }
                    } else {
                      ///////////////////////////////////////////// 9-4-24 ///////////////////////////////////////////////////////////////////////////
                      let vnMainLabel = [Neo4jLabelEnum[variableName.toUpperCase()] + 'Main'];
                      let virtualMainNode = await this.neo4jService.findByLabelAndFilters(
                        vnMainLabel,
                        { isDeleted: false, isCanceled: false, realm },
                        [],
                      );

                      const hasVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
                        virtualMainNode[0]?.get('n').identity.low,
                        virtualMainNode[0]?.get('n').labels,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum[virtualNodeRelationName], 'Virtual'],
                        { isDeleted: false, isCanceled: false, referenceId },
                        RelationName.PARENT_OF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let createdVirtualNode;
                      if (!hasVirtualNode || hasVirtualNode?.length == 0) {
                        createdVirtualNode = await this.neo4jService.createNode(virtualNode, [
                          Neo4jLabelEnum[virtualNodeRelationName],
                          'Virtual',
                        ]);
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          virtualMainNode[0]?.get('n').identity.low,
                          virtualMainNode[0]?.get('n').labels,
                          { isDeleted: false, isCanceled: false },
                          createdVirtualNode.identity.low,
                          createdVirtualNode.labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.PARENT_OF,
                          { isDeleted: false, isCanceled: false },
                          RelationDirection.RIGHT,
                        );
                      } else {
                        createdVirtualNode = hasVirtualNode[0]?.get('children');
                      }

                      relCondition['amount'] = parseFloat(relCondition['amount'].toString() ?? '0.0');

                      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        createdVirtualNode.identity.low,
                        createdVirtualNode.labels,
                        { isDeleted: false, isCanceled: false },
                        virtualNodeRelationName,
                        relCondition,
                        RelationDirection.RIGHT,
                      );
                      
                      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        createdVirtualNode.identity.low,
                        createdVirtualNode.labels,
                        { isDeleted: false, isCanceled: false },
                        RelationName.HAS_VIRTUAL_RELATION,
                        { isDeleted: false, isCanceled: false },
                        RelationDirection.RIGHT,
                      );

                       await this.taskGeneralModel.update({
                  where: { id: +dataAll[0].identifier, isDeleted: false, isCanceled: false },
                  update: { updatedAt: currentDateTimeAsUTC },
                }); 


                      if (
                        propNode[0].get('children').properties.variableName == 'usedSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'usedResourcesOf'
                      ) {
                        const relationNameForUse =
                          propNode[0].get('children').properties.variableName == 'usedSpareOf'
                            ? RelationName.SPARE_ADDER_FOR_USE
                            : RelationName.RESOURCE_ADDER_FOR_USE;
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          createdVirtualNode.identity.low,
                          createdVirtualNode.labels,
                          { isDeleted: false, isCanceled: false },
                          crntUser[0]?.get('children')?.identity.low,
                          crntUser[0]?.get('children')?.labels,
                          { isDeleted: false, isCanceled: false },
                          relationNameForUse,
                          {
                            isDeleted: false,
                            isCanceled: false,
                            amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            taskId: +data.identifier,
                            hasApproved: false,
                          },
                          RelationDirection.RIGHT,
                        );

                        const detail = new BaseCommonObject();

                        if (relationNameForUse == RelationName.SPARE_ADDER_FOR_USE) {
                          await this.userMaterialUseDetailModel.create({
                            input: [
                              {
                                ...detail,
                                taskId: +data.identifier,
                                amount: parseFloat(relCondition['amount'].toString() ?? '0.0'), //+relCondition['amount'],
                                usedDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                  getCurrentTimeForTimeZone('UTC'),
                                )),
                                parentOfUser: {
                                  connect: {
                                    where: {
                                      node: {
                                        id: crntUser[0]?.get('children')?.identity.low,
                                      },
                                    },
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                  },
                                },
                                parentOfSpare: {
                                  connect: {
                                    where: {
                                      node: {
                                        referenceId: referenceId,
                                        isCanceled: false,
                                        isDeleted: false,
                                        parentOfSpareConnection: {
                                          node: { realm, isCanceled: false, isDeleted: false },
                                          edge: { isCanceled: false, isDeleted: false },
                                        },
                                      },
                                    },
                                    edge: { isCanceled: false, isDeleted: false },
                                  },
                                },
                              },
                            ],
                          });
                        } else if (relationNameForUse == RelationName.RESOURCE_ADDER_FOR_USE) {
                          const detail = new BaseCommonObject();

                          await this.userMaterialUseDetailModel.create({
                            input: [
                              {
                                ...detail,
                                taskId: +data.identifier,
                                amount: parseFloat(relCondition['amount'].toString() ?? '0.0'), //+relCondition['amount'],
                                usedDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                  getCurrentTimeForTimeZone('UTC'),
                                )),
                                parentOfUser: {
                                  connect: {
                                    where: {
                                      node: {
                                        id: crntUser[0]?.get('children')?.identity.low,
                                      },
                                    },
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                  },
                                },
                                parentOfResource: {
                                  connect: {
                                    where: {
                                      node: {
                                        referenceId: referenceId,
                                        isCanceled: false,
                                        isDeleted: false,
                                        parentOfResourceConnection: {
                                          node: { realm, isCanceled: false, isDeleted: false },
                                          edge: { isCanceled: false, isDeleted: false },
                                        },
                                      },
                                    },
                                    edge: { isCanceled: false, isDeleted: false },
                                  },
                                },
                              },
                            ],
                          });
                        }
                      }
                      ///////////////////////////////////////////// 9-4-24 son///////////////////////////////////////////////////////////////////////////

                      if (propNode[0].get('children').properties.relatedNode) {
                        propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                          if (relatedNode == 'user') {
                            if (crntUser?.length > 0) {
                              let relationNameForResource;
                              let relationNameForSpare;

                              if (createdVirtualNode.labels?.includes(Neo4jLabelEnum.SPARE)) {
                                relationNameForSpare = propNode[0]
                                  .get('children')
                                  .properties.variableName.includes('used')
                                  ? RelationName.SPARE_ADDER_FOR_USE
                                  : RelationName.SPARE_ADDER_FOR_DELIVER;
                                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                  createdVirtualNode.identity.low,
                                  createdVirtualNode.labels,
                                  { isDeleted: false, isCanceled: false },
                                  crntUser[0].get('children').identity.low,
                                  crntUser[0].get('children').labels,
                                  { isDeleted: false, isCanceled: false },
                                  relationNameForSpare,
                                  {
                                    isDeleted: false,
                                    isCanceled: false,
                                    taskId: +data.identifier,
                                    ...(relationNameForSpare == RelationName.SPARE_ADDER_FOR_DELIVER && {
                                      wareHouseId: +relCondition['wareHouseId'],
                                    }),
                                    //...(relationNameForSpare == RelationName.SPARE_ADDER_FOR_USE && {amount:+relCondition['amount'],
                                    amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                                    hasApproved: false,
                                  },
                                  RelationDirection.RIGHT,
                                );
                              } else if (createdVirtualNode.labels?.includes(Neo4jLabelEnum.RESOURCE)) {
                                relationNameForResource = propNode[0]
                                  .get('children')
                                  .properties.variableName.includes('used')
                                  ? RelationName.RESOURCE_ADDER_FOR_USE
                                  : RelationName.RESOURCE_ADDER_FOR_DELIVER;
                                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                  createdVirtualNode.identity.low,
                                  createdVirtualNode.labels,
                                  { isDeleted: false, isCanceled: false },
                                  crntUser[0].get('children').identity.low,
                                  crntUser[0].get('children').labels,
                                  { isDeleted: false, isCanceled: false },
                                  relationNameForResource,
                                  {
                                    isDeleted: false,
                                    isCanceled: false,
                                    taskId: +data.identifier,
                                    ...(relationNameForResource == RelationName.RESOURCE_ADDER_FOR_DELIVER && {
                                      wareHouseId: +relCondition['wareHouseId'],
                                    }),
                                    //...(relationNameForResource == RelationName.RESOURCE_ADDER_FOR_USE && {amount:+relCondition['amount'],
                                    amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                                    hasApproved: false,
                                  },
                                  RelationDirection.RIGHT,
                                );
                              }

                              if (
                                (relationNameForSpare &&
                                  relationNameForSpare == RelationName.SPARE_ADDER_FOR_DELIVER) ||
                                (relationNameForResource &&
                                  relationNameForResource == RelationName.RESOURCE_ADDER_FOR_DELIVER)
                              ) {
                                //depodan çıkışı onaylanan miktarın hangi tarihte onaylandığı bilgisi, depo id  ve miktar  bir node a yazılarak kullanıcı node una bağlanır. 18 kasım 24

                                const detail = new BaseCommonObject();
                                await this.userMaterialDeliverDetailModel.create({
                                  input: [
                                    {
                                      ...detail,
                                      taskId: +data.identifier,
                                      wareHouseId: +relCondition['wareHouseId'],
                                      amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                                      deliveredDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                        getCurrentTimeForTimeZone('UTC'),
                                      )),
                                      parentOfUser: {
                                        connect: {
                                          where: {
                                            node: {
                                              id: crntUser[0].get('children').identity.low,
                                            },
                                          },
                                          edge: {
                                            isCanceled: false,
                                            isDeleted: false,
                                          },
                                        },
                                      },
                                      ...(relationNameForSpare == RelationName.SPARE_ADDER_FOR_DELIVER && {
                                        parentOfSpare: {
                                          connect: {
                                            where: {
                                              node: {
                                                referenceId: referenceId,
                                                isCanceled: false,
                                                isDeleted: false,
                                                parentOfSpareConnection: {
                                                  node: { realm, isCanceled: false, isDeleted: false },
                                                  edge: { isCanceled: false, isDeleted: false },
                                                },
                                              },
                                            },
                                            edge: { isCanceled: false, isDeleted: false },
                                          },
                                        },
                                      }),
                                      ...(relationNameForResource == RelationName.RESOURCE_ADDER_FOR_DELIVER && {
                                        parentOfResource: {
                                          connect: {
                                            where: {
                                              node: {
                                                referenceId: referenceId,
                                                isCanceled: false,
                                                isDeleted: false,
                                                parentOfResourceConnection: {
                                                  node: { realm, isCanceled: false, isDeleted: false },
                                                  edge: { isCanceled: false, isDeleted: false },
                                                },
                                              },
                                            },
                                            edge: { isCanceled: false, isDeleted: false },
                                          },
                                        },
                                      }),
                                    },
                                  ],
                                });
                                /////////////////////////////////////////////////////////////////////////////////////////////////////////////////  18 kasım 24
                              }
                            }
                          }

                          //else ..
                        });
                      }
                    }

                    // SPARE
                    if (propNode[0].get('children').properties.variableName == 'usedSpareOf') {
                      const userInventoryUrl =
                        (await this.configService.get('INVENTORY_URL')) + '/materials/usedReserved/material';
                      await this.httpService.post(
                        userInventoryUrl,
                        {
                          wareHouseType: 'user',
                          wareHouseId: 'test', //kalkacak
                          taskId: +data.identifier,
                          reserved: [{ id: referenceId, amount: spareOrResourceAmount, wareHouseId: user.id }],
                        },
                        { authorization },
                      );
                    }

                    if (propNode[0].get('children').properties.variableName == 'deliveredSpareOf') {
                      const requestedSpare = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.REQUESTEDSPAREOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let requestedUser = '';
                      if (requestedSpare?.length > 0) {
                        const spareUser = await this.neo4jService.findChildrensByIdAndFilters(
                          requestedSpare[0].get('children').identity.low,
                          requestedSpare[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                          { isDeleted: false, isCanceled: false },
                          RelationName.SPARE_ADDER_FOR_REQUEST,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (spareUser?.length > 0) {
                          requestedUser = spareUser[0].get('children').properties.referenceId;
                        }
                      }

                      const wareHouseUrl =
                        (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/materials/deliveredReserved';
                      await this.httpService.post(
                        wareHouseUrl,
                        {
                          userId: requestedUser ?? '-',
                          taskId: +data.identifier,
                          reserved: [
                            { id: referenceId, amount: spareOrResourceAmount, wareHouseId: delivered_wareHouseId },
                          ],
                        },
                        { authorization },
                      );
                    }

                    // RESOURCE
                    if (propNode[0].get('children').properties.variableName == 'usedResourcesOf') {
                      const userInventoryUrl =
                        (await this.configService.get('INVENTORY_URL')) +
                        '/materials/usedReserved/material/for/Resource';
                      await this.httpService.post(
                        userInventoryUrl,
                        {
                          wareHouseType: 'user',
                          wareHouseId: 'test', //kalkacak
                          taskId: +data.identifier,
                          reserved: [{ id: referenceId, amount: spareOrResourceAmount, wareHouseId: user.id }],
                        },
                        { authorization },
                      );
                    }

                    if (propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') {
                      const requestedResource = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.REQUESTEDRESOURCESOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let requestedUser = '';
                      if (requestedResource?.length > 0) {
                        const resourceUser = await this.neo4jService.findChildrensByIdAndFilters(
                          requestedResource[0].get('children').identity.low,
                          requestedResource[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                          { isDeleted: false, isCanceled: false },
                          RelationName.RESOURCE_ADDER_FOR_REQUEST,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (resourceUser?.length > 0) {
                          requestedUser = resourceUser[0].get('children').properties.referenceId;
                        }
                      }

                      const wareHouseUrl =
                        (await this.configService.get('WAREHOUSE_MAIN_URL')) +
                        '/materials/deliveredReserved/for/resource';
                      await this.httpService.post(
                        wareHouseUrl,
                        {
                          userId: requestedUser ?? '-',
                          taskId: +data.identifier,
                          reserved: [
                            { id: referenceId, amount: spareOrResourceAmount, wareHouseId: delivered_wareHouseId },
                          ],
                        },
                        { authorization },
                      );
                    }
                  }
                }
              }
            }
          }
        } else {
          //relAll
        }
      }

      //Task updatedAt update
      await this.neo4jService.updateByIdAndFilter(
        +dataAll[0].identifier,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [],
        { updatedAt: currentDateTimeAsUTC },
      );

      return 'added';
    } catch (error) {
      throw error;
    }
  }

  //LocalDateTime refactored  (V2)
  async addNodeToSubTask(dataAll: any[], header) {
    try {
      dataAll?.forEach((item) => {
        item?.value['amount'] ? (item.value['amount'] = parseFloat(item?.value['amount'])) : undefined;
        item?.value['reserved'] ? (item.value['reserved'] = parseFloat(item?.value['reserved'])) : undefined;
        item?.value['delivered'] ? (item.value['delivered'] = parseFloat(item?.value['delivered'])) : undefined;
        item?.value['count'] ? (item.value['count'] = parseFloat(item?.value['count'])) : undefined;
      });

      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      if (dataAll[0].variableName == 'deliveredSpareOf') {
        //dataAll[0].value[0].wareHouseId = '2869';    //depo1
        //   // dataAll[0].value[1].wareHouseId = '2871'; //depo2
        //   // dataAll[0].value[2].wareHouseId = '2873'; //depo3
      }
      const trId = 'tr_' + generateUuid();
      const { language, realm, authorization } = header;
      const { user } = header;

      const childNodefilter = { isDeleted: false, isCanceled: false };
      childNodefilter['referenceId'] = user.id;
      const crntUser = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, isCanceled: false, realm },
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        childNodefilter,
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      const workSpaceNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +dataAll[0].taskId,
        dataAll[0].taskLabel,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (workSpaceNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      }

      let typeNode = await this.neo4jService.findChildrensByIdAndFilters(
        +dataAll[0].taskId,
        dataAll[0].taskLabel,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false, taskId: +dataAll[0].taskId },
        1,
      );
      if (typeNode.length == 0) {
        throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      } else {
        typeNode = typeNode[0].get('children');
      }

      if (dataAll[0].variableName == 'usedSpareOf') {
        const userSpareControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((spare) => {
          userSpareControl.push({
            wareHouseId: user.id,
            materialId: spare.id,
            // taskId: dataAll[0].identifier,
            materialLabels: ['Spare', 'Virtual'],
            materialAmount: spare.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('INVENTORY_URL')}/materials/check-existence`;
        const spareAmountControlList = await this.httpService.post(url, userSpareControl, { authorization });
        if (spareAmountControlList?.length > 0) {
          spareAmountControlList.forEach((spareAmount) => {
            if (!spareAmount.materialStatu) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      } else if (dataAll[0].variableName == 'deliveredSpareOf') {
        const wareHouseSpareControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((spare) => {
          wareHouseSpareControl.push({
            wareHouseId: spare.wareHouseId,
            materialId: spare.id,
            taskId: dataAll[0].identifier,
            materialLabels: ['Spare', 'Virtual'],
            materialAmount: spare.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('WAREHOUSE_MAIN_URL')}/materials/check-existence`;
        const spareAmountControlList = await this.httpService.post(url, wareHouseSpareControl, { authorization });
        if (spareAmountControlList?.length > 0) {
          spareAmountControlList.forEach((spareAmount) => {
            if (!spareAmount.status) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      } else if (dataAll[0].variableName == 'usedResourcesOf') {
        const userResourceControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((resource) => {
          userResourceControl.push({
            wareHouseId: user.id,
            materialId: resource.id,
            // taskId: dataAll[0].identifier,
            materialLabels: ['Resource', 'Virtual'],
            materialAmount: resource.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('INVENTORY_URL')}/materials/check-existence/for/resource`;
        const resourceAmountControlList = await this.httpService.post(url, userResourceControl, { authorization });
        if (resourceAmountControlList?.length > 0) {
          resourceAmountControlList.forEach((resourceAmount) => {
            if (!resourceAmount.materialStatu) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      } else if (dataAll[0].variableName == 'deliveredResourcesOf') {
        const wareHouseResourceControl = [];
        let storageIsEnough = true;
        dataAll[0].value.forEach((resource) => {
          wareHouseResourceControl.push({
            wareHouseId: resource.wareHouseId,
            materialId: resource.id,
            taskId: dataAll[0].identifier,
            materialLabels: ['Resource', 'Virtual'],
            materialAmount: resource.amount,
            firstControl: true,
          });
        });

        const url = `${await this.configService.get('WAREHOUSE_MAIN_URL')}/materials/check-existence/for/resource`;
        const resourceAmountControlList = await this.httpService.post(url, wareHouseResourceControl, { authorization });
        if (resourceAmountControlList?.length > 0) {
          resourceAmountControlList.forEach((resourceAmount) => {
            if (!resourceAmount.status) {
              storageIsEnough = false;
            }
          });
          if (!storageIsEnough) {
            WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
          }
        }
      }

      let updProps;
      for (let i = 0; i < dataAll.length; i++) {
        const data = dataAll[i];
        const variableName = data['variableName'];

        const propNode = await this.neo4jService.findChildrensByIdAndFilters(
          typeNode.identity.low,
          typeNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
          { isDeleted: false, isCanceled: false, language, variableName },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (
          propNode.length > 0 &&
          propNode[0].get('children').properties.type == 'relIn' &&
          propNode[0].get('children').properties.relNodeLabel
        ) {
          //relin  classification dışı

          if (propNode[0].get('children').properties.nodePropArray) {
            data.value.forEach(async (effor) => {
              if (propNode[0].get('children').properties.variableName == 'effort') {
                const createEffor = new TaskOgm();
                propNode[0].get('children').properties.nodePropArray.forEach((prp) => {
                  createEffor[prp] = effor[prp];
                });
                convertDateTimesInObjectToOtherTimeZone(createEffor, 'UTC');
                const createEfforNode = await this.neo4jService.createNode(createEffor, [
                  propNode[0].get('children').properties.relNodeLabel,
                ]);

                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  +data.identifier,
                  data.label,
                  { isDeleted: false, isCanceled: false },
                  createEfforNode.identity.low,
                  createEfforNode.labels,
                  { isDeleted: false, isCanceled: false },
                  propNode[0].get('children').properties.variableName.toUpperCase(),
                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT,
                );

                if (propNode[0].get('children').properties.relatedNode) {
                  propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                    const childNodefilter = { isDeleted: false, isCanceled: false };
                    if (relatedNode == 'user') {
                      childNodefilter['referenceId'] = user.id;
                      const crntUser = await this.neo4jService.findChildrensByIdAndFilters(
                        workSpaceNode[0].get('parent').identity.low,
                        workSpaceNode[0].get('parent').labels,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                        childNodefilter,
                        RelationName.HAS_MEMBER,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      if (crntUser?.length > 0) {
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          createEfforNode.identity.low,
                          createEfforNode.labels,
                          { isDeleted: false, isCanceled: false },
                          crntUser[0].get('children').identity.low,
                          crntUser[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.EFFORT_OF,
                          { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                          RelationDirection.RIGHT,
                        );
                      }
                    }
                    //else ..
                  });
                }
              } else if (propNode[0].get('children').properties.variableName == 'note') {
                const createNote = new TaskOgm();
                createNote['note'] = effor;
                data.value.forEach(async (effor) => {
                  propNode[0].get('children').properties.nodePropArray.forEach((prp) => {
                    createNote[prp];
                    createNote[prp] = currentDateTimeAsUTC;
                  });

                  const createNoteNode = await this.neo4jService.createNode(createNote, [
                    propNode[0].get('children').properties.relNodeLabel,
                  ]);

                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    createNoteNode.identity.low,
                    createNoteNode.labels,
                    { isDeleted: false, isCanceled: false },
                    propNode[0].get('children').properties.variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    RelationDirection.RIGHT,
                  );

                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    +data.identifier,
                    data.label,
                    { isDeleted: false, isCanceled: false },
                    createNoteNode.identity.low,
                    createNoteNode.labels,
                    { isDeleted: false, isCanceled: false },
                    propNode[0].get('children').properties.variableName.toUpperCase(),
                    { isDeleted: false, isCanceled: false },
                    RelationDirection.RIGHT,
                  );

                  if (propNode[0].get('children').properties.relatedNode) {
                    propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                      const childNodefilter = { isDeleted: false, isCanceled: false };
                      if (relatedNode == 'user') {
                        childNodefilter['referenceId'] = user.id;
                        const crntUser = await this.neo4jService.findChildrensByIdAndFilters(
                          workSpaceNode[0].get('parent').identity.low,
                          workSpaceNode[0].get('parent').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                          childNodefilter,
                          RelationName.HAS_MEMBER,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (crntUser?.length > 0) {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            createNoteNode.identity.low,
                            createNoteNode.labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0].get('children').identity.low,
                            crntUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.NOTE_OF,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier },
                            RelationDirection.RIGHT,
                          );
                        }
                      }
                      //else ..
                    });
                  }
                });
              }
            });
          }
        } else if (propNode.length > 0 && propNode[0].get('children').properties.type == 'relOut') {
          const userGroups = await this.workSpaceService.getUsersOrUserGroupsOfContainer(
            { identifier: dataAll[0].taskId, label: dataAll[0].taskLabel },
            header,
          );

          const virtualNodeRelationName = propNode[0].get('children').properties.variableName.toUpperCase();

          if (propNode[0].get('children').properties.foreignUrl) {
            const foreignUrl = await this.configService.get(propNode[0].get('children').properties.foreignUrl);
            const urlType = propNode[0].get('children').properties.urlType;
            if (!propNode[0].get('children').properties.uniqueRel) {
              for (let t = 0; t < data?.value?.length; t++) {
                const l = 0;
                let rf = 0;
                if (data?.value[t]) {
                  if (data?.value[t]?.id) {
                    rf = 1;
                  } else {
                    if (typeof data?.value[t] != 'object' && data.value[t] != '' && data.value[t] != undefined) {
                      rf = 1;
                    }
                  }
                }

                if (rf == 1) {
                  let referenceId;
                  let referenceLabel;
                  let spareOrResourceAmount = 0.0;

                  let delivered_wareHouseId;
                  const relProp = [];
                  if (data.value[t] && data.value[t].id) {
                    referenceId = data.value[t].id.toString();
                    if (propNode[0].get('children').properties.multiLabel) {
                      referenceLabel = data.value[t].labels;
                    } else {
                      referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                    }

                    if (propNode[0].get('children').properties.relProp) {
                      propNode[0].get('children').properties.relProp.forEach((rp) => {
                        if (data.value[t][rp]) {
                          if (
                            (propNode[0].get('children').properties.variableName == 'deliveredSpareOf' ||
                              propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') &&
                            rp == 'wareHouseId'
                          ) {
                            relProp.push({ [rp]: data.value[t][rp] });
                            delivered_wareHouseId = data.value[t][rp];
                          } else if (
                            (propNode[0].get('children').properties.variableName == 'usedSpareOf' ||
                              propNode[0].get('children').properties.variableName == 'usedResourcesOf') &&
                            rp == 'hasApproved'
                          ) {
                            data.value[t][rp] = false;
                            relProp.push({ [rp]: data.value[t][rp] });
                          } else {
                            relProp.push({ [rp]: data.value[t][rp] });
                            if (rp == 'amount') {
                              spareOrResourceAmount = parseFloat(data.value[t][rp].toString() ?? '0.0');
                            }
                          }
                        }
                      });

                      if (
                        propNode[0].get('children').properties.variableName == 'deliveredSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'deliveredResourcesOf'
                      ) {
                        let i = 0;
                        relProp.forEach((rp) => {
                          if (rp['hasApproved'] != undefined) {
                            i = 1;
                          }
                        });
                        if (i == 0) {
                          relProp.push({ hasApproved: false });
                        }
                      }

                      if (
                        propNode[0].get('children').properties.variableName == 'usedSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'usedResourcesOf'
                      ) {
                        let i = 0;
                        relProp.forEach((rp) => {
                          if (rp['hasApproved'] != undefined) {
                            i = 1;
                          }
                        });
                        if (i == 0) {
                          relProp.push({ hasApproved: false });
                        }
                      }
                    }
                  } else if (data.value[t]) {
                    referenceId = data.value[t].toString();
                    referenceLabel = [Neo4jLabelEnum[virtualNodeRelationName]];
                  }

                  if (referenceId && referenceId != undefined && referenceLabel && referenceLabel != undefined) {
                    //create virtual node in this db
                    const virtualNode = new BaseVirtualNodeEntityOgm();

                    virtualNode.urlType = urlType;
                    virtualNode.type = variableName;
                    virtualNode.referenceId = referenceId;
                    virtualNode.referenceLabel = referenceLabel;

                    let targetNodeInOtherService;

                    if (urlType === 'POST') {
                      virtualNode.url = foreignUrl;
                      targetNodeInOtherService = await this.httpService.post(
                        foreignUrl,
                        {
                          identifier: referenceId,
                          label: referenceLabel,
                        },
                        { authorization },
                      );
                    } else {
                      virtualNode.url = foreignUrl + '/' + referenceId;
                      targetNodeInOtherService = await this.httpService.get(virtualNode['url'], { authorization });
                    }
                    if (targetNodeInOtherService) {
                      virtualNode.name = targetNodeInOtherService.properties.name;
                    } else {
                      virtualNode.name = referenceLabel + ' Virtual Node';
                    }

                    const relCondition = { isDeleted: false, isCanceled: false };

                    if (relProp != undefined) {
                      relProp.forEach((rp) => {
                        relCondition[Object.keys(rp)[0]] = Object.values(rp)[0];
                      });
                    }

                    let spareVirtualNodeForCurrentUser;
                    let spareVirtualNode;
                    let spareTaskUseRelation;
                    let spareVirtualNodeAll;

                    let resourceVirtualNodeForCurrentUser;
                    let resourceVirtualNode;
                    let resourceTaskUseRelation;
                    let resourceVirtualNodeAll;

                    if (propNode[0].get('children').properties.variableName == 'deliveredSpareOf') {
                      const spareVirtualNodeAll = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.DELIVEREDSPAREOF,
                        { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                        1,
                      );
                      if (spareVirtualNodeAll?.length > 0) {
                        spareVirtualNode = spareVirtualNodeAll[0].get('relation');
                        spareVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.REQUESTEDSPAREOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.SPARE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            1,
                          );
                      }
                    } else if (propNode[0].get('children').properties.variableName == 'usedSpareOf') {
                      spareTaskUseRelation = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.USEDSPAREOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );

                      if (spareTaskUseRelation?.length > 0) {
                        spareVirtualNode = spareTaskUseRelation[0].get('relation');

                        spareVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.USEDSPAREOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.SPARE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            1,
                          );
                      }
                    } else if (propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') {
                      const resourceVirtualNodeAll = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.DELIVEREDRESOURCESOF,
                        { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                        1,
                      );
                      if (resourceVirtualNodeAll?.length > 0) {
                        resourceVirtualNode = resourceVirtualNodeAll[0].get('relation');
                        resourceVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.REQUESTEDRESOURCESOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.RESOURCE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            1,
                          );
                      }
                    } else if (propNode[0].get('children').properties.variableName == 'usedResourcesOf') {
                      resourceTaskUseRelation = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.USEDRESOURCESOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );

                      if (resourceTaskUseRelation?.length > 0) {
                        resourceVirtualNode = resourceTaskUseRelation[0].get('relation');
                        resourceVirtualNodeForCurrentUser =
                          await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
                            +data.identifier,
                            data.label,
                            { isDeleted: false, isCanceled: false },
                            RelationName.USEDRESOURCESOF,
                            { isDeleted: false, isCanceled: false },
                            1,
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                            { isDeleted: false, isCanceled: false, referenceId: referenceId },
                            [],
                            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                            { isDeleted: false, isCanceled: false, referenceId: user.id },
                            [],
                            RelationName.RESOURCE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            1,
                          );
                      }
                    }

                    if (
                      (spareVirtualNode && spareVirtualNode?.length > 0) ||
                      (resourceVirtualNode && resourceVirtualNode?.length > 0)
                    ) {
                      if (propNode[0].get('children').properties.variableName == 'deliveredSpareOf') {
                        let usr;
                        await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                          { isDeleted: false, isCanceled: false, referenceId: referenceId },
                          RelationName.DELIVEREDSPAREOF,
                          { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                          {
                            amount:
                              spareVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          },
                          RelationDirection.RIGHT,
                        );
                        if (spareVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            spareVirtualNodeForCurrentUser[0].get('children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            spareVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            {
                              amount:
                                spareVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = spareVirtualNodeForCurrentUser[0].get('children_children').identity.low;
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            spareVirtualNodeAll[0].get('children').identity.low,
                            spareVirtualNodeAll[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = crntUser[0]?.get('children')?.identity.low;
                        }
                        //depodan çokışı onaylanan miktarın hangi tarihte onaylandığı bilgisi, depo id  ve miktar  bir node a yazılarak kullanıcı node una bağlanır. 18 kasım 24

                        const detail = new BaseCommonObject();

                        await this.userMaterialDeliverDetailModel.create({
                          input: [
                            {
                              ...detail,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              deliveredDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                getCurrentTimeForTimeZone('UTC'),
                              )),
                              parentOfUser: {
                                connect: {
                                  where: {
                                    node: {
                                      id: usr,
                                    },
                                  },
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false,
                                  },
                                },
                              },
                              parentOfSpare: {
                                connect: {
                                  where: {
                                    node: {
                                      referenceId: referenceId,
                                      isCanceled: false,
                                      isDeleted: false,
                                      parentOfSpareConnection: {
                                        node: { realm, isCanceled: false, isDeleted: false },
                                        edge: { isCanceled: false, isDeleted: false },
                                      },
                                    },
                                  },
                                  edge: { isCanceled: false, isDeleted: false },
                                },
                              },
                            },
                          ],
                        });
                        /////////////////////////////////////////////////////////////////////////////////////////////////////////////////  18 kasım 24
                      } else if (propNode[0].get('children').properties.variableName == 'usedSpareOf') {
                        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          spareVirtualNodeForCurrentUser[0].get('children').identity.low,
                          spareVirtualNodeForCurrentUser[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.USEDSPAREOF,
                          { isDeleted: false, isCanceled: false },
                          {
                            amount:
                              spareVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          },
                          RelationDirection.RIGHT,
                        );

                        if (spareVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            spareVirtualNodeForCurrentUser[0].get('children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            spareVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            spareVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            {
                              amount:
                                spareVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            spareTaskUseRelation[0].get('children').identity.low,
                            spareTaskUseRelation[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.SPARE_ADDER_FOR_USE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                        }
                      } else if (propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') {
                        let usr;
                        await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                          { isDeleted: false, isCanceled: false, referenceId: referenceId },
                          RelationName.DELIVEREDRESOURCESOF,
                          { isDeleted: false, isCanceled: false, wareHouseId: relCondition['wareHouseId'] },
                          {
                            amount:
                              resourceVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          },
                          RelationDirection.RIGHT,
                        );
                        if (resourceVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            resourceVirtualNodeForCurrentUser[0].get('children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            {
                              amount:
                                resourceVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low;
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            resourceVirtualNodeAll[0].get('children').identity.low,
                            resourceVirtualNodeAll[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_DELIVER,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              wareHouseId: +relCondition['wareHouseId'],
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                          usr = crntUser[0]?.get('children')?.identity.low;
                        }

                        //depodan çıkışı onaylanan miktarın hangi tarihte onaylandığı bilgisi, depo id  ve miktar  bir node a yazılarak kullanıcı node una bağlanır. 18 kasım 24

                        const detail = new BaseCommonObject();

                        await this.userMaterialDeliverDetailModel.create({
                          input: [
                            {
                              ...detail,
                              taskId: +data.identifier,
                              wareHouseId: relCondition['wareHouseId'],
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'), //+relCondition['amount'],
                              deliveredDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                getCurrentTimeForTimeZone('UTC'),
                              )),
                              parentOfUser: {
                                connect: {
                                  where: {
                                    node: {
                                      id: usr,
                                    },
                                  },
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false,
                                  },
                                },
                              },
                              parentOfResource: {
                                connect: {
                                  where: {
                                    node: {
                                      referenceId: referenceId,
                                      isCanceled: false,
                                      isDeleted: false,
                                      parentOfResourceConnection: {
                                        node: { realm, isCanceled: false, isDeleted: false },
                                        edge: { isCanceled: false, isDeleted: false },
                                      },
                                    },
                                  },
                                  edge: { isCanceled: false, isDeleted: false },
                                },
                              },
                            },
                          ],
                        });
                        /////////////////////////////////////////////////////////////////////////////////////////////////////////////////  18 kasım 24
                      } else if (propNode[0].get('children').properties.variableName == 'usedResourcesOf') {
                        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                          +data.identifier,
                          data.label,
                          { isDeleted: false, isCanceled: false },
                          resourceVirtualNodeForCurrentUser[0].get('children').identity.low,
                          resourceVirtualNodeForCurrentUser[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.USEDRESOURCESOF,
                          { isDeleted: false, isCanceled: false },
                          {
                            amount:
                              resourceVirtualNode[0].properties.amount +
                              parseFloat(relCondition['amount'].toString() ?? '0.0'),
                          }, //+relCondition['amount'] },
                          RelationDirection.RIGHT,
                        );

                        if (resourceVirtualNodeForCurrentUser?.length > 0) {
                          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                            resourceVirtualNodeForCurrentUser[0].get('children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            resourceVirtualNodeForCurrentUser[0].get('children_children').identity.low,
                            resourceVirtualNodeForCurrentUser[0].get('children_children').labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_USE,
                            { isDeleted: false, isCanceled: false, taskId: +data.identifier, hasApproved: false },
                            {
                              amount:
                                resourceVirtualNodeForCurrentUser[0].get('relation_children')[0].properties.amount +
                                parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            },
                            RelationDirection.RIGHT,
                          );
                        } else {
                          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                            resourceTaskUseRelation[0].get('children').identity.low,
                            resourceTaskUseRelation[0].get('children').labels,
                            { isDeleted: false, isCanceled: false },
                            crntUser[0]?.get('children')?.identity.low,
                            crntUser[0]?.get('children')?.labels,
                            { isDeleted: false, isCanceled: false },
                            RelationName.RESOURCE_ADDER_FOR_USE,
                            {
                              isDeleted: false,
                              isCanceled: false,
                              amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                              taskId: +data.identifier,
                              hasApproved: false,
                            },
                            RelationDirection.RIGHT,
                          );
                        }
                      }
                    } else {
                      ///////////////////////////////////////////// 9-4-24 ///////////////////////////////////////////////////////////////////////////
                      let vnMainLabel = [Neo4jLabelEnum[variableName.toUpperCase()] + 'Main'];
                      let virtualMainNode = await this.neo4jService.findByLabelAndFilters(
                        vnMainLabel,
                        { isDeleted: false, isCanceled: false, realm },
                        [],
                      );

                      const hasVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
                        virtualMainNode[0]?.get('n').identity.low,
                        virtualMainNode[0]?.get('n').labels,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum[virtualNodeRelationName], 'Virtual'],
                        { isDeleted: false, isCanceled: false, referenceId },
                        RelationName.PARENT_OF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let createdVirtualNode;
                      if (!hasVirtualNode || hasVirtualNode?.length == 0) {
                        createdVirtualNode = await this.neo4jService.createNode(virtualNode, [
                          Neo4jLabelEnum[virtualNodeRelationName],
                          'Virtual',
                        ]);
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          virtualMainNode[0]?.get('n').identity.low,
                          virtualMainNode[0]?.get('n').labels,
                          { isDeleted: false, isCanceled: false },
                          createdVirtualNode.identity.low,
                          createdVirtualNode.labels,
                          { isDeleted: false, isCanceled: false },
                          RelationName.PARENT_OF,
                          { isDeleted: false, isCanceled: false },
                          RelationDirection.RIGHT,
                        );
                      } else {
                        createdVirtualNode = hasVirtualNode[0]?.get('children');
                      }
                      relCondition['amount'] = parseFloat(relCondition['amount'].toString() ?? '0.0');

                      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        createdVirtualNode.identity.low,
                        createdVirtualNode.labels,
                        { isDeleted: false, isCanceled: false },
                        virtualNodeRelationName,
                        relCondition,
                        RelationDirection.RIGHT,
                      );

                      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        createdVirtualNode.identity.low,
                        createdVirtualNode.labels,
                        { isDeleted: false, isCanceled: false },
                        RelationName.HAS_VIRTUAL_RELATION,
                        { isDeleted: false, isCanceled: false },
                        RelationDirection.RIGHT,
                      );

                      if (
                        propNode[0].get('children').properties.variableName == 'usedSpareOf' ||
                        propNode[0].get('children').properties.variableName == 'usedResourcesOf'
                      ) {
                        const relationNameForUse =
                          propNode[0].get('children').properties.variableName == 'usedSpareOf'
                            ? RelationName.SPARE_ADDER_FOR_USE
                            : RelationName.RESOURCE_ADDER_FOR_USE;
                        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                          createdVirtualNode.identity.low,
                          createdVirtualNode.labels,
                          { isDeleted: false, isCanceled: false },
                          crntUser[0]?.get('children')?.identity.low,
                          crntUser[0]?.get('children')?.labels,
                          { isDeleted: false, isCanceled: false },
                          relationNameForUse,
                          {
                            isDeleted: false,
                            isCanceled: false,
                            amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                            taskId: +data.identifier,
                            hasApproved: false,
                          },
                          RelationDirection.RIGHT,
                        );
                      }
                      ///////////////////////////////////////////// 9-4-24 son///////////////////////////////////////////////////////////////////////////

                      if (propNode[0].get('children').properties.relatedNode) {
                        propNode[0].get('children').properties.relatedNode.forEach(async (relatedNode) => {
                          if (relatedNode == 'user') {
                            if (crntUser?.length > 0) {
                              let relationNameForResource;
                              let relationNameForSpare;

                              if (createdVirtualNode.labels?.includes(Neo4jLabelEnum.SPARE)) {
                                relationNameForSpare = propNode[0]
                                  .get('children')
                                  .properties.variableName.includes('used')
                                  ? RelationName.SPARE_ADDER_FOR_USE
                                  : RelationName.SPARE_ADDER_FOR_DELIVER;
                                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                  createdVirtualNode.identity.low,
                                  createdVirtualNode.labels,
                                  { isDeleted: false, isCanceled: false },
                                  crntUser[0].get('children').identity.low,
                                  crntUser[0].get('children').labels,
                                  { isDeleted: false, isCanceled: false },
                                  relationNameForSpare,
                                  {
                                    isDeleted: false,
                                    isCanceled: false,
                                    taskId: +data.identifier,
                                    ...(relationNameForSpare == RelationName.SPARE_ADDER_FOR_DELIVER && {
                                      wareHouseId: +relCondition['wareHouseId'],
                                    }),
                                    //...(relationNameForSpare == RelationName.SPARE_ADDER_FOR_USE && {amount:+relCondition['amount'],
                                    amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                                    hasApproved: false,
                                  },
                                  RelationDirection.RIGHT,
                                );
                              } else if (createdVirtualNode.labels?.includes(Neo4jLabelEnum.RESOURCE)) {
                                relationNameForResource = propNode[0]
                                  .get('children')
                                  .properties.variableName.includes('used')
                                  ? RelationName.RESOURCE_ADDER_FOR_USE
                                  : RelationName.RESOURCE_ADDER_FOR_DELIVER;
                                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                                  createdVirtualNode.identity.low,
                                  createdVirtualNode.labels,
                                  { isDeleted: false, isCanceled: false },
                                  crntUser[0].get('children').identity.low,
                                  crntUser[0].get('children').labels,
                                  { isDeleted: false, isCanceled: false },
                                  relationNameForResource,
                                  {
                                    isDeleted: false,
                                    isCanceled: false,
                                    taskId: +data.identifier,
                                    ...(relationNameForResource == RelationName.RESOURCE_ADDER_FOR_DELIVER && {
                                      wareHouseId: +relCondition['wareHouseId'],
                                    }),
                                    //...(relationNameForResource == RelationName.RESOURCE_ADDER_FOR_USE && {amount:+relCondition['amount'],
                                    amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                                    hasApproved: false,
                                  },
                                  RelationDirection.RIGHT,
                                );
                              }

                              if (
                                (relationNameForSpare &&
                                  relationNameForSpare == RelationName.SPARE_ADDER_FOR_DELIVER) ||
                                (relationNameForResource &&
                                  relationNameForResource == RelationName.RESOURCE_ADDER_FOR_DELIVER)
                              ) {
                                //depodan çıkışı onaylanan miktarın hangi tarihte onaylandığı bilgisi, depo id  ve miktar  bir node a yazılarak kullanıcı node una bağlanır. 18 kasım 24

                                const detail = new BaseCommonObject();
                                await this.userMaterialDeliverDetailModel.create({
                                  input: [
                                    {
                                      ...detail,
                                      taskId: +data.identifier,
                                      wareHouseId: +relCondition['wareHouseId'],
                                      amount: parseFloat(relCondition['amount'].toString() ?? '0.0'),
                                      deliveredDate: (currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
                                        getCurrentTimeForTimeZone('UTC'),
                                      )),
                                      parentOfUser: {
                                        connect: {
                                          where: {
                                            node: {
                                              id: crntUser[0].get('children').identity.low,
                                            },
                                          },
                                          edge: {
                                            isCanceled: false,
                                            isDeleted: false,
                                          },
                                        },
                                      },
                                      ...(relationNameForSpare == RelationName.SPARE_ADDER_FOR_DELIVER && {
                                        parentOfSpare: {
                                          connect: {
                                            where: {
                                              node: {
                                                referenceId: referenceId,
                                                isCanceled: false,
                                                isDeleted: false,
                                                parentOfSpareConnection: {
                                                  node: { realm, isCanceled: false, isDeleted: false },
                                                  edge: { isCanceled: false, isDeleted: false },
                                                },
                                              },
                                            },
                                            edge: { isCanceled: false, isDeleted: false },
                                          },
                                        },
                                      }),
                                      ...(relationNameForSpare == RelationName.RESOURCE_ADDER_FOR_DELIVER && {
                                        parentOfResource: {
                                          connect: {
                                            where: {
                                              node: {
                                                referenceId: referenceId,
                                                isCanceled: false,
                                                isDeleted: false,
                                                parentOfResourceConnection: {
                                                  node: { realm, isCanceled: false, isDeleted: false },
                                                  edge: { isCanceled: false, isDeleted: false },
                                                },
                                              },
                                            },
                                            edge: { isCanceled: false, isDeleted: false },
                                          },
                                        },
                                      }),
                                    },
                                  ],
                                });
                                /////////////////////////////////////////////////////////////////////////////////////////////////////////////////  18 kasım 24
                              }
                            }
                          }

                          //else ..
                        });
                      }
                    }

                    // SPARE
                    if (propNode[0].get('children').properties.variableName == 'usedSpareOf') {
                      const userInventoryUrl =
                        (await this.configService.get('INVENTORY_URL')) + '/materials/usedReserved/material';
                      await this.httpService.post(
                        userInventoryUrl,
                        {
                          wareHouseType: 'user',
                          wareHouseId: 'test', //kalkacak
                          taskId: +data.identifier,
                          reserved: [{ id: referenceId, amount: spareOrResourceAmount, wareHouseId: user.id }],
                        },
                        { authorization },
                      );
                    }

                    if (propNode[0].get('children').properties.variableName == 'deliveredSpareOf') {
                      const requestedSpare = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.REQUESTEDSPAREOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let requestedUser = '';
                      if (requestedSpare?.length > 0) {
                        const spareUser = await this.neo4jService.findChildrensByIdAndFilters(
                          requestedSpare[0].get('children').identity.low,
                          requestedSpare[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                          { isDeleted: false, isCanceled: false },
                          RelationName.SPARE_ADDER_FOR_REQUEST,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (spareUser?.length > 0) {
                          requestedUser = spareUser[0].get('children').properties.referenceId;
                        }
                      }

                      const wareHouseUrl =
                        (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/materials/deliveredReserved';
                      await this.httpService.post(
                        wareHouseUrl,
                        {
                          userId: requestedUser ?? '-',
                          taskId: +data.identifier,
                          reserved: [
                            { id: referenceId, amount: spareOrResourceAmount, wareHouseId: delivered_wareHouseId },
                          ],
                        },
                        { authorization },
                      );
                    }

                    // RESOURCE
                    if (propNode[0].get('children').properties.variableName == 'usedResourcesOf') {
                      const userInventoryUrl =
                        (await this.configService.get('INVENTORY_URL')) +
                        '/materials/usedReserved/material/for/Resource';
                      await this.httpService.post(
                        userInventoryUrl,
                        {
                          wareHouseType: 'user',
                          wareHouseId: 'test', //kalkacak
                          taskId: +data.identifier,
                          reserved: [{ id: referenceId, amount: spareOrResourceAmount, wareHouseId: user.id }],
                        },
                        { authorization },
                      );
                    }

                    if (propNode[0].get('children').properties.variableName == 'deliveredResourcesOf') {
                      const requestedResource = await this.neo4jService.findChildrensByIdAndFilters(
                        +data.identifier,
                        data.label,
                        { isDeleted: false, isCanceled: false },
                        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
                        { isDeleted: false, isCanceled: false, referenceId: referenceId },
                        RelationName.REQUESTEDRESOURCESOF,
                        { isDeleted: false, isCanceled: false },
                        1,
                      );
                      let requestedUser = '';
                      if (requestedResource?.length > 0) {
                        const resourceUser = await this.neo4jService.findChildrensByIdAndFilters(
                          requestedResource[0].get('children').identity.low,
                          requestedResource[0].get('children').labels,
                          { isDeleted: false, isCanceled: false },
                          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                          { isDeleted: false, isCanceled: false },
                          RelationName.RESOURCE_ADDER_FOR_REQUEST,
                          { isDeleted: false, isCanceled: false },
                          1,
                        );
                        if (resourceUser?.length > 0) {
                          requestedUser = resourceUser[0].get('children').properties.referenceId;
                        }
                      }

                      const wareHouseUrl =
                        (await this.configService.get('WAREHOUSE_MAIN_URL')) +
                        '/materials/deliveredReserved/for/resource';
                      await this.httpService.post(
                        wareHouseUrl,
                        {
                          userId: requestedUser ?? '-',
                          taskId: +data.identifier,
                          reserved: [
                            { id: referenceId, amount: spareOrResourceAmount, wareHouseId: delivered_wareHouseId },
                          ],
                        },
                        { authorization },
                      );
                    }
                  }
                }
              }
            }
          }
        } else {
          //relAll
        }
      }

      //Task updatedAt update
      await this.neo4jService.updateByIdAndFilter(
        +dataAll[0].identifier,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [],
        { updatedAt: currentDateTimeAsUTC },
      );

      return 'added';
    } catch (error) {
      throw error;
    }
  }
  //LocalDateTime refactored  (V2)                                              
  async addFiles(taskId: string, taskKey: string, files: any, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      const { authorization, realm, language, user } = header;

      const isTaskExists = await this.neo4jService.findByIdAndFiltersWithoutError(+taskId, [Neo4jLabelEnum.TASK], {
        isDeleted: false,
        isCanceled: false,
      });

      if (isTaskExists.length == 0) {
        throw new HttpException(there_is_no_task_object(), 404);
      }

      let typeNode = await this.neo4jService.findChildrensByIdAndFilters(
        +isTaskExists.identity.low,
        isTaskExists.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false, taskId: +isTaskExists.identity.low },
        1,
      );

      const propNode = await this.neo4jService.findChildrensByIdAndFilters(
        typeNode[0].get('children').identity.low,
        typeNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
        { isDeleted: false, isCanceled: false, language, variableName: 'attachedDocuments' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (propNode.length > 0 && propNode[0].get('children').properties.type == 'relOut') {
        const documents = [];

        for (const file of files) {
          file.fieldname = 'document'; /////////// SİL ////////////////////////////////////////
          if (file.fieldname == 'document') {
            const documentsFormdata = new FormData();
            const utf8_file_name = Buffer.from(file.originalname, 'binary').toString('utf-8');
            documentsFormdata.append('documents', file.buffer, { filename: utf8_file_name } as any);

            documentsFormdata.append('realmName', realm.toLowerCase());
            documentsFormdata.append('folderName', taskKey + '/documents');

            const resDocuments: any = await this.uploadFiles(documentsFormdata, authorization);

            for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
              const documentObject = new BaseFormdataObjectOgm();
              documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
              documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
              documentObject['taskKey'] = taskKey;
              const createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
              documents.push(createdDocumentNode);
            }
 
            let documentCounter=0;
            for (const document of documents) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                document.identity.low,
                document.labels,
                { isDeleted: false, isCanceled: false },
                RelationName.ATTACHEDDOCUMENTS,
                { isDeleted: false, isCanceled: false },
                RelationDirection.RIGHT,
              );

              const currentState = await this.neo4jService.findChildrensByIdAndFilters(
                +taskId,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.STATE],
                { isDeleted: false, isCanceled: false },
                RelationName.CURRENT_STATE,
                { isDeleted: false, isCanceled: false, hasDone: false, taskId: +taskId, hasAssignedToUser: true },
                1,
              );

              if (currentState?.length > 0) {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  document.identity.low,
                  document.labels,
                  { isDeleted: false, isCanceled: false },
                  currentState[0].get('children').identity.low,
                  currentState[0].get('children').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.RELATED_TO_STATE,
                  { isDeleted: false, isCanceled: false },
                  RelationDirection.RIGHT,
                );
              }

              const userOriginal = await this.getUserById(user?.id, { authorization });
              const userUrl = `${await this.configService.get('USER_URL')}/${user?.id}`;
              await this.imageModel.update({
                where: {
                  id: document.identity.low,
                  isDeleted: false,
                  isCanceled: false,
                },
                connectOrCreate: {
                  user: [{
                    where: {
                      node: {
                        referenceId: user.id,
                      }
                    },
                    onCreate: {
                      node: {
                        referenceId: user.id,
                        canDelete: false,
                        createdAt: currentDateTimeAsUTC,
                        isCanceled:false,
                        isDeleted: false,

                        name: "Virtual User",
                        referenceLabel: ['User'],
                        urlType: 'GET',

                        updatedAt: currentDateTimeAsUTC,
                        isSystemUser: userOriginal?.properties?.isSystemUser ? true: false,
                        url: userUrl,
                        key: generateUuid()
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      }

                    }
                  }]
                }
              });
              await this.documentModel.update({
                where: {
                  id: document.identity.low,
                  isDeleted: false,
                  isCanceled: false,
                },
                connectOrCreate: {
                  user: [{
                    where: {
                      node: {
                        referenceId: user.id,
                      }
                    },
                    onCreate: {
                      node: {
                        referenceId: user.id,
                        canDelete: false,
                        createdAt: currentDateTimeAsUTC,
                        isCanceled:false,
                        isDeleted: false,

                        name: "Virtual User",
                        referenceLabel: ['User'],
                        urlType: 'GET',

                        updatedAt: currentDateTimeAsUTC,
                        isSystemUser: userOriginal?.properties?.isSystemUser ? true: false,
                        url: userUrl,
                        key: generateUuid()
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      }

                    }
                  }]
                }
              });
              documentCounter++;
            }
            if (documentCounter > 0) {

            //Task updatedAt update
            await this.neo4jService.updateByIdAndFilter(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [],
              {
                updatedAt: currentDateTimeAsUTC,
              },
        );
      }
    }
  }
        

        return {success: true};
      } else {
        throw new HttpException(this.i18n.t('greet.ADD_FILES_ERROR', { lang: language }), 500);
      }
    } catch (error) {
      if (error?.response?.code) {
        switch (error?.response?.code) {
          case CustomTaskError.TASK_NOT_FOUND:
            there_is_no_task();
            break;

          default:
            throw new HttpException(error, 500);
        }
      } else {
        throw error;
      }
    }
  }


  async addFilesWithLinks(taskId: string, taskKey: string, data: any, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const otherServiceDateTimeClass = await this.configService.get('OTHER_SERVICE_DATETIME_CLASS'); //for other services
      let otherServiceCurrentDateTimeAsUTC;
      otherServiceDateTimeClass == 'LocalDateTime'
        ? (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(
            getCurrentTimeForTimeZone('UTC'),
          ))
        : (otherServiceCurrentDateTimeAsUTC = await this.neo4jService.getDateTime(
            getCurrentTimeForTimeZoneDateTime('UTC'),
          ));

      const { authorization, realm, language } = header;

      const isTaskExists = await this.neo4jService.findByIdAndFiltersWithoutError(+taskId, [Neo4jLabelEnum.TASK], {
        isDeleted: false,
        isCanceled: false,
      });

      if (isTaskExists.length == 0) {
        throw new HttpException(there_is_no_task_object(), 404);
      }

      let typeNode = await this.neo4jService.findChildrensByIdAndFilters(
        +isTaskExists.identity.low,
        isTaskExists.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false, language },
        RelationName.TEMPLATEDBY,
        { isDeleted: false, isCanceled: false, taskId: +isTaskExists.identity.low },
        1,
      );

      const propNode = await this.neo4jService.findChildrensByIdAndFilters(
        typeNode[0].get('children').identity.low,
        typeNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE_PROPERTY],
        { isDeleted: false, isCanceled: false, language, variableName: 'attachedDocuments' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (propNode.length > 0 && propNode[0].get('children').properties.type == 'relOut') {
        const documents = [];

        for (let file of data.files) {
          const documentObject = new BaseFormdataObjectOgm();
          documentObject['name'] = file['name'];
          documentObject['url'] = file['url'];
          documentObject['taskKey'] = taskKey;
          const createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }

        for (const document of documents) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            document.identity.low,
            document.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.ATTACHEDDOCUMENTS,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }

        //Task updatedAt update
        await this.neo4jService.updateByIdAndFilter(
          +taskId,
          [Neo4jLabelEnum.TASK],
          { isDeleted: false, isCanceled: false },
          [],
          {
            updatedAt: currentDateTimeAsUTC,
          },
        );

        return {
          success: true,
        };
      } else {
        throw new HttpException(this.i18n.t('greet.ADD_FILES_ERROR', { lang: language }), 500);
      }
    } catch (error) {
      if (error?.response?.code) {
        switch (error?.response?.code) {
          case CustomTaskError.TASK_NOT_FOUND:
            there_is_no_task();
            break;

          default:
            throw new HttpException(error, 500);
        }
      } else {
        throw error;
      }
    }
  }

  ///////////////// V1 //////////////// değiştirilmedi) ////////////// (V1 kalsöründe de var ama buraya yukarıdaki fonksiyonlar tarafından kullanılmak için taşındı)
  async findChildrensByIdAndFilters(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    children_labels: string[] = [],
    children_filters: object = {},
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    reverseRelation: boolean = false,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException(required_fields_must_entered, 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);

      let parameters = { root_id, ...root_filters };
      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `${reverseRelation ? '<' : ''}-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]-${reverseRelation ? '' : '>'}(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '3') +
        `  WHERE  id(n) = $root_id  RETURN n as parent,m as children, r as relation`;
      relation_filters = changeObjectKeyName(relation_filters, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async getUserInfo(usr: string, header) {
    try {
      const { authorization } = header;
      const realUserNode = await this.getUserById(usr, { authorization });
      let usr_name;
      if (realUserNode) {
        if (realUserNode.properties.firstName != null || realUserNode.properties.lastName != null) {
          usr_name = realUserNode.properties.firstName + ' ' + realUserNode.properties.lastName;
        } else {
          usr_name = realUserNode.properties.user ?? usr;
        }
      } else {
        usr_name = usr;
      }

      return usr_name;
    } catch (error) {
      throw error;
    }
  }
  async uploadFiles(formData: any, authorization: any) {
    try {
      const res = await this.httpService.post(process.env.MINIO_URL, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async userAndMainWareHouseUpdate(userMainWareHouseDto: UserMainWareHouseDto, header) {
    try {
      const { authorization } = header;

      if (userMainWareHouseDto.wareHouseType !== 'user') {
        let url;
        if (userMainWareHouseDto.materialType == 'Spare') {
          url = `${await this.configService.get('FACILITY_URL')}/warehouse/materials/update`;
        } else if (userMainWareHouseDto.materialType == 'Resource') {
          url = `${await this.configService.get('FACILITY_URL')}/warehouse/materials/update/for/resource`;
        }

        await this.httpService.post(url, userMainWareHouseDto, { authorization });
      } else {
        let url;
        if (userMainWareHouseDto.materialType == 'Spare') {
          url = `${await this.configService.get('INVENTORY_URL')}/materials/update`;
        } else if (userMainWareHouseDto.materialType == 'Resource') {
          url = `${await this.configService.get('INVENTORY_URL')}/materials/update/for/resource`;
        }

        await this.httpService.post(url, userMainWareHouseDto, { authorization });
      }
      //
      return userMainWareHouseDto;
      // return 'success';
    } catch (error) {
      throw error;
    }
  }
  async findOneDmnByDmnId(dmnId: string, header) {
    try {
      const { realm } = header;

      const dnmNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, dmnId },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      // let dnmNode= await this.neo4jService.findByLabelAndFilters(['DecisionModelNotation'],{isDeleted:false, isCanceled:false,dmnId});

      return {
        dmnId: dnmNode?.[0]?.get('children')?.properties?.dmnId,
        dmnValue: dnmNode?.[0]?.get('children')?.properties?.dmnValue,
      };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createTaskByDecisionV2(dmnObject: { dmnId: string; dmnValue: string }, createData: any, header) {
    try {
      const { dmnId, dmnValue } = dmnObject;

      const result = await eval(dmnId, dmnValue, createData.params);

      return result[0];
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createTaskByDecisionV3Array(dmnObject: { dmnId: string; dmnValue: string }, createData: any, header) {
    try {
      const { dmnId, dmnValue } = dmnObject;

      const result = await eval(dmnId, dmnValue, createData.params);

      return result;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async faultTaskWareHouseAndUserInventoryProcesses(taskId, header, labels?) {
    try {
      const { authorization, realm, language } = header;

       let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      const taskOrChecklistValueNode = !labels
        ? await this.neo4jService.findByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [],
          )
        : await this.neo4jService.findByIdAndFilters(+taskId, labels, { isDeleted: false, isCanceled: false }, []);

      const usedSpares = !labels
        ? await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
            { isDeleted: false, isCanceled: false },
            RelationName.USEDSPAREOF,
            { isDeleted: false, isCanceled: false, hasApproved: false },
            1,
          )
        : await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
            { isDeleted: false, isCanceled: false },
            RelationName.USEDSPAREOF,
            { isDeleted: false, isCanceled: false, hasApproved: false },
            1,
          );

      const usedResources = !labels
        ? await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
            { isDeleted: false, isCanceled: false },
            RelationName.USEDRESOURCESOF,
            { isDeleted: false, isCanceled: false, hasApproved: false },
            1,
          )
        : await this.neo4jService.findChildrensByIdAndFilters(
            +taskId,
            labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
            { isDeleted: false, isCanceled: false },
            RelationName.USEDRESOURCESOF,
            { isDeleted: false, isCanceled: false, hasApproved: false },
            1,
          );

      /////// SPARE ////////////////////
      if (usedSpares?.length > 0) {
        const usersOfusedSpares = await Promise.all(
          usedSpares.map(async (usedSpare) => {
            let spare_adders = [];
            const usersOfusedSpare = await this.neo4jService.findChildrensByIdAndFilters(
              usedSpare.get('children').identity.low,
              usedSpare.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.SPARE_ADDER_FOR_USE,
              { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false },
              1,
            );
            if (usersOfusedSpare?.length > 0) {
              for (let i = 0; i < usersOfusedSpare.length; i++) {
                spare_adders.push({
                  spareId: usedSpare.get('children').identity.low,
                  userId: usersOfusedSpare[i]?.get('children')?.properties?.referenceId,
                  amount: usersOfusedSpare[i]?.get('relation')[0]?.properties.amount,
                });
              }
              usedSpare.user = spare_adders;
            }
            return usedSpare;
          }),
        );

        if (usersOfusedSpares?.length > 0) {
          const userSpareControl = [];

          for (let index = 0; index < usersOfusedSpares.length; index++) {
            for (let indexUser = 0; indexUser < usersOfusedSpares[index]?.user?.length; indexUser++) {
              if (usersOfusedSpares[index]?.user[indexUser]?.userId) {
                userSpareControl.push({
                  wareHouseId: usersOfusedSpares[index]?.user[indexUser]?.userId,
                  materialId: usersOfusedSpares[index].get('children').properties.referenceId,
                  taskId: taskId,
                  materialLabels: ['Spare', 'Virtual'],
                  materialAmount: usersOfusedSpares[index]?.user[indexUser]?.amount,
                  firstControl: false,
                });
              } else {
                const url = `${await this.configService.get('INVENTORY_URL')}/materials/usedReserved/material/rollBack`;
                userSpareControl.map(async (item) => {
                  await this.httpService.post(
                    url,
                    { userId: item['wareHouseId'], spareId: item['materialId'], taskId: +taskId },
                    { authorization },
                  );
                });
                WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
              }
            }
          }

          const url = `${await this.configService.get('INVENTORY_URL')}/materials/check-existence`;

          const spareAmountControlList = await this.httpService.post(url, userSpareControl, { authorization });
          if (spareAmountControlList?.length > 0) {
            let storageIsEnough = true;
            spareAmountControlList.forEach((spareAmount) => {
              if (!spareAmount.materialStatu) {
                storageIsEnough = false;
              }
            });

            if (!storageIsEnough) {
              const url = `${await this.configService.get('INVENTORY_URL')}/materials/usedReserved/material/rollBack`;
              userSpareControl.map(async (item) => {
                await this.httpService.post(
                  url,
                  { userId: item['wareHouseId'], spareId: item['materialId'], taskId: +taskId },
                  { authorization },
                );
              });

              WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
            }

            if (spareAmountControlList?.length > 0) {
              usersOfusedSpares.forEach(async (usedSpare) => {
                if (!labels) {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    usedSpare.get('children').identity.low,
                    usedSpare.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.USEDSPAREOF,
                    { isDeleted: false, isCanceled: false, hasApproved: false },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );
                } else {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    labels,
                    { isDeleted: false, isCanceled: false },
                    usedSpare.get('children').identity.low,
                    usedSpare.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.USEDSPAREOF,
                    { isDeleted: false, isCanceled: false, hasApproved: false },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );
                }

                //Task updatedAt update
                await this.neo4jService.updateByIdAndFilter(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                  { updatedAt: currentDateTimeAsUTC },
                );

                for (let u = 0; u < usedSpare?.user?.length; u++) {
                  let userVirtualNodeId = await this.neo4jService.findChildrensByLabelsAndFilters(
                    [Neo4jLabelEnum.USERS],
                    { isDeleted: false, isCanceled: false, realm },
                    [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                    { isDeleted: false, isCanceled: false, referenceId: usedSpare.user[u].userId },
                    RelationName.PARENT_OF,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    usedSpare.get('children').identity.low,
                    usedSpare.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    userVirtualNodeId[0]?.get('children').identity.low,
                    userVirtualNodeId[0]?.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.SPARE_ADDER_FOR_USE,
                    { isDeleted: false, isCanceled: false, hasApproved: false, taskId: +taskId },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );

                  const userInventoryUrl =
                    (await this.configService.get('INVENTORY_URL')) + '/materials/usedReserved/material';
                  await this.httpService.post(
                    userInventoryUrl,
                    {
                      wareHouseType: 'user',
                      wareHouseId: 'test', //kalkacak
                      taskId: +taskId,
                      used: [
                        {
                          id: usedSpare.get('children').properties.referenceId,
                          amount: usedSpare.user[u].amount,
                          wareHouseId: usedSpare.user[u].userId,
                        },
                      ],
                    },
                    { authorization },
                  );
                }
              });
            }
          }
        }
      }
      ////// RESOURCE /////////////////
      if (usedResources?.length > 0) {
        const usersOfusedResources = await Promise.all(
          usedResources.map(async (usedResource) => {
            let resource_adders = [];
            const usersOfusedResource = await this.neo4jService.findChildrensByIdAndFilters(
              usedResource.get('children').identity.low,
              usedResource.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.RESOURCE_ADDER_FOR_USE,
              { isDeleted: false, isCanceled: false, taskId: +taskId, hasApproved: false },
              1,
            );
            if (usersOfusedResource?.length > 0) {
              for (let i = 0; i < usersOfusedResource.length; i++) {
                resource_adders.push({
                  resourceId: usedResource.get('children').identity.low,
                  userId: usersOfusedResource[i]?.get('children')?.properties?.referenceId,
                  amount: usersOfusedResource[i]?.get('relation')[0]?.properties.amount,
                });
              }
              usedResource.user = resource_adders;
            }
            return usedResource;
          }),
        );

        if (usersOfusedResources?.length > 0) {
          const userResourceControl = [];

          for (let index = 0; index < usersOfusedResources.length; index++) {
            for (let indexUser = 0; indexUser < usersOfusedResources[index]?.user?.length; indexUser++) {
              if (usersOfusedResources[index]?.user[indexUser]?.userId) {
                userResourceControl.push({
                  wareHouseId: usersOfusedResources[index]?.user[indexUser]?.userId,
                  materialId: usersOfusedResources[index].get('children').properties.referenceId,
                  taskId: taskId,
                  materialLabels: ['Resource', 'Virtual'],
                  materialAmount: usersOfusedResources[index]?.user[indexUser]?.amount,
                  firstControl: false,
                });
              } else {
                const url = `${await this.configService.get(
                  'INVENTORY_URL',
                )}/materials/usedReserved/material/rollBack/for/resource`;
                userResourceControl.map(async (item) => {
                  await this.httpService.post(
                    url,
                    { userId: item['wareHouseId'], resourceId: item['materialId'], taskId: +taskId },
                    { authorization },
                  );
                });
                WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
              }
            }
          }

          const url = `${await this.configService.get('INVENTORY_URL')}/materials/check-existence/for/resource`;

          const resourceAmountControlList = await this.httpService.post(url, userResourceControl, { authorization });
          if (resourceAmountControlList?.length > 0) {
            let storageIsEnough = true;
            resourceAmountControlList.forEach((resourceAmount) => {
              if (!resourceAmount.materialStatu) {
                storageIsEnough = false;
              }
            });

            if (!storageIsEnough) {
              const url = `${await this.configService.get(
                'INVENTORY_URL',
              )}/materials/usedReserved/material/rollBack/for/resource`;
              userResourceControl.map(async (item) => {
                await this.httpService.post(
                  url,
                  { userId: item['wareHouseId'], resourceId: item['materialId'], taskId: +taskId },
                  { authorization },
                );
              });

              WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
            }

            if (resourceAmountControlList?.length > 0) {
              usersOfusedResources.forEach(async (usedResource) => {
                if (!labels) {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    usedResource.get('children').identity.low,
                    usedResource.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.USEDRESOURCESOF,
                    { isDeleted: false, isCanceled: false, hasApproved: false },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );
                } else {
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    +taskId,
                    labels,
                    { isDeleted: false, isCanceled: false },
                    usedResource.get('children').identity.low,
                    usedResource.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.USEDRESOURCESOF,
                    { isDeleted: false, isCanceled: false, hasApproved: false },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );
                }

                 //Task updatedAt update
                await this.neo4jService.updateByIdAndFilter(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                  { updatedAt: currentDateTimeAsUTC },
                );


                for (let u = 0; u < usedResource?.user?.length; u++) {
                  let userVirtualNodeId = await this.neo4jService.findChildrensByLabelsAndFilters(
                    [Neo4jLabelEnum.USERS],
                    { isDeleted: false, isCanceled: false, realm },
                    [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
                    { isDeleted: false, isCanceled: false, referenceId: usedResource.user[u].userId },
                    RelationName.PARENT_OF,
                    { isDeleted: false, isCanceled: false },
                    1,
                  );
                  await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                    usedResource.get('children').identity.low,
                    usedResource.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    userVirtualNodeId[0]?.get('children').identity.low,
                    userVirtualNodeId[0]?.get('children').labels,
                    { isDeleted: false, isCanceled: false },
                    RelationName.RESOURCE_ADDER_FOR_USE,
                    { isDeleted: false, isCanceled: false, hasApproved: false, taskId: +taskId },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );

                  const userInventoryUrl =
                    (await this.configService.get('INVENTORY_URL')) + '/materials/usedReserved/material/for/resource';
                  await this.httpService.post(
                    userInventoryUrl,
                    {
                      wareHouseType: 'user',
                      wareHouseId: 'test', //kalkacak
                      taskId: +taskId,
                      used: [
                        {
                          id: usedResource.get('children').properties.referenceId,
                          amount: usedResource.user[u].amount,
                          wareHouseId: usedResource.user[u].userId,
                        },
                      ],
                    },
                    { authorization },
                  );
                }
              });
            }
          }
        }
      }

      // //Bu fault task ise, yapılan spare kullanımlarının, SAP tarafına servisle bildirilmesi (SAP tarafında olan spare'lerin)
      //                          //  ( BURASI KALACAK MI )

      // if (taskOrChecklistValueNode.labels.includes(Neo4jLabelEnum.FAULT)) {
      //   /////////////  SPARE //////////////////////////////////////////////////////////
      //   const usedSpares = await this.neo4jService.findChildrensByIdAndFilters(
      //     +taskId,
      //     [Neo4jLabelEnum.TASK, Neo4jLabelEnum.FAULT],
      //     { isDeleted:false, isCanceled:false },
      //     [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
      //     { isDeleted:false, isCanceled:false },
      //     RelationName.USEDSPAREOF,
      //     { isDeleted:false, isCanceled:false },
      //     1,
      //     false,
      //   );
      //   if (usedSpares?.length > 0) {
      //     let requestBody = {
      //       GoodsmvtItem: [],
      //       GoodsmvtSerialnumber: [],
      //     };

      //     let notFoundSpares = [];
      //     for (let i = 0; i < usedSpares?.length; i++) {
      //       console.log('spareId ===', usedSpares[i].get('children').properties.referenceId);
      //       console.log('düşülecek miktar ====', usedSpares[i].get('relation')[0].properties.amount);

      //       //sap den düşme işlemi........  BERKAY YAPACAK

      //       let spareUrl = await this.configService.get('CHECK_SPARE_URL');
      //       let spare = await this.httpService.get(
      //         `${spareUrl + '/' + usedSpares[i].get('children').properties.referenceId}`,
      //         { authorization },
      //       );

      //       if (spare.length == 0) {
      //         notFoundSpares.push({
      //           name: usedSpares[i].get('children').properties.name,
      //           referenceId: usedSpares[i].get('children').properties.referenceId,
      //         });

      //       } else {
      //         requestBody.GoodsmvtItem.push({
      //           Material: spare['properties'].name,
      //           Batch: '', //description,
      //           EntryQnt: usedSpares[i].get('relation')[0].properties.amount.toString(),
      //           EntryUom: 'ADT',
      //           Costcenter: '0000010900', //! costCenterCode dinamik olarak gelecek
      //           // Orderid: consumptionHeaderNode.properties.consumptionReason,
      //           Orderid: '',
      //           Vendor: '0000009843',
      //           Plant: '1100',
      //           StgeLoc: 'TK01',
      //         });
      //       }
      //     }

      //     if (requestBody.GoodsmvtItem.length > 0)
      //       this.kafkaService.producerSendMessage('materialConsumption', JSON.stringify({ data: requestBody, header }));

      //     if (notFoundSpares.length > 0) return notFoundSpares;
      //   }
      //   ///////////////////   RESOURCE ////////////////////////////////////////////
      //   const usedResources = await this.neo4jService.findChildrensByIdAndFilters(
      //     +taskId,
      //     [Neo4jLabelEnum.TASK, Neo4jLabelEnum.FAULT],
      //     { isDeleted:false, isCanceled:false },
      //     [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
      //     { isDeleted:false, isCanceled:false },
      //     RelationName.USEDRESOURCESOF,
      //     { isDeleted:false, isCanceled:false },
      //     1,
      //     false,
      //   );
      //   if (usedResources?.length > 0) {
      //     let requestBody = {
      //       GoodsmvtItem: [],
      //       GoodsmvtSerialnumber: [],
      //     };

      //     let notFoundResources = [];
      //     for (let i = 0; i < usedResources?.length; i++) {
      //       console.log('spareId ===', usedResources[i].get('children').properties.referenceId);
      //       console.log('düşülecek miktar ====', usedResources[i].get('relation')[0].properties.amount);

      //       //sap den düşme işlemi........  BERKAY YAPACAK

      //       let resourceUrl = await this.configService.get('CHECK_RESOURCE_URL');
      //       let resource = await this.httpService.get(
      //         `${resourceUrl + '/' + usedResources[i].get('children').properties.referenceId}`,
      //         { authorization },
      //       );

      //       if (resource.length == 0) {
      //         notFoundResources.push({
      //           name: usedResources[i].get('children').properties.name,
      //           referenceId: usedResources[i].get('children').properties.referenceId,
      //         });

      //       } else {
      //         requestBody.GoodsmvtItem.push({
      //           Material: resource['properties'].name,
      //           Batch: '', //description,
      //           EntryQnt: usedResources[i].get('relation')[0].properties.amount.toString(),
      //           EntryUom: 'ADT',
      //           Costcenter: '0000010900', //! costCenterCode dinamik olarak gelecek
      //           // Orderid: consumptionHeaderNode.properties.consumptionReason,
      //           Orderid: '',
      //           Vendor: '0000009843',
      //           Plant: '1100',
      //           StgeLoc: 'TK01',
      //         });
      //       }
      //     }

      //     if (requestBody.GoodsmvtItem.length > 0)
      //       this.kafkaService.producerSendMessage('materialConsumption', JSON.stringify({ data: requestBody, header }));

      //     if (notFoundResources.length > 0) return notFoundResources;
      //   }
      // }

      // /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
      this.logger.log(`[updateStatu] Status update completed successfully`);
    } catch (error) {
      this.logger.error(`[updateStatu] Error updating status`, error);
      this.logger.error(`[updateStatu] Error stack:`, error.stack);
      this.logger.error(`[updateStatu] Error details:`, JSON.stringify({
        message: error.message,
        name: error.name
      }));
      throw error;
    }
  }   
  async materialTaskWareHouseAndUserInventoryProcesses(taskId: string, header) {
    try {
      const { authorization, user, language } = header;
       let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const userMainWareHouseDto = new UserMainWareHouseDto();
      const requestedSpares = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
        { isDeleted: false, isCanceled: false },
        RelationName.REQUESTEDSPAREOF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const deliveredSpares = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
        { isDeleted: false, isCanceled: false },
        RelationName.DELIVEREDSPAREOF,
        { isDeleted: false, isCanceled: false, hasApproved: false },
        1,
      );

      const requestedResources = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
        { isDeleted: false, isCanceled: false },
        RelationName.REQUESTEDRESOURCESOF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const deliveredResources = await this.neo4jService.findChildrensByIdAndFilters(
        +taskId,
        [Neo4jLabelEnum.TASK],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
        { isDeleted: false, isCanceled: false },
        RelationName.DELIVEREDRESOURCESOF,
        { isDeleted: false, isCanceled: false, hasApproved: false },
        1,
      );

      if (requestedSpares?.length > 0) {
        const userOfrequestedSpare = await Promise.all(
          requestedSpares.map(async (requestedSpare) => {
            const spareUser = await this.neo4jService.findChildrensByIdAndFilters(
              requestedSpare.get('children').identity.low,
              requestedSpare.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.SPARE_ADDER_FOR_REQUEST,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              1,
            );
            return {
              spare: spareUser[0].get('parent').identity.low,
              user: spareUser[0].get('children').properties.referenceId,
            };
          }),
        );

        const users = userOfrequestedSpare.map((item) => item.user);

        if (userOfrequestedSpare?.length > 0) {
          const wareHouseSpareAmountcontrol = [];

          deliveredSpares.forEach((delv) => {
            userOfrequestedSpare.forEach((req) => {
              if (delv.get('children').identity.low == req.spare) {
                delv.userId = req.user;
              }
            });
          });

          const add = []; //kullanıcıya eklemek için

          if (deliveredSpares?.length > 0) {
            deliveredSpares.forEach((spare) => {
              add.push({
                id: spare.get('children').properties.referenceId,
                amount: spare.get('relation')[0].properties.amount,
                wareHouseId: spare.userId,
              });

              wareHouseSpareAmountcontrol.push({
                wareHouseId: spare.get('relation')[0].properties.wareHouseId,
                materialId: spare.get('children').properties.referenceId,
                materialLabels: [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
                materialAmount: spare.get('relation')[0].properties.amount,
                firstControl: false,
              });
            });

            const url = `${await this.configService.get('FACILITY_URL')}/warehouse/materials/check-existence`;
            const spareAmountControlList = await this.httpService.post(url, wareHouseSpareAmountcontrol, {
              authorization,
            });
            if (spareAmountControlList?.length > 0) {
              let storageIsEnough = true;
              spareAmountControlList.forEach((spareAmount) => {
                if (!spareAmount.status) {
                  storageIsEnough = false;
                }
              });

              if (!storageIsEnough) {
                const url = `${await this.configService.get(
                  'WAREHOUSE_MAIN_URL',
                )}/materials/deliveredReserved/material/rollBack`;

                wareHouseSpareAmountcontrol.map(async (item) => {
                  await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
                    { isDeleted: false, isCanceled: false },
                    RelationName.DELIVEREDSPAREOF,
                    { isDeleted: false, isCanceled: false, hasApproved: false },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );

                   //Task updatedAt update
                await this.neo4jService.updateByIdAndFilter(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                  { updatedAt: currentDateTimeAsUTC },
                );


                  await this.httpService.post(
                    url,
                    { wareHouseId: item['wareHouseId'], spareId: item['materialId'], taskId: +taskId },
                    { authorization },
                  );
                });

                /////////////////  KAFKA  ///////////////////////////

                await this.kafkaService.producerSendMessage(
                  'updateSpareWareHouseRelation',
                  JSON.stringify(wareHouseSpareAmountcontrol),
                );

                /////////////////////////////////////////////////////

                // const users = [userOfrequestedSpare[0].get('children').properties.referenceId];
                // const users = userOfrequestedSpare.map((item) => item.user);

                const resultObject = {
                  //taskName: deliveredSpares[0].get('children').properties.name,
                  taskName: deliveredSpares[0].get('parent').properties.name, //18-11-2023
                  users: users,
                  currentUser: user.id,
                  language,
                  authorization,
                  //reason: 'materials could not be transfered'
                };
                //BERKAY (malzeme yoksa)
                await this.kafkaService.producerSendMessage(
                  'sendNotificationWhenMaterialRequestRejected',
                  JSON.stringify(resultObject),
                );
                WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
              }
            }

            if (spareAmountControlList?.length > 0) {
              const spareDeductUrl = (await this.configService.get('SPARE_URL')) + '/spare/count/deduct/1/2/3';
              //Depodan düş
              deliveredSpares.map(async (deliveredSpare) => {
                const wareHouseyUrl =
                  (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/materials/deliveredReserved';
                await this.httpService.post(
                  wareHouseyUrl,
                  {
                    userId: deliveredSpare.userId,
                    taskId: +taskId,
                    delivered: [
                      {
                        id: deliveredSpare.get('children').properties.referenceId,
                        amount: deliveredSpare.get('relation')[0].properties.amount,
                        wareHouseId: deliveredSpare.get('relation')[0].properties.wareHouseId,
                      },
                    ],
                  },
                  { authorization },
                );
              });

              for (let deliveredSpare of deliveredSpares) {
                await this.httpService.post(
                  spareDeductUrl,
                  {
                    identifier: deliveredSpare.get('children').properties.referenceId,
                    amount: (deliveredSpare.get('relation')[0].properties.amount ?? 0.0).toString(),
                  },
                  { authorization },
                );
              }
            }

            //Kullanıcıya ekle
            if (add?.length > 0) {
              for (let addRecord of add) {
                const userMainWareHouseDto = new UserMainWareHouseDto();
                userMainWareHouseDto.wareHouseType = 'user';
                userMainWareHouseDto.wareHouseId = addRecord?.wareHouseId;
                userMainWareHouseDto.taskId = taskId;
                userMainWareHouseDto.add = [addRecord];
                userMainWareHouseDto.materialType = 'Spare';

                await this.userAndMainWareHouseUpdate(userMainWareHouseDto, header);
              }
            }

            await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
              +taskId,
              [Neo4jLabelEnum.TASK],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
              { isDeleted: false, isCanceled: false },
              RelationName.DELIVEREDSPAREOF,
              { isDeleted: false, isCanceled: false, hasApproved: false },
              { hasApproved: true },
              RelationDirection.RIGHT,
            );

             //Task updatedAt update
                await this.neo4jService.updateByIdAndFilter(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                  { updatedAt: currentDateTimeAsUTC },
                );

            // const users = [userOfrequestedSpare[0].get('children').properties.referenceId];
            const resultObject = {
              taskName: deliveredSpares[0].get('parent').properties.name,
              users: users,
              currentUser: user.id,
              language,
              authorization,
              message: 'materials transfered ',
            };
            //BERKAY (malzeme varsa)
            await this.kafkaService.producerSendMessage(
              'sendNotificationWhenMaterialRequestApproved',
              JSON.stringify(resultObject),
            );
          }
        }
      }

      if (requestedResources?.length > 0) {
        const userOfrequestedResources = await Promise.all(
          requestedResources.map(async (requestedResource) => {
            const resourceUser = await this.neo4jService.findChildrensByIdAndFilters(
              requestedResource.get('children').identity.low,
              requestedResource.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              RelationName.RESOURCE_ADDER_FOR_REQUEST,
              { isDeleted: false, isCanceled: false, taskId: +taskId },
              1,
            );
            return {
              resource: resourceUser[0].get('parent').identity.low,
              user: resourceUser[0].get('children').properties.referenceId,
            };
          }),
        );

        const users = userOfrequestedResources.map((item) => item.user);

        if (userOfrequestedResources?.length > 0) {
          const wareHouseResourceAmountcontrol = [];

          deliveredResources.forEach((delv) => {
            userOfrequestedResources.forEach((req) => {
              if (delv.get('children').identity.low == req.resource) {
                delv.userId = req.user;
              }
            });
          });

          const add = []; //kullanıcıya eklemek için

          if (deliveredResources?.length > 0) {
            deliveredResources.forEach((resource) => {
              add.push({
                id: resource.get('children').properties.referenceId,
                amount: resource.get('relation')[0].properties.amount,
                wareHouseId: resource.userId,
              });

              wareHouseResourceAmountcontrol.push({
                wareHouseId: resource.get('relation')[0].properties.wareHouseId,
                materialId: resource.get('children').properties.referenceId,
                materialLabels: [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
                materialAmount: resource.get('relation')[0].properties.amount,
                firstControl: false,
              });
            });

            const url = `${await this.configService.get(
              'FACILITY_URL',
            )}/warehouse/materials/check-existence/for/resource`;
            const resourceAmountControlList = await this.httpService.post(url, wareHouseResourceAmountcontrol, {
              authorization,
            });
            if (resourceAmountControlList?.length > 0) {
              let storageIsEnough = true;
              resourceAmountControlList.forEach((resourceAmount) => {
                if (!resourceAmount.status) {
                  storageIsEnough = false;
                }
              });

              if (!storageIsEnough) {
                const url = `${await this.configService.get(
                  'WAREHOUSE_MAIN_URL',
                )}/materials/deliveredReserved/material/rollBack/for/resource`;

                wareHouseResourceAmountcontrol.map(async (item) => {
                  await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
                    +taskId,
                    [Neo4jLabelEnum.TASK],
                    { isDeleted: false, isCanceled: false },
                    [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
                    { isDeleted: false, isCanceled: false },
                    RelationName.DELIVEREDRESOURCESOF,
                    { isDeleted: false, isCanceled: false, hasApproved: false },
                    { hasApproved: true },
                    RelationDirection.RIGHT,
                  );

                    //Task updatedAt update
                await this.neo4jService.updateByIdAndFilter(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                  { updatedAt: currentDateTimeAsUTC },
                );

                  await this.httpService.post(
                    url,
                    { wareHouseId: item['wareHouseId'], resourceId: item['materialId'], taskId: +taskId },
                    { authorization },
                  );
                });

                /////////////////  KAFKA  ///////////////////////////

                await this.kafkaService.producerSendMessage(
                  'updateSpareWareHouseRelation',
                  JSON.stringify(wareHouseResourceAmountcontrol),
                );

                /////////////////////////////////////////////////////

                // const users = [userOfrequestedSpare[0].get('children').properties.referenceId];
                // const users = userOfrequestedSpare.map((item) => item.user);

                const resultObject = {
                  //taskName: deliveredSpares[0].get('children').properties.name,
                  taskName: deliveredResources[0].get('parent').properties.name, //18-11-2023
                  users: users,
                  currentUser: user.id,
                  language,
                  authorization,
                  //reason: 'materials could not be transfered'
                };
                //BERKAY (malzeme yoksa)
                await this.kafkaService.producerSendMessage(
                  'sendNotificationWhenMaterialRequestRejected',
                  JSON.stringify(resultObject),
                );
                WAREHOUSE_INSUFFICENT_MATERIAL_ERROR();
              }
            }

            if (resourceAmountControlList?.length > 0) {
              const resourceDeductUrl = (await this.configService.get('RESOURCE_URL')) + '/resource/count/deduct/1/2/3';
              //Depodan düş
              deliveredResources.forEach(async (deliveredResource) => {
                const wareHouseyUrl =
                  (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/materials/deliveredReserved/for/resource';
                await this.httpService.post(
                  wareHouseyUrl,
                  {
                    userId: deliveredResource.userId,
                    taskId: +taskId,
                    delivered: [
                      {
                        id: deliveredResource.get('children').properties.referenceId,
                        amount: deliveredResource.get('relation')[0].properties.amount ?? 0.0,
                        wareHouseId: deliveredResource.get('relation')[0].properties.wareHouseId,
                      },
                    ],
                  },
                  { authorization },
                );
              });

              for (let deliveredResource of deliveredResources) {
                await this.httpService.post(
                  resourceDeductUrl,
                  {
                    identifier: deliveredResource.get('children').properties.referenceId,
                    amount: (deliveredResource.get('relation')[0].properties.amount ?? 0.0).toString(),
                  },
                  { authorization },
                );
              }
            }
          }

          //Kullanıcıya ekle
          if (add?.length > 0) {
            for (let addRecord of add) {
              const userMainWareHouseDto = new UserMainWareHouseDto();
              userMainWareHouseDto.wareHouseType = 'user';
              userMainWareHouseDto.wareHouseId = addRecord?.wareHouseId;
              userMainWareHouseDto.taskId = taskId;
              userMainWareHouseDto.add = [addRecord];
              userMainWareHouseDto.materialType = 'Resource';

              await this.userAndMainWareHouseUpdate(userMainWareHouseDto, header);
            }
          }

          await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
            +taskId,
            [Neo4jLabelEnum.TASK],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.RESOURCE],
            { isDeleted: false, isCanceled: false },
            RelationName.DELIVEREDRESOURCESOF,
            { isDeleted: false, isCanceled: false, hasApproved: false },
            { hasApproved: true },
            RelationDirection.RIGHT,
          );

          //Task updatedAt update
                await this.neo4jService.updateByIdAndFilter(
                  +taskId,
                  [Neo4jLabelEnum.TASK],
                  { isDeleted: false, isCanceled: false },
                  [],
                  { updatedAt: currentDateTimeAsUTC },
                );


          // const users = [userOfrequestedSpare[0].get('children').properties.referenceId];
          const resultObject = {
            taskName: deliveredResources[0].get('parent').properties.name,
            users: users,
            currentUser: user.id,
            language,
            authorization,
            message: 'materials transfered ',
          };
          //BERKAY (malzeme varsa)
          await this.kafkaService.producerSendMessage(
            'sendNotificationWhenMaterialRequestApproved',
            JSON.stringify(resultObject),
          );
        }
      }
    } catch (error) {
      throw error;
    }
  }

  async materialTaskReserveCancel(taskId: string, header) {
    try {
      const { authorization, user, language } = header;
       let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const userMainWareHouseDto = new UserMainWareHouseDto();

      const deliveredMaterials = await this.taskGeneralModel.update({
        selectionSet: `{
         taskGenerals {
         deliveredspareofSparesConnection {
          edges {
            node {
              referenceId
            }
            amount
            wareHouseId


          }
         }
         deliveredResourcesOfConnection {
          edges {
            node {
              referenceId
            },
            amount
            wareHouseId

          }
         }
    }

      }`,
        where: {
          id: +taskId,
        },
        update: {
          updatedAt: currentDateTimeAsUTC,
          deliveredspareofSpares: [
            {
              where: {
                edge: { isDeleted: false, isCanceled: false, hasApproved: false },
                node: { isDeleted: false, isCanceled: false },
              },
              update: { edge: { hasApproved: true, hasRejected: true } },
            },
          ],
          deliveredResourcesOf: [
            {
              where: {
                edge: { isDeleted: false, isCanceled: false, hasApproved: false },
                node: { isDeleted: false, isCanceled: false },
              },
              update: { edge: { hasApproved: true, hasRejected: true } },
            },
          ],
        },
      });

      let materialCancelResponse = new CancelMaterialReservedDto();
      if (deliveredMaterials?.taskGenerals[0]?.deliveredspareofSparesConnection?.edges?.length > 0) {
        let spares = deliveredMaterials?.taskGenerals[0]?.deliveredspareofSparesConnection?.edges?.map((spare) => {
          return {
            wareHouseId: +spare?.wareHouseId,
            materialId: +spare?.node?.referenceId,
            amount: spare?.amount.toString(),
            materialType: Neo4jLabelEnum.SPARE,
          };
        });

        materialCancelResponse.taskId = +taskId;
        materialCancelResponse.wareHouseMaterialIds = spares;

        await this.kafkaService.producerSendMessage('cancelMaterialsReserved', JSON.stringify(materialCancelResponse));
        await this.kafkaService.producerSendMessage(
          'cancelMaterialsReservedFromAssetForSpare',
          JSON.stringify(materialCancelResponse),
        );
      }

      if (deliveredMaterials?.taskGenerals[0]?.deliveredResourcesOfConnection?.edges?.length > 0) {
        materialCancelResponse = new CancelMaterialReservedDto();
        let resources = deliveredMaterials?.taskGenerals[0]?.deliveredResourcesOfConnection?.edges?.map((resource) => {
          return {
            wareHouseId: +resource?.wareHouseId,
            materialId: +resource?.node?.referenceId,
            amount: resource?.amount.toString(),
            materialType: Neo4jLabelEnum.RESOURCE,
          };
        });

        materialCancelResponse.taskId = +taskId;
        materialCancelResponse.wareHouseMaterialIds = resources;

        await this.kafkaService.producerSendMessage('cancelMaterialsReserved', JSON.stringify(materialCancelResponse));
        await this.kafkaService.producerSendMessage(
          'cancelMaterialsReservedFromAssetForResource',
          JSON.stringify(materialCancelResponse),
        );
      }

      WAREHOUSE_INSUFFICENT_MATERIAL_ERROR;

      //return materialCancelResponse;
    } catch (error) {
      throw error;
    }
  }

  async getWorkSpaceByTaskId(header, taskId) {
    try {
      let { realm } = header;

      const workSpaceNode = await this.taskGeneralModel.find({
        selectionSet: `
      {
          workSpaceConnection(where: {
          edge: {
            isCanceled: false,
            isDeleted: false
          },
          node: {
            isCanceled: false,
            isDeleted: false
  }
}) {
    edges {
      node {
        id
      }
    }
  }
      }
      `,
        where: {
          id: +taskId,
          isCanceled: false,
          isDeleted: false,
        },
      });

      return workSpaceNode?.[0]?.workSpaceConnection?.edges?.[0]?.node;
    } catch (e) {
      throw e;
    }
  }



async slaExtendedTime(header, taskId) {
    try {
                    const subSlaExtendedTimes = await this.taskGeneralModel.find({
                      selectionSet:`
                        {
                          workSpaceCurrrentStateConnection(
                            where: {
                              node: { isDeleted: false, isCanceled: false, isSubSlaTimeExtentionState: true  },
                              edge: { isDeleted: false, isCanceled: false, valid: true}
                            }
                          ) {
                            edges {
                              node {
                                id
                              }
                            }
                          }

                          subSlaConnection(
                            where: {
                              node: { isDeleted: false, isCanceled: false },
                              edge: { isDeleted: false, isCanceled: false }
                            }
                          ) {
                            edges {
                              node {
                                id
                                subSlaExtendedTimeConnection(
                                  where: {
                                    edge: { isDeleted: false, isCanceled: false },
                                    node: { isDeleted: false, isCanceled: false }
                                  }
                                ) {
                                  edges {
                                    node {
                                      id
                                      deliveredTime
                                      taskConnection(
                                        where: {
                                          edge: { isDeleted: false, isCanceled: false },
                                          node: { isDeleted: false, isCanceled: false }
                                        }
                                      ) {
                                        edges {

                                          node {
                                            name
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

                          id

                          subSlaExtendedTimeConnection(
                            where: {
                              edge: { isCanceled: false, isDeleted: false },
                              node: { isCanceled: false, isDeleted: false }
                            }
                          ) {
                            edges {
                              node {
                                id
                                deliveredTime
                                key
                                requestedAt
                                time
                                subSlaConnection(
                                  where: {
                                    edge: { isCanceled: false, isDeleted: false },
                                    node: { isDeleted: false, isCanceled: false }
                                  }
                                ) {
                                  edges {
                                    node {
                                      id
                                      key
                                      time
                                    }
                                  }
                                }
                              }
                            }
                          }

                          slaConnection(
                            where: {
                              node: { isDeleted: false, isCanceled: false },
                              edge: { isDeleted: false, isCanceled: false }
                            }
                          ) {
                            edges {
                              node {
                                id
                                blockStatesConnection(
                                  where: {
                                    node: { isDeleted: false, isCanceled: false },
                                    edge: { isDeleted: false, isCanceled: false }
                                  }
                                ) {
                                  edges {
                                    node {
                                      id
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      `,
                      where: {id:+taskId, isDeleted:false, isCanceled:false}
                    });


                    for (let subSla in subSlaExtendedTimes?.[0]?.subSlaConnection?.edges) {
                        let finalDeliveredTime = "000:00:00";
                        let totalMinute = 0;

                         for  (let deliveredTime in subSlaExtendedTimes?.[0]?.subSlaConnection?.edges[subSla]?.node?.subSlaExtendedTimeConnection?.edges) {
                          if (subSlaExtendedTimes?.[0]?.subSlaConnection?.edges[subSla]?.
                            node?.subSlaExtendedTimeConnection?.edges[deliveredTime]?.node?.taskConnection?.edges?.[0]?.node?.id == +taskId) {
                                                      const splitedDeliveredTime = subSlaExtendedTimes?.[0]?.subSlaConnection?.edges[subSla]?.
                            node?.subSlaExtendedTimeConnection?.edges[deliveredTime]?.node?.deliveredTime?.split(":");

                            const delivTime =parseInt(splitedDeliveredTime?.[0]) * 24 * 60 + parseInt(splitedDeliveredTime?.[1]) * 60 + parseInt(splitedDeliveredTime?.[2]);
                             totalMinute +=delivTime;
                            }

                         }
                         totalMinute = totalMinute ?? 0;
                         const minute = totalMinute%60;
                         const hourTemp = parseInt(((totalMinute) / 60).toString()) ;
                         const hour = hourTemp%24;
                         const day =  parseInt(((hourTemp) / 24).toString()) ;
                         finalDeliveredTime = String(day)?.padStart(3, '0')+':' + String(hour)?.padStart(2, '0') + ':' + String(minute)?.padStart(2, '0');

                         await this.taskOGMService.extendSubSlaTime(
                          header,
                          taskId,
                          subSlaExtendedTimes?.[0]?.workSpaceCurrrentStateConnection?.edges[0]?.node?.id,
                          subSlaExtendedTimes?.[0]?.subSlaConnection?.edges[subSla]?.node?.id,
                          finalDeliveredTime);


                    }


    }
    catch (error) {
      console.log(error);
      throw error;
    }

   }

 async reCalculateSla(header, taskId: string, newSlaId?: string) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
        const {realm} = header;


         await this.taskGeneralModel.update({
                            where: { id: +taskId,isDeleted: false,
                                      isCanceled: false },
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                              workSpaceCurrrentState: [
                                {
                                  update: {
                                    edge: {
                                      readedForExtendedTimeReCalculate: false,
                                    },
                                  },
                                  where: {
                                    node: {

                                      isDeleted: false,
                                      isCanceled: false,
                                    },
                                    edge: {
                                      isDeleted: false,
                                      isCanceled: false

                                    }
                                  },
                                },
                              ],
                            },
                          })


         const currentSlaNode = await this.taskGeneralModel.find({
          where: {
            id: +taskId,
            isDeleted: false,
            isCanceled: false
          },
          selectionSet: `{


            workSpaceDependedOnConnection(where: {
                node: {
                  isCanceled: false,
                  isDeleted: false
                },
                edge: {
                  isCanceled: false,
                  isDeleted: false
                }
              }) {
                  edges {
                    node {
                      id
                    }
                  }
                }


              workSpaceCurrrentStateConnection(where: {
                node: {
                  isCanceled: false,
                  isDeleted: false
                },
                edge: {
                  isCanceled: false,
                  isDeleted: false,
                  valid: true
                }
              }, sort: [
                {

                  edge: {
                    startDate: ASC
                  }
                }
              ]) {
                edges {
                  node {
                    id
                    name
                    isFinalState
                    isSubSlaTimeExtentionState

                  }
                  startDate
                  endDate
                  valid
                  readedForExtendedTimeReCalculate
                  key
                }
              }


              slaConnection(where: {
                node: {
                  isCanceled: false,
                  isDeleted: false
                },
                edge: {
                  isCanceled: false,
                  isDeleted: false
                }
              }) {
                  edges {
                    node {
                      id
                      subSlaConnection(where: {
                        node: {
                          isCanceled: false,
                          isDeleted: false
                        },
                        edge: {
                          isCanceled: false,
                          isDeleted: false
                        }
                      }) {

                        edges {
                          node {
                            id


                            startStateConnection(where:{

                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isCanceled: false,
                                isDeleted: false
                              }

                            }) {
                              edges {
                                node {
                                  id
                                }
                              }
                            }

                            endStateConnection(where:{

                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isCanceled: false,
                                isDeleted: false
                              }

                            }) {
                              edges {
                                node {
                                  id
                                }
                              }
                            }



                            subSlaExtendedTimeConnection(where: {
                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isCanceled: false,
                                isDeleted: false
                              }
                            }) {
                              edges {
                                node {
                                  id
                                  deliveredTime
                                  taskConnection(where: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false
                                    }
                                  }) {
                                    edges {
                                      node {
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
        `
        });

        let slaId = currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.id;
        if (newSlaId && +newSlaId > -1) {
           slaId = +newSlaId;
        }


        const result = [];

          for (let i in currentSlaNode?.[0]?.workSpaceCurrrentStateConnection?.edges) {
            let node = currentSlaNode?.[0]?.workSpaceCurrrentStateConnection?.edges[i];

            const localDateTimeStartDate = await this.neo4jService.getLocalDateTime(node.startDate);
            const localDateTimeEndDate = await this.neo4jService.getLocalDateTime(node.endDate)
            const localDateTimeStartDateTime = localDateTimeStartDate.toStandardDate().getTime();
            const localDateTimeEndDateTime = localDateTimeEndDate.toStandardDate().getTime();
            const duration = (localDateTimeEndDateTime - localDateTimeStartDateTime)/1000;

            result.push({
               id:node?.node?.id,
               state: node?.node?.name,
               startDate: node?.startDate,
               endDate: node?.endDate,
               duration,
               isFinalState: node?.node?.isFinalState,
               isSubSlaTimeExtentionState: node?.node?.isSubSlaTimeExtentionState,
               readedForExtendedTimeReCalculate: node?.readedForExtendedTimeReCalculate,
               key: node?.key,
              });
        }



            const newSubSlas = await this.workFlowModel.find({
            where: { id: +currentSlaNode?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id, isDeleted: false, isCanceled: false },
            selectionSet: ` {
              slasConnection(where: {
                node: {isDeleted: false, isCanceled: false, id: ${+slaId}},
                edge: {isDeleted: false, isCanceled: false}
              }) {
                 edges {
                   node {
                     subSlaConnection(where: {
                      node: {isDeleted: false, isCanceled: false},
                      edge: {isDeleted: false, isCanceled: false}
                     })

                     {
                       edges {
                         node {
                           id
                           startStateConnection(where:{
                              node: {isDeleted: false, isCanceled: false},
                              edge: {isDeleted: false, isCanceled: false}
                           }) {
                             edges {
                                node {
                                  id
                                }
                             }
                           }

                          endStateConnection(where:{
                              node: {isDeleted: false, isCanceled: false},
                              edge: {isDeleted: false, isCanceled: false}
                           }) {
                             edges {
                                node {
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
            `
          });

             await this.taskGeneralModel.update({
              where: { id: +taskId, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC,
                sla: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false,

                      ...(newSlaId && currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.id && {id:currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.id}),
                      ...((!newSlaId || newSlaId == "-1") && currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.id && {id:currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.id}),


                    },


                    edge: {isDeleted: false, isCanceled: false}
                  },
                  update: {
                    edge: {isCanceled: true, canceledDate: currentDateTimeAsUTC},
                  }
                }],
                subSla: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false},
                    edge: {isDeleted: false, isCanceled: false}
                  },
                  update: {
                    edge: {isCanceled: true},
                  }
                }],
                 subSlaOut: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false},
                    edge: {isDeleted: false, isCanceled: false}
                  },
                  update: {
                    edge: {isCanceled: true},
                  }
                }]
              },
              connect:  {
                sla: [{
                  where: {
                    node: { id: slaId, isDeleted: false, isCanceled: false }
                   },
                   edge: { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC},
                   overwrite: false
               }]
              }
             })


          // yeni subSla ları bağla
      await Promise.all(newSubSlas?.[0]?.slasConnection?.edges?.[0]?.node?.subSlaConnection?.edges.map(async (subSla) => {

              await this.taskGeneralModel.update({
              where: { id: +taskId, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC
              },
              connect: {
                subSla: [{
                  where: { node: { id: subSla?.node?.id, isDeleted: false, isCanceled: false } },

                  edge: {

                          blockStateRealTime:	0.0,
                          blockStatesTime:	0.0,
                          extendTime:	0.0,
                          isCanceled:	false,
                          isContinue:	false,
                          isDeleted:	false,
                          isDone:	false,
                          isRequestedExtendTime:	true,
                          isSucces:	false,
                          realTime:	0.0,
                          totalTime:	0.0 },
                overwrite:false
             }],

                subSlaOut: [{
                  where: { node: { id: subSla?.node?.id, isDeleted: false, isCanceled: false } },

                  edge: {   isCanceled:	false,
                            isDeleted:	false,
                            isDone:	false },
                 overwrite:false
             }]
            }
            })

           }),)







          let extentedTimeNodes = [];
            currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges?.map((subSla) =>{
                subSla?.node?.subSlaExtendedTimeConnection?.edges?.map((etime) => {
                  if (etime?.node?.taskConnection?.edges?.[0]?.node?.id && +etime?.node?.taskConnection?.edges?.[0]?.node?.id == +taskId) {
                    extentedTimeNodes.push({
                      subSlaId: +subSla?.node?.id,
                      extentTimeId: +etime?.node?.id,
                      deliveredTime: +etime?.node?.deliveredTime,
                      startState: +subSla?.node?.startStateConnection?.edges?.[0]?.node?.id,
                      endState: +subSla?.node?.endStateConnection?.edges?.[0]?.node?.id
                  });
                  }
                })
            });


            // Filter out undefined values
            extentedTimeNodes = extentedTimeNodes.filter((item) => item !== undefined);



            // unique based on all properties
            const uniqueExtentedTimeNodes = Array.from(
              new Map(extentedTimeNodes.map(obj => [JSON.stringify(obj), obj])).values()
            );




              for (let newSubSla in newSubSlas?.[0]?.slasConnection?.edges?.[0]?.node?.subSlaConnection?.edges) {
                  for (let extentedTimeNode in uniqueExtentedTimeNodes) {
                    if (uniqueExtentedTimeNodes[extentedTimeNode]["startState"] ==
                      newSubSlas?.[0]?.slasConnection?.edges?.[0]?.node?.subSlaConnection?.edges[newSubSla]?.
                      node?.startStateConnection?.edges?.[0]?.node?.id &&
                    uniqueExtentedTimeNodes[extentedTimeNode]["endState"] ==
                      newSubSlas?.[0]?.slasConnection?.edges?.[0]?.node?.subSlaConnection?.edges[newSubSla]?.
                      node?.endStateConnection?.edges?.[0]?.node?.id)  {

                      await this.slaService.addExtendedTimeNodeToSubSlaNode(header,
                        newSubSlas?.[0]?.slasConnection?.edges?.[0]?.node?.subSlaConnection?.edges[newSubSla]?.
                      node?.id,  uniqueExtentedTimeNodes[extentedTimeNode]["extentTimeId"]

                      )
                    }
            }

          }






          for (let r in result) {
              if (r == "0") {

                let subSlaOfState = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  +result[r]?.id,
                  result[r]?.startDate,
                  result[r]?.endDate);

                if (subSlaOfState) {
                  await this.taskOGMService.setSubSlaStartDate(header,  +taskId, +result[r]?.id, subSlaOfState, result[r]?.startDate, result[r]?.endDate);
                }

              }
              else {
                 let st =  result[r];

                 const control =  await this.taskGeneralModel.find({
                        where: { id: +taskId, isDeleted: false, isCanceled: false },
                        selectionSet: `
                      {
                        workSpaceCurrrentStateConnection(where: {
                          node: {isDeleted: false, isCanceled: false, id: ${+st.id} },
                          edge: {isDeleted: false, isCanceled: false, valid: true}
                             },sort: [
                              {

                                edge: {
                                  startDate: ASC
                                }
                              }
                            ]) {
                          edges {
                            node {
                            id
                              isSubSlaTimeExtentionState
                            }
                          }
                        }

                        subSlaConnection(where: {
                          node: {isDeleted: false, isCanceled: false}, edge: {isDeleted: false, isCanceled: false}} ) {
                            edges {
                              node {id,
                                startStateConnection(where: {
                                node: {isDeleted: false, isCanceled: false, id: ${+st.id} },
                                edge: {isDeleted: false, isCanceled: false}
                                }) {
                                edges {
                                  node {
                                    id
                                  }
                                }

                              }

                              }
                        }
                      }

                      } `
                      });



                  let currentSla = await this.taskOGMService.slaProcesses(
                  header,
                  taskId,
                  st?.id,
                  st?.startDate,
                  st?.endDate);



               if (currentSla) {
                  const recordedSubSlaStartDate =await this.taskGeneralModel.find({
                    where: { id: +taskId, isDeleted: false, isCanceled: false },
                    selectionSet: `
                  {
                     subSlaConnection(where: {
                      node: {isDeleted: false, isCanceled: false, id: ${+currentSla} },
                      edge: {isDeleted: false, isCanceled: false}
                   }) {
                     edges {
                        subSlaStartDate
                     }
                   }
                  }
                    `
                  });

                  if(!recordedSubSlaStartDate?.[0]?.subSlaConnection?.edges?.[0]?.subSlaStartDate)  {
                     await this.taskOGMService.setSubSlaStartDate(header,  +taskId, +st.id, currentSla, st?.startDate, st?.endDate);
                  }
                  else {
                     await this.taskOGMService.setSubSlaEndDate(header, taskId, st?.id, currentSla,   result[(+r)-1]?.startDate, result[(+r)-1]?.endDate);


                      const control =  await this.taskGeneralModel.find({
                        where: { id: +taskId, isDeleted: false, isCanceled: false },
                        selectionSet: `
                      {
                        workSpaceCurrrentStateConnection(where: {
                          node: {isDeleted: false, isCanceled: false, id: ${+st.id} },
                          edge: {isDeleted: false, isCanceled: false, valid: true}
                        }) {
                          edges {
                            node {
                            id
                              isSubSlaTimeExtentionState
                            }
                          }
                        }

                        subSlaConnection(where: {
                          node: {isDeleted: false, isCanceled: false}, edge: {isDeleted: false, isCanceled: false, isDone:false}} ) {
                            edges {
                              node {id, startStateConnection(where: {
                                node: {isDeleted: false, isCanceled: false, id: ${+st.id} },
                                edge: {isDeleted: false, isCanceled: false}
                              }) {
                                edges {
                                  node {
                                    id
                                  }
                                }
                              }

                              }
                        }
                      }

                      } `
                      });
                      let isSubSlaState = false
                      const subslastate = await this.taskOGMService.getSubSlaOfState(header, +taskId, +st?.id)
                      if (subslastate) {
                        isSubSlaState = true;
                      }

                      let newSubsla;
                      if (isSubSlaState) {
                         for (let x in control?.[0]?.subSlaConnection?.edges) {
                          if (control?.[0]?.subSlaConnection?.edges[x].node?.startStateConnection?.edges?.[0]?.node?.id == +st.id) {
                            newSubsla = control?.[0]?.subSlaConnection?.edges[x].node?.id;
                          }
                       }
                      }



                      if (newSubsla && newSubsla != currentSla) {

                          await this.taskGeneralModel.update({
                            where: { id: +taskId,isDeleted: false,
                                      isCanceled: false },
                            update: {
                              updatedAt: currentDateTimeAsUTC,
                              workSpaceCurrrentState: [
                                {
                                  update: {
                                    edge: {
                                      readedForExtendedTimeReCalculate: false,
                                    },
                                  },
                                  where: {
                                    node: {
                                      id: +st?.id,
                                      isDeleted: false,
                                      isCanceled: false,
                                    },
                                    edge: {
                                      isDeleted: false,
                                      isCanceled: false,
                                      key: st?.key
                                    }
                                  },
                                },
                              ],
                            },
                          })

                         await this.taskOGMService.setSubSlaStartDate(header,  +taskId, +st.id, newSubsla, st?.startDate, st?.endDate);


                         await this.taskOGMService.slaProcesses(
                              header,
                              taskId,
                              st?.id,
                              st?.startDate,
                              st?.endDate
                         )



                      }

                ////////  SUB SLA EXTEND TIME /////////////////////////////////////////////////////
                if (control?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.isSubSlaTimeExtentionState) {

                  if (currentSla) {


                    const subSlaExtendedTimes = await this.taskGeneralModel.find({
                      selectionSet:`
                        {
                          id
                          subSlaExtendedTimeConnection(where: {
                          edge: {
                            isCanceled: false,
                            isDeleted: false
                          },
                          node: {
                            isCanceled: false,
                            isDeleted: false
                          }
                        }) {
                            edges {
                              node {
                                id
                                deliveredTime
                                key
                                requestedAt
                                time
                                subSlaConnection(where: {
                                  edge: {
                                    isCanceled: false,
                                    isDeleted: false
                                  },
                                  node: {
                                    id: ${+currentSla},
                                    isDeleted: false,
                                    isCanceled: false
                                  }
                                }) {
                                  edges {
                                    node {
                                      id
                                      key
                                      time
                                    }
                                  }
                                }
                              }
                            }
                          }
                          slaConnection(where : {node:{isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}){
                             edges {
                               node {
                                 id
                                 blockStatesConnection(where : {node:{isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}) {
                                   edges {
                                     node {
                                      id
                                     }


                                   }
                                 }
                               }
                             }
                          }
                        }
                      `,
                      where: {id:+taskId, isDeleted:false, isCanceled:false}
                    });

                    let finalDeliveredTime = "000:00:00";
                    let totalMinute = 0;

                    for  (let deliveredTime in subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges) {

                      if (subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges[deliveredTime].node?.subSlaConnection?.edges?.length > 0) {
                         const splitedDeliveredTime = subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges[deliveredTime]?.node?.deliveredTime?.split(":");
                         const delivTime =parseInt(splitedDeliveredTime[0]) * 24 * 60 + parseInt(splitedDeliveredTime[1]) * 60 + parseInt(splitedDeliveredTime[2]) ;
                         totalMinute +=delivTime;

                      }
                    }
                         if (totalMinute && totalMinute > 0) {
                                                   const minute = totalMinute%60;
                         const hourTemp = parseInt(((totalMinute) / 60).toString()) ;
                         const hour = hourTemp%24;
                         const day =  parseInt(((hourTemp) / 24).toString()) ;
                         finalDeliveredTime = String(day).padStart(3, '0')+':' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');


                         let currentSlaExtendStateIsBlockState = false;
                         subSlaExtendedTimes?.[0]?.slaConnection?.edges?.[0]?.node?.blockStatesConnection?.edges?.forEach((blockState) => {
                            if (blockState.node.id == control?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id) {
                              currentSlaExtendStateIsBlockState = true;
                            }
                         });
                         if (!currentSlaExtendStateIsBlockState) {
                          await this.taskOGMService.extendSubSlaTime(header, taskId, control?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id, currentSla, finalDeliveredTime);
                         }
                         }



                  }
                }
                //////////  SUB SLA EXTEND TIME /////////////////// SONU //////////////////////////////////
                  }
                }
              }
            }
        
            if (slaId) {
              await this.finishedTaskSlaCalculation(header, taskId);
            }

        return result;
    }
    catch (error) {
      throw error;
    }
   }

async finishedTaskSlaCalculation(header, taskId) {
    try {
      const {authorization} = header;
       let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
       const currentSlaNode = await this.taskGeneralModel.find({
        where: { id: +taskId, isDeleted: false, isCanceled: false },
        selectionSet: `
                    {
              id

              requestedSpacesConnection(
                where: {
                  node: { isDeleted: false, isCanceled: false }
                  edge: { isDeleted: false, isCanceled: false }
                }
              ) {
                edges {
                  node {
                    referenceId
                  }
                }
              }

              subSlaConnection(
                where: {
                  node: { isDeleted: false, isCanceled: false }
                  edge: { isDeleted: false, isCanceled: false }
                }
              ) {
                edges {
                  node {
                    id
                    subSlaType
                  }
                  delayPeriod
                }
              }

              slaConnection(
                where: {
                  node: { isDeleted: false, isCanceled: false }
                  edge: { isDeleted: false, isCanceled: false }
                }
              ) {
                edges {
                  node {
                    id
                    categoryProtocolCode
                    performanceParameter
                    performanceParameterDescription
                    performanceParameterTitle

                    penaltyEquationConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          id
                          formulaType
                        }
                      }
                    }

                    penaltyConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          code
                        }
                      }
                    }

                    penaltyIssueRequestTypeConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          code
                        }
                      }
                    }

                    slaTypeConnection(
                      where: {
                        node: { isDeleted: false, isCanceled: false }
                        edge: { isDeleted: false, isCanceled: false }
                      }
                    ) {
                      edges {
                        node {
                          code
                        }
                      }
                    }
                  }
                }
              }
            }
        `
       });
       let locationNMQ = null;
       let locationBMQ = null
      if (currentSlaNode[0]?.requestedSpacesConnection?.edges?.length > 0) {
        const spaceId = currentSlaNode[0]?.requestedSpacesConnection?.edges[0]?.node?.referenceId;
        const locationDetailsUrl =
          (await this.configService.get('FACILITY_URL')) +
          `/structure/findOne`;
        const locationDetails = await this.httpService.post(locationDetailsUrl,
                                {
                                "identifier": spaceId,
                                "label": [
                                  "Space"
                                ]
                              } ,{ authorization });
        locationNMQ = locationDetails?.properties?.netArea;
        locationBMQ = locationDetails?.properties?.grossArea;
        console.log('============location Details====>', locationDetails);
      }
       if (currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.penaltyConnection?.edges?.length == 0 ||
            currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.penaltyEquationConnection?.edges?.length == 0 ||
            currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.slaTypeConnection?.edges?.length == 0)
        {
          return; 
        }

       const penaltyParameterNode  = await this.penaltyParametersModel.find({
        where: {isDeleted: false, isCanceled: false},
        selectionSet: `{
          serviceHDK
          usageService
        }`
       })


 
       let penaltyParametersJSONstr = penaltyParameterNode?.[0]?.usageService;
       let penaltyParametersServiceHDKJSONstr =
        currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.slaTypeConnection?.edges?.[0]?.node?.code == "serviceDeficiency" ?
         penaltyParameterNode?.[0]?.serviceHDK: undefined;

       const penaltyParametersServiceHDKJSON =  penaltyParametersServiceHDKJSONstr ?  JSON.parse(penaltyParametersServiceHDKJSONstr) : undefined;
      


       const penaltyParametersJSON = JSON.parse(penaltyParametersJSONstr);
       let resultPenaltyRate = {};
       let resultErrorScore = {}


       // add location area if exists
        if (locationNMQ) {
          resultPenaltyRate['NMQ'] = locationNMQ;
          resultErrorScore['NMQ'] = locationNMQ;
        }
        if (locationBMQ) {
          resultPenaltyRate['BMQ'] = locationBMQ;
          resultErrorScore['BMQ'] = locationBMQ;
        }

        for (let subSla in currentSlaNode?.[0]?.subSlaConnection?.edges) {
          if (currentSlaNode?.[0]?.subSlaConnection?.edges[subSla]?.node?.subSlaType == "RSPP") {
            resultPenaltyRate['RSPP'] =currentSlaNode?.[0]?.subSlaConnection?.edges[subSla]?.delayPeriod;
            resultErrorScore['RSPP'] = currentSlaNode?.[0]?.subSlaConnection?.edges[subSla]?.delayPeriod;
          };
           if (currentSlaNode?.[0]?.subSlaConnection?.edges[subSla]?.node?.subSlaType == "FXPP") {
            resultPenaltyRate['FXPP'] =currentSlaNode?.[0]?.subSlaConnection?.edges[subSla]?.delayPeriod;
            resultErrorScore['FXPP'] = currentSlaNode?.[0]?.subSlaConnection?.edges[subSla]?.delayPeriod;
          }
        }

       for (let i in currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.penaltyConnection?.edges) {
          const penalty = currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.penaltyConnection?.edges[i]?.node;
          const value = penaltyParametersJSON.find(param => param.code === penalty.code);
        
          if (value) {
            resultPenaltyRate[value?.classType] = value?.penaltyRate;
            resultErrorScore[value?.classType] = value?.errorScore;
          }
       

       }

       for (let i in currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.penaltyIssueRequestTypeConnection?.edges) {
          const penalty = currentSlaNode?.[0]?.slaConnection?.edges?.[0].node?.penaltyIssueRequestTypeConnection?.edges[i]?.node;
          
          const serviceValue = penaltyParametersServiceHDKJSON?.find(serviceParam => serviceParam.serviceCode === penalty.code);
        
          if (serviceValue) {
            resultPenaltyRate["HDK"] = serviceValue?.serviceCorrectionCoefficient;
            resultErrorScore["HDK"] = serviceValue?.serviceCorrectionCoefficient;
          }

       }
       let slaCalculationPenaltyRate;
       let slaCalculationErrorScore;
        for (let equation in currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.penaltyEquationConnection?.edges) {
          const equationNode = currentSlaNode?.[0]?.slaConnection?.edges?.[0]?.node?.penaltyEquationConnection?.edges[equation]?.node;

          if (equationNode.formulaType == "PenaltyRate") {
            slaCalculationPenaltyRate = await this.slaService.calculateSlaPenalty({
              equationId: equationNode.id,
              variableValues: resultPenaltyRate
            });
            console.log("SLA Calculation Penalty Rate: ", slaCalculationPenaltyRate);
             await this.taskGeneralModel.update({
              where: { id: +taskId, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC,
                sla: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false },
                    edge: {isDeleted: false, isCanceled: false }
                  },
                  update: {
                    edge: {slaCalculationPenaltyRate:slaCalculationPenaltyRate?.toString()}
                  }
                }]
              }
            })
          }
          else if (equationNode.formulaType == "ErrorScore") {
             slaCalculationErrorScore = await this.slaService.calculateSlaPenalty({
              equationId: equationNode.id,
              variableValues: resultErrorScore
            });
            console.log("SLA Calculation Error Score: ", slaCalculationErrorScore);
                      await this.taskGeneralModel.update({
              where: { id: +taskId, isDeleted: false, isCanceled: false },
              update: {
                updatedAt: currentDateTimeAsUTC,
                sla: [{
                  where: {
                    node: {isDeleted: false, isCanceled: false },
                    edge: {isDeleted: false, isCanceled: false }
                  },
                  update: {
                    edge: { slaCalculationErrorScore:slaCalculationErrorScore?.toString()}
                  }
                }]
              }
            })
        }


      }
            
    } catch (error) {
      console.log(error);
      //throw error;
    }
  }

  async escalationForMoreThanTwoStatesIncludeSubSlas(taskSla, targetState, taskId, stateId, header) {

      try {
        
          let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
         let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);   


           const taskCurrentState = await this.taskGeneralModel.find({
            where: { id: +taskId, isDeleted: false, isCanceled: false },
            selectionSet: `{
              workSpaceCurrrentStateConnection(where: {
                node: {isDeleted: false, isCanceled: false, id: ${+stateId} },
                edge: {isDeleted: false, isCanceled: false}
              }) {
                edges {
                  startDate
                }
             }

            }
           `

          })

           let taskSubSla; 
          for (let i in taskSla?.[0]?.subSlaConnection?.edges) {
            const subSla = taskSla[0].subSlaConnection.edges[i];
            const isSlaEndState = targetState?.[0]?.nextStateStatesConnection?.edges?.filter((st) => st?.node?.id == 
              subSla?.node?.endStateConnection?.edges?.[0]?.node?.id);
              if (isSlaEndState?.length > 0) {
                 taskSubSla = subSla;
              }
          };

        if (taskSubSla) {

                    const taskCurrentSlaState = await this.taskGeneralModel.find({
            where: { id: +taskId, isDeleted: false, isCanceled: false },
            selectionSet: `{
             

             subSlaConnection(where: {
                node: {isDeleted: false, isCanceled: false, id: ${+taskSubSla?.node?.id} },
                edge: {isDeleted: false, isCanceled: false}
              }) {
                edges {
                  expectedEndTime
               }
              }

            }
           `

          })
         
        
         if (taskSubSla) {

           if (taskSubSla?.node?.hasEscalation) {
                if (taskSubSla?.node?.escalationTime != '0:0:0:0') {
                  const timeArray = taskSubSla?.node?.escalationTime.split(':');
                  const dayms = +timeArray[0] * 24 * 60 * 60 * 1000;
                  const hourms = +timeArray[1] * 60 * 60 * 1000;
                  const minutems = +timeArray[2] * 60 * 1000;
                  const secondms = +timeArray[3] * 1000;
                  const escalationTime = dayms + hourms + minutems + secondms;



                   let redisTime = await this.redisService.get(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
                   if (!redisTime) {
                    redisTime = taskCurrentState?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.startDate
                  }
                 
                  const currentStateStartDateLocalDateTime = await this.neo4jService.getLocalDateTime(redisTime);
                  let currentTime = currentStateStartDateLocalDateTime.toStandardDate().getTime();

                  const newExpectedDate = await this.neo4jService.getLocalDateTime(taskCurrentSlaState?.[0]?.subSlaConnection?.edges?.[0]?.expectedEndTime);
                  let newExpectedTime = newExpectedDate.toStandardDate().getTime();

                  let delay = newExpectedTime - currentTime - escalationTime; //mili sn.
                  delay =  delay > 0 ? delay : newExpectedTime - currentTime > 0 ? 0 : -1;

                  if (delay == 0) {
                     await this.redisService.setWithExpiry(`escalation_stateChange_${taskId}_${ taskSubSla?.node?.endStateConnection?.edges?.[0]?.node?.id.toString()}`,
                     redisTime,
                     this.ttlSeconds); 
                  }
                  else if (delay > 0)  {

                    // await this.redisService.setWithExpiry(`escalation_stateChange_${taskId}_${ taskSubSla?.node?.endStateConnection?.edges?.[0]?.node?.id.toString()}`,
                    //  currentDateTimeAsUTCStr,
                    //  this.ttlSeconds);
                  }
                  ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);

                  

              
                  if (delay >=0) {
                    const idLabels = new IdentifierLabelDto();
                    idLabels.identifier = taskId.toString();
                    idLabels.identifier_target =
                      taskSubSla?.node?.endStateConnection?.edges?.[0]?.node?.id.toString();
                    idLabels.identifier_target_target_target = stateId.toString();

                    let job;
           
                       job = await this.slaEscalationQueue.add(
                      { idLabels, header },
                      {
                        delay, // Delay in milliseconds (5 seconds)
                        attempts: 3, // Number of retry attempts
                      },
                    );
                    await this.taskGeneralModel.update({
                      where: { id: +idLabels.identifier },
                      update: {
                        updatedAt: currentDateTimeAsUTC,
                        workSpaceCurrrentState: [
                          {
                            update: {
                              edge: {
                                escalationJobId: job?.id?.toString(),
                              },
                            },
                            where: {
                              node: {
                                id: +idLabels.identifier_target_target_target,
                                isDeleted: false,
                                isCanceled: false,
                              },
                            },
                          },
                        ],
                      },
                    });
                    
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
  async setCompletedByRelationToTask(header, taskId) {
    try {
      const {user, realm} = header;
         let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
         let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);   

      if (user?.id) {
        const userUrl = await this.configService.get("USER_URL")+"/user/"+user.id;
          let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
         let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);  
        let stateBeforefinalStateId;

        let finalStateCypher = `match(n:Task {isDeleted:false, isCanceled:false})-
        [r:CURRENT_STATE {isDeleted:false, isCanceled:false, hasDone:true}]->
        (m:State {isDeleted:false, isCanceled:false, isFinalState:true}) where id(n)=${+taskId} and r.endDate is not null
        return id(m)`;
        let finalState = await this.neo4jService.read(finalStateCypher);
        if (finalState) {
           let finalStateId = finalState?.records?.[0]?._fields?.[0]?.low;

        let stateBeforefinalStateCypher = `match(n:Task {isDeleted:false, isCanceled:false})-
        [r:CURRENT_STATE {isDeleted:false, isCanceled:false, hasDone:true, selectedState:${+finalStateId}}]->
        (m:State {isDeleted:false, isCanceled:false, isFinalState:false}) where id(n)=${+taskId} and r.endDate is not null
        return id(m)`;
        let stateBeforefinalState = await this.neo4jService.read(stateBeforefinalStateCypher);
        if (stateBeforefinalState) {
           stateBeforefinalStateId = stateBeforefinalState?.records?.[0]?._fields?.[0]?.low;

                const stateBeforeFinalState = await this.taskGeneralModel.find ({
          where: {id: +taskId, isDeleted:false, isCanceled:false},
          selectionSet: `{
             workSpaceCurrrentStateConnection(where: {node:{isDeleted:false, isCanceled:false, isFinalState:false, id:${+stateBeforefinalStateId}},
             edge: {isDeleted:false, isCanceled:false }}) {
               edges {
                  node {
                   
                     name
                       willAssignToUserGroupsConnection(where: {node:{isDeleted:false, isCanceled:false},
                      edge: {isDeleted:false, isCanceled:false }}) {
                        edges {
                          
                          node {
                          id
                            hasMemberUsersConnection(where: {node:{referenceId: "${user.id}",  isDeleted:false, isCanceled:false},
                          edge: {isDeleted:false, isCanceled:false }}) {
                            edges {
                              node {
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
          }` 
        })

        let groups = stateBeforeFinalState?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.
           willAssignToUserGroupsConnection?.edges?.map((group) => {
             if (group?.node?.hasMemberUsersConnection?.edges?.[0]) {
               return group?.node?.id
             }
           });
         groups = groups?.filter(x => x != undefined);

                   await this.taskGeneralModel.update({
          where: { id: +taskId, isDeleted: false, isCanceled: false },
          update: {
            updatedAt: currentDateTimeAsUTC
          },
          connectOrCreate: {
            completedBy: {
              where: {node:{referenceId: user.id}},
              onCreate: {
                node: {
                  canDelete: true,
                  tanent: realm,
                  isCanceled: false,
                  isDeleted: false,
                  referenceLabel: ['User'],
                  referenceId: user.id,
                  userName: user.userName,
                  createdAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                  updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                  url:userUrl,
                  urlType:"GET",
                  isSystemUser: SystemUserEnum?.[user.userName] ? true: false,
                  key: generateUuid(), 
                },
                edge: {isCanceled:false, isDeleted:false, createdAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))}
              }
            },
          },
           ...(groups && groups?.length>0 && {
          connect: {
              completedByGroup: {
              where:{node: {id: groups?.[0], isDeleted:false, isCanceled:false}},
              edge: {isCanceled:false, isDeleted:false, createdAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))}
              }
             }
          })
         });
    

        const parentOfUser = await this.userMainModel.find({
          where: { isDeleted: false, isCanceled: false, realm },
          selectionSet: `
           {
             childsConnection(where: {node:{referenceId:"${user.id}", isDeleted: false, isCanceled: false},edge:{isDeleted: false, isCanceled: false}})
             {
               edges {
                 node {
                    referenceId
                 }
               } 
          }    
           }
          `
        });
        if (!parentOfUser?.[0]?.childsConnection?.edges?.[0]?.node?.referenceId) {
          await this.userMainModel.update({
            where: { isDeleted: false, isCanceled: false, realm },
            connect: {
              childs: [{
                where: {node:{referenceId: user.id, isDeleted: false, isCanceled: false}},
                edge: {isDeleted: false, isCanceled: false}
            }]
          }
        })
        }

         }  
        }

      }
    }
    catch(error) {
      throw error;
    }
  }


async assignOtherUserTaskStateOnADifferentUserByAGroupUser(idLabels: IdentifierLabelDto, header) {
    const {
      identifier: taskId,
      identifier_target: stateId,
      identifier_other:otherUser,
    } = idLabels;
    try {
       const { user, language } = header;
         let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
         let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);   
        const taskCurrentStatsControl = await this.taskGeneralModel.find({
      where: {
        id: +taskId,
        isDeleted: false,isCanceled: false},
      selectionSet: `{
        workSpaceCurrrentStateConnection(where: {
          edge: {
            isDeleted:false,isCanceled: false, hasAssignedToUser: true, hasDone: false},
            node: {
              isDeleted:false,isCanceled: false
            }
         }) {
            edges {
                node {
                  id
                  assignedUserConnection(where: {
                      edge: {
                         isDeleted:false,isCanceled: false, taskId:${+taskId}, hasDone: false},
                      node: {
                        isDeleted:false,isCanceled: false}
                  }) {
                    edges {
                    node {
                      referenceId
                     }
                    }      
                  } 
               }
            }  
         }
       } 
      `
    });

    if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.assignedUserConnection?.edges?.[0]?.
      node?.referenceId) {

       if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.
          node?.assignedUserConnection?.edges?.[0]?.node?.referenceId != user.id) {
        if (taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.
          node?.assignedUserConnection?.edges?.[0]?.node?.referenceId != otherUser) {
               await this.taskGeneralModel.update({
              where: {id: +taskId, isCanceled:false, isDeleted:false },
              update: {
                updatedAt: currentDateTimeAsUTC,
                workSpaceCurrrentState:[{
                   where: {node: {id: taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id,
                         isCanceled:false, isDeleted:false  
                   }, edge: {isCanceled:false, isDeleted:false, hasAssignedToUser: true, hasDone: false}
                  },
                  update: {
                      node: {
                        assignedUser: [{
                          where: {
                          edge: {isCanceled:false, isDeleted:false, hasDone:false, taskId: +taskId },
                          node: {isCanceled:false, isDeleted:false, referenceId:taskCurrentStatsControl?.[0]?.
                            workSpaceCurrrentStateConnection?.edges?.[0]?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId},
                          },
                          update: {
                            edge: {hasDone:true, pre_assignedUser: otherUser }
                          }
                        }]
                    }
                  },
                }]
              },
            });
            
            
            await this.stateModel.update({
              where: {id: +taskCurrentStatsControl?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id, isCanceled:false, isDeleted:false },
              connect: {
                assignedUser:[{
                  where: {node: {isCanceled:false, isDeleted:false, referenceId:otherUser}},
                  edge:  {isCanceled:false, isDeleted:false, taskId: +taskId, hasDone: false, pre_assignedUser:otherUser},
                  overwrite:false
                }]
              }
            })  


              //'noti' 
              this.taskOGMService.dispatchTaskNotifications({
              taskId: taskId,
              topic: NotificationTopic.TASK_ASSIGNED_TO_USER,
              language,
              header
            }).catch(error => {
              this.logger.error('Failed to dispatch task creation notification:', error);
            });

          }
        }

    } 


      
    } catch (error) {
      throw error;
    }
  }  


async sendStateToGroup(taskIdStateId, header) {
    try {
      const {user, language} = header;
      const {taskId, stateId} = taskIdStateId;
       let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
         let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);   

      let cypher = `match(n:Task)-[r:CURRENT_STATE]-(m:State) where id(n)=${+taskId} and id(m)=${+stateId} 
       set r.hasAssignedToUser=false`;
      await this.neo4jService.write(cypher);

      await this.taskGeneralModel.update({
        where: {id: +taskId, isCanceled:false, isDeleted:false },
        update: {
          updatedAt: currentDateTimeAsUTC
        }
      });

       cypher = `match(n:Task)-[r:CURRENT_STATE]-(m:State) where id(n)=${+taskId} and id(m)=${+stateId} 
       remove r.userStartDate`;
      await this.neo4jService.write(cypher);
      cypher = `match (m:State)-[r:ASSIGNEDTO {taskId:${+taskId}}]->(u:User) where id(m)=${+stateId} 
       set r.hasDone=true`;
     await this.neo4jService.write(cypher);



       //'noti' 
        this.taskOGMService.dispatchTaskNotifications({
        taskId: taskId,
        topic: NotificationTopic.TASK_ASSIGNED_TO_GROUP,
        language,
        header
      }).catch(error => {
        this.logger.error('Failed to dispatch task creation notification:', error);
      });




     return 'success'
   }
   catch(error) {
    throw error
   }
  }


  async checkGroupList(header, taskId, stId) {

    try {
  
          const wswf = await this.taskGeneralModel.find({
              where: {id: +taskId, isCanceled:false, isDeleted:false},
              selectionSet:`{
                
                  workSpaceDependedOnConnection(where: {node:{isDeleted:false, isCanceled:false},
                  edge:{isDeleted:false, isCanceled:false}}) {
                    edges {
                      node {
                        id
                      }
                    }
                  }
                  workSpaceConnection(where: {node:{isDeleted:false, isCanceled:false}, 
                  edge:{isDeleted:false, isCanceled:false}}) {
                    edges {
                      node {
                        id
                      }
                    }
                  }
              }`
        });

  const rejectStateGroups = await this.stateModel.find({
      where: {id:+stId, isCanceled:false, isDeleted:false},
      selectionSet: `{
        isDMN
        willAssignToUserGroupsConnection(where: {node:{isDeleted:false, isCanceled:false}, 
          edge:{isDeleted:false, isCanceled:false}}) {
          edges {
            node {
              id
              
            }
          }
          }
      }` 
    });

    if (rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 0) {
        return false 
    }      
    else {

        if (rejectStateGroups?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 1) {
            return false
        }
        else {
              //DMN
              if (rejectStateGroups?.[0]?.isDMN) {

                  const resDecisionForUserGroup = await this.dmnService.getBestMatch(
                    {
                      inputData:    {
                        workflow: wswf?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.id?.toString(),
                        state: stId.toString(),
                        category: '-',
                        building: '-',
                        zone:     '-'
                    },
                      dmnCode: 'DMN_WO_GenericV5',
                      workspaceId: +wswf?.[0]?.workSpaceConnection?.edges?.[0]?.node?.id?.toString()
                    }).catch((err) => {
                      return true
                    });
                  
                  const selectedUserGroupId =
                  resDecisionForUserGroup && resDecisionForUserGroup?.['userGroup'] !== undefined
                    ? resDecisionForUserGroup?.['userGroup']
                    : undefined;
                    
                  if (!selectedUserGroupId) {
                    return true
                  }
                  else {
                    return false
                  }
          }
          else {
            return true
          }            
        } 
      }
    }
    catch(error) {
      throw error
    }
  }  

}
