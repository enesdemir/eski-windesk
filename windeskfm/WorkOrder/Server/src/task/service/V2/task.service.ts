/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { Task } from '../../entities/task.entity';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import {
  IdentifierLabelVariableNameValueDto,
} from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { TaskMobileInterface } from 'src/common/interface/task.mobile.interface';
import { Neo4jService} from '@signumtte/sgnm-neo4j/dist';
import { OrganizationService } from 'src/organization/create-subtree/organization.service';
import * as moment from 'moment';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { ClassificationService } from 'src/classification/classification.service';
import { TaskRepositoryV2} from '../../repositories/V2/task.repository';
import { FileUploadDto, FileUploadWithLinksDto } from '../../dto/create-task.dto';
import { sendTaskNotification } from 'src/common/notification/notification.send.func';
import { NotificationTopic } from 'src/common/const/notification.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { TaskOGMService } from '../V1/task.ogm.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ConfigService } from '@nestjs/config';
import { TaskOGMRepository } from 'src/task/repositories/V1/task.ogm.repository';


/**
 * Task Service
 */
@Injectable()
export class TaskServiceV2 {
  private readonly logger = new Logger(TaskServiceV2.name);

  /**
   * Get taskRepository instance from BaseInterfaceRepository
   * @param {TaskInterfaceV2} TaskInterfaceV2
   */
  constructor(
    //@Inject("TASK_V2")
    private readonly taskRepository: TaskRepositoryV2,
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,

    @Inject(RepositoryEnums.TASK_OGM)
    private readonly taskOGMRepository: TaskOGMRepository,


    private readonly taskOgmService: TaskOGMService,

    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  

  ) {

  }
  async update(data: IdentifierLabelVariableNameValueDto[] | any, header) {
    const result = await this.taskRepository.update(data, header);

    // Send notification for task update via socket
    try {
      const taskId = data?.[0]?.identifier ? parseInt(data[0].identifier) : 0;
      const notificationPayload = {
        task: {
          id: taskId,
          taskCode: '',
          description: 'Task updated',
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

    return result;
  }

  async addNodeToTask(data: IdentifierLabelVariableNameValueDto[], header) {
    const response =  await this.taskRepository.addNodeToTask(data, header);  
    
    return response;
  }

  async addNodeToSubTask(data, header) {
    const response = await this.taskRepository.addNodeToSubTask(data, header);

    return response;
  }


async updateStatu(idLabel: IdentifierLabelDto, header) {

  ///////////////////// BU KISIM FARKLI KULLANICI ÜZERİNDEKİ TASKIN BAŞKA KULLANICI ile state değiştirmesi için (tamamlanmadı) ///////////

  //  const task = await this.taskRepository.taskGeneralModel.find({
  //    where: {id:+idLabel?.identifier, isCanceled:false, isDeleted:false},
  //    selectionSet:`{
  //      workSpaceCurrrentStateConnection(where: {node:{isDeleted:false,
  //         isCanceled:false}, edge:{isDeleted:false, isCanceled:false, hasAssignedToUser:true, hasDone:false}} ) {

  //            edges {
  //               node {
  //                 assignedUserConnection(where: {node:{isDeleted:false,
  //         isCanceled:false, referenceId:${hdr?.user?.id}}, edge:{isDeleted:false, isCanceled:false, taskId:${+idLabel?.identifier}}} )
  //               }
  //            }

  //      }
  //    }`
  //  });
  //  let header;
  //  if (task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.assignedUserConnection?.edges?.length == 0) {
  //           await this.taskOgmService.handleUserLogin('systemuser2')

  //     const authToken = await this.cacheManager.get(`KC_TOKEN_systemuser2`);
  //     const authUserId = await this.cacheManager.get('KC_USER_ID_systemuser2');
  //     const language = await this.cacheManager.get('KC_USER_LANGUAGE_systemuser2');
  //     const realm = await this.configService.get('KEYCLOAK_REALM');
     
  //       header = {
  //         authorization: authToken,
  //         user: { id: authUserId },
  //         language: language,
  //         realm,
  //     };


  //  }
  //  else {
  //    header = hdr
  //  }   
  //assignUser  updateSt
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
 
    const result = await this.taskRepository.updateStatu(idLabel, header) ;
    // Send notification for task status update via socket
    try {
      const taskId = idLabel?.identifier ? parseInt(idLabel.identifier) : 0;
      const notificationPayload = {
        task: {
          id: taskId,
          taskCode: '',
          description: 'Task status updated',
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
      this.logger.error('Failed to send task status update notification:', notificationError);
    }

    return result;
  }


  async assignUserToTaskState(idLabels: IdentifierLabelDto, header) {
    const result = await this.taskRepository.assignUserToTaskState(idLabels, header);

    // Send notification for task assignment via socket
    try {
      const taskId = idLabels?.identifier ? parseInt(idLabels.identifier) : 0;
      const notificationPayload = {
        task: {
          id: taskId,
          taskCode: '',
          description: 'Task assigned',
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

      this.taskOgmService.dispatchTaskNotifications({
        taskId: taskId,
        topic: NotificationTopic.TASK_ASSIGNED_TO_USER,
        language: "tr",
        header,
      }).catch(error => {
        this.logger.error('Failed to dispatch task assignment notification:', error);
      });
    } catch (notificationError) {
      this.logger.error('Failed to send task assignment notification:', notificationError);
    }

    return result;
  }
  
  async addFiles(taskId: string, taskKey: string, files: FileUploadDto, header) {
    return await this.taskRepository.addFiles(taskId, taskKey, files, header);
  }

  async addFilesWithLinks(taskId: string, taskKey: string, data: FileUploadWithLinksDto, header) {
    return await this.taskRepository.addFilesWithLinks(taskId, taskKey, data, header);
  }

  async getWorkSpaceByTaskId(header, taskId) {
    try {
      
      return await  this.taskRepository.getWorkSpaceByTaskId(header, taskId);

    } catch (e) {
      throw e;
    }
  }

  async getStringToLocalDateTimeAsUTC(label, dateProperty) {
    try {

      const result = await this.neo4jService.findByLabelAndFilters(
        [label],
        {},
        []
      )
      let alreadyLocalDateTimeCount = 0;
      let utcDateTimeAsStringCount = 0;
      let localDateAsStringCount = 0;
      let utcDateTimeAsStringWithoutTimeZoneCount = 0;
     
     await Promise.all( result.map(async (record) => {
        if (typeof(record.get('n').properties[dateProperty]) === "string" && record.get('n').properties[dateProperty].toString().includes("+")) {
          const localDateAsString = moment
          .tz(record.get('n').properties[dateProperty], "UTC")
          .toISOString(true)
          .slice(0, -6);

          const localDateAsLocalDateTime = await this.neo4jService.getLocalDateTime(localDateAsString);
          
          console.log("+++++++++++++++ ",record.get('n').identity.low,record.get('n').properties[dateProperty],localDateAsString, localDateAsLocalDateTime)
          localDateAsStringCount++;
        }
        else if (typeof(record.get('n').properties[dateProperty]) === "string" && record.get('n').properties[dateProperty].toString().includes("z")) {
          const localDateAsString = moment
          .tz(record.get('n').properties[dateProperty], "UTC")
          .toISOString(true)
          .slice(0, -1);
          const localDateAsLocalDateTime = await this.neo4jService.getLocalDateTime(localDateAsString); 

          console.log("zzzzzzzzzzzzzzz ",record.get('n').identity.low,record.get('n').properties[dateProperty],localDateAsString, localDateAsLocalDateTime)
          utcDateTimeAsStringCount++;
        }
        else if (typeof(record.get('n').properties[dateProperty]) === "string" ) {
          const localDateAsString = moment
          .tz(record.get('n').properties[dateProperty], "UTC")
          .toISOString(true)
          .slice(0, -6);
          const localDateAsLocalDateTime = await this.neo4jService.getLocalDateTime(localDateAsString); 
        
          console.log("kkkkkkkkkkkkkk ",record.get('n').identity.low,record.get('n').properties[dateProperty],localDateAsString, localDateAsLocalDateTime)
          utcDateTimeAsStringWithoutTimeZoneCount++;
        }
         else {
           console.log("************** ",record.get('n').properties[dateProperty]);
           alreadyLocalDateTimeCount++;
         }
      }),);
      console.log("result -------------------------------------> ", result.length);
      console.log("alreadyLocalDateTimeCount -------------------------------------> ", alreadyLocalDateTimeCount);
      console.log("utcDateTimeAsStringCount -------------------------------------> ", utcDateTimeAsStringCount);
      console.log("localDateAsStringCount -------------------------------------> ", localDateAsStringCount);
      console.log("utcDateTimeAsStringWithoutTimeZoneCount -------------------------------------> ", utcDateTimeAsStringWithoutTimeZoneCount);
      
    } catch (e) {
      throw e;
    }
  }
  async setStringToLocalDateTimeAsUTC(label, dateProperty) {
    try {
      
      // const cypher = `MATCH (n:${label})  RETURN n`;
      // const result = await this.neo4jService.read(cypher);
      const result = await this.neo4jService.findByLabelAndFilters(
        [label],
        {},
        []
      )
      let alreadyLocalDateTimeCount = 0;
      let utcDateTimeAsStringCount = 0;
      let localDateAsStringCount = 0;
      let utcDateTimeAsStringWithoutTimeZoneCount = 0;
     
     await Promise.all( result.map(async (record) => {
        if (typeof(record.get('n').properties[dateProperty]) === "string" && record.get('n').properties[dateProperty].toString().includes("+")) {
          const localDateAsString = moment
          .tz(record.get('n').properties[dateProperty], "UTC")
          .toISOString(true)
          .slice(0, -6);

          const localDateAsLocalDateTime = await this.neo4jService.getLocalDateTime(localDateAsString);
          
          // const cypherUpdate = `MATCH (n:${label}) where id(n)=${record.get('n').identity.low} set n.${[dateProperty]}=${localDateAsLocalDateTime}`;
          //  await this.neo4jService.write(cypherUpdate);
           if (record?.get('n')?.identity?.low) {
            await this.neo4jService.updateByIdAndFilter(
            record?.get('n')?.identity?.low,
            [label],
            {},
            [],
            {[dateProperty]: localDateAsLocalDateTime}

           )
           }


          console.log("+++++++++++++++ ",record.get('n').identity.low,record.get('n').properties[dateProperty],localDateAsString, localDateAsLocalDateTime)
          localDateAsStringCount++;
        }
        else if (typeof(record.get('n').properties[dateProperty]) === "string" && record.get('n').properties[dateProperty].toString().includes("z")) {
          const localDateAsString = moment
          .tz(record.get('n').properties[dateProperty], "UTC")
          .toISOString(true)
          .slice(0, -1);
          const localDateAsLocalDateTime = await this.neo4jService.getLocalDateTime(localDateAsString); 

          // const cypherUpdate = `MATCH (n:${label}) where id(n)=${record.get('n').identity.low} set n.${[dateProperty]}=${localDateAsLocalDateTime}`;
          // await this.neo4jService.write(cypherUpdate);
          if (record?.get('n')?.identity?.low) {
           await this.neo4jService.updateByIdAndFilter(
           record?.get('n')?.identity?.low,
            [label],
            {},
            [],
            {[dateProperty]: localDateAsLocalDateTime}

           )
          }



          console.log("zzzzzzzzzzzzzzz ",record.get('n').identity.low,record.get('n').properties[dateProperty],localDateAsString, localDateAsLocalDateTime)
          utcDateTimeAsStringCount++;
        }
        else if (typeof(record.get('n').properties[dateProperty]) === "string" ) {
          const localDateAsString = moment
          .tz(record.get('n').properties[dateProperty], "UTC")
          .toISOString(true)
          .slice(0, -6);
          const localDateAsLocalDateTime = await this.neo4jService.getLocalDateTime(localDateAsString); 

          //     const cypherUpdate = `MATCH (n:${label}) where id(n)=${record.get('n').identity.low} set n.${[dateProperty]}=${localDateAsLocalDateTime}`;
          //  await this.neo4jService.write(cypherUpdate);
           if (record?.get('n')?.identity?.low) {
           await this.neo4jService.updateByIdAndFilter(
            record?.get('n')?.identity?.low,
            [label],
            {},
            [],
            {[dateProperty]: localDateAsLocalDateTime},

           )
           }


          console.log("kkkkkkkkkkkkkk ",record.get('n').identity.low,record.get('n').properties[dateProperty],localDateAsString, localDateAsLocalDateTime)
          utcDateTimeAsStringWithoutTimeZoneCount++;
        }
         else {
           console.log("************** ",record.get('n').properties[dateProperty]);
           alreadyLocalDateTimeCount++;
         }
      }),);
      console.log("result -------------------------------------> ", result.length);
      console.log("alreadyLocalDateTimeCount -------------------------------------> ", alreadyLocalDateTimeCount);
      console.log("utcDateTimeAsStringCount -------------------------------------> ", utcDateTimeAsStringCount);
      console.log("localDateAsStringCount -------------------------------------> ", localDateAsStringCount);
      console.log("utcDateTimeAsStringWithoutTimeZoneCount -------------------------------------> ", utcDateTimeAsStringWithoutTimeZoneCount);
      
    } catch (e) {
      throw e;
    }
  }

  async reCalculateSla(header, taskId: string, newSlaId?: string) {
    if (newSlaId) {
       return await this.taskRepository.reCalculateSla(header, taskId, newSlaId);
    }
     return await this.taskRepository.reCalculateSla(header, taskId);
  }
  

  async finishedTaskSlaCalculation(header, taskId: string) {
    return this.taskRepository.finishedTaskSlaCalculation(header, taskId);
  }

  async assignOtherUserTaskStateOnADifferentUserByAGroupUser(idLabels: IdentifierLabelDto, header) {
    return  await this.taskRepository.assignOtherUserTaskStateOnADifferentUserByAGroupUser(idLabels, header)
  }

  async sendStateToGroup(taskIdStateId, header) {
    return await this.taskRepository.sendStateToGroup(taskIdStateId, header);
  }

  async checkGroupList(header,taskId, stId) {
    return await this.taskRepository.checkGroupList(header,taskId, stId);
  }
}
