
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { BaseVirtualNodeEntity, Task, TaskOgm } from '../../entities/task.entity';
import { ChangeJobInput, ContainerInput, CreateTaskInput,CreateTaskRelationsInCodeInput,CreateTaskRelationsInIdInput, CreateTaskRelationsOutInput, RelOutInput, SlaTypeEnum, TaskPropsInput } from 'src/graphql/gql-types';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { OrganizationService } from 'src/organization/create-subtree/organization.service';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { ClassificationService } from 'src/classification/classification.service';
import { HttpException, HttpStatus, Inject, Injectable, Logger, NotFoundException, forwardRef } from '@nestjs/common';
import { TaskOGMRepository } from '../../repositories/V1/task.ogm.repository';
import * as moment from 'moment';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { convertDateTimesInObjectToOtherTimeZone, convertDateTimeToOtherTimeZone, convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted, convertToLocalDateTimeString, getCurrentTimeForTimeZone, toUTCLocalDateTime } from 'src/common/func/common.func';

import { ConfigService } from '@nestjs/config';
import { BaseFormdataObject } from 'src/common/baseobject/base.formdata.object';
const DOMParser = require('dom-parser');
import eval from '../../dmn-evulator/dmn-eval';
import { sla_not_found, workFlow_not_found, workSpace_not_found } from 'src/common/const/custom.dmn.error';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { constants } from 'fs/promises';
import { sendTaskNotification, sendTaskNotificationEmail } from 'src/common/notification/notification.send.func';
import { NotificationChannel, NotificationTopic, NotificationUserType } from 'src/common/const/notification.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { DmnService } from 'src/dmn/dmn.service'
import { WHERE_AGGREGATION_TYPES } from 'sgnm-neo4j-graphql/dist/constants';
import { h } from '@breejs/later';
import { start } from 'repl';
import { resultTransformers } from 'neo4j-driver-core';
import { add_parent_relation_by_id__must_entered_error } from 'sgnm-neo4j-excel/dist';
import { url } from 'inspector';
import { create } from 'domain';
import { SlaService } from 'src/sla/sla.service';

import { InjectQueue } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { Queue } from 'bull';

import { v4 as uuidv4 } from 'uuid';
import { WorkOrderTopics } from 'src/common/const/kafta.topic.enum';
import { connect } from 'http2';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { EnumType } from 'sgnm-neo4j-graphql/dist/schema-model/attribute/AttributeType';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { JwtPayload } from 'sgnm-neo4j-graphql/dist/types/jwt-payload';
import { CallService } from 'src/call/services/call.service';
import { IdDto, IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { ProcessTypeEnum } from 'src/common/const/custom.call.enum';
import { TaskNotificationPayload } from 'src/task/types/task-notification-payload.type';
import { FacilityStructureVirtualTaskUpdateInput } from 'src/ogm/types/type-definition.ogm.GENERIC';

function generateUuid() {
  return uuidv4();
}

/**
 * Task ogm Service
 */
@Injectable()
export class TaskOGMService {
  private readonly logger = new Logger(TaskOGMService.name);

  /**
   * Get taskOGMRepository instance from BaseInterfaceRepository
   * @param {TaskOGMInterface} TaskOGMInterface
   */
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,

   @InjectQueue(Queues.CREATE_TASK)
    private readonly createTaskQueue: Queue,

    @Inject(RepositoryEnums.TASK_OGM)
    private readonly taskOGMRepository: TaskOGMRepository,
    

    private readonly classificationService: ClassificationService,
    private readonly workSpaceService: WorkSpaceService,
    private readonly configService: ConfigService,
    private readonly organizationService: OrganizationService,
    private readonly kafkaService: NestKafkaService,
    private readonly dmnService: DmnService,
    private readonly slaService: SlaService,
    private readonly httpService: HttpRequestHandler,
    private readonly callService: CallService

    
  ) {

  }

  async slaProcesses(header, taskId, stateId, inputStartDate?, inputEndDate?) {
    if (inputStartDate && inputEndDate) {
       return await this.taskOGMRepository.slaProcesses(header, taskId, stateId, inputStartDate, inputEndDate);
    }
    else {
       return await this.taskOGMRepository.slaProcesses(header, taskId, stateId);
    }
  }
    

  async setSubSlaStartDate (header, taskId, stateId, subSlaId, startDate?, endDate?) {
    if (startDate && endDate) {
         return await this.taskOGMRepository.setSubSlaStartDate(header, taskId, stateId, subSlaId, startDate, endDate);
    }
    else {
       return await this.taskOGMRepository.setSubSlaStartDate(header, taskId, stateId, subSlaId);
     }
    }

  
  async setSubSlaEndDate (header, taskId, stateId, subSlaId, startDate?, endDate?) {
    if (startDate && endDate) {
        return await this.taskOGMRepository.setSubSlaEndDate(header, taskId, stateId, subSlaId,startDate, endDate);
    }
    else {
       return await this.taskOGMRepository.setSubSlaEndDate(header, taskId, stateId, subSlaId);
    }
    
  }
  async getExpectedDateTimesWithMultiTaskStateSubSlaIds(header, taskStateSubSlaIds) {
    return await this.taskOGMRepository.getExpectedDateTimesWithMultiTaskStateSubSlaIds(header, taskStateSubSlaIds);
  }
  async getSubSlaOfState(header, taskId, stateId, startDate?, endDate?) {
    if (startDate && endDate) {
      return await this.taskOGMRepository.getSubSlaOfState(header, taskId, stateId,startDate, endDate);
    }
    else {
      return await this.taskOGMRepository.getSubSlaOfState(header, taskId, stateId);
    }
    
  }
  async setSubSlaRealTimeAndExpectedEndDateTime (header, taskId, subSlaId,subSlasStateStartTime: Date, subSlasStateEndTime: Date, stateId, inputStartDate?, inputEndDate?) {
    if (inputStartDate && inputEndDate) {
         return await this.taskOGMRepository.setSubSlaRealTimeAndExpectedEndDateTime(header, taskId, subSlaId,subSlasStateStartTime, subSlasStateEndTime, stateId,
        inputStartDate, inputEndDate
    );
    }
    else {
      return await this.taskOGMRepository.setSubSlaRealTimeAndExpectedEndDateTime(header, taskId, subSlaId,subSlasStateStartTime, subSlasStateEndTime, stateId)
    }
  
  }
  async getRealTime(header, taskI, subSlaId,subSlasStateStartTime: Date, subSlasStateEndTime: Date, stateI, inputStartDate?, inputEndDate?) {
    if (inputStartDate && inputEndDate) {
        return await this.taskOGMRepository.getRealTime(header, taskI, subSlaId,subSlasStateStartTime, subSlasStateEndTime, stateI, inputStartDate, inputEndDate);
    }
    else {
      return await this.taskOGMRepository.getRealTime(header, taskI, subSlaId,subSlasStateStartTime, subSlasStateEndTime, stateI);
    }
  }
    
  async getSubSlaExpectedTimeDurationAndCountFlag(header, taskI, stateI, extendedTime?: string) {
    return await this.taskOGMRepository.getSubSlaExpectedTimeDurationAndCountFlag(header, taskI, stateI, extendedTime);
  }

  async extendSubSlaTime(header, taskId, stateId, subSlaId, extendedTime) {
    return await this.taskOGMRepository.extendSubSlaTime(header, taskId, stateId, subSlaId, extendedTime);
  }

  
  async updateTaskWithOGM(updateTaskInput, header) {
    try {
      const currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const updateTask = await this.taskOGMRepository.taskGeneralModel.update({
          where : {id: +updateTaskInput.taskId},
          update: {
              workSpaceCurrrentState: [{
                 where: {node: {id: +updateTaskInput.stateId, isDeleted: false, isCanceled: false, isSubSlaTimeExtentionState:true},
                  edge: {isDeleted: false, isCanceled: false}
                },
                update: {
                  edge: {...(updateTaskInput?.deliveredTime && {deliveredTime: updateTaskInput?.deliveredTime}),
                         ...(updateTaskInput?.time && {time: updateTaskInput?.time})}, 
                }
              }],

              updatedAt:  currentDateTimeAsUTC
           },
           
      })

      // Send notification for task update via socket
      try {
        const notificationPayload = {
          task: {
            id: updateTask.taskGenerals?.[0]?.id,
            taskCode: updateTask.taskGenerals?.[0]?.taskCode,
            description: updateTask.taskGenerals?.[0]?.description,
            updatedAt: new Date().toISOString(),
          },
        };

        await sendTaskNotification(
          this.kafkaService,
          NotificationTopic.TASK_UPDATED,
          [], // Empty user array - notification will be sent to all connected users via channel
          'task_updated',
          notificationPayload,
        );

      } catch (notificationError) {
        this.logger.error('Failed to send task update notification:', notificationError);
      }

      return updateTask.taskGenerals; 
    }
    catch(error) {
      throw error;
    }
  }
  async createTaskWithOGM(createTaskInput: CreateTaskInput, header) {

    try {
      //createTaskInput.createTaskRelationsOutInput.createdBy = [{id:"17bca771-373e-4352-ab17-ce4900762204", label: [Neo4jLabelEnum.USER]}]

      //  createTaskInput.auto = true;   //TEST
      // createTaskInput['createTaskRelationsInIdInput'] = {}   //TEST
      // createTaskInput['createTaskRelationsInIdInput']['callId'] = "2391";   //TEST
      //  createTaskInput['createTaskRelationsInIdInput']['otherCallId'] = ["2391"];   //TEST



      const requestedSpaceId = createTaskInput?.createTaskRelationsOutInput?.requestedSpaces?.[0]?.id;
      
      const originalAppointmentDate = createTaskInput?.taskPropsInput?.appointmentDate;


     // if ( createTaskInput?.auto || (createTaskInput?.auto != undefined && createTaskInput?.auto == false) ) {
              delete  createTaskInput?.taskPropsInput?.appointmentDate;
     // }

      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      if (createTaskInput?.createTaskRelationsInCodeInput?.templatedBy?.startsWith('Support') ||
          createTaskInput?.createTaskRelationsInCodeInput?.templatedBy?.startsWith('Maintenance')) {
            createTaskInput.createTaskRelationsInCodeInput.priority = ['Priority2'];
          }

      const { realm, language, user, authorization } = header;

      if (!header?.workspaceid) {
        header.workspaceid = (await this.workSpaceService.getDefaultWorkSpaceOfUser(user.id, realm)).id;
      } 


       //Workflow kontrol

      const taskTypeWSControl =  await this.taskOGMRepository.workSpaceModel.find({
        where: {id: +header?.workspaceid, isDeleted:false, isCanceled:false},
        selectionSet: `{
         taskTypesConnection(where: {edge: {isDeleted: false, isCanceled: false},
         node: {isDeleted: false, isCanceled: false, code: "${createTaskInput?.createTaskRelationsInCodeInput?.templatedBy}"} }) {
          edges {
            node {
              id
              code
            }
          }
         }
        }`
      });



      const index =  createTaskInput?.createTaskRelationsInCodeInput?.templatedBy?.search(/\d/);
      const tasktypeLabel = createTaskInput?.createTaskRelationsInCodeInput?.templatedBy.substring(0, index);



      if (taskTypeWSControl?.[0]?.taskTypesConnection?.edges?.length == 0) {
          throw new HttpException(
              {
                message: language== 'tr' ? "Çalışma alanında, " + tasktypeLabel +" task için iş akışı tanımlı değildir, işlem yapamazsınız":
                "In the workspace, the workflow for the "+tasktypeLabel +"task is not defined; you cannot perform the operation" ,
                code: "workflownotfound",
              },
              HttpStatus.BAD_REQUEST,
            );
      }



      if (header?.workspaceid) {
        createTaskInput.createTaskParamsInput["container"]  = {}
        createTaskInput.createTaskParamsInput["container"]["containerId"] = header?.workspaceid;
        createTaskInput.createTaskParamsInput.container["containerLabel"] = ["WorkSpace"];
        createTaskInput.createTaskParamsInput.container["workSpace"] =
         await this.taskOGMRepository.getWorkSpaceInfo(createTaskInput.createTaskParamsInput.container, header)
      }
      
      const { taskPropsInput, createTaskRelationsInCodeInput, createTaskRelationsInIdInput, createTaskRelationsOutInput, createTaskParamsInput:ctpi } = createTaskInput;
      const {isHelpDesk, ...createTaskParamsInput} = ctpi;

      //TEST //////////////////////////////////////////////////////////////
      if (!taskPropsInput?.slaType) {
         taskPropsInput.slaType = SlaTypeEnum.serviceDeficiency
      }
      
      /////////////////////////////////////////////////////////////////////

      if (!createTaskInput?.taskPropsInput?.timeZone || createTaskInput?.taskPropsInput?.timeZone == "otherServiceTimeZone") {
        createTaskInput.taskPropsInput["timeZone"] = await this.configService.get("TASK_TIMEZONE");
      }
     if (!createTaskRelationsOutInput?.createdBy || !createTaskRelationsOutInput?.createdBy?.[0]?.id ||
             createTaskRelationsOutInput?.createdBy?.[0]?.id == null ) {
                createTaskRelationsOutInput.createdBy = [{id:user.id, label: [Neo4jLabelEnum.USER]}];
      }
      

      if (createTaskRelationsOutInput.requestedSpareOf?.length > 0) {
        createTaskRelationsOutInput.requestedSpareOf.forEach((item) => {
          if (item?.userInput) {
            item.userInput.userId = user.id;
          }
          else {
            item["userInput"] = {userId: user.id};
          }
        });
      }
      if (createTaskRelationsOutInput.requestedResourcesOf?.length > 0) {
        createTaskRelationsOutInput.requestedResourcesOf.forEach((item) => {
          if (item?.userInput) {
            item.userInput.userId = user.id;
          }
          else {
            item["userInput"] = {userId: user.id};
          }
        });
      }

      
      let taskTypePropertiesProps = {};
      let taskTypePropertiesRelInsCode = {};
      let taskTypePropertiesRelInsId = {};
      let taskTypePropertiesRelOuts = {};

      let taskTypeProperties =await this.getTaskTypeProperties(header, createTaskRelationsInCodeInput?.templatedBy, taskPropsInput?.integrationSource );


    // //////////////  Workorder no oluşturma (if auto=true)////////////////////////
    let willCreateTaskNo;
    let willCreateTaskCode;
    if (createTaskInput?.auto) {
        if (!createTaskInput?.taskPropsInput?.taskNo && !createTaskInput?.taskPropsInput?.taskCode) {
        let variable = '';
        const model = taskTypeProperties?.childsConnection?.edges[0]?.node?.type + 'SequenceModel';
        let labelArray = taskTypeProperties?.childsConnection?.edges[0]?.node?.type?.split('');
        labelArray[0] = labelArray[0]?.toLowerCase();
        labelArray.forEach((item) => (variable += item));

        const sequencesName = variable + 'Sequences';
        const sequenceName = variable + 'Sequence';
        const seq = variable + 'Sequence';

        const taskNo = await this.taskOGMRepository[model].update({
          selectionSet: `
                    {
                        ${sequencesName} {
                        ${sequenceName} (realm: "${realm}", key:"${seq}")
                      }
                    }
                      `,
        });

        const taskTypeNo =
          taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.FAULT
            ? 'WO'
            : taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.ISSUE
            ? 'SR'
            : taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.MATERIAL_REQUEST
            ? 'T'
            : taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.MAINTENANCE
            ? 'PM'
            : taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.SUPPORT
            ? 'ST'
            : taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.ADDITIONAL_SUPPORT
            ? 'AST'
             : taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.COMPLAINT
            ? 'CP'
            : '';


          willCreateTaskNo= taskNo?.[sequencesName]?.[0]?.[sequenceName][0];
          willCreateTaskCode= taskTypeNo + taskNo?.[sequencesName]?.[0]?.[sequenceName]?.[0]?.toString().padStart(7, '0');  

          createTaskInput.taskPropsInput.taskCode = willCreateTaskCode;
          createTaskInput.taskPropsInput.taskNo = willCreateTaskNo;
     
         
          
        }
      }
        
        
        convertDateTimesInObjectToOtherTimeZone(taskPropsInput, 'UTC'); 

          if (createTaskInput?.auto == undefined && originalAppointmentDate) {
          const appointmentDate=convertDateTimeToOtherTimeZone(originalAppointmentDate, "UTC", "UTC") 
          createTaskInput.taskPropsInput.appointmentDate = await this.neo4jService.getLocalDateTime(appointmentDate); 
      }
  
    //   ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


       taskTypeProperties?.childsConnection?.edges[0]?.node?.childsConnection?.edges?.forEach((taskProp) => {
        taskProp?.node?.type == 'prop' ? taskTypePropertiesProps[taskProp?.node?.variableName] = taskProp?.node :
          taskProp?.node?.type == 'relIn' && (taskProp?.node?.relParentNodeLabel=='Classification' || taskProp?.node?.relNodeLabel == 'TaskType' ) ?
           taskTypePropertiesRelInsCode[taskProp?.node?.variableName] = taskProp?.node :  taskProp?.node?.type == 'relIn' ?
            taskTypePropertiesRelInsId[taskProp?.node?.variableName] = taskProp?.node:
              taskProp?.node?.type == 'relOut' ? taskTypePropertiesRelOuts[taskProp?.node?.variableName] = taskProp?.node: undefined;
            
      }); 



      let taskPropsInputTrusted: TaskPropsInput = {timeZone: taskPropsInput.timeZone};
      if (willCreateTaskNo && willCreateTaskCode) {
         taskPropsInputTrusted['taskNo'] = +willCreateTaskNo;
         taskPropsInputTrusted['taskCode'] = willCreateTaskCode;
      }
      else if ( taskPropsInput?.taskNo &&  taskPropsInput?.taskCode) {
         taskPropsInputTrusted['taskNo'] = +taskPropsInput?.taskNo;
         taskPropsInputTrusted['taskCode'] = taskPropsInput?.taskCode;
      }
         
      taskPropsInput ?
        Object.entries(taskPropsInput).forEach(([inputKey, inputValue]) => {
          Object.entries(taskTypePropertiesProps).forEach(([propKey, propValue]) => {
            if (inputKey == propKey) {
              taskPropsInputTrusted[inputKey] = inputValue;
            }
          });
        }) : undefined;
         taskPropsInput?.slaType ? taskPropsInputTrusted["slaType"] =  taskPropsInput?.slaType: undefined;
          //slaType prop tasktype a eklenmediği için input olarak gelirse burada eklendi.


        let taskRelInsIdInputTrusted :CreateTaskRelationsInIdInput = {
          ...(createTaskInput?.createTaskRelationsInIdInput?.callId && {callId: createTaskInput?.createTaskRelationsInIdInput?.callId}),
          ...(createTaskInput?.createTaskRelationsInIdInput?.otherCallId && 
            {otherCallId: createTaskInput?.createTaskRelationsInIdInput?.otherCallId?.map((item) => {return  item})}),
          };
        
        createTaskRelationsInIdInput ?
          Object.entries(createTaskRelationsInIdInput).forEach(async ([inputKey, inputValue]) => {
            await Promise.all(Object.entries(taskTypePropertiesRelInsId).map(async([propKey, propValue]) => {
              if (inputKey == propKey) {
                  inputValue && Array.isArray(inputValue) && inputValue[0] && inputValue[0] != null ? taskRelInsIdInputTrusted[inputKey] = inputValue:
                  inputValue && inputValue != null && !Array.isArray(inputValue) ? taskRelInsIdInputTrusted[inputKey] = inputValue:
                  undefined;
              }

            }),);
          }) :  undefined;

      let taskRelInsCodeInputTrusted = {};
      let ids;

      createTaskRelationsInCodeInput ?
       await Promise.all(Object.entries(createTaskRelationsInCodeInput).map(async ([inputKey, inputValue]) => {
         await Promise.all(Object.entries(taskTypePropertiesRelInsCode).map(async ([propKey, propValue]) => {
            if (inputKey == propKey) {
             
              inputKey != 'templatedBy' &&
              inputValue && 
              Array.isArray(inputValue) &&
              inputValue[0] && inputValue[0] != null ?
                   ids = await this.classificationService.getTrustedClassification(header, inputKey, inputValue):
                        inputKey != 'templatedBy' &&
                        inputValue && inputValue != null && !Array.isArray(inputValue) ?
                              await this.classificationService.getTrustedClassification(header, inputKey, inputValue):

                                  inputKey == 'templatedBy' &&
                                  inputValue ?
                                            ids = (await this.taskOGMRepository.taskTypeModel.find({
                                              selectionSet: `
                                              {
                                                  trustedTemplatedBy(realm: "${realm}")
                                              }
                                              `,
                                              where: {code:inputValue, isCanceled:false, isDeleted:false},
                                              
                                            }))[0]:                 
                                                   undefined;
              
    
                


                if (inputKey != 'templatedBy' && ids) {
                  taskRelInsCodeInputTrusted[inputKey] =  ids;
                  taskRelInsCodeInputTrusted[inputKey+"Code"] = createTaskRelationsInCodeInput[inputKey]
                } 
                else if (inputKey == 'templatedBy' && ids)  {
                  Object.entries(ids)?.forEach(([key, value]) => {
                    if (value[0]) {
                      taskRelInsCodeInputTrusted[inputKey] = value;
                      taskRelInsCodeInputTrusted["templatedByCode"] = createTaskRelationsInCodeInput[inputKey];
                    }
                  });
                }
                ids = undefined;
               }
              

          }),)
 
        }),): undefined;

      
        let taskRelOutsInputTrusted: CreateTaskRelationsOutInput = {};
        createTaskRelationsOutInput ?
          Object.entries(createTaskRelationsOutInput).forEach(([inputKey, inputValue]) => {
            Object.entries(taskTypePropertiesRelOuts).forEach(([propKey, propValue]) => {
              if (inputKey == propKey) {

                inputValue && Array.isArray(inputValue) && inputValue[0] && inputValue[0] != null ? taskRelOutsInputTrusted[inputKey] = inputValue:
                inputValue && inputValue != null && !Array.isArray(inputValue) ? taskRelOutsInputTrusted[inputKey] = inputValue:
                undefined;
              }
            });
          }) : undefined;  
      
          
      let containersInput: ContainerInput = {};
      containersInput = createTaskParamsInput?.container ? createTaskParamsInput?.container: {};
      let containerLabelLowerCase='';
        
      let dmsValues = createTaskParamsInput.isMyWork ? await this.getDmnValuesForContainer(
        header, 
        taskRelInsIdInputTrusted,
        taskRelInsCodeInputTrusted,
        taskRelOutsInputTrusted,
        taskPropsInputTrusted,
        {...(createTaskParamsInput?.container?.containerId && {...createTaskParamsInput?.container})} ): undefined
    
      if (dmsValues) {
        containersInput['workSpace']  = dmsValues['containersInput']?.workSpace;
        containersInput['containerId']  = dmsValues['containersInput']?.containerId;
        containersInput['containerLabel']  = dmsValues['containersInput']?.containerLabel;

        if (createTaskInput?.auto == true || (createTaskInput?.auto != undefined && createTaskInput?.auto == false) )  {
          const slaTotalTime = await this.slaService.getSlaDetail(header,  dmsValues?.taskRelInsIdInputTrusted?.sla);   //list object olarak geliyor
          const usedIssueRequestType  = await this.classificationService.getParentsOfAClassification(
             header,
             createTaskRelationsInCodeInput?.issueRequestType[0],
              "IssueRequestType"   );   //list object olarak geliyor
         let willShowAppointmentDate; 
         let jobId;
         if (createTaskInput?.auto == true) {
           let delay;
           if (originalAppointmentDate) {
              // let month = moment.tz(originalAppointmentDate,'UTC').toDate().getMonth();
              // let apointmentTime = +moment.tz(originalAppointmentDate,'UTC').toDate().setMonth(month-1);
              const a =convertDateTimeToOtherTimeZone(originalAppointmentDate, "UTC", "UTC")
              const b = await this.neo4jService.getLocalDateTime(a);
              const appointmentDate = b.toStandardDate()
              const apointmentTime = +appointmentDate.getTime();
              const currentD = getCurrentTimeForTimeZone('UTC');
              const currentDate = await this.neo4jService.getLocalDateTime(currentD);
              const currentDateToDate = currentDate.toStandardDate();
              const currentTime = currentDateToDate.getTime();
              // const currentTimePlus1Month =    currentDate.toStandardDate().getMonth();
              // const currentTime =  currentDate.toStandardDate().setMonth(currentTimePlus1Month-1);
              delay = +apointmentTime - +currentTime  ;
              createTaskInput.taskPropsInput.appointmentDate =   originalAppointmentDate;
           }
           
           
           if (originalAppointmentDate) {
            willShowAppointmentDate = moment.utc(originalAppointmentDate).tz(createTaskInput?.taskPropsInput?.timeZone).format("DD.MM.YYYY HH:mm"); 
           // willShowAppointmentDate =convertDateTimeToOtherTimeZone(originalAppointmentDate, createTaskInput?.taskPropsInput?.timeZone, "UTC" );
           }
            
            
            const {auto, ...createTaskInput1} = createTaskInput;
              const job = await this.createTaskQueue.add(
             {createTaskInput1, header },
            {
              delay: createTaskInput?.taskPropsInput?.appointmentDate ? delay: 5 , //milliseconds 
              attempts: 3, // Number of retry attempts
            },
           );
 

           //call a jobid yaz
          jobId=  job.id.toString();
          // const params =  {identifier: job.id.toString(),
          //    identifier_target: createTaskInput.createTaskRelationsInIdInput?.callId,
          //    identifier_target_target: createTaskInput.taskPropsInput.taskCode,label:[]}


          //  await this.callService.setJobIdToAppointmentTask(params, header) 
           console.log(createTaskInput?.createTaskRelationsInIdInput?.callId)
         }
            
          

          const result = {
             ...(createTaskInput?.auto == true && { taskCode: willCreateTaskCode}),
             slaTime: slaTotalTime?.["timeList"],
             categoryProtocolCode: slaTotalTime?.["categoryProtocolCode"],
             performanceParameter:slaTotalTime?.["performanceParameter"],
             requestType: usedIssueRequestType,
             timeZone: createTaskInput?.taskPropsInput?.timeZone,
             ...(willShowAppointmentDate && {appointmentDate:willShowAppointmentDate}),
             jobId
          }
          

          return result;  
        }
        
      }  
      else {
        containersInput['workSpace'] = await this.taskOGMRepository.getWorkSpaceInfo(containersInput, header);
       
      }
     
        let contLabelArray = containersInput?.containerLabel[0]?.split('');
        contLabelArray[0] = contLabelArray[0]?.toLowerCase();
        contLabelArray.forEach((item) => containerLabelLowerCase+=item);
        if (containerLabelLowerCase == 'workSpace') {
          containerLabelLowerCase='workSpaceParentOf';
        }

      
      const taskEntity = new TaskOgm();

       let trustedPropsInput = await assignDtoPropToEntity(taskEntity, taskPropsInputTrusted);

       //////////////////////  RELINS WITH CODE ////////////////////////// 
      let trustedRelInsArrayCode = [];
      delete taskRelInsCodeInputTrusted["templatedByCode"];
      Object.entries(taskRelInsCodeInputTrusted).forEach(([key, value]) => {
        if (key?.endsWith('Code')) {
          delete taskRelInsCodeInputTrusted[key];
        }
        else {
          let relationFromCode = {
            [key]: {
  
              connect: value["map"]((id) => {
  
                return {
                  where:
                  {
                    node:
                    {
                      id: +id
                    }
                  },
                  edge: { isDeleted: false,
                     isCanceled: false,
                     ...(key != 'templatedBy' && {createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC})


                    }
                }
  
              })
  
            }
          };
          trustedRelInsArrayCode.push(relationFromCode);
        }
      });


      let trustedRelInsInputCode = {};
       trustedRelInsArrayCode.forEach((item) => {
         Object.entries(item).forEach(([key, value]) => {
           trustedRelInsInputCode[key] = value;
         });

      });
       //////////////////////  RELINS WITH CODE END //////////////////////////
 

       //////////////////////  RELINS WITH ID//////////////////////////
       let trustedRelInsArrayId = [];
       trustedRelInsArrayId =  Object.entries(taskRelInsIdInputTrusted).map(([key, value]) => {
       let relationFromId = key == 'depended_on' ?  {[key]:
           {connect:
           [{where:
                   {node:
                       {id: +value, isDeleted:false, isCanceled:false, workFlowsParentOfConnection:
                          {edge:
                             {isCanceled: false, isDeleted: false },
                               node: {isDeleted: false,isCanceled: false, workSpacesParentOfConnection: {
                                edge:
                                {isCanceled: false, isDeleted: false },
                                node:  {isCanceled: false, isDeleted: false, parentOfWorkSpaceConnection: {
                                  edge: {isCanceled: false, isDeleted: false },
                                  node:  {isCanceled: false, isDeleted: false, realm}
                                  }
                                 }
                                }
                               }
                              }
                             }
                            },

                            edge: { isDeleted:false, isCanceled:false }

        }]
       }
      }:  key == 'callId' ?  {call:
        {connect:
          [{where:
                  {node: {uid: value}},
              edge: { isDeleted:false, isCanceled:false, isRepeatedly: false, createdAt:taskEntity?.createdAt,}  
           }]
       }}:  key == 'otherCallId' ?  {otherCall:

         {
          connect: value.map((uid) => {
            return {
              where: {
                node: { uid: uid }
              },
              edge: { isDeleted:false, isCanceled:false, isRepeatedly: false, createdAt:taskEntity?.createdAt,}
            }
          })
         }

       }: key == 'originiatedBy' ?  {[key]:

        {connect:
          [{where:
                  {node:
                      {id: +value, isDeleted:false, isCanceled:false, workSpaceConnection:
                         {edge:
                            {isCanceled: false, isDeleted: false},
                              node: {isDeleted: false,isCanceled: false, parentOfWorkSpaceConnection: {
                               edge:
                               {isCanceled: false, isDeleted: false },
                               node:  {isCanceled: false, isDeleted: false, realm }
                               }
                              }
                             }
                            }
                           },

                           edge: { isDeleted:false, isCanceled:false }

       }]
       }}:
  key == 'sla' ?  {[key]: {
        connect: [{
          where: {
            node: {              
              id: +value,  isDeleted:false, isCanceled:false , parentOfWorkFlowConnection_SOME: {
                edge: { isDeleted: false, isCanceled: false, workSpaceId: +containersInput['workSpace'] },
                node: {
                  isDeleted: false, isCanceled: false, workFlowsParentOfConnection_SOME: {
                    edge: { isDeleted: false, isCanceled: false },
                    node: {
                      isDeleted: false, isCanceled: false, workSpacesParentOfConnection_SOME: {
                        edge: { isDeleted: false, isCanceled: false },
                        node: {
                          isDeleted: false, isCanceled: false, parentOfWorkSpaceConnection_SOME: {
                            edge: { isDeleted: false, isCanceled: false },
                            node: {
                              isDeleted: false, isCanceled: false, realm
                            }
                          
                          }
                        }
                      
                      }
                    }
                  
                  }
              }
            }
          }
        },
        edge: { isDeleted:false, isCanceled:false, createdAt:currentDateTimeAsUTC}
      }]
   }}
   :
  undefined;

       return relationFromId;
     });
     trustedRelInsArrayId = trustedRelInsArrayId.filter((item) => item != undefined);

     let hasSla = false; 
     trustedRelInsArrayId.forEach((relInputId) => {
      relInputId['sla'] ? hasSla = true : undefined; 
     }); 
     if (hasSla) {
      let subSla =  {subSla: { 
        connect: [{
          where: {
            node: {
              isDeleted: false, isCanceled: false, isActive: true, parentOfSlaConnection_SOME: {
                edge: { isDeleted: false, isCanceled: false },
                node: {
                  isDeleted: false, isCanceled: false, id: +taskRelInsIdInputTrusted?.sla, parentOfWorkFlowConnection_SOME: {
                    edge: { isDeleted: false, isCanceled: false, workSpaceId: +containersInput['workSpace'] },
                    node: {
                      isDeleted: false, isCanceled: false, workFlowsParentOfConnection_SOME: {
                        edge: { isDeleted: false, isCanceled: false },
                        node: {
                          isDeleted: false, isCanceled: false, workSpacesParentOfConnection_SOME: {
                            edge: { isDeleted: false, isCanceled: false },
                            node: {
                              isDeleted: false, isCanceled: false, parentOfWorkSpaceConnection_SOME: {
                                edge: { isDeleted: false, isCanceled: false },
                                node: {
                                  isDeleted: false, isCanceled: false, realm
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
            },
            
          },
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
            totalTime:	0.0 }
        }]
       }} ;
  
      trustedRelInsArrayId.push(subSla);
     }


     if (hasSla) {
      let subSlaOut =  {subSlaOut: { 
        connect: [{
          where: {
            node: {
              isDeleted: false, isCanceled: false, isActive: true, parentOfSlaConnection_SOME: {
                edge: { isDeleted: false, isCanceled: false },
                node: {
                  isDeleted: false, isCanceled: false, id: +taskRelInsIdInputTrusted?.sla, parentOfWorkFlowConnection_SOME: {
                    edge: { isDeleted: false, isCanceled: false, workSpaceId: +containersInput['workSpace'] },
                    node: {
                      isDeleted: false, isCanceled: false, workFlowsParentOfConnection_SOME: {
                        edge: { isDeleted: false, isCanceled: false },
                        node: {
                          isDeleted: false, isCanceled: false, workSpacesParentOfConnection_SOME: {
                            edge: { isDeleted: false, isCanceled: false },
                            node: {
                              isDeleted: false, isCanceled: false, parentOfWorkSpaceConnection_SOME: {
                                edge: { isDeleted: false, isCanceled: false },
                                node: {
                                  isDeleted: false, isCanceled: false, realm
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
            },
            
          },
          edge: { 
            isCanceled:	false,
            isDeleted:	false,
            isDone:	false
                 }
        }]
       }} ;
  
      trustedRelInsArrayId.push(subSlaOut);
     } 





     let defaultState =  {defaultState: { 
      connect: [{
        where: {
          node: {
            isDeleted: false,
            isCanceled: false,
            isDefault: true,
            mainStatesParentOfConnection_SOME: {
              edge: {
                isDeleted: false,
                isCanceled: false
              },
              node: {
                isDeleted: false,
                isCanceled: false,
                workFlowsParentOfConnection_SOME: {
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  },
                  node: {
                    id: +taskRelInsIdInputTrusted.depended_on,
                    isDeleted: false,
                    isCanceled: false,
                    workFlowsParentOfConnection_SOME: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                         workSpacesParentOfConnection_SOME: {
                          node: {
                            isDeleted: false,
                            isCanceled: false,
                            parentOfWorkSpaceConnection_SOME: {
                              node:  {
                                isDeleted: false,
                                isCanceled: false,
                                realm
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
       },
       
          edge: {
            isCanceled:	false,
            isDeleted	:false,
            //taskId:	0
            }
          
      }]
     }};
     trustedRelInsArrayId.push(defaultState); 

     let currentState =   {currentState: { 
  
      connect: [{
        where: {
          node: {
            isDeleted: false,
            isCanceled: false,
            isDefault: true,
            mainStatesParentOfConnection_SOME: {
              edge: {
                isDeleted: false,
                isCanceled: false
              },
              node: {
                isDeleted: false,
                isCanceled: false,
                workFlowsParentOfConnection_SOME: {
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  },
                  node: {
                    id: +taskRelInsIdInputTrusted.depended_on,
                    isDeleted: false,
                    isCanceled: false,
                    workFlowsParentOfConnection_SOME: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                         workSpacesParentOfConnection_SOME: {
                          node: {
                            isDeleted: false,
                            isCanceled: false,
                            parentOfWorkSpaceConnection_SOME: {
                              node:  {
                                isDeleted: false,
                                isCanceled: false,
                                realm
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
       },
          edge: { 
            hasAssignedToUser:	false,
            hasDone:	false,
            isCanceled:	false,
            isDeleted	:false,
            startDate:	trustedPropsInput?.createdAt,    //yaratılan taskın yaratılma tarihi aynı zamanda default state in bağlandığı ilk state e bağlanan
                                                        // current state ilişkisinin startDate ine eşittir. (Task yaratılma tarih-zamanı =  taskın başlama tarih-zamanı)  
            //taskId:	0 
            initial: true,
            valid: true,
            key: generateUuid(),
            readedForExtendedTimeReCalculate: false,
            ...(taskRelInsIdInputTrusted?.userGroup && {isGroupSelected:true, selectedUserGroupId: +taskRelInsIdInputTrusted?.userGroup}),
            ...(!taskRelInsIdInputTrusted?.userGroup && {isGroupSelected:false})
             
            }
      }]
     }};
      trustedRelInsArrayId.push(currentState);

     
      
    let trustedRelInsInputId = {};
         trustedRelInsArrayId.forEach((item) => {
           Object.entries(item).forEach(([key, value]) => {
             trustedRelInsInputId[key] = value;
           });

        });
      //////////////////////  RELINS WITH ID  END //////////////////////////

      //////////////////////  RELOUTS //////////////////////////
       let relOutInput:RelOutInput = {};
       relOutInput.createTaskRelationsOutInput = taskRelOutsInputTrusted;
       relOutInput.taskTypeRelationOuts = taskTypePropertiesRelOuts
       taskRelOutsInputTrusted = await this.taskOGMRepository.virtualNodeControlAndCreate(relOutInput, header);


        let trustedRelOutsArray1 =  Object.entries(taskRelOutsInputTrusted).map(([key, value]) => {
       
          let mainNodeConnectionName = 'parentOf'+taskTypePropertiesRelOuts[key]?.relNodeLabel+'Connection';
    
          return {[key]:
  
             {connect:
              value["map"]((item) => {
                //if ( ((key == 'requestedSpareOf' || key == 'requestedResourcesOf') && item?.materialInput?.id) || (key != 'requestedSpareOf' && key != 'requestedResourcesOf') ) {
                  return {where:
                    {node:
                        { referenceId: ((key == 'requestedSpareOf' || key == 'requestedResourcesOf') ? item?.materialInput?.id: item?.id), isDeleted:false, isCanceled:false, [mainNodeConnectionName]:
                            {edge:
                              {isCanceled: false, isDeleted: false },
                               node: {isDeleted: false,isCanceled: false, realm} 
                                

                            },
                            
                          },
                          
                      },
                      edge: { isDeleted:false,
                              isCanceled:false,
                              ...(item?.amount  && {amount: item?.amount}),
                              ...(item?.wareHouseId && {wareHouseId: item?.wareHouseId}),
                              ...(item?.hasApproved != undefined && {hasApproved: item?.hasApproved})
                            },

            }
          //}
         })
        }}
      });
      let trustedRelOutsInput = {};
      // let filteredItemRequestedSpareOfConnect;
      // let filteredItemRequestedResourcesOfConnect;

      // trustedRelOutsArray1?.map((item) => {
      //   if (item?.requestedSpareOf ) {
      //      filteredItemRequestedSpareOfConnect = item?.requestedSpareOf?.connect?.map((item1) => {
      //       if (item1 != undefined) {
      //         return item1;
      //       }
      //      });
      //      filteredItemRequestedSpareOfConnect = filteredItemRequestedSpareOfConnect.filter((item2) => item2 != undefined); 

           
      //   }
      
      //   if (item?.requestedResourcesOf ) {
      //     filteredItemRequestedResourcesOfConnect = item?.requestedResourcesOf?.connect?.map((item1) => {
      //      if (item1 != undefined) {
      //        return item1;
      //      }
      //     });
      //     filteredItemRequestedResourcesOfConnect = filteredItemRequestedResourcesOfConnect.filter((item2) => item2 != undefined); 

      //  }});


        
       
      

        trustedRelOutsArray1.forEach((item) => {
        Object.entries(item).forEach(([key, value]) => {
          // if (key == 'requestedSpareOf') {
          //   value.connect = filteredItemRequestedSpareOfConnect;
          // }
          // if (key == 'requestedResourcesOf') {
          //   value.connect = filteredItemRequestedResourcesOfConnect;
          // }

           trustedRelOutsInput[key] = value;
         
            
        });
     });
    //////////////////////// RELOUTS END ///////////////////////
       
    taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.ISSUE && isHelpDesk ? trustedPropsInput["isHelpDesk"] = true:
    taskTypeProperties?.childsConnection?.edges[0]?.node?.type == Neo4jLabelEnum.ISSUE && !isHelpDesk? trustedPropsInput["isHelpDesk"] = false: undefined

        // trustedPropsInput.taskNo = willCreateTaskNo;
        // trustedPropsInput.taskCode = willCreateTaskCode;

       const createdTaskNode = await this.taskOGMRepository.create(
          realm,
          trustedPropsInput,
          trustedRelInsInputCode,
          trustedRelInsInputId,
          trustedRelOutsInput,
          containersInput,
          containerLabelLowerCase,
          taskTypeProperties,
          taskRelOutsInputTrusted,
          {userId:user.id, authorization: header.authorization}
        ); 

        //==================  SLA      ================================================

        let taskDefaulState  = await this.taskOGMRepository.taskGeneralModel.find({

          selectionSet: `
          {
            workSpaceDefaultStateConnection(where: {
              node: {
                isDeleted:false, isCanceled:false
              },
              edge: {
                isDeleted:false, isCanceled:false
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
        ,
        where: { id: +createdTaskNode?.taskCommons[0].id, isDeleted:false, isCanceled:false }

         })
        if (taskDefaulState[0]?.workSpaceDefaultStateConnection?.edges?.length > 0) {
          const subSlaOfState = await this.getSubSlaOfState(header, +createdTaskNode?.taskCommons[0].id,
                  +taskDefaulState[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id);
          if (subSlaOfState) {
            await this.setSubSlaStartDate(header, +createdTaskNode?.taskCommons[0].id, 
             +taskDefaulState[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id, subSlaOfState);
          }
        } 
       //==================  SLA SONU ==========================================================


        const isIssueAutoAssignUser = await this.configService.get('IS_ISSUE_AUTO_ASSIGN_USER');
        
          if (isHelpDesk && isIssueAutoAssignUser) {
          await this.taskOGMRepository.taskCommonModel.update({
            where: {
                id: +createdTaskNode?.taskCommons[0].id, isDeleted:false, isCanceled:false 
            },
            update: {
              currentState: [{
                update: {
                  edge: {
                    hasAssignedToUser: true,
                    userStartDate:taskEntity?.createdAt,
                    taskId: +createdTaskNode?.taskCommons[0].id
                  }
                },
              }
            ]
           },
           context: {
            taskTypeLabel:  "Issue"
          }
           }
          );

          const stateNode = await this.taskOGMRepository.taskGeneralModel.find({
            selectionSet:`
             {
               workSpaceDefaultState {
                 id
               }
             }
            `,
            where: {
              id: +createdTaskNode?.taskCommons[0].id,
              workSpaceDefaultStateConnection_SOME: {
                edge: {isDeleted:false, isCanceled:false, taskId:+createdTaskNode?.taskCommons[0].id},
                node: {isCanceled:false, isDeleted:false}
              }
            },
            context: {
             taskTypeLabel:  "Issue"
           } 
          });

          await this.taskOGMRepository.stateModel.update({
            where: {id:+stateNode[0].workSpaceDefaultState[0].id},
            connect: {
              assignedUser: [{
                where: {node: {referenceId:user.id, isDeleted:false, isCanceled:false}},
                edge: {assignedDate:taskEntity?.createdAt, hasDone:false, taskId:+createdTaskNode?.taskCommons[0].id,
                   isCanceled:false, isDeleted:false},
                overwrite: false   
              }]
            }
            
          })
        }

      //nodifications  ==========================================================
      const userGroupCondition = taskRelInsIdInputTrusted?.userGroup ? {id:+taskRelInsIdInputTrusted?.userGroup}:undefined;
      const taskAssignedGroupsUsers = await this.taskOGMRepository.taskGeneralModel.find({
        selectionSet: userGroupCondition ?
        `{
        id
        name
        appointmentDate
        isHelpDesk

     taskTypeConnection (where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
         
          code
         
        }
      }
    }   

     woCategoryConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
          id
          name
          code
          language
        }
      }
    }
    issueRequestTypeConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
          id
          name
          code
          language


        }
      }
    }
    additionalSupportRequestTypeConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
          id
          code
          language
          name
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
        expectedEndTime
      }
    }
        requestedByConnection(where: {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {
              isDeleted: false,
              isCanceled: false
            }
          }) {
            edges {
              node {
                referenceId
                id
              }
            }
        }

       requestedSpacesConnection(where: {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {
              isDeleted: false,
              isCanceled: false
            }
          }) {
            edges {
              node {
                referenceId
                id
              }
            }
        }

        

        workSpaceDefaultStateConnection(where: {
        edge: {
          isCanceled: false,
          isDeleted: false
        },
        node: {
          isCanceled: false,
          isDefault: true,
          isDeleted: false
        }
      }) {
      edges {
        node {
          id
          name
          willAssignToUserGroupsConnection(where: {
          edge: {
            isCanceled: false,
            isDeleted: false
          },
          node: {id:${+userGroupCondition["id"]}, isCanceled: false, isDeleted: false} 

        }) {
            edges {
              node {
                id
                name
                hasMemberUsersConnection(where: {
          edge: {
            isCanceled: false,
            isDeleted: false
          },
          node: {
            isCanceled: false,
            isDeleted: false,

          }
        }) {
                  edges {
                    node {
                      id
                      referenceId
                    }
                  }
                }
              }
            }
          }
          assignedUserConnection(where: {
        edge: {
          taskId: ${+createdTaskNode?.taskCommons[0].id},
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
                referenceId
              }
            }
          }
        }
      }
    }
  }
        `:
        `{
          id
          name
          appointmentDate
          isHelpDesk

   taskTypeConnection (where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
         
          code
         
        }
      }
    }    

    woCategoryConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
          id
          name
          code
          language
        }
      }
    }
    issueRequestTypeConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
          id
          name
          code
          language


        }
      }
    }
    additionalSupportRequestTypeConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      language: "${language}"
    }
  }) {
      edges {
        node {
          id
          code
          language
          name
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
        expectedEndTime
      }
    }
          requestedByConnection(where: {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {
              isDeleted: false,
              isCanceled: false
            }
          }) {
            edges {
              node {
                referenceId
                id
              }
            }
        }

         requestedSpacesConnection(where: {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {
              isDeleted: false,
              isCanceled: false
            }
          }) {
            edges {
              node {
                referenceId
                id
              }
            }
        }

          workSpaceDefaultStateConnection(where: {
          edge: {
            isCanceled: false,
            isDeleted: false
          },
          node: {
            isCanceled: false,
            isDefault: true,
            isDeleted: false
          }
        }) {
        edges {
          node {
            id
            name
            willAssignToUserGroupsConnection(where: {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {isCanceled: false, isDeleted: false} 
  
          }) {
              edges {
                node {
                  id
                  name
                  hasMemberUsersConnection(where: {
            edge: {
              isCanceled: false,
              isDeleted: false
            },
            node: {
              isCanceled: false,
              isDeleted: false,
  
            }
          }) {
                    edges {
                      node {
                        id
                        referenceId
                      }
                    }
                  }
                }
              }
            }
         assignedUserConnection(where: {
          edge: {
            taskId: ${+createdTaskNode?.taskCommons[0].id},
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
                  referenceId
                }
              }
            }

          }
        }
      }
    }
          `,
        where: {
          id: +createdTaskNode?.taskCommons[0].id,
          isDeleted: false,
          isCanceled: false
        }
      });

 
      const userReferenceIds = [];

      if (taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.assignedUserConnection?.edges?.length > 0) {
        taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.assignedUserConnection?.edges?.map((item) => {
          userReferenceIds.push(item?.node?.referenceId)
        });

      }
      else {
        taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.willAssignToUserGroupsConnection?.edges?.map((item) => {
          item?.node?.hasMemberUsersConnection?.edges?.map((item1) => {
            userReferenceIds.push(item1?.node?.referenceId)
          })
        })
      }

      let assignedGroup = "";
        taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.willAssignToUserGroupsConnection?.edges?.map((item) => {
          assignedGroup += item?.node?.name + ',';
      })


      const  uniqueUserReferenceIds = [...new Set(userReferenceIds)]
   
      const  requestedByUser = [];
      requestedByUser.push(taskAssignedGroupsUsers[0]?.requestedByConnection?.edges[0]?.node?.referenceId);
      
      const templatedBy = taskAssignedGroupsUsers[0]?.taskTypeConnection?.edges[0]?.node?.code;
      const isHelpDsk = taskAssignedGroupsUsers[0]?.isHelpDesk;

      //ALL USERS DETAILS and Location Detail /////////////////////////
      const usersDetailsUrlPost = await this.configService.get('USER_URL')+`/getUsersByReferenceIds`;
    
      let usersDetails;
      let usersDetailsForRequestBy;
      let usersDetailsEmail;
      let usersDetailsForRequestByEmail;
      let usersDetailsName;
      let usersDetailsForRequestByName;
      let usersDetailsForPidAndRefrenceId;
      let usersDetailsForPidAndRefrenceIdForRequestBy;

    
      if (uniqueUserReferenceIds?.length > 0) {
        usersDetails = await this.taskOGMRepository.httpService.post(usersDetailsUrlPost, {userArray: uniqueUserReferenceIds}, {authorization});
        console.log('=========================usersDetails====>',usersDetails);
        usersDetailsEmail = usersDetails?.map((item) => {
          if (item?.email && item?.email != '') {
            return item?.email
          }
        });
        usersDetailsEmail = usersDetailsEmail ? usersDetailsEmail?.filter((item) => item != undefined): [];
        usersDetailsName = usersDetails?.map((item) => {
          return item?.firstName + ' ' + item?.lastName + ' ('+ item?.username+')'
        })

        usersDetailsForPidAndRefrenceId = usersDetails?.map((item) => {
            return {...item}
        });
        usersDetailsForPidAndRefrenceId = usersDetailsForPidAndRefrenceId ? usersDetailsForPidAndRefrenceId?.filter((item) => item != undefined): [];
      }
      if (requestedByUser?.length > 0 && requestedByUser[0] != undefined) {
        usersDetailsForRequestBy = await this.taskOGMRepository.httpService.post(usersDetailsUrlPost, {userArray: requestedByUser}, {authorization});
        usersDetailsForRequestByEmail = usersDetailsForRequestBy?.map((item) => {
          if (item?.email && item?.email != '') {
            return item?.email  
          }
        });
        usersDetailsForRequestByEmail = usersDetailsForRequestByEmail ? usersDetailsForRequestByEmail?.filter((item) => item != undefined): [];

        usersDetailsForRequestByName = usersDetailsForRequestBy?.map((item) => {
          return item?.firstName + ' ' + item?.lastName + ' ('+ item?.username+')'
        })
        console.log('=========================usersDetails====>',usersDetailsForRequestBy);
        usersDetailsForPidAndRefrenceIdForRequestBy =  usersDetailsForRequestBy?.map((item) => {
            return {...item}  
        });
         usersDetailsForPidAndRefrenceIdForRequestBy = usersDetailsForPidAndRefrenceIdForRequestBy ? usersDetailsForPidAndRefrenceIdForRequestBy?.filter((item) => item != undefined): [];
      }

      let locationpath = '';
      if (taskAssignedGroupsUsers[0]?.requestedSpacesConnection?.edges?.length> 0) {
        const spaceId = taskAssignedGroupsUsers[0]?.requestedSpacesConnection?.edges[0]?.node?.referenceId;
        const locationDetailsUrlGet = await this.configService.get('FACILITY_URL')+`/structure/get/facilityStructureSpace/tree/1/2/3/${spaceId}`;
        const locationDetails = await this.taskOGMRepository.httpService.get(locationDetailsUrlGet, {authorization});
        locationpath = locationDetails;
        console.log('=========================location Details====>',locationpath);
      }
      //////////////////////////////////////////////////////////////////////////////////////////

      let expectedEndTime = [];
       expectedEndTime  = taskAssignedGroupsUsers[0]?.subSlaConnection?.edges?.length > 0 ? taskAssignedGroupsUsers[0]?.subSlaConnection?.edges?.map((item) => item?.expectedEndTime) : undefined;
       expectedEndTime = expectedEndTime ? expectedEndTime?.filter((item) => item != undefined): undefined;
       const expectedEndTimeObject = expectedEndTime && expectedEndTime?.length > 0 ? {expectedEndTime:expectedEndTime[0]}: {};


        //const dmnValuesForNodifications = await this.findOneDmnByDmnId('DMN_WO_GenericV6', header);    02062025 de kapattım
        const desicionsForNodifications: any = await this.dmnService.getExactMatches(
         {
           inputData:{
             workflow: taskRelInsIdInputTrusted?.depended_on, 
             state: taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id.toString(),
            },
            dmnCode:"DMN_WO_GenericV6",
            workspaceId:containersInput['containerId']
         }
       
       ).catch (err => {console.error('Notification DMN Not found')}) ?? []
       
       console.log('=========================nodification dmn values====>',desicionsForNodifications);

      //  if (desicionsForNodifications?.length > 0) {

      //   const notificationPayloadFields = await this.getTaskNotificationFields(
      //     +createdTaskNode?.taskCommons[0]?.id,
      //     'tr',
      //     header
      //   );

      //   console.log('notificationPayloadFields', notificationPayloadFields);

      //  await Promise.all(desicionsForNodifications?.map(async (decision)=> {
      //        if (decision?.notificationChannel == NotificationChannel.MOBILE) {
      //         if (decision.notificationUserType == NotificationUserType.REQESTED_BY) {

             
      //           await sendTaskNotification(this.kafkaService,
      //             NotificationTopic.TASK_CREATED,
      //             requestedByUser,
      //             decision?.notificationValue,
      //             {
      //               task: {
      //                 id: +createdTaskNode?.taskCommons[0]?.id,
      //                 taskCode: createdTaskNode?.taskCommons[0]?.taskCode,
      //                 key: createdTaskNode?.taskCommons[0]?.key, isHelpDesk: isHelpDsk, templatedBy,
      //                 ...expectedEndTimeObject,
      //                 ...(notificationPayloadFields ? notificationPayloadFields : {}),
      //               }
      //             });

      //         }
      //         else if  (decision.notificationUserType == NotificationUserType.ASSIGNED_GROUP || decision.notificationUserType == NotificationUserType.ASSIGNED_USER) {
      //           await sendTaskNotification(this.kafkaService,NotificationTopic.TASK_CREATED, uniqueUserReferenceIds, decision?.notificationValue, {task:{id: +createdTaskNode?.taskCommons[0]?.id,
      //             taskCode:createdTaskNode?.taskCommons[0]?.taskCode, key:createdTaskNode?.taskCommons[0]?.key,
      //             isHelpDesk:isHelpDsk, templatedBy, ...expectedEndTimeObject, ...(notificationPayloadFields ? notificationPayloadFields : {}) }} );
  
      //         }
      //        }
      //        else  if (decision?.notificationChannel == NotificationChannel.EMAIL) {


      //         if (decision.notificationUserType == NotificationUserType.REQESTED_BY) {

      //           await sendTaskNotificationEmail(this.kafkaService,
      //                                           "sendEmail",
      //                                           realm,
      //                                           usersDetailsForRequestByEmail,
      //                                           decision?.notificationValue,
      //                                            {requestedBy: usersDetailsForRequestByName,
      //                                             taskCode:createdTaskNode?.taskCommons[0]?.taskCode,
      //                                             description:createdTaskNode?.taskCommons[0]?.description,
      //                                             templatedBy:createTaskRelationsInCodeInput?.templatedBy, ...expectedEndTimeObject, ...(notificationPayloadFields ? notificationPayloadFields : {})},
      //                                             NotificationTopic.TASK_CREATED);
 
      //         }
      //         else if  (decision.notificationUserType == NotificationUserType.ASSIGNED_GROUP && 
      //                   taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.assignedUserConnection?.edges?.length == 0
      //         ) {
      //           await sendTaskNotificationEmail(this.kafkaService,
      //             "sendEmail",
      //             realm,
      //             usersDetailsEmail,
      //             decision?.notificationValue,
      //              {reguestedBy: usersDetailsForRequestByName?.[0],
      //               taskCode:createdTaskNode?.taskCommons[0]?.taskCode,
      //               description:createdTaskNode?.taskCommons[0]?.description,
      //               location:locationpath,
      //               appointmentDate:createdTaskNode?.taskCommons[0]?.appointmentDate,
      //               templatedBy:createTaskRelationsInCodeInput?.templatedBy,
      //                 ...( createTaskRelationsInCodeInput?.templatedBy == 'Issue001' && {slaCategory:taskAssignedGroupsUsers[0]?.issueRequestTypeConnection?.edges[0]?.node?.name}),
      //                 ...( createTaskRelationsInCodeInput?.templatedBy == 'AdditionalSupport001' && {slaCategory:taskAssignedGroupsUsers[0]?.additionalSupportRequestTypeConnection?.edges[0]?.node?.name}),
      //                 ...( createTaskRelationsInCodeInput?.templatedBy != 'Issue001' && createTaskRelationsInCodeInput?.templatedBy != 'AdditionalSupport001' && {slaCategory:taskAssignedGroupsUsers[0]?.woCategoryConnection?.edges[0]?.node?.name}),
      //                 assignedGroup,
      //                 ...expectedEndTimeObject, ...(notificationPayloadFields ? notificationPayloadFields : {})},
      //               NotificationTopic.TASK_CREATED);

      //         }
      //         else if  (decision.notificationUserType == NotificationUserType.ASSIGNED_USER && 
      //           taskAssignedGroupsUsers[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.assignedUserConnection?.edges?.length > 0
      //        ) {
      //         await sendTaskNotificationEmail(this.kafkaService,
      //           "sendEmail",
      //           realm,
      //           usersDetailsEmail,
      //           decision?.notificationValue,
      //           {reguestedBy: usersDetailsForRequestByName?.[0],
      //             taskCode:createdTaskNode?.taskCommons[0]?.taskCode,
      //             description:createdTaskNode?.taskCommons[0]?.description,
      //             ...( createTaskRelationsInCodeInput?.templatedBy == 'Issue001' && {slaCategory:taskAssignedGroupsUsers[0]?.issueRequestTypeConnection?.edges[0]?.node?.name}),
      //             ...( createTaskRelationsInCodeInput?.templatedBy == 'AdditionalSupport001' && {slaCategory:taskAssignedGroupsUsers[0]?.additionalSupportRequestTypeConnection?.edges[0]?.node?.name}),
      //             ...( createTaskRelationsInCodeInput?.templatedBy != 'Issue001' && createTaskRelationsInCodeInput?.templatedBy != 'AdditionalSupport001' && {slaCategory:taskAssignedGroupsUsers[0]?.woCategoryConnection?.edges[0]?.node?.name}),
      //             templatedBy:createTaskRelationsInCodeInput?.templatedBy,
      //             assignedUser: usersDetails?.[0], 
      //             location:locationpath,
      //             appointmentDate:createdTaskNode?.taskCommons[0]?.appointmentDate,
      //             ...expectedEndTimeObject, ...(notificationPayloadFields ? notificationPayloadFields : {})},
      //             NotificationTopic.TASK_CREATED);

      // }



      //        }
      //        else  if (decision?.notificationChannel == NotificationChannel.SMS) {
      //         const smsUrl = await this.configService.get('SMS_URL');

      //         if (decision.notificationUserType == NotificationUserType.REQESTED_BY) {
                
      //             if (usersDetailsForPidAndRefrenceIdForRequestBy && usersDetailsForPidAndRefrenceIdForRequestBy?.length > 0) {
      //                   for (let i in usersDetailsForPidAndRefrenceIdForRequestBy)   {
      //                     try {
                            
      //                       let {employeCatergoriesConnection, ...other} = usersDetailsForPidAndRefrenceIdForRequestBy?.[i]  ;
      //                       let empCategories = employeCatergoriesConnection?.edges?.map((item) => {
      //                          return {code: item.node.code, name: item.node.name}
      //                        });
      //                        other['employeCatergories'] = empCategories;
      //                        other['process']='CREATE_TASK';
      //                        other['userStatu']='REQUEST_BY';
      //                        other['taskCode'] = createdTaskNode?.taskCommons[0]?.taskCode;
      //                        other['state'] = taskAssignedGroupsUsers?.[0]?.workSpaceDefaultStateConnection?.edges?.[0]?.node?.name
      //                        other['createdDate'] = convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(createdTaskNode?.taskCommons[0]?.createdAt);
                                                 
      //                       await this.httpService.post(smsUrl, other, {authorization}) ;  
      //                     }
      //                     catch(e1) {

      //                     }
                             
      //                   }                           
      //             }
      //         }
      //         else if  (decision.notificationUserType == NotificationUserType.ASSIGNED_GROUP || 
      //           decision.notificationUserType == NotificationUserType.ASSIGNED_USER) {
      //               if (usersDetailsForPidAndRefrenceId && usersDetailsForPidAndRefrenceId?.length > 0) {
      //                 for (let i in usersDetailsForPidAndRefrenceId) 
      //                     try {    
      //                       let {employeCatergoriesConnection, ...other} = usersDetailsForPidAndRefrenceId?.[i] ;
      //                       let empCategories = employeCatergoriesConnection?.edges?.map((item) => {
      //                          return {code: item.node.code, name: item.node.name}
      //                        });
                             
                             
      //                         other['employeCatergories'] = empCategories;
      //                        other['process']='CREATE_TASK';
      //                        other['userStatu']='ASSIGNED';
      //                        other['taskCode'] = createdTaskNode?.taskCommons[0]?.taskCode;
      //                        other['state'] = taskAssignedGroupsUsers?.[0]?.workSpaceDefaultStateConnection?.edges?.[0]?.node?.name
      //                        other['createdDate'] = convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(createdTaskNode?.taskCommons[0]?.createdAt);
                                                 


      //                       await this.httpService.post(smsUrl, other, {authorization}) ;  
      //                     } 
      //                     catch(e2) {
                            
      //                     }                         
      //                 }
      //         }    
      //       }
      //       else  if (decision?.notificationChannel == NotificationChannel.WEB) {
      //       }

      //    }),)
      //  }

      this.dispatchTaskNotifications({
        taskId: createdTaskNode?.taskCommons[0]?.id,
        topic: NotificationTopic.TASK_CREATED,
        language: "tr",
        header,
      }).catch(error => {
        this.logger.error('Failed to dispatch task creation notification:', error);
      });

       //TEST
            //   const smsUrl = await this.configService.get('SMS_URL');
            // if (usersDetailsForPidAndRefrenceIdForRequestBy && usersDetailsForPidAndRefrenceIdForRequestBy?.length > 0) {
           
            //             for (let i in usersDetailsForPidAndRefrenceIdForRequestBy)   {
            //               try {
                            
            //                 let {employeCatergoriesConnection, ...other} = usersDetailsForPidAndRefrenceIdForRequestBy?.[i];
            //                 let empCategories = employeCatergoriesConnection?.edges?.map((item) => {
            //                    return {code: item.node.code, name: item.node.name}
            //                  });
            //                  other['employeCatergories'] = empCategories;
            //                 await this.httpService.post(smsUrl, other, {authorization}) ;  
            //               }
            //               catch(e1) {

            //               }
                             
            //             }                           
            //       }
           
            //       if (usersDetailsForPidAndRefrenceId && usersDetailsForPidAndRefrenceId?.length > 0) {
            //           for (let i in usersDetailsForPidAndRefrenceId) 
            //               try {    
            //                 let {employeCatergoriesConnection, ...other} = usersDetailsForPidAndRefrenceId?.[i];
            //                 let empCategories = employeCatergoriesConnection?.edges?.map((item) => {
            //                    return {code: item.node.code, name: item.node.name}
            //                  });
            //                  other['employeCatergories'] = empCategories;                         
            //                 await this.httpService.post(smsUrl, other, {authorization}) ;  
            //               } 
            //               catch(e2) {
                            
            //               }                         
            //           }
                        

      if (requestedSpaceId) {
        this.handleFacilityStructureVirtualTaskParentLifecycle(requestedSpaceId, header).catch(error => {
          this.logger.error('Failed to handle facility structure virtual task parent lifecycle:', error);
        });
      }

       if (createTaskInput?.auto) {
        await this.kafkaService.producerSendMessage(WorkOrderTopics.socket_event,
          JSON.stringify( 
          { 
            userId: user.id, // User who created the task 
            payload: { taskId: createdTaskNode?.taskCommons[0].id,
              taskCode: createdTaskNode?.taskCommons[0]?.taskCode, statu:'OK'
            }, 
            type: 'task-created', 
           }, 
         )
         );
        }; 

      // Send notification for task creation via socket
      try {
        const notificationPayload = {
          task: {
            id: createdTaskNode?.taskCommons[0]?.id,
            taskCode: createdTaskNode?.taskCommons[0]?.taskCode,
            description: createdTaskNode?.taskCommons[0]?.description,
            createdAt: createdTaskNode?.taskCommons[0]?.createdAt,
          },
        };

        await sendTaskNotification(
          this.kafkaService,
          NotificationTopic.TASK_CREATED,
          [], // Empty user array - notification will be sent to all connected users via channel
          'task_created',
          notificationPayload,
        );

      } catch (notificationError) {
        this.logger.error('Failed to send task creation notification:', notificationError);
      }


     const currentStateInfo = await this.taskOGMRepository.stateModel.find({
        where: {id:+taskDefaulState[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id, isCanceled:false, isDeleted:false},
        selectionSet: `{
           willAssignToUserGroupsConnection(where: {node:{isCanceled:false, isDeleted:false},
            edge:{isCanceled:false, isDeleted:false}}) {
               edges {
                 node {
                   id
                 }
               }
           }
           willApproveByUserGroupsConnection(where: {node:{isCanceled:false, isDeleted:false},
            edge:{isCanceled:false, isDeleted:false}}) {
               edges {
                 node {
                   id
                 }
               }
           }
           nextStateStatesConnection(where: {node:{isCanceled:false, isDeleted:false, isDefault:false},
            edge:{isCanceled:false, isDeleted:false}}) {
               edges {
                 node {
                   id
                 }
               }
           }

        }`
      });


      

      if (currentStateInfo?.[0]?.willAssignToUserGroupsConnection?.edges?.length == 0) {
        if (currentStateInfo?.[0]?.willApproveByUserGroupsConnection.edges?.length > 0) {
          if (currentStateInfo?.[0]?.nextStateStatesConnection.edges?.length == 1) {

            await this.taskOGMRepository.taskGeneralModel.update({
               where: {id:+createdTaskNode?.taskCommons[0]?.id , isCanceled:false, isDeleted:false},
               update: {
                workSpaceCurrrentState:[{
                  where: {node:{id:+taskDefaulState[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id, 
                      isCanceled:false, isDeleted:false}, edge:{isCanceled:false, isDeleted:false }},
                  update: {
                    edge: {hasAssignedToUser:true,
                           hasDone:true,
                           hasApproved:false,
                           userStartDate: (await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))),
                           userEndDate: (await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))),
                           selectedState: currentStateInfo?.[0]?.nextStateStatesConnection.edges?.[0]?.node?.id
                        }
                  }
                }]
               }
           })
          }
        }
      }
    





    
      return createdTaskNode?.taskCommons;

    } catch (e) {
          const code = e.response?.code;
          if (code == 'workflownotfound') {
          throw new HttpException(
              {
                message: e.response?.message,
                code: "workflownotfound",
              },
              HttpStatus.BAD_REQUEST,
            );
       }
        if (createTaskInput?.auto) {
       await this.kafkaService.producerSendMessage(WorkOrderTopics.socket_event,
          JSON.stringify( 
          { 
            userId: header.user.id, // User who created the task 
            payload: { 
              taskCode: createTaskInput.taskPropsInput.taskCode, statu:'Failed'
            }, 
            type: 'task-created', 
           }, 
         )
         );
        }
       throw e;
        }
  }


  async getTaskTypeProperties(header, typeCode:string, integrationSource?:string) {
    try {
      let { realm, language } = header;
      const taskTypeParentModel = language == 'en' ? 'taskTypeEnModel' : 'taskTypeTrModel';
      let otherServiceCondition = "";
      if (integrationSource) {
        otherServiceCondition = `, variableName: "referenceId" , relNodeLabel: ${integrationSource} `;
      }
      
      const taskTypePropertyNodes = await this.taskOGMRepository[taskTypeParentModel].find({
        selectionSet: `
        {
          childsConnection(where: {
            node: {
              isCanceled: false,
              isDeleted: false,
              code: "${typeCode}"
            },
            edge: {
              isCanceled: false,
              isDeleted: false
            }
          }) {
            edges {
              node {
                id
                name
                type

                childsConnection(where: {
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  },
                  node: {
                    isCanceled: false,
                    isDeleted: false,
                    OR :[
                      {variableName: "referenceId",
                       relNodeLabel: "${integrationSource}"},
                      {
                       NOT: {variableName: "referenceId"}
                      } 
                    ]
                    
                  }
                }) {
                  edges {
                    node  {
                      id
                      name
                      variableName
                      urlType
                      uniqueRel
                      type
                      foreignUrl
                      kafkaEvent
                      language,
                      relParentNodeLabel
                      relNodeLabel
                    }
                  }
                }
              }
            }
          }
        }
        `
        ,
        where: { realm, isDeleted: false, isCanceled: false }
      });

      return taskTypePropertyNodes[0];

    } catch (e) {
      throw e;
    }
  }
  async getDmnValuesForContainer(
    header, 
    taskRelInsIdInputTrusted:CreateTaskRelationsInIdInput ,
    taskRelInsCodeInputTrusted,
    taskRelOutsInputTrusted: CreateTaskRelationsOutInput,
    taskPropsInputTrusted: TaskPropsInput,
    containersInput: ContainerInput)
    {
    try {
       const {user,workspaceid } = header;

       const requestedSpaces = taskRelOutsInputTrusted?.requestedSpaces

      let building;
      
      if(requestedSpaces?.length > 0){
        try {
          let url = this.configService.get("STRUCTURE_URL") + "/getBuildingByChildId"
          const buildingData = await this.httpService.get(url+ "?childId=" + requestedSpaces[0]?.id, {authorization: header.authorization})
          building = buildingData;
        } catch (err) {
          console.error('Failed to fetch building data from structure service:', err);
        }
      }

      let zone;
      
      if(requestedSpaces?.length > 0){
        try {
          let url = this.configService.get("STRUCTURE_URL") + "/getZoneBySpaceId"
          const zoneData = await this.httpService.get(url+ "?spaceId=" + requestedSpaces[0]?.id, {authorization: header.authorization})
          zone = zoneData;
        } catch (zoneNotFoundWarning) {
          this.logger.warn('Failed to fetch zone data from structure service:', zoneNotFoundWarning);
        }
      }
      let taskTmp;
        // Material Request DMN handling - use DMN_WO_GenericV7 for MaterialRequest001 tasks
        let resDecisionForWorkflow;
        if (taskRelInsCodeInputTrusted?.templatedByCode === 'MaterialRequest001') {
          // Get parent task type code from originiatedBy
          let parentTaskType = '-';
          let parentTaskLabel = '';
          if (taskRelInsIdInputTrusted?.originiatedBy) {
            try {
              const parentTask = await this.neo4jService.findChildrensByIdAndFilters(
                +taskRelInsIdInputTrusted.originiatedBy,
                [Neo4jLabelEnum.TASK],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.TASK_TYPE],
                { isDeleted: false, isCanceled: false },
                RelationName.TEMPLATEDBY,
                { isDeleted: false, isCanceled: false },
                1,
              );
              if (parentTask?.[0]?.get('children')?.properties?.code) {
                // Use the actual parent task type code (e.g., Fault001, Maintenance001, Issue001, etc.)
                parentTaskType = parentTask[0].get('children').properties.code;
              }
              let parentTaskLabels = [];
               if (parentTask?.[0]?.get('parent')?.labels?.length > 0) {
                parentTaskLabels = parentTask[0]?.get('parent')?.labels?.filter(item => item != 'Task');
               }
              parentTaskLabel = parentTaskLabels.length > 0 ? parentTaskLabels[0] : '';


            } catch (err) {
              console.error('Failed to get parent task type:', err);
            }
          }

          // Get needsWarehouseApproval from requested spare/resource types
          let needsApproval = false;
          const requestedSpareOf = taskRelOutsInputTrusted?.requestedSpareOf;
          const requestedResourcesOf = taskRelOutsInputTrusted?.requestedResourcesOf;
          const allRequestedItems = [...(requestedSpareOf || []), ...(requestedResourcesOf || [])];
          
          if (allRequestedItems?.length > 0) {
            try {
              const getTypeUrl = this.configService.get("GET_TYPE_URL");
              for (const item of allRequestedItems) {
                if (item?.id) {
                  const typeInfo = await this.httpService.get(
                    `${getTypeUrl}/${item.id}`,
                    { authorization: header.authorization }
                  );
                  if (typeInfo?.properties?.needsWarehouseApproval === true) {
                    needsApproval = true;
                    break; // If any type needs approval, the whole request needs approval
                  }
                }
              }
            } catch (err) {
              console.error('Failed to get type needsWarehouseApproval:', err);
            }
          }

          // Use DMN_WO_GenericV7 for Material Request workflow selection
          resDecisionForWorkflow = await this.dmnService.getBestMatch({
            inputData: {
              parentTaskType: parentTaskType,
              needsApproval: needsApproval,
            },
            dmnCode: 'DMN_WO_GenericV7',
            workspaceId: containersInput?.containerId
          });
          taskRelInsIdInputTrusted.depended_on = resDecisionForWorkflow.workflow ? resDecisionForWorkflow.workflow.toString() : null; 

          taskTmp = await this.neo4jService.findChildrensByIdAndFilters(
            +taskRelInsIdInputTrusted.depended_on,
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted:false, isCanceled:false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted:false, isCanceled:false, code: taskRelInsCodeInputTrusted?.templatedByCode }, 
            RelationName.WORKFLOW_TASK_TYPE,
            {
              isDeleted:false, isCanceled:false,
              workSpaceId: +containersInput?.containerId

            },
            1,
            false,
          );
           
          //UserGroup
          const beginningStateOfMaterial =  await this.neo4jService.findChildrensByIdAndFilters(
            +taskRelInsIdInputTrusted?.depended_on,
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted:false, isCanceled:false },
            [Neo4jLabelEnum.STATE],
            { isDeleted:false, isCanceled:false, isDefault:true, isDMN: true },
            RelationName.PARENT_OF,
            { isDeleted:false, isCanceled:false },
            2,
            false,
          )
          
          if (beginningStateOfMaterial?.length == 1) {
               let resDecisionForUserGroupForMaterialTask = await this.dmnService.getBestMatch(
          {
            inputData:    {
              workflow: taskRelInsIdInputTrusted?.depended_on, 
              state: beginningStateOfMaterial?.[0]?.get('children')?.identity?.low?.toString(),
              category: parentTaskLabel,
              building: building?.id ?? '-',
              zone: zone?.key ?? '-'
            },
            dmnCode: 'DMN_WO_GenericV5',
            workspaceId: containersInput?.containerId
            //resDecisionV2['identifier']
          }
            ).catch (err => {sla_not_found()});

           const userGroup = (resDecisionForUserGroupForMaterialTask && resDecisionForUserGroupForMaterialTask?.userGroup !==
             undefined ) ? resDecisionForUserGroupForMaterialTask?.userGroup : undefined;
   
            if (userGroup) {
              taskRelInsIdInputTrusted.userGroup = userGroup;
            }
          }



        } else {
          // Standard workflow DMN for other task types
          resDecisionForWorkflow = await this.dmnService.getBestMatch({
            inputData: {
              taskType: taskRelInsCodeInputTrusted?.templatedByCode,
              requestType: (taskRelInsCodeInputTrusted?.templatedByCode === 'Issue001' ? 
                     taskRelInsCodeInputTrusted?.issueRequestTypeCode?.[0] ? 
                     taskRelInsCodeInputTrusted?.issueRequestTypeCode?.[0]:  "-" :
                      taskRelInsCodeInputTrusted?.templatedByCode === 'AdditionalSupport001' ?
                      taskRelInsCodeInputTrusted?.additionalSupportRequestTypeCode?.[0] ?
                        taskRelInsCodeInputTrusted?.additionalSupportRequestTypeCode?.[0] : "-": "-"), 

              woCategory: '-',
              priority: taskRelInsCodeInputTrusted?.priorityCode?.[0]?? "-",
            },
            dmnCode: 'DMN_WO_GenericV3',

            workspaceId: containersInput?.containerId
          });
        
       taskTmp = await this.neo4jService.findChildrensByIdAndFilters(
            +resDecisionForWorkflow.workflow,
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted:false, isCanceled:false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted:false, isCanceled:false, code: taskRelInsCodeInputTrusted?.templatedByCode }, 
            RelationName.WORKFLOW_TASK_TYPE,
            {
              isDeleted:false, isCanceled:false,
              workSpaceId: +containersInput?.containerId

            },
            1,
            false,
          );

      if (taskRelInsCodeInputTrusted?.templatedByCode != "Support001" && taskRelInsCodeInputTrusted?.templatedByCode != "Maintenance001") {

            !taskTmp || !taskTmp[0]?.get('children') ? workFlow_not_found() : undefined;         
           taskRelInsIdInputTrusted.depended_on = resDecisionForWorkflow.workflow ? 
                                                resDecisionForWorkflow?.workflow.toString(): null;
      } 
    }

          //SLA
          let resDecisionForSla: any; 

          let classificationCode = taskRelInsCodeInputTrusted?.issueRequestTypeCode?.[0]

          let spacePriority;

          if(requestedSpaces?.length > 0 && requestedSpaces[0].label.includes("Space")){

            const space = await this.httpService.post(this.configService.get("GET_STRUCTURE_URL"),{
              "identifier": requestedSpaces[0]?.id,
              "label": [
                "Space"
              ]
            },{authorization: header.authorization})
            spacePriority= space?.properties?.spacePriority;
          }
       
          if (classificationCode) {
            
            resDecisionForSla =   await this.dmnService.getBestMatch(
              {
                inputData:    {
                  workflow: taskRelInsIdInputTrusted?.depended_on, 
                  requestType:  taskTmp[0].get('children')?.properties?.code == 'Issue001' && 
                                taskRelInsCodeInputTrusted && taskRelInsCodeInputTrusted?.issueRequestTypeCode ? taskRelInsCodeInputTrusted?.issueRequestTypeCode[0] : "-",
                  priority: taskRelInsCodeInputTrusted &&  taskRelInsCodeInputTrusted?.priorityCode ?   taskRelInsCodeInputTrusted?.priorityCode[0]: "-",
                  slaType: taskPropsInputTrusted && taskPropsInputTrusted?.slaType ? taskPropsInputTrusted?.slaType: "-",
                  spacePriority: spacePriority ? spacePriority : "-"
                     },
                dmnCode: 'DMN_WO_GenericV4',
                workspaceId: containersInput?.containerId 
              }
                )

           .catch (err => {sla_not_found()}); 
           
          for (let i=0; i < 10; i++) {
             if (resDecisionForSla?.length == 0) {
               classificationCode = await this.classificationService.getClassificationNodesUp(header, "IssueRequestTypeModel", classificationCode);
               if (classificationCode) {
                resDecisionForSla =   await this.dmnService.getBestMatch(
                  {
                    inputData:    {
                      workflow: taskRelInsIdInputTrusted?.depended_on, 
                      requestType:  taskTmp[0].get('children')?.properties?.code == 'Issue001' && 
                      classificationCode ? classificationCode : "-",
                      priority: taskRelInsCodeInputTrusted &&  taskRelInsCodeInputTrusted?.priorityCode ?   taskRelInsCodeInputTrusted?.priorityCode[0]: "-",
                       slaType: taskPropsInputTrusted && taskPropsInputTrusted?.slaType ? taskPropsInputTrusted?.slaType: "-",
                      spacePriority: spacePriority ? spacePriority : "-"
                         },
                    dmnCode: 'DMN_WO_GenericV4',
                    workspaceId: containersInput?.containerId
           
                  }
                    )

               }
             }
           }
          }
          else {
            let params = {
              workflow: taskRelInsIdInputTrusted?.depended_on, 
              requestType: taskTmp[0].get('children')?.properties?.code == 'AdditionalSupport001' && taskRelInsCodeInputTrusted && taskRelInsCodeInputTrusted?.additionalSupportRequestTypeCode ?  taskRelInsCodeInputTrusted?.additionalSupportRequestTypeCode[0]:
                  taskTmp[0].get('children')?.properties?.code != 'Issue001' && taskTmp[0].get('children')?.properties?.code != 'AdditionalSupport001' && taskRelInsCodeInputTrusted &&  taskRelInsCodeInputTrusted?.woCategoryCode ? taskRelInsCodeInputTrusted?.woCategoryCode[0] : "-",
              priority: taskRelInsCodeInputTrusted &&  taskRelInsCodeInputTrusted?.priorityCode ?   taskRelInsCodeInputTrusted?.priorityCode[0]: "-",
              spacePriority: spacePriority ? spacePriority : "-",
              slaType: taskPropsInputTrusted && taskPropsInputTrusted?.slaType ? taskPropsInputTrusted?.slaType: "-",
            }
            resDecisionForSla =   await this.dmnService.getBestMatch(
              {
              inputData: params,
                dmnCode: 'DMN_WO_GenericV4',
                workspaceId: containersInput?.containerId
              }
                )

            .catch (err => {sla_not_found()});
          }
          
          const sla = (resDecisionForSla && resDecisionForSla?.sla !== undefined  && resDecisionForSla?.sla !== 'N/A') ? resDecisionForSla?.sla : undefined;
     
          if (sla) {
            taskRelInsIdInputTrusted.sla = sla;
          }
     
  
           if (taskRelInsCodeInputTrusted?.templatedByCode !== 'MaterialRequest001') {

                      //UserGroup
          const beginningState =  await this.neo4jService.findChildrensByIdAndFilters(
            +taskRelInsIdInputTrusted?.depended_on,
            [Neo4jLabelEnum.WORKFLOW],
            { isDeleted:false, isCanceled:false },
            [Neo4jLabelEnum.STATE],
            { isDeleted:false, isCanceled:false, isDefault:true, isDMN: true },
            RelationName.PARENT_OF,
            { isDeleted:false, isCanceled:false },
            2,
            false,
          )
          
          if (beginningState?.length == 1) {

           let resDecisionForUserGroup: any; 
          //  const dmnValueForUserGroup = await this.findOneDmnByDmnId('DMN_WO_GenericV5', header);
           let classificationCode = taskRelInsCodeInputTrusted?.issueRequestTypeCode?.[0]
        
           if (classificationCode) {
             resDecisionForUserGroup = await this.dmnService.getBestMatch(
          {
            inputData:    {
              workflow: taskRelInsIdInputTrusted?.depended_on, 
              state: beginningState?.[0]?.get('children')?.identity?.low?.toString(),
              category: classificationCode,
              building: building?.id ?? '-',
              zone: zone?.key ?? '-'
            },
            dmnCode: 'DMN_WO_GenericV5',
            workspaceId: containersInput?.containerId
            //resDecisionV2['identifier']
          }
            ).catch (err => {sla_not_found()}); 
            
           for (let i=0; i < 10; i++) {
              if (resDecisionForUserGroup?.length == 0) {

                classificationCode = await this.classificationService.getClassificationNodesUp(header, "IssueRequestTypeModel", classificationCode);
                if (classificationCode) {
                  resDecisionForUserGroup = await this.dmnService.getBestMatch(
                    {
                      inputData:    {
                        workflow: taskRelInsIdInputTrusted?.depended_on, 
                        state: beginningState?.[0]?.get('children')?.identity?.low?.toString(),
                        category: classificationCode,
                        building: building?.id ?? '-',
                        zone: zone?.key ?? '-'
                      },
                      dmnCode: 'DMN_WO_GenericV5',
                      workspaceId: containersInput?.containerId
                      //resDecisionV2['identifier']
                    }
                      ).catch (err => {sla_not_found()}); 
                }
              }
            }
            
  
              
           }
           else {
            resDecisionForUserGroup = await this.dmnService.getBestMatch(
              {
                inputData:    {
                  workflow: taskRelInsIdInputTrusted?.depended_on, 
                state: beginningState?.[0]?.get('children')?.identity?.low?.toString(),
                category:  taskRelInsCodeInputTrusted?.woCategoryCode?.[0]
                ?? taskRelInsCodeInputTrusted?.additionalSupportRequestTypeCode?.[0]
                ?? "-",
                building: building?.id ?? '-',
                zone: zone?.key ?? '-'
                },
                dmnCode: 'DMN_WO_GenericV5',
                workspaceId: containersInput?.containerId

              }
                ).catch (err => {sla_not_found()}); 
           }


          const userGroup = (resDecisionForUserGroup && resDecisionForUserGroup?.userGroup !== undefined ) ? resDecisionForUserGroup?.userGroup : undefined;
   
          if (userGroup) {
            taskRelInsIdInputTrusted.userGroup = userGroup;
          }
        }

           }


          return {containersInput,taskRelInsIdInputTrusted , taskRelInsCodeInputTrusted };
       } 
       
    catch(error) {
      throw error;
    }
  }



  //Eylül / 2024 de tesis yönetim test deployu için geçici olarak eklendi. (v1-task repo ile recursive inject hatası veriyordu.)
  // refactor çalışmasında uygun yere taşınması iyi olur.    
  ///////////////
  async createTaskByDecisionV2(dmnObject: { dmnId: string; dmnValue: string }, createData: any, header) {
    try {
      const { dmnId, dmnValue } = dmnObject;

      const result = await eval(dmnId, dmnValue, createData.params);
 
       return result[0] || result; 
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

  async createDecisionForNeo4j(data, header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const doc = parser.parseFromString(data.taskDmn);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted:false, isCanceled:false },
        ['DecisionModelNotation'],
        { isDeleted:false, isCanceled:false, dmnId },
        RelationName.PARENT_OF,
        { isDeleted:false, isCanceled:false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseFormdataObject();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue: data.taskDmn,
          dmnId,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted:false, isCanceled:false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return 'dmn added';
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findOneDmnByDmnId(dmnId: string, header) {
    try {
      const { realm } = header;

      const dnmNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted:false, isCanceled:false },
        ['DecisionModelNotation'],
        { isDeleted:false, isCanceled:false, dmnId },
        RelationName.PARENT_OF,
        { isDeleted:false, isCanceled:false },
        1,
      );

      // let dnmNode= await this.neo4jService.findByLabelAndFilters(['DecisionModelNotation'],{isDeleted:false, isCanceled:false,dmnId});

      return {
        dmnId: dnmNode[0].get('children').properties.dmnId,
        dmnValue: dnmNode[0].get('children').properties.dmnValue,
      };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getTaskStateCase(header, taskId, stateId) {
    this.logger.log(`[getTaskStateCase] Starting - taskId: ${taskId}, stateId: ${stateId}`);
    
    try {
      const { realm } = header;
      this.logger.debug(`[getTaskStateCase] Realm: ${realm}, userId: ${header?.user?.id}`);
      
      this.logger.log(`[getTaskStateCase] Querying task with taskId: ${taskId}, stateId: ${stateId}`);
      const task = await this.taskOGMRepository.taskGeneralModel.find({
        selectionSet:`
           {
              workSpaceCurrrentStateConnection (where: {
                edge: {
                  isCanceled: false,
                  isDeleted: false
                },
                node: {
                  isCanceled: false,
                  isDeleted: false,
                  id: ${+stateId}
                }
              } ) {
               edges {
                 escalationJobId
                 hasAssignedToUser
                 node {
                   assignedUserConnection(where: {edge:{isCanceled:false, isDeleted: false, taskId: ${+taskId}, hasDone:false },
                   node:{isCanceled:false, isDeleted: false} }) {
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
        `,
        where: { id: +taskId, isDeleted:false, isCanceled:false }
      });
      
      this.logger.debug(`[getTaskStateCase] Task query result:`, JSON.stringify({
        taskId,
        stateId,
        taskFound: !!task && task.length > 0,
        hasWorkSpaceConnection: !!task?.[0]?.workSpaceCurrrentStateConnection,
        edgesCount: task?.[0]?.workSpaceCurrrentStateConnection?.edges?.length || 0,
        firstEdgeData: task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0] ? {
          escalationJobId: task[0].workSpaceCurrrentStateConnection.edges[0].escalationJobId,
          hasAssignedToUser: task[0].workSpaceCurrrentStateConnection.edges[0].hasAssignedToUser
        } : null
      }));
      
      this.logger.log(`[getTaskStateCase] Successfully retrieved task for taskId: ${taskId}`);
      return task[0];
    } catch (error) {
      this.logger.error(`[getTaskStateCase] Error retrieving task - taskId: ${taskId}, stateId: ${stateId}`, error);
      this.logger.error(`[getTaskStateCase] Error stack:`, error.stack);
      this.logger.error(`[getTaskStateCase] Error details:`, JSON.stringify({
        message: error.message,
        name: error.name,
        taskId,
        stateId
      }));
      throw new HttpException(error, 500);
    }
  }
  ////////////////

  async getTaskFull(header, taskId) {
    try {
      const {realm} = header;

      const taskNo =   await this.taskOGMRepository.TaskSequenceModel.update({
        selectionSet: `
      {
         taskSequences {
           taskSequence(realm: "${realm}", key:"taskSequence")
         }
      }
        `
      });
      let taskTypeNo;

         

      const languages = await this.organizationService.getRealmLanguages(header);
      
      const taskFull = await this.taskOGMRepository.taskGeneralModel.find({
       selectionSet: `
       {
        id
        appointmentDate
        createdAt
        description
        isActive
        isCanceled
        isDeleted
        key
        name
        timeZone
        updatedAt
 
         createdByConnection {
          edges {
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
            }
          }
        }
         deliveredspareofSparesConnection {
          edges {
            amount
            hasApproved
            isCanceled
            isDeleted
            wareHouseId
            node {
              id
              referenceId
              referenceLabel
              spareAdderUsersForDeliverConnection(where: {
               edge: {
               taskId: ${taskId}
                }
               }) {
                edges {
                  isCanceled
                  isDeleted
                  taskId
                  
                  node {
                    id
                    referenceId
                    referenceLabel
                  }
                }
              }
            }
          }
        }
        deliveredResourcesOfConnection {
          edges {
            amount
            hasApproved
            isCanceled
            wareHouseId
            isDeleted
            node {
              id
              referenceId
              referenceLabel
              resourcesAdderUsersForDeliverConnection(where: {
               edge: {
               taskId: ${taskId}
                }
               }) {
                edges {
                  isCanceled
                  isDeleted
                  taskId
                  node {
                    id
                    referenceId
                    referenceLabel
                  }
                }
              }
            }
          }
        }
        
        requestedByConnection {
          edges {
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
            }
          }
        }
    



      

        requestedComponentsConnection {
          edges {
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
            }
          }
        }
        requestedResourcesOfConnection {
          edges {
            amount
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
              resourcesAdderUsersForRequestConnection(where: {
               edge: {
               taskId: ${taskId}
                }
               }) {
                edges {
                  isCanceled
                  isDeleted
                  taskId
                  node {
                    id
                    referenceId
                    referenceLabel
                  }
                }
              }
            }
          }
        }

        requestedSpacesConnection {
          edges {
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
            }
          }
        }
         requestedspareofSparesConnection {
          edges {
            amount
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
              spareAdderUsersForRequestConnection(where: {
               edge: {
               taskId: ${taskId}
                }
               }) {
                edges {
                  isCanceled
                  isDeleted
                  taskId
                  node {
                    id
                    referenceId
                    referenceLabel
                  }
                }
              }
            }
        }
        }  





     notesConnection {
      edges {
        isCanceled
        isDeleted
        node {
          canDelete
          canDisplay
          createdAt
          createdDate
          isActive
          isCanceled
          isDeleted
          key
          note
          noteDate
          ownerConnection {
            edges {
              node {
                id
                referenceId
                referenceLabel
              }
              isCanceled
              isDeleted
            }
          }
          trId
          updatedAt
          updatedAt
          updatedDate
        }
      }
    }
        usedResourcesPartsConnection {
          edges {
            amount
            hasApproved
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
              resourcesAdderUsersForUseConnection(where: {
               edge: {
               taskId: ${taskId}
                }
               }) {
                edges {
                  amount
                  hasApproved
                  isCanceled
                  isDeleted
                  taskId
                  node {
                    id
                    referenceId
                    referenceLabel
                  }
                }
              }
            }
          }
        }
        usedSparePartsConnection {
          edges {
            amount
            hasApproved
            isCanceled
            isDeleted
            node {
              id
              referenceId
              referenceLabel
              spareAdderUsersForUseConnection(where: {
               edge: {
               taskId: ${taskId}
                }
               }) {
                edges {
                  amount
                  hasApproved
                  isCanceled
                  isDeleted
                  taskId
                  node {
                    id
                    referenceId
                    referenceLabel
                  }
                }
              }
            }
          }
    }
    
    
    
    
    documentsConnection {
      edges {
        isCanceled
        isDeleted
        node {
          description
          key
          name
          url
          canDelete
          createdAt
          isActive
          isDeleted
          isCanceled
          taskKey
          updatedAt
          tag
          canDisplay
          createdAtDate
          owner
          trId
          updatedAtDate
        }
      }
    }
    effortConnection {
      edges {
        isCanceled
        isDeleted
        node {
          canDelete
          canDisplay
          createdAt
          description
          effortDuration
          effortOfUsersConnection {
            edges {
              isCanceled
              isDeleted
              taskId
              node {
                id
                referenceId
                referenceLabel
              }
            }
          }
          effortType
          endDate
          isActive
          isCanceled
          isDeleted
          key
          owner
          startDate
          trId
          updatedAt
        }
      }
    }
    notesConnection {
      edges {
        isCanceled
        isDeleted
        node {
          canDelete
          canDisplay
          createdAt
          createdDate
          isActive
          isCanceled
          isDeleted
          key
          note
          noteDate
          ownerConnection {
            edges {
              node {
                id
                referenceId
                referenceLabel
              }
              isCanceled
              isDeleted
            }
          }
          trId
          updatedAt
          updatedAt
          updatedDate
        }
      }
    }
    folderConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    projectConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    parentWorkSpaceConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    workSpaceConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    workSpaceDependedOnConnection {
      edges {
        isCanceled
        isDeleted
        taskId
        taskTemplateType
        node {
          id
        }
      }
    }
    workSpaceDefaultStateConnection {
      edges {
        isCanceled
        isDeleted
        taskId
        node {
          id
        }
      }
    }
    workSpaceCurrrentStateConnection {
      edges {
        approvedDate
        endDate
        hasApproved
        hasApprovedDate
        hasAssignedToUser
        hasDone
        isCanceled
        isDeleted
        isGroupSelected
        selectedState
        selectedUserGroupId
        startDate
        taskId
        userEndDate
        userStartDate
        node {
          id
          assignedUserConnection(where: {edge: {taskId: ${+taskId}  }}) {
          edges {
              node {
                id
                referenceId
                name
              }
              isDeleted
              isCanceled
              assignedDate
              hasDone
  
            }
          }
          rejectedByUserConnection(where: {edge: {taskId: ${+taskId}  }}) {
            edges {
              node {
                id
                referenceId
                name
              }
              description
              groupId
              hasDone
              isCanceled
              isDeleted
              rejectedDate
            }
          }
          rejectedByGroupConnection(where: {edge: {taskId: ${+taskId}  }}) {
            edges {
              node {
                id
                referenceId
                name
              }
              description
  	          hasDone
  	          isCanceled
  	          isDeleted
              rejectedDate
            }
          }
          approvedByUserConnection(where: {edge: {taskId: ${+taskId}  }}) {
            edges {
              node {
                id
                referenceId
                name
              }
                isDeleted
                isCanceled
                groupId
                hasDone
            }
          }
          approvedByGroupConnection(where: {edge: {taskId: ${+taskId}  }}) {
            
            edges {
              node {
                id
                referenceId
                name
              }
              isDeleted
              isCanceled
              hasDone
            }
          }
        }
      }
    }
    
    slaConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    subSlaConnection {
      edges {
        node {
          id
        }
        isDeleted
        isCanceled
        totalTime
        realTime
        blockStatesTime
        blockStateRealTime
        isDone
        isSucces
        subSlaStartDate
        subSlaEndDate
        isContinue
        isRequestedExtendTime
        extendTime
        expectedEndTime
      }
    }
    subSlaOutConnection {
      edges {
        expectedEndTime
        isCanceled
        isDeleted
        subSlaStartDate
        isDone
        node {
          id
        }
      }
    }
    originatedByConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    originatedByInConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }
    originatedByCheckListConnection {
      edges {
        isCanceled
        isDeleted
        node {
          id
        }
      }
    }



    checklistsConnection {
      edges {
        isCanceled
        isDeleted
        node {
          completionTime
          createdAt
          isCanceled
          isDeleted
          key
          name
          CheckListConnection {
            edges {
              isCanceled
              isDeleted
              node {
                id
              }
            }
          }





          CheckItemValueConnection {
            edges {
              isCanceled
              isDeleted
              node {
                canDelete
                canDisplay
                createdAt
                description
                inputValue
                
                isActive
                isCanceled
                isDeleted
                key
                name
                tag
                updatedAt
                CheckItemConnection {
                  edges {
                    isCanceled
                    isDeleted
                    node {
                      id
                    }
                  }
                }
              }
            }
          }






          ComponentConnection {
            edges {
              isCanceled
              isDeleted
              node {
                id
                referenceId
                referenceLabel
              }
            }
          }
          RegulationConnection {
            edges {
              isCanceled
              isDeleted
              node {
                id
              }
            }
          }
          StatusConnection(where: {
           edge: {
            isDeleted: false
           }
          }) {
            edges {
              isCanceled
              isDeleted
              node {
                code
                id
              }
            }
          }
          TechnicianConnection {
            edges {
              isCanceled
              isDeleted
              node {
                id
                referenceId
                referenceLabel
              }
            }
          }
        }
      }
    }




    
    
    woCategoryConnection(where: {
    edge: {
      isDeleted: false
    }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }
    additionalSupportRequestTypeConnection(where: {
    edge: {
      isDeleted: false
    }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }
    
    issueRequestTypeConnection(where: {
    edge: {
      isDeleted: false
    }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }
    priorityConnection(where: {
    edge: {
      isDeleted: false
    }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }
    requestTypeConnection(where: {
    edge: {
      isDeleted: false
    }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }
    
    taskTypeConnection(where: {
    edge: {
      isDeleted: false
    }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }
    rootCauseConnection(where: {
    edge: {
      isDeleted: false
    }
    }, sort: {
      node: {
        code: DESC
      }
    }) {
      edges {
        isCanceled
        isDeleted
        node {
          id
          code
        }
      }
    }

    }
     `
        ,
        where: { id: +taskId, isDeleted: false, isCanceled: false }
      });

    
      //////////////////////////////////////// RELIN CLASSIFICATION ////////////////////////////////////////

      let additionalSupportRequestTypes = [];
      let additionalSupportRequestType = [];
  
      if (taskFull[0]?.additionalSupportRequestTypeConnection?.edges?.length > 0) {
          
              taskFull[0]?.additionalSupportRequestTypeConnection?.edges?.map((item) => {
                additionalSupportRequestType =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         [relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false}} ,
                              
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
         additionalSupportRequestType?.forEach((item) => { additionalSupportRequestTypes.push(item) });
        })
      };

      
      let woCategories = [];
      let woCategory = [];
  
      if (taskFull[0]?.woCategoryConnection?.edges?.length > 0) {
          
              taskFull[0]?.woCategoryConnection?.edges?.map((item) => {
                woCategory =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         [relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false}} ,
                              
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
         woCategory?.forEach((item) => { woCategories.push(item) });
        })
      };
      
      let issueRequestTypes = [];
      let issueRequestType = [];
  
      if (taskFull[0]?.issueRequestTypeConnection?.edges?.length > 0) {
          
              taskFull[0]?.issueRequestTypeConnection?.edges?.map((item) => {
                issueRequestType =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         [relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false}} ,
                              
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
         issueRequestType?.forEach((item) => { issueRequestTypes.push(item) });
        })
      };

      
      let priorities = [];
      let priority = [];
  
      if (taskFull[0]?.priorityConnection?.edges?.length > 0) {
          
              taskFull[0]?.priorityConnection?.edges?.map((item) => {
                priority =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         [relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false}} ,
                              
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
         priority?.forEach((item) => { priorities.push(item) });
        })
      };


      let requestTypes = [];
      let requestType = [];
  
      if (taskFull[0]?.requestTypeConnection?.edges?.length > 0) {
          
              taskFull[0]?.requestTypeConnection?.edges?.map((item) => {
                requestType =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         [relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false} },
                              
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
         requestType?.forEach((item) => { requestTypes.push(item) });
        })
      };

      
      let taskTypes = [];
      let taskType = [];
  
      if (taskFull[0]?.taskTypeConnection?.edges?.length > 0) {

          
              taskFull[0]?.taskTypeConnection?.edges?.map((item) => {
                taskType =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         [relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false}} 
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
         taskType?.forEach((item) => { taskTypes.push(item) });
        })

        taskTypeNo =  taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code?.startsWith(Neo4jLabelEnum.FAULT)  ? "-1":
                            taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code?.startsWith(Neo4jLabelEnum.ISSUE) ? "-2":
                            taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code?.startsWith(Neo4jLabelEnum.MATERIAL_REQUEST)  ? "-1":
                            taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code?.startsWith(Neo4jLabelEnum.MAINTENANCE) ? "-1":
                            taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code?.startsWith(Neo4jLabelEnum.SUPPORT) ? "-1":
                            taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code?.startsWith(Neo4jLabelEnum.ADDITIONAL_SUPPORT) ?  "-1":
                            "";   
        };


      let rootCauses = [];
      let rootCause = [];
  
      if (taskFull[0]?.rootCauseConnection?.edges?.length > 0) {
          
              taskFull[0]?.rootCauseConnection?.edges?.map((item) => {
                rootCause =       languages?.map((lang) => {

                  let ln = lang?.node?.name.split("");
                  ln[0] = ln[0].toUpperCase();
                  let lng = "";
                  ln.map((letter) => {lng += letter})
                  let relationName = "parentOf"+lng+"Connection_SOME";
                  
                  let rc = 
                     
                  {

                    where: {
                       node: {
                        code: item?.node?.code,
                         OR: [{[relationName]: {edge:{isDeleted:false, isCanceled:false}, 
                              node:{realm,isDeleted:false, isCanceled:false}} },
    
                              {upperRootCauseConnection_SOME: {edge:{isDeleted:false, isCanceled:false}, 
                               node:{isDeleted:false, isCanceled:false,
                                [relationName]:{edge:{isDeleted:false, isCanceled:false}, 
                                   node:{realm,isDeleted:false, isCanceled:false}} ,
                                  
                                }}}
                              ]
                       }
                    },
                    edge: {isDeleted: false, isCanceled: false}
   
                   }
              
              
              return rc;
         }),
          rootCause?.forEach((item) => { rootCauses.push(item) });
        })
      };

 //////////////////////////////////////// RELIN CLASSIFICATION SONU ////////////////////////////////////////

 //////////////////////////////////////// RELIN DIGER /////////////////////////////////////////////
 let notes = [];
   
 if (taskFull[0]?.notesConnection?.edges?.length > 0) {
    notes = 
        taskFull[0]?.notesConnection?.edges?.map((note) => {
        let us =  {node: {
          canDelete: note?.node?.canDelete,
          canDisplay: note?.node?.canDisplay,
          createdAt: note?.node?.createdAt,
          createdDate: note?.node?.createdDate,
          isActive: note?.node?.isActive,
          isCanceled: note?.node?.isCanceled,
          isDeleted: note?.node?.isDeleted,
          key: note?.node?.key,
          note: note?.node?.note,
          noteDate: note?.node?.noteDate,
          trId: note?.node?.trId,
          updatedAt: note?.node?.updatedAt,
          updatedDate: note?.node?.updatedDate,
          owner: {
            connect:
            note?.node.ownerConnection?.edges?.map((user) => { 
            return   {where: {node: {referenceId: user?.node?.referenceId,
                               parentOfUserConnection: {
                                  edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                               }
            }},
            edge: {isDeleted: false, isCanceled: false}
           }  
          })
        }
          },
          edge : {isDeleted: false, isCanceled: false} }             
          return us
     
     })
   }  
   

   let efforts = [];
   
   if (taskFull[0]?.effortConnection?.edges?.length > 0) {
      efforts = 
          taskFull[0]?.effortConnection?.edges?.map((effort) => {
          let us =  {node: {
            canDelete: effort?.node?.canDelete,
            canDisplay: effort?.node?.canDisplay,
            createdAt: effort?.node?.createdAt,
            description: effort?.node?.description,
            effortDuration: effort?.node?.effortDuration,
            effortType: effort?.node?.effortType,
            endDate: effort?.node?.endDate,
            isActive: effort?.node?.isActive,
            isCanceled: effort?.node?.isCanceled,
            isDeleted: effort?.node?.isDeleted,
            key: effort?.node?.key,
            owner: effort?.node?.owner,
            startDate: effort?.node?.startDate,
            trId: effort?.node?.trId,
            updatedAt: effort?.node?.updatedAt,

            effortOfUsers: {
              connect:
              effort?.node.effortOfUsersConnection?.edges?.map((user) => { 
              return   {where: {node: {referenceId: user?.node?.referenceId,
                                 parentOfUserConnection: {
                                    edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                                 }
              }},
              edge: {isDeleted: false, isCanceled: false}
             }  
            })
          }
            },
            edge : {isDeleted: false, isCanceled: false} }             
            return us
       
       })
     };
     
     
     let documents = [];
   
     if (taskFull[0]?.documentsConnection?.edges?.length > 0) {
      documents = 
            taskFull[0]?.documentsConnection?.edges?.map((document) => {
            let doc =  {node: {

              description:  document?.node?.description ? document?.node?.description : "",
              key: document?.node?.key ? document?.node?.key : "",
              name: document?.node?.name ? document?.node?.name : "",
              url: document?.node?.url ? document?.node?.url : "",
              canDelete: document?.node?.canDelete != undefined ? document?.node?.canDelete : false,
              createdAt: document?.node?.createdAt ?  toUTCLocalDateTime(document?.node?.createdAt) : "",
              isActive: document?.node?.isActive != undefined ? document?.node?.isActive : false,
              isDeleted: document?.node?.isDeleted != undefined ? document?.node?.isDeleted : false,
              isCanceled: document?.node?.isCanceled != undefined ? document?.node?.isCanceled : false,
              taskKey: document?.node?.taskKey ? document?.node?.taskKey : "",
              updatedAt: document?.node.updatedAt ? toUTCLocalDateTime(document?.node.updatedAt) : "",
              tag: document?.node?.tag ? document?.node?.tag : [],
              canDisplay: document?.node?.canDisplay != undefined ? document?.node?.canDisplay : false,
              createdAtDate: document?.node?.createdAtDate ? document?.node?.createdAtDate : "," ,
              owner: document?.node?.owner ? document?.node?.owner : "",
              trId: document?.node?.trId ? document?.node?.trId : "",
              updatedAtDate: document?.node?.updatedAtDate ? document?.node?.updatedAtDate : "",
       
              },
              edge : {isDeleted: false, isCanceled: false} }             
              return doc
         
         })
       }  





 //////////////////////////////////////// RELIN DIGER SONU ////////////////////////////////////////

 //////////////////////////////////////// REL OUTS /////////////////////////////////////////////////////////
    let requestedComponents = [];
  
    if (taskFull[0]?.requestedComponentsConnection?.edges?.length > 0) {
      requestedComponents = 
            taskFull[0]?.requestedComponentsConnection?.edges?.map((item) => {
            let rc = {where: {
              node: {referenceId: item?.node?.referenceId, parentOfComponentConnection: {node:{realm, isDeleted: false, isCanceled: false},edge:
                                      {isDeleted: false, isCanceled: false}}}}, 
              edge: {isDeleted: false, isCanceled: false} 
            };
            return rc
       })
   };
   
   let requestedSpaces = [];
  
    if (taskFull[0]?.requestedSpacesConnection?.edges?.length > 0) {
      requestedSpaces = 
            taskFull[0]?.requestedSpacesConnection?.edges?.map((item) => {
            let rs = {where: {
              node: {referenceId: item?.node?.referenceId, parentOfSpaceConnection: {node: {realm, isDeleted: false, isCanceled: false}, edge:
                        {isDeleted: false, isCanceled: false}}}}, 
              edge: {isDeleted: false, isCanceled: false} 
            };
            return rs
       })
   };
   
   let usedSpares = [];
   
   if (taskFull[0]?.usedSparePartsConnection?.edges?.length > 0) {
      usedSpares = 
          taskFull[0]?.usedSparePartsConnection?.edges?.map((usedSpare) => {
          let us =  {

            where: {
               node: {
                referenceId: usedSpare?.node?.referenceId, parentOfSpareConnection: {node: {realm, isDeleted: false, isCanceled: false},
                    edge: {isDeleted: false, isCanceled: false}}},
               }
              ,
              edge:{isCanceled:false, isDeleted:false, amount: usedSpare?.amount},
              overwrite: false

              }               
          return us
       })
     };
     

     let usedResources = [];
   
     if (taskFull[0]?.usedResourcesPartsConnection?.edges?.length > 0) {
      usedResources = 
            taskFull[0]?.usedResourcesPartsConnection?.edges?.map((usedResource) => {
            let ur =  {
  
              where: {
                 node: {
                  referenceId: usedResource?.node?.referenceId, parentOfResourceConnection: {node: {realm, isDeleted: false, isCanceled: false},
                      edge: {isDeleted: false, isCanceled: false}}},
                 }
                ,
                edge:{isCanceled:false, isDeleted:false, amount: usedResource?.amount},
                overwrite: false
                }               
            return ur
         })
       };


     //requestedspareofSparesConnection
     let requestedSpares = [];
   
     if (taskFull[0]?.requestedspareofSparesConnection?.edges?.length > 0) {
      requestedSpares = 
            taskFull[0]?.requestedspareofSparesConnection?.edges?.map((requestedSpare) => {
            let rs =  {
  
              where: {
                 node: {
                  referenceId: requestedSpare?.node?.referenceId, parentOfSpareConnection : {node: {realm, isDeleted: false, isCanceled: false},
                      edge: {isDeleted: false, isCanceled: false}}},
                 }
                ,
                edge:{isCanceled:false, isDeleted:false, amount: requestedSpare?.amount},
                overwrite: false
                }               
            return rs
         })
       };

       //requestedResourcesOfConnection
     let requestedResources = [];
  
     if (taskFull[0]?.requestedResourcesOfConnection?.edges?.length > 0) {
      requestedResources = 
            taskFull[0]?.requestedResourcesOfConnection?.edges?.map((requestedResource) => {
            let rr =  {
  
              where: {
                 node: {
                  referenceId: requestedResource?.node?.referenceId, parentOfResourceConnection : {node: {realm, isDeleted: false, isCanceled: false},
                      edge: {isDeleted: false, isCanceled: false}}},
                 }
                ,
                edge:{isCanceled:false, isDeleted:false, amount: requestedResource?.amount},
                overwrite: false
                }               
            return rr
         })
       };
  
     //deliveredspareofSparesConnection

     let deliveredspares = [];
   
     if (taskFull[0]?.deliveredspareofSparesConnection?.edges?.length > 0) {
      deliveredspares = 
            taskFull[0]?.deliveredspareofSparesConnection?.edges?.map((deliveredSpare) => {
            let ds =  {
  
              where: {
                 node: {
                  referenceId: deliveredSpare?.node?.referenceId, parentOfSpareConnection : {node: {realm, isDeleted: false, isCanceled: false},
                      edge: {isDeleted: false, isCanceled: false}}},
                 }
                ,
                edge:{isCanceled:false, isDeleted:false, amount: deliveredSpare?.amount, 
                      wareHouseId: deliveredSpare?.wareHouseId, hasApproved:deliveredSpare?.hasApproved},
                overwrite: false
                }               
            return ds
         })
       };

       //deliveredResourcesOfConnection

       let deliveredResources = [];
   
       if (taskFull[0]?.deliveredResourcesOfConnection?.edges?.length > 0) {
        deliveredResources = 
              taskFull[0]?.deliveredResourcesOfConnection?.edges?.map((deliveredResource) => {
              let dr =  {
    
                where: {
                   node: {
                    referenceId: deliveredResource?.node?.referenceId, parentOfResourceConnection : {node: {realm, isDeleted: false, isCanceled: false},
                        edge: {isDeleted: false, isCanceled: false}}},
                   }
                  ,
                  edge:{isCanceled:false, isDeleted:false, amount: deliveredResource?.amount, 
                        wareHouseId: deliveredResource?.wareHouseId, hasApproved:deliveredResource?.hasApproved},
                  overwrite: false
                  }               
              return dr
           })
         };
  



      const createdTaskNode = await this.taskOGMRepository.outSourceTaskModel.create(
        {
          input: [
            {
              outSourceTaskId: taskFull[0]?.id.toString(),
              taskNo: taskNo?.taskSequences[0]?.taskSequence[0],
              taskCode: taskNo?.taskSequences[0]?.taskSequence[0]?.toString() +   taskTypeNo, 
              //Props
              //name: taskFull[0]?.name,
              name: "DEMO_"+taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code,
              ...(taskFull[0]?.appointmentDate && {appointmentDate: taskFull[0]?.appointmentDate}),
              createdAt: taskFull[0]?.createdAt,
              isActive: taskFull[0]?.isActive,
              timeZone: taskFull[0]?.timeZone,
              updatedAt: taskFull[0]?.updatedAt,
              isCanceled: taskFull[0]?.isCanceled,
              isDeleted: taskFull[0]?.isDeleted,
              key: taskFull[0]?.key,
              description: taskFull[0]?.description,

             //Classification Relins

             ...(additionalSupportRequestTypes?.length > 0 && {additionalSupportRequestType:  {
              connect: additionalSupportRequestTypes
             }}),

            ...(woCategories?.length > 0 && {woCategory:  {
              connect: woCategories
             }}),
            
          
          ...(issueRequestTypes?.length > 0 && {issueRequestType:  {
            connect: issueRequestTypes
           }}),


          ...(priorities?.length > 0 && {priority:  {
            connect: priorities
           }}),

          
          ...(requestTypes?.length > 0 && {requestType:  {
            connect: requestTypes
           }}),



          ...(taskTypes?.length > 0 && {taskType:  {
            connect: taskTypes
           }}),  

            
            ...(rootCauses?.length > 0 && {rootCause:  {
              connect: rootCauses
             }}),


             ...(notes?.length > 0 && {notes: {
              create: notes
            }}),
            
            ...(efforts?.length > 0 && {effort: {
              create: efforts
            }}),

            ...(documents?.length > 0 && {documents: {
              create: documents
            }}),

            //RelOuts
            ...(taskFull[0]?.createdByConnection?.edges?.length > 0 && {createdBy:  {
              connect: 
                {
                    where: {node: {referenceId: taskFull[0]?.createdByConnection?.edges[0]?.node?.referenceId,  parentOfUserConnection: {
                                       edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                                    }
                                   }},
                    edge: {isDeleted: false, isCanceled: false}
                },
              
            }}), 

            ...(taskFull[0]?.requestedByConnection?.edges?.length > 0 && {requestedBy:  {
              connect: 
                {
                    where: {node: {referenceId: taskFull[0]?.requestedByConnection?.edges[0]?.node?.referenceId, parentOfUserConnection: {
                                       edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                                    }
                                   }},
                    edge: {isDeleted: false, isCanceled: false}
                },
            }}),

            ...(requestedComponents?.length > 0 && {requestedComponents:  {
              connect: requestedComponents
             }}),
            ...(requestedSpaces?.length > 0 && {requestedSpaces:  {
              connect: requestedSpaces
             }}),

             ...(usedSpares?.length > 0 &&   {usedSpareParts:
                {connect: usedSpares}}) ,
             ...(usedResources?.length > 0 &&   {usedResourcesParts:
                {connect: usedResources}}) ,      
             ...(requestedSpares?.length > 0 &&   {requestedspareofSpares:
                {connect: requestedSpares}}) ,
             ...(requestedResources?.length > 0 &&   {requestedResourcesOf:
                {connect: requestedResources}}) ,
             ...(deliveredspares?.length > 0 &&   {deliveredspareofSpares:
                {connect: deliveredspares}}) ,
             ...(deliveredResources?.length > 0 &&   {deliveredResourcesOf:
                {connect: deliveredResources}}) ,  

             
                ...(taskFull[0]?.workSpaceConnection?.edges?.length > 0 && {workSpace:  {
                   connect: [{
                    where: {
                      node: {
                          id: taskFull[0]?.workSpaceConnection?.edges[0]?.node?.id
                      }
                    },
                    edge: {
                      isDeleted: false, isCanceled: false
                    }

                   }]
                 }
                }) ,

                ...(taskFull[0]?.parentWorkSpaceConnection?.edges?.length > 0 && {parentWorkSpace:  {
                  connect: [{
                   where: {
                     node: {
                         id: taskFull[0]?.parentWorkSpaceConnection?.edges[0]?.node?.id
                     }
                   },
                   edge: {
                     isDeleted: false, isCanceled: false
                   }

                  }]
                }
               }),
               ...(taskFull[0]?.folderConnection?.edges?.length > 0 && {folder:  {
                connect: [{
                 where: {
                   node: {
                       id: taskFull[0]?.folderConnection?.edges[0]?.node?.id
                   }
                 },
                 edge: {
                   isDeleted: false, isCanceled: false
                 }

                }]
              }
             }),
             ...(taskFull[0]?.projectConnection?.edges?.length > 0 && {project:  {
              connect: [{
               where: {
                 node: {
                     id: taskFull[0]?.projectConnection?.edges[0]?.node?.id
                 }
               },
               edge: {
                 isDeleted: false, isCanceled: false
               }

              }]
            }
           }),
           ...(taskFull[0]?.workSpaceDependedOnConnection?.edges?.length > 0 && {workSpaceDependedOn:  {
            connect: [{
             where: {
               node: {
                   id: taskFull[0]?.workSpaceDependedOnConnection?.edges[0]?.node?.id
               }
             },
             edge: {
               isDeleted: false, isCanceled: false
             }

            }]
          }
         }),

         ...(taskFull[0]?.workSpaceDefaultStateConnection?.edges?.length > 0 && {workSpaceDefaultState:  {
          connect: [{
           where: {
             node: {
                 id: taskFull[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id
             }
           },
           edge: {
             isDeleted: false, isCanceled: false
           }

          }]
        }
       }),


    ...(taskFull[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0 && {workSpaceCurrrentState:  {
      connect: 
      
      taskFull[0]?.workSpaceCurrrentStateConnection?.edges?.map((currentState) => {

        return {

          where: {
            node: {
                id: currentState?.node?.id
            }
          },
          edge: {
          
           ...((currentState?.endDate &&
            currentState?.endDate != null) &&
             {endDate: currentState?.endDate } ),
 
           ...((currentState?.hasApproved  != undefined &&
            currentState?.hasApproved != null)  &&
             {hasApproved: currentState?.hasApproved } ),
 
           ...((currentState?.hasApprovedDate && 
            currentState?.hasApprovedDate != null)
             &&  {hasApprovedDate: currentState?.hasApprovedDate } ),
    
           ...((currentState?.hasAssignedToUser != undefined && 
            currentState?.hasAssignedToUser != null )  &&
                 {hasAssignedToUser: currentState?.hasAssignedToUser } ),    
 
           ...((currentState?.hasDone != undefined  &&
            currentState?.hasDone != null)  &&
                   {hasDone: currentState?.hasDone } ),    
 
           ...((currentState?.isCanceled != undefined  && 
            currentState?.isCanceled != null) &&
                   {isCanceled: currentState?.isCanceled } ),    
 
           ...((currentState?.isDeleted != undefined &&
            currentState?.isDeleted != null)  &&
                   {isDeleted: currentState?.isDeleted } ),  
 
           ...((currentState?.isGroupSelected != undefined &&
            currentState?.isGroupSelected != null)  &&
                   {isGroupSelected: currentState?.isGroupSelected } ),   
 
           ...((currentState?.selectedState && 
            currentState?.selectedState != null )  &&
                 {selectedState: currentState?.selectedState } ),
 
           ...((currentState?.selectedUserGroupId && 
            currentState?.selectedUserGroupId != null  ) &&
                 {selectedUserGroupId: currentState?.selectedUserGroupId }),
 
           ...((currentState?.startDate && 
            currentState?.startDate != null) &&
                   {startDate: currentState?.startDate } ),
 
           ...((currentState?.userEndDate && 
            currentState?.userEndDate != null) &&
                     {userEndDate: currentState?.userEndDate } ),
 
           ...((currentState?.userStartDate && 
            currentState?.userStartDate != null) &&
                       {userStartDate: currentState?.userStartDate } ),
       

          }
          // connect: [{
          //   assignedUser:
          //   currentState?.node?.assignedUserConnection?.edges?.map((assignedUs) => {
          //     return {
          //       where: {
          //         node: {
          //             referenceId: assignedUs?.node?.referenceId
          //         }
          //       },
          //       edge: {
          //         isDeleted: assignedUs?.isDeleted, 
          //         isCanceled: assignedUs?.isCanceled, 
          //         assignedDate: assignedUs?.assignedDate,
          //         hasDone:  assignedUs?.hasDone,
          //         taskId: -2
          //       },
          //       overwrite:false
          //     }
          //  }),

          //  rejectedByUser:
          //   currentState?.node?.rejectedByUserConnection?.edges?.map((rejectedUs) => {
          //     return {
          //       where: {
          //         node: {
          //             referenceId: rejectedUs?.node?.referenceId
          //         }
          //       },
          //       edge: {
          //         description: rejectedUs?.description,
          //         groupId: rejectedUs?.groupId,
          //         isDeleted: rejectedUs?.isDeleted, 
          //         isCanceled: rejectedUs?.isCanceled, 
          //         rejectedDate: rejectedUs?.rejectedDate,
          //         hasDone:  rejectedUs?.hasDone,
          //         taskId: -2
          //       }
          //       ,
          //       overwrite:false

              

          //     }
          //  }),

          //  rejectedByGroup:
          //   currentState?.node?.rejectedByGroupConnection?.edges?.map((rejectedGr) => {
          //     return {
          //       where: {
          //         node: {
          //             referenceId: rejectedGr?.node?.referenceId
          //         }
          //       },
          //       edge: {
          //         description: rejectedGr?.description,
          //         hasDone:  rejectedGr?.hasDone,
          //         isDeleted: rejectedGr?.isDeleted, 
          //         isCanceled: rejectedGr?.isCanceled, 
          //         rejectedDate: rejectedGr?.rejectedDate,
          //         taskId: -2
          //       },
          //       overwrite:false

              

          //     }
          //  }),

     


          //  approvedByUser:
          //   currentState?.node?.approvedByUserConnection?.edges?.map((approvedUs) => {
          //     return {
          //       where: {
          //         node: {
          //             referenceId: approvedUs?.node?.referenceId
          //         }
          //       },
          //       edge: {
            
          //         isDeleted: approvedUs?.isDeleted, 
          //         isCanceled: approvedUs?.isCanceled, 
          //         hasDone:  approvedUs?.hasDone,
          //         groupId: approvedUs?.groupId,
          //         taskId: -2,
          //       },
          //       overwrite:false
              

          //     }
          //  }),

          

          //  approvedByGroup:
          //  currentState?.node?.approvedByGroupConnection?.edges?.map((approvedGr) => {
          //    return {
          //      where: {
          //        node: {
          //            referenceId: approvedGr?.node?.referenceId
          //        }
          //      },
          //      edge: {
   
          //        hasDone:  approvedGr?.hasDone,
          //        isDeleted: approvedGr?.isDeleted, 
          //        isCanceled: approvedGr?.isCanceled, 
          //        taskId: -2
          //      },
          //      overwrite:false

             

          //    }
          // }),


          // }]
              
         }

      })
      
    }
   }),







     ...(taskFull[0]?.slaConnection?.edges?.length > 0 && {sla:  {
      connect: [{
       where: {
         node: {
             id: taskFull[0]?.slaConnection?.edges[0]?.node?.id
         }
       },
       edge: {
         isDeleted: false, isCanceled: false
       }

      }]
    }
   }),



   
...(taskFull[0]?.subSlaConnection?.edges?.length > 0 && {subSla:  {
    connect: 
    
    taskFull[0]?.subSlaConnection?.edges?.map((subSla) => {

      return {

        where: {
          node: {
              id: subSla?.node?.id
          }
        },
        edge: {
          ...((subSla?.isCanceled != undefined  && 
            subSla?.isCanceled != null) &&
                   {isCanceled: subSla?.isCanceled } ),    
  
           ...((subSla?.isDeleted != undefined &&
            subSla?.isDeleted != null)  &&
                   {isDeleted: subSla?.isDeleted } ),  
        
         ...((subSla?.totalTime != undefined &&
          subSla?.totalTime != null) &&
           {totalTime: subSla?.totalTime } ),

         ...((subSla?.isDone  != undefined &&
          subSla?.isDone != null)  &&
           {isDone: subSla?.isDone } ),

         ...((subSla?.subSlaStartDate && 
          subSla?.subSlaStartDate != null)
           &&  {subSlaStartDate: subSla?.subSlaStartDate } ),
  
         ...((subSla?.isContinue != undefined && 
          subSla?.isContinue != null )  &&
               {isContinue: subSla?.isContinue } ),    

         ...((subSla?.isSucces != undefined  &&
          subSla?.isSucces != null)  &&
                 {isSucces: subSla?.isSucces } ),    

        
         ...((subSla?.realTime != undefined &&
          subSla?.realTime != null)  &&
                 {realTime: subSla?.realTime } ),   

         ...((subSla?.blockStatesTime != undefined && 
          subSla?.blockStatesTime != null )  &&
               {blockStatesTime: subSla?.blockStatesTime } ),

         ...((subSla?.blockStateRealTime != undefined && 
          subSla?.blockStateRealTime != null  ) &&
               {blockStateRealTime: subSla?.blockStateRealTime }),


         ...((subSla?.subSlaEndDate && 
          subSla?.subSlaEndDate != null) &&
                   {subSlaEndDate: subSla?.subSlaEndDate } ),

         ...((subSla?.expectedEndTime && 
          subSla?.expectedEndTime != null) &&
                     {expectedEndTime: subSla?.expectedEndTime } ),
               
        ...((subSla?.isRequestedExtendTime != undefined &&
            subSla?.isRequestedExtendTime != null)  &&
                {isRequestedExtendTime: subSla?.isRequestedExtendTime } ),   
            
        }
       }
      })
     }
    }),


    ...(taskFull[0]?.subSlaOutConnection?.edges?.length > 0 && {subSlaOut:  {
      connect: 
      
      taskFull[0]?.subSlaOutConnection?.edges?.map((subSla) => {
  
        return {
  
          where: {
            node: {
                id: subSla?.node?.id
            }
          },
          edge: {
           ...((subSla?.isCanceled != undefined  && 
              subSla?.isCanceled != null) &&
                     {isCanceled: subSla?.isCanceled } ),    
    
           ...((subSla?.isDeleted != undefined &&
              subSla?.isDeleted != null)  &&
                     {isDeleted: subSla?.isDeleted } ),  
          
           ...((subSla?.isDone  != undefined &&
            subSla?.isDone != null)  &&
             {isDone: subSla?.isDone } ),
  
           ...((subSla?.subSlaStartDate && 
            subSla?.subSlaStartDate != null)
             &&  {subSlaStartDate: subSla?.subSlaStartDate } ),
  
   
           ...((subSla?.expectedEndTime && 
            subSla?.expectedEndTime != null) &&
                       {expectedEndTime: subSla?.expectedEndTime } ),
          }
         }
        })
       }
      }),

      ...(taskFull[0]?.originatedByConnection?.edges?.length > 0 && {originatedBy:  {
        connect: 
        taskFull[0]?.originatedByConnection?.edges.map((oriBy) => {
          return  {
            where: {
              node: {
               outSourceTaskId: oriBy?.node?.id?.toString()
              }
            },
            edge: {
              isDeleted: false, isCanceled: false
            },
            overwrite: true
           }
        })
      }
     }),

     ...(taskFull[0]?.originatedByInConnection?.edges?.length > 0 && {originatedByIn:  {
      connect: 
      taskFull[0]?.originatedByInConnection?.edges.map((oriByIn) => {
        return  {
          where: {
            node: {
             outSourceTaskId: oriByIn?.node?.id.toString()
            }
          },
          edge: {
            isDeleted: false, isCanceled: false
          },
          overwrite: true
         }
      })
    }
   }),
            
  }],
  // context: {
  //   taskTypeLabel: taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Fault001" ? "Fault":
  //                    taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "MaterialRequest001" ? "MaterialRequest":
  //                       taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Issue001" ? "Issue":
  //                         taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "AdditionalSupport001" ? "AdditionalSupport":
  //                            taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Support001" ? "Support":    
  //                                 taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Maintenance001" ? "Maintenance": undefined           
  // }
});

          
     let createdTaskId = createdTaskNode.outSourceTasks[0]?.id;

     const taskTypeLabel = taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Fault001" ? "Fault":
     taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "MaterialRequest001" ? "MaterialRequest":
     taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Issue001" ? "Issue":
     taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "AdditionalSupport001" ? "AdditionalSupport":
     taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Support001" ? "Support":    
     taskFull[0]?.taskTypeConnection?.edges[0]?.node?.code == "Maintenance001" ? "Maintenance": undefined;    

     const  cypher = taskTypeLabel ? `match (n:Task) where id(n) = ${createdTaskId} set n:${taskTypeLabel}` : undefined;
     cypher ? await this.neo4jService.write(cypher) : undefined;            
          
            if (taskFull[0]?.usedSparePartsConnection?.edges?.length > 0) {
               await Promise.all(taskFull[0]?.usedSparePartsConnection?.edges?.map(async (usedSpare) => {
                await Promise.all(usedSpare?.node?.spareAdderUsersForUseConnection?.edges?.map(async (user) => {
                 
                  await this.taskOGMRepository.spareModel.update({
                    where: {referenceId:usedSpare?.node?.referenceId, isCanceled:false, isDeleted:false
                       , parentOfSpareConnection: 
                       {node:{realm, isDeleted: false, isCanceled: false},edge: {isDeleted: false, isCanceled: false}}
                    },

                    connect: {
                      spareAdderUsersForUse: [{
                        where: {node: {referenceId:user?.node?.referenceId, isCanceled:false, isDeleted:false
                           , parentOfUserConnection:{
                           edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                         }
                      }
                      },
                        edge: {isCanceled:false, isDeleted:false, amount:user?.amount, hasApproved:user?.hasApproved,taskId: createdTaskId},
                        overwrite: false
                               
                      }]
                    }
                  })

                }),)
 
               }),)
             
            };

            if (taskFull[0]?.usedResourcesPartsConnection?.edges?.length > 0) {
              await Promise.all(taskFull[0]?.usedResourcesPartsConnection?.edges?.map(async (usedResource) => {
               await Promise.all(usedResource?.node?.resourcesAdderUsersForUseConnection?.edges?.map(async (user) => {
                
                 await this.taskOGMRepository.resourceModel.update({
                   where: {referenceId:usedResource?.node?.referenceId, isCanceled:false, isDeleted:false
                      , parentOfResourceConnection: 
                      {node:{realm, isDeleted: false, isCanceled: false},edge: {isDeleted: false, isCanceled: false}}
                   },

                   connect: {
                     resourcesAdderUsersForUse: [{
                       where: {node: {referenceId:user?.node?.referenceId, isCanceled:false, isDeleted:false
                          , parentOfUserConnection:{
                          edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                        }
                     }
                     },
                       edge: {isCanceled:false, isDeleted:false, amount:user?.amount, hasApproved:user?.hasApproved,taskId: createdTaskId},
                       overwrite: false
                              
                     }]
                   }
                 })

               }),)

              }),)
            
           };


     if (taskFull[0]?.requestedspareofSparesConnection?.edges?.length > 0) {
      await Promise.all(taskFull[0]?.requestedspareofSparesConnection?.edges?.map(async (requestedSpare) => {
       await Promise.all(requestedSpare?.node?.spareAdderUsersForRequestConnection?.edges?.map(async (user) => {
        
         await this.taskOGMRepository.spareModel.update({
           where: {referenceId:requestedSpare?.node?.referenceId, isCanceled:false, isDeleted:false
              , parentOfSpareConnection: 
              {node:{realm, isDeleted: false, isCanceled: false},edge: {isDeleted: false, isCanceled: false}}
           },

           connect: {
             spareAdderUsersForRequest: [{
               where: {node: {referenceId:user?.node?.referenceId, isCanceled:false, isDeleted:false
                  , parentOfUserConnection:{
                  edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                }
             }
             },
               edge: {isCanceled:false, isDeleted:false, taskId:createdTaskId},
               overwrite: false
                      
             }]
           }
         })

       }),)

      }),)
    
   };
    
   

     if (taskFull[0]?.requestedResourcesOfConnection?.edges?.length > 0) {
      await Promise.all(taskFull[0]?.requestedResourcesOfConnection?.edges?.map(async (requestedResource) => {
       await Promise.all(requestedResource?.node?.resourcesAdderUsersForRequestConnection?.edges?.map(async (user) => {
        
         await this.taskOGMRepository.resourceModel.update({
           where: {referenceId:requestedResource?.node?.referenceId, isCanceled:false, isDeleted:false
              , parentOfResourceConnection: 
              {node:{realm, isDeleted: false, isCanceled: false},edge: {isDeleted: false, isCanceled: false}}
           },

           connect: {
             resourcesAdderUsersForRequest: [{
               where: {node: {referenceId:user?.node?.referenceId, isCanceled:false, isDeleted:false
                  , parentOfUserConnection:{
                  edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
                }
             }
             },
               edge: {isCanceled:false, isDeleted:false, taskId:createdTaskId},
               overwrite: false
                      
             }]
           }
         })

       }),)

      }),)
    
   };

   if (taskFull[0]?.deliveredspareofSparesConnection?.edges?.length > 0) {
    await Promise.all(taskFull[0]?.deliveredspareofSparesConnection?.edges?.map(async (deliveredSpare) => {
     await Promise.all(deliveredSpare?.node?.spareAdderUsersForDeliverConnection?.edges?.map(async (user) => {
      
       await this.taskOGMRepository.spareModel.update({
         where: {referenceId:deliveredSpare?.node?.referenceId, isCanceled:false, isDeleted:false
            , parentOfSpareConnection: 
            {node:{realm, isDeleted: false, isCanceled: false},edge: {isDeleted: false, isCanceled: false}}
         },

         connect: {
           spareAdderUsersForDeliver: [{
             where: {node: {referenceId:user?.node?.referenceId, isCanceled:false, isDeleted:false
                , parentOfUserConnection:{
                edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
              }
           }
           },
             edge: {isCanceled:false, isDeleted:false, taskId:createdTaskId},
             overwrite: false
                    
           }]
         }
       })

     }),)

    }),)
  
 };

 if (taskFull[0]?.deliveredResourcesOfConnection?.edges?.length > 0) {
  await Promise.all(taskFull[0]?.deliveredResourcesOfConnection?.edges?.map(async (deliveredResource) => {
   await Promise.all(deliveredResource?.node?.resourcesAdderUsersForDeliverConnection?.edges?.map(async (user) => {
    
     await this.taskOGMRepository.resourceModel.update({
       where: {referenceId:deliveredResource?.node?.referenceId, isCanceled:false, isDeleted:false
          , parentOfResourceConnection: 
          {node:{realm, isDeleted: false, isCanceled: false},edge: {isDeleted: false, isCanceled: false}}
       },

       connect: {
         resourcesAdderUsersForDeliver: [{
           where: {node: {referenceId:user?.node?.referenceId, isCanceled:false, isDeleted:false
              , parentOfUserConnection:{
              edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
            }
         }
         },
           edge: {isCanceled:false, isDeleted:false, taskId:createdTaskId},
           overwrite: false
                  
         }]
       }
     })

   }),)

  }),)

};

let createdNotes = await this.taskOGMRepository.taskGeneralModel.find({
  selectionSet: `
{
   notesConnection {
      edges {
        node {
          id
        }
      }
    }     
}
  `,
 where: { id: createdTaskId, isDeleted: false, isCanceled: false } 
});

if (createdNotes?.length > 0) {

  await Promise.all( createdNotes[0]?.notesConnection?.edges?.map(async (note) => {

    
     await this.taskOGMRepository.noteModel.update({
       where: {id:note?.node?.id, isCanceled:false, isDeleted:false},

       update: {
         owner: [{
           where: {node: {isCanceled:false, isDeleted:false
              , parentOfUserConnection:{
              edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
            }
         }
         },
         update: {
          edge: {taskId:createdTaskId},
       }     
         }]
       }
     })

 

  }),)

};

let createdEfforts = await this.taskOGMRepository.taskGeneralModel.find({
  selectionSet: `
{
   effortConnection {
      edges {
        node {
          id
        }
      }
    }     
}
  `,
 where: { id: createdTaskId, isDeleted: false, isCanceled: false } 
});

if (createdEfforts?.length > 0) {

  await Promise.all( createdEfforts[0]?.effortConnection?.edges?.map(async (effort) => {

    
     await this.taskOGMRepository.effortModel.update({
       where: {id:effort?.node?.id, isCanceled:false, isDeleted:false},

       update: {
        effortOfUsers: [{
           where: {node: {isCanceled:false, isDeleted:false
              , parentOfUserConnection:{
              edge: {isDeleted: false, isCanceled: false}, node: {isDeleted: false, isCanceled: false, realm}
            }
         }
         },
         update: {
          edge: {taskId:createdTaskId},
       }     
         }]
       }
     })

 

  }),)

};

           
if (taskFull[0]?.workSpaceDefaultStateConnection?.edges?.length > 0) {
  await this.taskOGMRepository.taskGeneralModel.update({

    where: {id:createdTaskId},

    update: {
      workSpaceDefaultState: [{
        where: {node: {id: taskFull[0]?.workSpaceDefaultStateConnection?.edges[0]?.node?.id , isCanceled:false, isDeleted:false}},
        update: {
          edge:{taskId: +createdTaskId}
        }        
        
      }]
    }
  });
};

if (taskFull[0]?.taskTypeConnection?.edges?.length > 0) {
  await this.taskOGMRepository.taskGeneralModel.update({

    where: {id:createdTaskId},

    update: {

      taskType: 
     
      taskFull[0]?.taskTypeConnection?.edges?.map((type) => {
        return {
          where: {node: {id: type?.node?.id}},
          update: {
            edge:{taskId: +createdTaskId}
          }        
          
        }
      })

    }
  });
};  

if (taskFull[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0) {
  await this.taskOGMRepository.taskGeneralModel.update({
    where: {id:createdTaskId},

    update: {

      workSpaceCurrrentState: 
      taskFull[0]?.workSpaceCurrrentStateConnection?.edges?.map((currentState) => {
        return  { where: {node: {id: currentState?.node?.id }},
          update: {
            edge:{taskId: +createdTaskId},
            node: {
            
              assignedUser:[{
                ...(currentState?.node?.assignedUserConnection?.edges?.length > 0 && {  
                connect: [{
               
                  where: {node: {referenceId: currentState?.node?.assignedUserConnection?.edges[0]?.node?.referenceId}},
                  edge: {
                    isDeleted: currentState?.node?.assignedUserConnection?.edges[0]?.isDeleted, 
                    isCanceled: currentState?.node?.assignedUserConnection?.edges[0]?.isCanceled,
                    assignedDate: currentState?.node?.assignedUserConnection?.edges[0]?.assignedDate,
                    hasDone:  currentState?.node?.assignedUserConnection?.edges[0]?.hasDone,
                    taskId: +createdTaskId
                  },
                  overwrite:false
                 }]  
                })
              }],
              approvedByUser: [{
                ...(currentState?.node?.approvedByUserConnection?.edges?.length > 0 && { 
                connect: [{
                where: {node: {referenceId: currentState?.node?.approvedByUserConnection?.edges[0]?.node?.referenceId}},
                edge: {
                  isDeleted: currentState?.node?.approvedByUserConnection?.edges[0]?.isDeleted, 
                  isCanceled: currentState?.node?.approvedByUserConnection?.edges[0]?.isCanceled, 
                  hasDone:  currentState?.node?.approvedByUserConnection?.edges[0]?.hasDone,
                  groupId: currentState?.node?.approvedByUserConnection?.edges[0]?.groupId,
                  taskId: +createdTaskId,
                },
                overwrite:false
                }]
               }) 
              }],
  
              approvedByGroup: [{
                ...(currentState?.node?.approvedByGroupConnection?.edges?.length > 0 && { 
                connect: [{
                where: {node: {referenceId: currentState?.node?.approvedByGroupConnection?.edges[0]?.node?.referenceId}},
                edge: { 
                  hasDone:  currentState?.node?.approvedByGroupConnection?.edges[0]?.hasDone,
                  isDeleted: currentState?.node?.approvedByGroupConnection?.edges[0]?.isDeleted, 
                  isCanceled: currentState?.node?.approvedByGroupConnection?.edges[0]?.isCanceled, 
                  taskId: +createdTaskId
                },
                overwrite:false
               }] 
               }) 
              }],
              
               rejectedByUser: 
                [{
                  ...(currentState?.node?.rejectedByUserConnection?.edges?.length > 0 && { 
                  connect: [{ 
                
                  where: {node: {referenceId: currentState?.node?.rejectedByUserConnection?.edges[0]?.node?.referenceId}},
                  edge: {
                  description: currentState?.node?.rejectedByUserConnection?.edges[0]?.description,
                  groupId: currentState?.node?.rejectedByUserConnection?.edges[0]?.groupId,
                  isDeleted: currentState?.node?.rejectedByUserConnection?.edges[0]?.isDeleted, 
                  isCanceled: currentState?.node?.rejectedByUserConnection?.edges[0]?.isCanceled, 
                  rejectedDate: currentState?.node?.rejectedByUserConnection?.edges[0]?.rejectedDate,
                  hasDone:  currentState?.node?.rejectedByUserConnection?.edges[0]?.hasDone,
                  taskId: +createdTaskId
                },
                overwrite:false
              }]
               })
              }],
           
  
              rejectedByGroup: [{
                ...(currentState?.node?.rejectedByGroupConnection?.edges?.length > 0 && { 
                connect: [{ 
                 
                where: {node: {referenceId: currentState?.node?.rejectedByGroupConnection?.edges[0]?.node?.referenceId}},
                edge: {
                  description: currentState?.node?.rejectedByGroupConnection?.edges[0]?.description,
                  hasDone:  currentState?.node?.rejectedByGroupConnection?.edges[0]?.hasDone,
                  isDeleted: currentState?.node?.rejectedByGroupConnection?.edges[0]?.isDeleted, 
                  isCanceled: currentState?.node?.rejectedByGroupConnection?.edges[0]?.isCanceled, 
                  rejectedDate: currentState?.node?.rejectedByGroupConnection?.edges[0]?.rejectedDate,
                  askId: +createdTaskId
                },
                overwrite:false
             
             }]
            })
            }]
          }
        }}
        }
       )
      }
     })
    }

 
      return taskFull[0];

    } catch (e) {
      throw e;
    }
  }

  // async handleUserLogin(username:String) {
  //     try {
          
  //         const userUrl = await this.configService.get('USER_URL');
  //         let password;
  //         if (username=='workorderuser') {
  //           password = await this.configService.get("WORKORDER_USER_PASS");
  //         }
  //         else {
  //           password = await this.configService.get(username+'_pass');
  //         }
          
  //         const loginResponse = await this.taskOGMRepository.httpService.post(
  //           userUrl+'/login',
  //           {
  //             username,
  //             password,
  //           },
  //           {}
  //         );
  //         return loginResponse.access_token;
  //     } catch (e) {
  //       throw e;
  //     }
  //   }


  async handleUserLogin(username:String) {
      try {
        let storedToken; 
        if (username=='workorderuser') {
          storedToken = await this.cacheManager.get('KC_TOKEN');
        }
        else {
          storedToken = await this.cacheManager.get(`KC_TOKEN_${username}`);
        }
         
        if (!storedToken) {
          const userUrl = await this.configService.get('USER_URL');
          let password;
          if (username=='workorderuser') {
            password = await this.configService.get("WORKORDER_USER_PASS");
          }
          else {
            password = await this.configService.get(username+'_pass');
          }
          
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
          if (username=='workorderuser') {
            await this.cacheManager.set('KC_TOKEN', tokenType + ' ' + token, 1000 * 60);
            await this.cacheManager.set('KC_USER_ID', userId, 1000 * 60);
            await this.cacheManager.set('KC_USER_LANGUAGE', 'en', 1000 * 60);
          }
          else {
            await this.cacheManager.set(`KC_TOKEN_${username}`, tokenType + ' ' + token, 1000 * 60);
            await this.cacheManager.set(`KC_USER_ID_${username}`, userId, 1000 * 60);
            await this.cacheManager.set(`KC_USER_LANGUAGE_${username}`, 'en', 1000 * 60);
          }
          
         
          return token
          
        }
        return storedToken
      } catch (e) {
        throw e;
      }
    }  

  async   getTasksAndStateHistories(header, taskId: string) {
    try{
      const {language} = header;
      const currentStattes = [];
      const task =  await this.taskOGMRepository.getTasksAndStateHistories(header, taskId);
      if (!task || task.length == 0) {
        console.log("Task Bulunamadı");
        throw new HttpException("Task Bulunamadı", HttpStatus.NOT_FOUND);
      }
      else {

        task?.[0]?.requestedMaterialsConnection?.edges?.map((requestedMaterial) => {
          requestedMaterial?.node?.requestedspareofSparesConnection?.edges?.map((spr) => {
            currentStattes.push({
              state: {state: "RequestedSpare"},
              phase: {phase: "RequestedSpare"},
              date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(requestedMaterial?.node?.createdAt)},
              user: {user: requestedMaterial?.node?.requestedByConnection?.edges?.[0]?.node?.referenceId},
              spare: {spare: spr?.node?.referenceId},
              amount: {amount: spr?.amount}
            });
          })
        });

        task?.[0]?.requestedMaterialsConnection?.edges?.map((requestedMaterial) => {
          requestedMaterial?.node?.requestedResourcesOfConnection?.edges?.map((rsr) => {
            currentStattes.push({
              state: {state: "RequestedResource"},
              phase: {phase: "RequestedResource"},
              date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(requestedMaterial?.node?.createdAt)},
              user: {user: requestedMaterial?.node?.requestedByConnection?.edges?.[0]?.node?.referenceId},
              resource: {resource: rsr?.node?.referenceId},
              amount: {amount: rsr?.amount}
            });
          })
        });

        task?.[0]?.requestedspareofSparesConnection?.edges?.map((requestedSpare) => {
          currentStattes.push({
            state: {state: "RequestedSpareForMaterialRequest"},
            phase: {phase: "RequestedSpareForMaterialRequest"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(requestedSpare?.node?.createdAt)},
            user: {user: task?.[0]?.requestedByConnection?.edges?.[0]?.node?.referenceId},
            spare: {spare: requestedSpare?.node?.referenceId},
            amount: {amount: requestedSpare?.amount}
          });
        });

        task?.[0]?.requestedResourcesOfConnection?.edges?.map((requestedResource) => {
          currentStattes.push({
            state: {state: "RequestedResourceForMaterialRequest"},
            phase: {phase: "RequestedResourceForMaterialRequest"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(requestedResource?.node?.createdAt)},
            user: {user: task?.[0]?.requestedByConnection?.edges?.[0]?.node?.referenceId},
            resource: {resource: requestedResource?.node?.referenceId},
            amount: {amount: requestedResource?.amount}
          });
        });

        task?.[0]?.usedSparePartsConnection?.edges?.map((usedSpare) => {
          usedSpare?.node?.spareAdderUsersForUseConnection?.edges?.map((user) => {
            user?.node?.usedMaterialsConnection?.edges?.map((usedMaterial) => {
              usedMaterial?.node?.parentOfSpareConnection?.edges?.map((spr) => {
                  currentStattes.push({
                    language: {language},
                    state: {state: "UsedSpare"},
                    phase: {phase: "UsedSpare"},
                    date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(usedMaterial?.node?.usedDate)},
                    user: {user: user?.node?.referenceId},
                    spare: {spare: usedSpare?.node?.referenceId},
                    amount: {amount: usedMaterial?.node?.amount}
                  });
              })
            })
          })
        });

        task?.[0]?.usedResourcesPartsConnection?.edges?.map((usedResource) => {
          usedResource?.node?.resourcesAdderUsersForUseConnection?.edges?.map((user) => {
            user?.node?.usedMaterialsConnection?.edges?.map((usedMaterial) => {
              usedMaterial?.node?.parentOfResourceConnection?.edges?.map((rsr) => {
                if (rsr?.node?.referenceId == usedResource?.node?.referenceId) {

                  currentStattes.push({
                    language: {language},
                    state: {state: "UsedResource"},
                    phase: {phase: "UsedResource"},
                    date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(usedMaterial?.node?.usedDate)},
                    user: {user: user?.node?.referenceId},
                    resource: {resource: usedResource?.node?.referenceId},
                    amount: {amount: usedMaterial?.node?.amount}
                  });
 
                }
              })
            })
          })
        })
        
        task?.[0]?.documentsConnection?.edges?.map((doc) => {
          currentStattes.push({
            state: {state: "Document"},
            phase: {phase: "Document"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(doc?.node?.createdAt)},
            user: {user: doc?.node?.userConnection?.edges?.[0]?.node?.referenceId},
            url: {url: doc?.node?.url},
          });
          if(doc?.node?.deletedByConnection?.edges?.length > 0) {
            currentStattes.push({
              state: {state: "DocumentDeleted"},
              phase: {phase: "DocumentDeleted"},
              date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(doc?.node?.deletedByConnection?.edges?.[0]?.createdAt)},
              user: {user: doc?.node?.deletedByConnection?.edges?.[0]?.node?.referenceId},
              url: {url: doc?.node?.url},
            });
          }
        });

        task?.[0]?.imagesConnection?.edges?.map((img) => {
          currentStattes.push({
            state: {state: "Image"},
            phase: {phase: "Image"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(img?.node?.createdAt)},
            user: {user: img?.node?.userConnection?.edges?.[0]?.node?.referenceId},
            url: {url: img?.node?.url},
          });
        });


        task?.[0]?.issueRequestTypeConnection?.edges?.map((issueReq) => {
          currentStattes.push({
            state: {state: "IssueRequestTypeAdded"},
            phase: {phase: "IssueRequestTypeAdded"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(issueReq?.createdAt)},
            user: {user: issueReq?.node?.addedByToTaskConnection?.edges?.[0]?.node?.referenceId},
            url: {url: issueReq?.node?.addedByToTaskConnection?.edges?.[0]?.node?.url},
            name: {name: issueReq?.node?.name},
          });
        });



        task?.[0]?.effortConnection?.edges?.map((effort) => {
          currentStattes.push({
            state: {state: "EffortEntery"},
            phase: {phase: "Effort"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(effort?.node?.createdAt)},
            user: {user: effort?.node?.effortOfUsersConnection?.edges?.[0]?.node?.referenceId},
            startDate: {startDate: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(effort?.node?.startDate)},
            endDate: {endDate: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(effort?.node?.endDate)},
          });
          if(effort?.node?.deletedByConnection?.edges?.length > 0) {
            currentStattes.push({
              state: {state: "EffortDeleted"},
              phase: {phase: "EffortDeleted"},
              date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(effort?.node?.deletedByConnection?.edges?.[0]?.createdAt)},
              user: {user: effort?.node?.deletedByConnection?.edges?.[0]?.node?.referenceId},
              startDate: {startDate: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(effort?.node?.startDate)},
              endDate: {endDate: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(effort?.node?.endDate)},
            });
          }
        });

        task?.[0]?.notesConnection?.edges?.map((note) => {
          currentStattes.push({
            state: {state: "NoteEntery"},
            phase: {phase: "Note"},
            date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(note?.node?.noteDate)},
            startDate: {startDate: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(note?.node?.noteDate)}, 
            user: {user: note?.node?.ownerConnection?.edges?.[0]?.node?.referenceId},
          });
          if(note?.node?.deletedByConnection?.edges?.length > 0) {
            currentStattes.push({
              state: {state: "NoteDeleted"},
              phase: {phase: "NoteDeleted"},
              date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(note?.node?.deletedByConnection?.edges?.[0]?.createdAt)},
              startDate: {startDate: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(note?.node?.deletedByConnection?.edges?.[0]?.createdAt)}, 
              user: {user: note?.node?.deletedByConnection?.edges?.[0]?.node?.referenceId},
            });
          }
        });
        
        let index = 0;
        let arr = task?.[0]?.workSpaceCurrrentStateConnection?.edges 

        // task?.[0]?.workSpaceCurrrentStateConnection?.edges?.map((currentState, index, arr) => {
         for (let currentState of arr) {
          if (
            (currentState?.node?.isSubSlaTimeExtentionState === false ||
              currentState?.node?.isSubSlaTimeExtentionState === undefined ||
              currentState?.node?.isSubSlaTimeExtentionState === null) &&
            (index == 0 ||
              arr[index - 1]?.node?.isSubSlaTimeExtentionState === false ||
              arr[index - 1]?.node?.isSubSlaTimeExtentionState === undefined ||
              arr[index - 1]?.node?.isSubSlaTimeExtentionState === null)
          ) {

            
            currentStattes.push({
              state: { state: currentState?.node?.name },
              startDate: currentState?.startDate,
              phase: { phase: 'State Changed' },
              date: {
                date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.startDate),
              },
              previousState: {previousState: currentState?.node?.statesTaskNextStateConnection?.edges?.[0]?.node?.name},
              user: currentState?.node?.statesTaskNextStateConnection?.edges?.[0]?.node?.
                assignedUserConnection?.edges?.[0]?.node?.referenceId ? {user: currentState?.node?.statesTaskNextStateConnection?.edges?.[0]?.node?.
                assignedUserConnection?.edges?.[0]?.node?.referenceId }:
                currentState?.node?.statesTaskNextStateConnection?.edges?.[0]?.node?.approvedByUserConnection?.edges?.[0]?.node?.referenceId ? 
                currentState?.node?.statesTaskNextStateConnection?.edges?.[0]?.node?.approvedByUserConnection?.edges?.[0]?.node?.referenceId: undefined
            });
          }

        if (currentState?.node?.willAssignToUserGroupsConnection?.edges?.length > 0) {
          currentStattes.push({
            state: {state: currentState?.node?.name},
            startDate:currentState?.startDate,
            phase: {phase: currentState?.node?.isDefault ? "New" : "Our"},
            date:  {date: currentState?.node?.isDefault ? 
                convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(task?.[0]?.createdAt):
                convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.startDate)},
            user: {user: task?.[0]?.createdByConnection?.edges?.[0]?.node?.referenceId},
            userRequester: {userRequester: task?.[0]?.requestedByConnection?.edges?.[0]?.node?.referenceId},
            ...(currentState?.selectedUserGroupId && {userGroup: {userGroup: currentState?.selectedUserGroupId} }),
            couldBeUserGroups:currentState?.node?.willAssignToUserGroupsConnection?.edges?.map((userGr) => {
              return {couldBeUserGroup: userGr?.node?.name}
             })
          });

        if (currentState?.hasAssignedToUser) {
          let loopCompleted = false;
          currentStattes.push({
            state: {state: currentState?.node?.name},
            startDate:currentState?.startDate,
            phase:{phase: "Assigned"},
            date: {date:  convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.userStartDate)},

            userGroup: currentState?.node?.willAssignToUserGroupsConnection?.edges?.map((userGr) => {
              for (let usr in userGr?.node?.hasMemberUsersConnection?.edges) {
                if (!loopCompleted && userGr?.node?.hasMemberUsersConnection?.edges[usr]?.node?.referenceId == currentState?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId) {
                  loopCompleted = true;
                  return {userGroup: userGr?.node?.name} 
                }
              }
            }).filter((item) => {
              return item != undefined
            }),

            user: {user: currentState?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId},
            couldBeUserGroups:currentState?.node?.willAssignToUserGroupsConnection?.edges?.map((userGr) => {
              return {couldBeUserGroup: userGr?.node?.name}
             })
          });
         }

        if (currentState?.hasDone) {
            let loopCompleted = false;
            currentStattes.push({
              state: {state: currentState?.node?.name},
              startDate:currentState?.startDate,
              date:  {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.userEndDate ?? currentState?.endDate)},
              phase:{phase: "  UserCompletedTaskState"},

              userGroup: currentState?.node?.willAssignToUserGroupsConnection?.edges?.map((userGr) => {
                for (let usr in userGr?.node?.hasMemberUsersConnection?.edges) {
                  if (!loopCompleted && userGr?.node?.hasMemberUsersConnection?.edges[usr]?.node?.referenceId == currentState?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId) {
                    loopCompleted = true;
                    return {userGroup: userGr?.node?.name} 
                  }
                }
              }).filter((item) => {
                return item != undefined
              }),

              user: {user: currentState?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId},
              couldBeUserGroups:currentState?.node?.willAssignToUserGroupsConnection?.edges?.map((userGr) => {
                return {couldBeUserGroup: userGr?.node?.name}
               })
             });
            }
         }
        

        if (currentState?.hasDone) {
          if (currentState?.hasApproved != undefined ) {
                  currentStattes.push({
                    state: {state: currentState?.node?.name},
                    startDate:currentState?.startDate,
                    phase: {phase: "WaitingForApprove"},
                    date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.userEndDate)},
                    couldBeApproverGroups: currentState?.node?.willApproveByUserGroupsConnection?.edges?.map((approverGr) => {
                    return {couldBeApproverGroup: approverGr?.node?.name}
                  })
               });
              if (currentState?.node?.approvedByUserConnection?.edges?.length > 0) {
               for (let apprUser of currentState?.node?.approvedByUserConnection?.edges) {
                currentStattes.push({
                  state: {state: currentState?.node?.name},
                  startDate:currentState?.startDate,
                  phase: {phase: "StillWaitingForApprove"},
                  date: {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(apprUser?.approvedDate)},
                  approvedUser: [{approvedUser: apprUser?.node?.referenceId}]
              });
             }
            }    
        
            if (currentState?.hasApproved) {
              if (!currentState?.hasRejected) {
                //imzalama bitti
                  currentStattes.push({
                  state: {state: currentState?.node?.name},
                  startDate:currentState?.startDate,
                  phase: {phase: "Approved"},
                  date:  {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.endDate)},
                })
              }
              else {
               // reddedildi
               currentStattes.push({
                state: {state: currentState?.node?.name},
                startDate:currentState?.startDate,
                date:  {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.rejectedDate ?? currentState?.endDate)},
                phase: {phase: "Rejected"},
      
                 rejectedUser: currentState?.node?.rejectedByUserConnection?.edges?.map((apprUs) => {
                      return {rejectedUser: apprUs?.node?.referenceId}
                  }).filter((item) => {
                    return item != undefined
                }),
              })

              }
            } 
           }
          }
          else {
            //state imzasızdı ve sona erdi
            let loopCompleted = false;
            currentStattes.push({
              state: {state: currentState?.node?.name, isFinalState: currentState?.node?.isFinalState},
              startDate:currentState?.startDate,
              phase:{phase: "Ended"},
              date:  {date: convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(currentState?.endDate)},
              userGroup:  currentState?.node?.willAssignToUserGroupsConnection?.edges?.map((userGr) => {
                for (let usr in userGr?.node?.hasMemberUsersConnection?.edges) {
                  if (!loopCompleted && userGr?.node?.hasMemberUsersConnection?.edges[usr]?.node?.referenceId == currentState?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId) {
                    loopCompleted = true;
                    return {userGroup: userGr?.node?.name} 
                  }
                }
              }).filter((item) => {
                return item != undefined
              }),
              user: {user: currentState?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId}
            });

          }
        }
            
       }
      

      const makeUniqueByCompositeKey = (arr) => {
        const seen = new Map();
      
        return arr.reduce((unique, item) => {
          // Extract composite key components safely
          const dateValue = Array.isArray(item.date) ? item.date[0]?.date : item.date?.date;
          const stateValue = item.state?.state;
          const phaseValue = item.phase?.phase;
      
          const key = `${dateValue}|${stateValue}|${phaseValue}`;
      
          if (!seen.has(key)) {
            seen.set(key, true);
            unique.push(item);
          }
      
          return unique;
        }, []);
      };
     
      // const uniqueItems = makeUniqueByCompositeKey(currentStattes);
      const uniqueItems = currentStattes;

        const sorted = uniqueItems.sort((a, b) => {
          // Normalize date fields (in case it's an array)
          const aDate = Array.isArray(a.date) ? a.date[0]?.date : a.date?.date;
          const bDate = Array.isArray(b.date) ? b.date[0]?.date : b.date?.date;

          const aTime = new Date(aDate || 0).getTime();
          const bTime = new Date(bDate || 0).getTime();

          if (aTime !== bTime) {
            return aTime - bTime;
          }

          // Fallback to startDate
          const aStart = new Date(a.startDate || 0).getTime();
          const bStart = new Date(b.startDate || 0).getTime();

          if (aStart !== bStart) {
            return aStart - bStart;
          }

          //"State Changed" ve "Our" tarihler aynı ise "State Changed" önce gelsin
          const aPhase = a.phase?.phase || "";
          const bPhase = b.phase?.phase || "";
          if (
            aStart === bStart &&
            ((aPhase === "State Changed" && bPhase === "Our") ||
              (aPhase === "Our" && bPhase === "State Changed"))
          ) {
            return aPhase === "State Changed" ? -1 : 1;
          }

          //"New" ve "Assigned" tarihler aynı ise "New" önce gelsin
          if (
            aStart === bStart &&
            ((aPhase === "New" && bPhase === "Assigned") ||
              (aPhase === "Assigned" && bPhase === "New"))
          ) {
            return aPhase === "New" ? -1 : 1;
          }


          if (
            aTime === bTime &&
            ((aPhase === "WaitingForApprove" && bPhase === "StillWaitingForApprove") ||
              (aPhase === "StillWaitingForApprove" && bPhase === "WaitingForApprove"))
          ) {
            return aPhase === "WaitingForApprove" ? -1 : 1;
          }

          if (
            aTime === bTime &&
            ((aPhase === "StillWaitingForApprove" && bPhase === "Approved") ||
              (aPhase === "Approved" && bPhase === "StillWaitingForApprove"))
          ) {
            return aPhase === "StillWaitingForApprove" ? -1 : 1;
          }

           if (
            aTime === bTime &&
            ((aPhase === "StillWaitingForApprove" && bPhase === "Rejected") ||
              (aPhase === "Rejected" && bPhase === "StillWaitingForApprove"))
          ) {
            return aPhase === "StillWaitingForApprove" ? -1 : 1;
          }

          // Fallback to phase
          return aPhase.localeCompare(bPhase);
        });

      return sorted;
   }
    catch (error) {
      console.log("Get Task History Error (service): ")
      throw error;
    }
  }  
  
  
    async handleUserLoginNew() {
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

   async updateAppointmentBaseIssue(params: ChangeJobInput, header) {
      try {
        const {jobId, processType, date: appointmentDate , taskCode, callId, processSource} = params;
     
        const job = await this.createTaskQueue.getJob(jobId);
       
        if (processType == ProcessTypeEnum.DELETE) {
          if (job) {
            await  job.remove();
             const params =  {identifier: "",
             identifier_target: callId,
             identifier_target_target: taskCode, 
             label:[],
             processType: ProcessTypeEnum.DELETE,
             processSource: processSource
            }


           await this.callService.setJobIdToAppointmentTask(params, header) 

           // Send notification for task update via socket
           try {
             const notificationPayload = {
               task: {
                 id: null,
                 taskCode: taskCode,
                 description: 'Appointment deleted',
                 updatedAt: new Date().toISOString(),
               },
             };

             await sendTaskNotification(
               this.kafkaService,
               NotificationTopic.TASK_UPDATED,
               [],
               'task_updated',
               notificationPayload,
             );
           } catch (notificationError) {
             this.logger.error('Failed to send task update notification:', notificationError);
           }

          }
        } 
        else if (processType == ProcessTypeEnum.CHANGE_DATE) {


          if (job) {
            const data = job.data;
            await job.remove(); // Eski job'ı sil

             
           if (appointmentDate) {
              let delay;
              const a =convertDateTimeToOtherTimeZone(appointmentDate, "UTC", "UTC")
              const b = await this.neo4jService.getLocalDateTime(a);
              const appointmentDate1 = b.toStandardDate()
              const apointmentTime = +appointmentDate1.getTime();
              const currentD = getCurrentTimeForTimeZone('UTC');
              const currentDate = await this.neo4jService.getLocalDateTime(currentD);
              const currentDateToDate = currentDate.toStandardDate();
              const currentTime = currentDateToDate.getTime();
   
              delay = +apointmentTime - +currentTime;
              delay = delay > 0 ? delay: 1000;
              const job1 = await this.createTaskQueue.add(data, { delay}); // Yeni delay (ms cinsinden)
              const params =  {identifier: job1?.id?.toString(),
             identifier_target: callId,
             identifier_target_target: taskCode, 
             label:[],
             processType: ProcessTypeEnum.CHANGE_DATE,
             date: appointmentDate,
             processSource: processSource
            }


           await this.callService.setJobIdToAppointmentTask(params, header) 

           // Send notification for task update via socket
           try {
             const notificationPayload = {
               task: {
                 id: null,
                 taskCode: taskCode,
                 description: 'Appointment date changed',
                 updatedAt: new Date().toISOString(),
                 appointmentDate: appointmentDate,
               },
             };

             await sendTaskNotification(
               this.kafkaService,
               NotificationTopic.TASK_UPDATED,
               [],
               'task_updated',
               notificationPayload,
             );
           } catch (notificationError) {
             this.logger.error('Failed to send task update notification:', notificationError);
           }
           }
          }
        } 
        else if (processType == ProcessTypeEnum.IMMEDIATELY) {
            const data = job.data;
            await job.remove(); // Eski job'ı sil
            const job1 = await this.createTaskQueue.add(data, { delay: 1000 }); // Yeni delay (ms cinsinden)
            const currentD = getCurrentTimeForTimeZone('UTC');
              const params =  {identifier: job1?.id?.toString(),
             identifier_target: callId,
             identifier_target_target: taskCode, 
             label:[],
             processType: ProcessTypeEnum.IMMEDIATELY,
             date: currentD,
             processSource: processSource
            }


           await this.callService.setJobIdToAppointmentTask(params, header) 

           // Send notification for task update via socket
           try {
             const notificationPayload = {
               task: {
                 id: null,
                 taskCode: taskCode,
                 description: 'Appointment set to immediate',
                 updatedAt: new Date().toISOString(),
               },
             };

             await sendTaskNotification(
               this.kafkaService,
               NotificationTopic.TASK_UPDATED,
               [],
               'task_updated',
               notificationPayload,
             );
           } catch (notificationError) {
             this.logger.error('Failed to send task update notification:', notificationError);
           }
        }
      }
      catch(error) {
        throw error
      }
   }


  public async getTaskNotificationFields(taskId: number | string, language: string = "tr", header?: any) {
    try {
      const taskGeneralResponse = await this.taskOGMRepository.taskGeneralModel.find({
        where: { id: Number(taskId), isDeleted: false, isCanceled: false },
        options: { limit: 1 },
        selectionSet: `
        {
          id
          taskNo
          taskCode
          description
          rootCauseDescription
          appointmentDate
          createdAt
          requestedBy {
            name
          }
          taskType(where: {
            language: "${language}"  
          }){
            name
          }
          rootCause(where: {
            language: "${language}"  
          }){
            name
            description
          }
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
          issueRequestTypeConnection(where: {
            edge: {
              isDeleted: false,
              isCanceled: false
            },
            node: {
              isDeleted: false,
              isCanceled: false,
              language: "${language}"
            }
          }) {
            edges {
              node {
                code
              }
            }
          }
          workSpaceCurrrentStateConnection(where: {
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
                name
              }
            }
          }
        }
        `
      })

      if(!taskGeneralResponse.length){
        throw new Error('Task not found');
      }

      const task = taskGeneralResponse[0]

      const taskType = task?.taskType?.[0]
      const rootCause = task?.rootCause?.[0]
      
      // Get current state
      const currentState = task?.workSpaceCurrrentStateConnection?.edges?.[0]?.node;
      const taskState = currentState?.name || "";

      // Get SLA details
      let slaTime = [];
      let categoryProtocolCode = "";
      let performanceParameter = "";
      
      const slaId = task?.slaConnection?.edges?.[0]?.node?.id;
      if (slaId && header) {
        try {
          const slaDetail = await this.slaService.getSlaDetail(header, slaId.toString());
          if (slaDetail && typeof slaDetail === 'object' && 'timeList' in slaDetail) {
            slaTime = slaDetail.timeList || [];
            categoryProtocolCode = slaDetail.categoryProtocolCode || "";
            performanceParameter = slaDetail.performanceParameter || "";
          }
        } catch (slaError) {
          this.logger.warn(`Failed to get SLA details for task ${taskId}:`, slaError);
        }
      }

      // Get request type hierarchy
      let requestType = [];
      const issueRequestTypeCode = task?.issueRequestTypeConnection?.edges?.[0]?.node?.code;
      if (issueRequestTypeCode && header) {
        try {
          requestType = await this.classificationService.getParentsOfAClassification(
            header,
            issueRequestTypeCode,
            "IssueRequestType"
          ) || [];
        } catch (classificationError) {
          this.logger.warn(`Failed to get request type classification for task ${taskId}:`, classificationError);
        }
      }

      const rootCauseDescription = task?.rootCauseDescription ?? rootCause?.description ?? '';

      const taskNotificationPayload: TaskNotificationPayload = {
        task_code: task?.taskCode ?? '',
        requested_date: task?.createdAt ? moment(task?.createdAt).utc().format('DD.MM.YYYY HH:mm:ss') : '',
        requested_by: task?.requestedBy?.name ?? '',
        task_description: task?.description ?? '',
        appointment_date: task?.appointmentDate ? moment(task?.appointmentDate).utc().format('DD.MM.YYYY HH:mm:ss') : '',
        task_category: taskType?.name ?? '',
        root_cause: rootCause?.name ?? '',
        root_cause_description: rootCauseDescription,
        correction_period: slaTime.find((item: any) => item.FXPP)?.FXPP || "", // FXPP
        response_period: slaTime.find((item: any) => item.RSPP)?.RSPP || "", // RSPP
        task_state: taskState,
        completed_by: "",
        completed_date: "",
        task_category_protocol: categoryProtocolCode || "",
        performance_parameter: performanceParameter || "",
      }

      return taskNotificationPayload;
    } catch (error) {
      this.logger.error(error)
      return null
    }
  }

  public async cancelIssue(data:any, header) {
    return await this.taskOGMRepository.cancelIssue(data, header)
  }

  /**
   * Dispatches task related notifications based on DMN rules defined on the workspace.
   *
   * The method:
   * - Loads task details and associated SLA / classification data
   * - Builds a `TaskNotificationPayload`
   * - Evaluates DMN notification rules for the task's workflow & state
   * - Sends notifications over Kafka for each matched rule
   *
   * @param params.taskId - Numeric id of the task to send notifications for
   * @param params.topic - `NotificationTopic` that describes why this notification is sent
   * @param params.language - Language used when reading localized task fields (default: `"tr"`)
   * @param params.header - Header object forwarded to dependent services (SLA, classification, etc.)
   *
   * @returns Array of notification descriptors that were attempted to be sent.
   *          In case of an error, an empty array is returned and the error is logged.
   *
   * @example
   * // Fire-and-forget usage, do not wait for the promise to resolve
   * taskOgmService.dispatchTaskNotifications({
   *   taskId: 123,
   *   topic: NotificationTopic.TASK_CREATED,
   *   language: "tr",
   *   header,
   * }).catch(error => {
   *   console.error('Failed to dispatch task notifications:', error);
   * });
   */
  public async dispatchTaskNotifications(
    {
      taskId,
      language = "tr",
      topic,
      header,
    }: {
      taskId: string | number,
      topic: NotificationTopic,
      language?: string,
      header?: any
    }
  ) {
    try {
      const taskDetailResult = await this.taskOGMRepository.taskGeneralModel.find({
        where: { id: Number(taskId), isDeleted: false, isCanceled: false },
        options: { limit: 1 },
        selectionSet: `
          {
            id
            taskNo
            taskCode
            description
            rootCauseDescription
            appointmentDate
            createdAt
            requestedBy {
              name
            }
            createdByConnection {
              edges {
                node {
                  id
                  referenceId
                  name
                }
              }
            }
            requestedByConnection {
              edges {
                node {
                  id
                  name
                  referenceId
                }
              }
            }
            taskType(where: { language: "${language}" }) {
              name
            }
            rootCause(where: { language: "${language}" }) {
              name
              description
            }
            slaConnection(
              where: {
                edge: { isDeleted: false, isCanceled: false }
                node: { isDeleted: false, isCanceled: false }
              }
            ) {
              edges {
                node {
                  id
                }
              }
            }
            issueRequestTypeConnection(
              where: {
                edge: { isDeleted: false, isCanceled: false }
                node: { isDeleted: false, isCanceled: false, language: "${language}" }
              }
            ) {
              edges {
                node {
                  code
                  key
                  id
                  name

                }
              }
            }
            workSpaceCurrrentStateConnection(
              where: {
                edge: { isDeleted: false, isCanceled: false }
                node: { isDeleted: false, isCanceled: false }
              }
            ) {
              edges {
                hasApproved
                selectedUserGroupId
                node {
                  id
                  name
                  assignedUserConnection(where: {edge: {taskId: ${Number(taskId)}, isDeleted: false }}) {
                    edges {
                      node {
                        referenceId
                      }
                    }
                  }
                  willApproveByUserGroupsConnection(where: {node:{isDeleted:false,isCanceled:false},
                    edge:{isDeleted:false,isCanceled:false}}) {
                      edges {
                       node {
                         id
                        hasMemberUsersConnection(where: {node:{isDeleted:false,isCanceled:false},
                          edge:{isDeleted:false,isCanceled:false}}) {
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
              }
            }
            workSpaceConnection {
              edges {
                node {
                  hasMemberUsersConnection {
                    edges {
                      node {
                        referenceId
                      }
                    }
                  }
                  DMN2Connection(
                    where: {
                      node: { name: "DMN_WO_GenericV6" }
                      edge: { isDeleted: false }
                    }
                  ) {
                    edges {
                      node {
                        name
                        rules
                      }
                    }
                  }
                }
              }
            }
            workSpaceDependedOn {
                id
            }
          }
        `
      })

      if (!taskDetailResult?.length) {
        throw new Error('Task not found');
      }

      const actingUserId = header?.user?.id ?? null

      const notifications: Array<{
        ruleId: string,
        recipientIds: Array<string>,
        channel: NotificationChannel,
        templateId: string,
        payload: TaskNotificationPayload
        workflowId: number,
        title?: string
        body?: string
      }> = [];

      const taskDetail = taskDetailResult[0];

      const createdByUser = taskDetail?.createdByConnection?.edges?.[0]?.node || null;
      const requestedByUser = taskDetail?.requestedByConnection?.edges?.[0]?.node || null;
      
      // Get assigned group ID from the current state connection edge
      const selectedUserGroupId = taskDetail?.workSpaceCurrrentStateConnection?.edges?.[0]?.selectedUserGroupId;
      
      // Initialize taskGroupUsers - will be populated from parallel service calls
      let taskGroupUsers = [];

      const assignedUser = taskDetail?.workSpaceCurrrentStateConnection?.edges[0]?.node?.assignedUserConnection?.edges?.[0]?.node || null;
      // Extract task notification fields similar to getTaskNotificationFields
      const taskType = taskDetail?.taskType?.[0];
      const rootCause = taskDetail?.rootCause?.[0];

      const currentState = taskDetail?.workSpaceCurrrentStateConnection?.edges?.[0]?.node;
      const taskState = currentState?.name || "";
      const taskStateId = currentState?.id || "";
      const workflowId = taskDetail?.workSpaceDependedOn[0]?.id || "";

      // Parallelize external service calls for better performance
      const slaId = taskDetail?.slaConnection?.edges?.[0]?.node?.id;
      const issueRequestTypeCode = taskDetail?.issueRequestTypeConnection?.edges?.[0]?.node?.code;
      
      const [groupMembersResult, slaDetailResult, requestTypeResult] = await Promise.allSettled([
        selectedUserGroupId && header 
          ? this.getUserGroupMemberIds(selectedUserGroupId)
          : Promise.resolve([]),
        slaId && header 
          ? this.slaService.getSlaDetail(header, slaId.toString())
          : Promise.resolve(null),
        issueRequestTypeCode && header 
          ? this.classificationService.getParentsOfAClassification(header, issueRequestTypeCode, "IssueRequestType")
          : Promise.resolve([])
      ]);

      // Handle group members result
      if (groupMembersResult.status === 'fulfilled') {
        taskGroupUsers = groupMembersResult.value || [];
      } else {
        this.logger.warn(`Failed to get group members for group ${selectedUserGroupId}:`, groupMembersResult.reason);
      }

      // Handle SLA details result
      let slaTime = [];
      let categoryProtocolCode = "";
      let performanceParameter = "";
      
      if (slaDetailResult.status === 'fulfilled' && slaDetailResult.value) {
        const slaDetail = slaDetailResult.value;
        if (typeof slaDetail === 'object' && 'timeList' in slaDetail) {
          slaTime = slaDetail.timeList || [];
          categoryProtocolCode = slaDetail.categoryProtocolCode || "";
          performanceParameter = slaDetail.performanceParameter || "";
        }
      } else if (slaDetailResult.status === 'rejected') {
        this.logger.warn(`Failed to get SLA details for task ${taskId}:`, slaDetailResult.reason);
      }

      // Handle request type result
      let requestType = [];
      if (requestTypeResult.status === 'fulfilled') {
        requestType = requestTypeResult.value || [];
      } else if (requestTypeResult.status === 'rejected') {
        this.logger.warn(`Failed to get request type classification for task ${taskId}:`, requestTypeResult.reason);
      }

      const rootCauseDescription = taskDetail?.rootCauseDescription ?? rootCause?.description ?? '';

      const taskNotificationPayload: TaskNotificationPayload = {
        task_code: taskDetail?.taskCode ?? '',
        requested_date: taskDetail?.createdAt ? moment(taskDetail?.createdAt).utc().format('DD.MM.YYYY HH:mm:ss') : '',
        requested_by: taskDetail?.requestedBy?.name ?? '',
        task_description: taskDetail?.description ?? '',
        appointment_date: taskDetail?.appointmentDate ? moment(taskDetail?.appointmentDate).utc().format('DD.MM.YYYY HH:mm:ss') : '',
        task_category: taskDetail?.issueRequestTypeConnection?.edges?.[0]?.node?.name || "",  //taskType?.name ?? '',
        root_cause: rootCause?.name ?? '',
        root_cause_description: rootCauseDescription,
        correction_period: slaTime.find((item: any) => item.FXPP)?.FXPP || "",
        response_period: slaTime.find((item: any) => item.RSPP)?.RSPP || "",
        task_state: taskState,
        completed_by: "",
        completed_date: "",
        task_category_protocol: categoryProtocolCode || "",
        performance_parameter: performanceParameter || "",
      }

      const dmnRulesString = taskDetail?.workSpaceConnection?.edges?.[0]?.node?.DMN2Connection?.edges?.[0]?.node?.rules;
      const dmnRules = dmnRulesString ? JSON.parse(dmnRulesString) : [];

      type OperatorValue = "*" | "="

      type Rule = {
        operator: OperatorValue,
        value: unknown,
      }

      for (const rule of dmnRules) {
        const ruleId = rule?.id;
        const workflow: Rule = rule?.workflow;
        const state: Rule = rule?.state;
        const notificationChannel: Rule = rule?.notificationChannel;
        const notificationValue: Rule = rule?.notificationValue; // template id
        const notificationUserType: Rule = rule?.notificationUserType;
        // const result: Rule = rule?.result;
        const ruleStateId = rule?.state?.value ?? ""

        const recipientIds = new Set<string>();

        if (topic === NotificationTopic.TASK_CREATED) {
          recipientIds.add(requestedByUser?.referenceId);
          notifications.push({
            ruleId,
            recipientIds: Array.from(recipientIds),
            channel: notificationChannel.value as NotificationChannel,
            templateId: notificationValue.value as string,
            payload: taskNotificationPayload,
            workflowId: Number(workflowId),
            title: `Yeni talep oluşturuldu`,
            body: `${taskNotificationPayload?.task_code} - ${taskNotificationPayload?.task_category}`
          })
          continue
        }

        if (topic === NotificationTopic.TASK_ASSIGNED_TO_GROUP) {
          taskGroupUsers?.forEach((item: any) => {
            recipientIds.add(item as string);
          });
          notifications.push({
            ruleId,
            recipientIds: Array.from(recipientIds),
            channel: notificationChannel.value as NotificationChannel,
            templateId: notificationValue.value as string,
            payload: taskNotificationPayload,
            workflowId: Number(workflowId),
            title: `${taskNotificationPayload?.task_code} Talep grubunuza atanmıştır.`,
            body: `${taskNotificationPayload?.task_category}`
          })
          continue
        }

        if (topic === NotificationTopic.TASK_ASSIGNED_TO_USER) {
          recipientIds.add(assignedUser?.referenceId);
          notifications.push({
            ruleId,
            recipientIds: Array.from(recipientIds),
            channel: notificationChannel.value as NotificationChannel,
            templateId: notificationValue.value as string,
            payload: taskNotificationPayload,
            workflowId: Number(workflowId),
            title: `${taskNotificationPayload?.task_code} Talep üzerinize atanmıştır.`,
            body: `Grubunuza yeni iş atanmıştır. - ${taskNotificationPayload?.task_category}`
          })
          continue
        }

        if (topic === NotificationTopic.TASK_NOTE_ADDED) {
          taskGroupUsers?.forEach((item: any) => {
            recipientIds.add(item as string);
          });
          recipientIds.add(assignedUser?.referenceId);

          notifications.push({
            ruleId,
            recipientIds: Array.from(recipientIds),
            channel: notificationChannel.value as NotificationChannel,
            templateId: notificationValue.value as string,
            payload: taskNotificationPayload,
            workflowId: Number(workflowId),
            title: `${taskNotificationPayload?.task_code} Talebe not eklenmiştir.`,
            body: `Not: ${taskNotificationPayload?.task_category}`
          })
          continue
        }

        if (workflow.operator === "=" && workflow.value !== workflowId) {
          continue
        }

        if (topic === NotificationTopic.TASK_STATE_CHANGED && state.operator === "=" && ruleStateId != taskStateId) {
          continue
        }

        switch (notificationUserType.value) {
          case NotificationUserType.REQESTED_BY:
            recipientIds.add(requestedByUser?.referenceId);
            break
          case NotificationUserType.ASSIGNED_APPROVE_GROUP:
            currentState?.willApproveByUserGroupsConnection?.edges?.forEach((group: any) => {
              group?.node?.hasMemberUsersConnection?.edges?.forEach((user: any) => {
                recipientIds.add(user?.node?.referenceId);
              });
            });
            break
          case NotificationUserType.ASSIGNED_GROUP:
            taskGroupUsers?.forEach((item: any) => {
              recipientIds.add(item as string);
            });
            break
          case NotificationUserType.ASSIGNED_USER:
            recipientIds.add(assignedUser?.referenceId);
            break
          case NotificationUserType.CREATED_BY:
            recipientIds.add(createdByUser?.referenceId);
            break
        }
        
        notifications.push({
          ruleId,
          recipientIds: Array.from(recipientIds),
          channel: notificationChannel.value as NotificationChannel,
          templateId: notificationValue.value as string,
          payload: taskNotificationPayload,
          workflowId: Number(workflowId),
        })
      }

      // Deduplicate notifications: for each channel, each recipient should get only 1 notification
      // Map: (recipientId, channel) -> notification
      const recipientChannelMap = new Map<string, typeof notifications[0]>();
      
      for (const notification of notifications) {
        for (const recipientId of notification.recipientIds) {
          const key = `${recipientId}|${notification.channel}`;
          
          // Only keep the first notification for each (recipient, channel) pair
          if (!recipientChannelMap.has(key)) {
            recipientChannelMap.set(key, notification);
          }
        }
      }
      
      // Group notifications by (channel, templateId, workflowId) and merge recipients
      type GroupedNotification = {
        ruleId: string | number;
        recipientIds: Set<string>;
        channel: NotificationChannel;
        templateId: string;
        payload: TaskNotificationPayload;
        workflowId: number;
        title?: string;
        body?: string;
      };
      
      const groupedNotificationsMap = new Map<string, GroupedNotification>();
      
      for (const [recipientChannelKey, notification] of recipientChannelMap.entries()) {
        const [recipientId] = recipientChannelKey.split('|');
        
        // Exclude notification if acting user and recipient are the same
        if (actingUserId && recipientId === actingUserId) {
          continue;
        }
        
        const groupKey = `${notification.channel}|${notification.templateId}|${notification.workflowId}`;
        
        if (!groupedNotificationsMap.has(groupKey)) {
          groupedNotificationsMap.set(groupKey, {
            ruleId: notification.ruleId,
            recipientIds: new Set([recipientId]),
            channel: notification.channel,
            templateId: notification.templateId,
            payload: notification.payload,
            workflowId: notification.workflowId,
            title: notification.title,
            body: notification.body,
          });
        } else {
          groupedNotificationsMap.get(groupKey)!.recipientIds.add(recipientId);
        }
      }
      
      // Convert back to array format
      const deduplicatedNotifications = Array.from(groupedNotificationsMap.values()).map(notif => ({
        ruleId: notif.ruleId,
        recipientIds: Array.from(notif.recipientIds),
        channel: notif.channel,
        templateId: notif.templateId,
        payload: notif.payload,
        workflowId: notif.workflowId,
        title: notif.title,
        body: notif.body,
      }));

      await Promise.allSettled(deduplicatedNotifications.map((notification) => {
        sendTaskNotification(
          this.kafkaService,
          topic,
          notification.recipientIds,
          notification.templateId,
          {
            title: notification.title,
            body: notification.body,
            task: {
              id: taskDetail.id,
              taskCode: taskDetail.taskCode,
              channel: notification.channel,
              ...notification.payload,
            }
          }
        );
      }))

      return deduplicatedNotifications
    } catch (error) {
      this.logger.error(error)
      return []
    }
  }


  public async handleFacilityStructureVirtualTaskParentLifecycle(structureId: string, header: any) {
    try {
      const parents = await this.getRequestedSpaceParents(header, structureId);

      if (parents.length > 0) {
        await this.updateFacilityStructure(structureId, parents);
      }
      this.logger.verbose('Facility structure virtual task parent lifecycle handled successfully');
    } catch (error) {
      this.logger.error('Failed to handle facility structure virtual task parent lifecycle:', error);
      throw error;
    }
  }

  public async getRequestedSpaceParents(header: any, structureId: string): Promise<Array<{
    id: number,
    level: 1 | 2 | 3 | 4 | 5,
    name: string,
    label: 'Root' | 'FacilityStructure' | 'Building' | 'Block' | 'Floor' | 'Space'
    key: string
  }>> {
    try {
      const facilityBaseUrl = this.configService.get<string>('FACILITY_URL');
      const requestPath = '/structures/tree/parents/' + structureId;

      const requestUrl = facilityBaseUrl + requestPath;

      const response = await this.httpService.get(requestUrl, header);

      return response;
    } catch (error) {
      this.logger.error('Failed to get requested space parents:', error);
      throw error;
    }
  }

  public async updateFacilityStructure(referenceId: string, parents: Awaited<ReturnType<typeof this.getRequestedSpaceParents>>) {
    const updateableFacilityStructureVirtualTask: Partial<FacilityStructureVirtualTaskUpdateInput> = {}

    for (const parent of parents) {
      const parentId = String(parent.id);
      switch (parent.label) {
        case 'Root':
          updateableFacilityStructureVirtualTask.referenceRootId = parentId;
          break
        case 'FacilityStructure':
          updateableFacilityStructureVirtualTask.referenceStructureId = parentId;
          break
        case 'Building':
          updateableFacilityStructureVirtualTask.referenceBuildingId = parentId;
          break
        case 'Block':
          updateableFacilityStructureVirtualTask.referenceBlockId = parentId;
          break
        case 'Floor':
          updateableFacilityStructureVirtualTask.referenceFloorId = parentId;
          break
        case 'Space':
          updateableFacilityStructureVirtualTask.referenceSpaceId = parentId;
          break
        default:
          this.logger.warn(`Invalid parent label: ${parent.label}`);
          continue
      }
    }


    if (Object.keys(updateableFacilityStructureVirtualTask).length > 0) {
      await this.taskOGMRepository.facilityStructureVirtualTaskModel.update({
        where: {
          referenceId
        },
        update: {
          ...updateableFacilityStructureVirtualTask
        }
      })
    }
  }

  async changeUserGroupOfTask(header, params:IdentifierLabelDto) {
    return await this.taskOGMRepository.changeUserGroupOfTask(header, params);
  }

  private async getUserGroupMemberIds (groupId: number) {
    const memberIds = new Set<string>();

    try {
      const dbQueryResult = await this.neo4jService.read(`
        MATCH (ug:UserGroup)
        -[r:HAS_MEMBER]
        -(u:User)
      WHERE id(ug) = $groupId
      RETURN u.referenceId, u.name
      `,
      {
        groupId: this.neo4jService.int(groupId),
      } 
      )

      if (dbQueryResult?.records?.length > 0) {
        dbQueryResult.records.forEach((record) => {
          memberIds.add(record.get('u.referenceId'));
        });
      }

      return Array.from(memberIds);
    } catch (error) {
      this.logger.error('Failed to get user group member ids:', error);
      return Array.from(memberIds);
    }
  }

  async userVirtualNodeControlAndCreate(relOutInput: IdentifierLabelDto, header) {

    return await this.taskOGMRepository.userVirtualNodeControlAndCreate(relOutInput, header);
  }
}