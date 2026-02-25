import { Injectable, Inject, Logger, forwardRef, HttpException, HttpStatus } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from '@signumtte/sgnm-neo4j';

import * as moment from 'moment';

import { v4 as uuidv4 } from 'uuid';

import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { WorkFlowService } from 'src/workflow/services/workflow.service';

import { I18nService } from 'nestjs-i18n';

import { TaskModelClass } from '../../model/task.model';
import { OgmService } from 'src/ogm/ogm.service';
import { BaseVirtualNodeEntity, BaseVirtualNodeEntityOgm, Task } from '../../entities/task.entity';
import { TaskOGMInterface } from 'src/common/interface/task.ogm.interface';
import {
  ContainerInput,
  CreateTaskRelationsOutInput,
  LocalDateTime,
  RelOutInput,
  TaskPropsInput,
} from 'src/graphql/gql-types';
import { FaciliyStructureHistorySchema } from 'src/kiramenKatibin/entities/facilitystructure.history.entity';
import { convertDateTimeToOtherTimeZone, getCurrentTimeForTimeZone, getTimeZoneOffset } from 'src/common/func/common.func';
import { DateTime } from 'luxon';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { InjectQueue } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { Queue } from 'bull';
import { IdDto, IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { start } from 'repl';
import { RedisService } from 'src/redis/service/redis.service';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { NotificationTopic } from 'src/common/const/notification.enum';
import { url } from 'inspector';
import { isCancel } from 'axios';


function generateUuid() {
  return uuidv4();
}

@Injectable()
export class TaskOGMRepository extends TaskModelClass implements TaskOGMInterface<Task> {
  private readonly logger = new Logger(TaskOGMService.name);
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly workFlowService: WorkFlowService,
    private readonly i18n: I18nService,
    private readonly configService: ConfigService,
    public readonly httpService: HttpRequestHandler,
    private readonly redisService: RedisService,
    public readonly configservice: ConfigService,

    @Inject(forwardRef(() => TaskOGMService))
    public readonly taskOgmService: TaskOGMService,
  
    @InjectQueue(Queues.SLA_ESCALATION)
    private readonly slaEscalationQueue: Queue,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  mobileNotificationLogger = new Logger('Mobile Notification');





  async slaProcesses(header, taskId, stateId, inputStartDate?, inputEndDate?) {
    try {

      let currentSubSl = null;

      const taskSubSlaContinue = await this.taskGeneralModel.find({
        selectionSet: `
      {
        subSlaConnection(where: {edge: {isDeleted:false, isCanceled:false, isDone:false, isContinue: true}, node: {isDeleted:false, isCanceled:false}}) {
          edges {
            node {
             id
            }
          }   
        }
      }  
      `,
        where: { id: +taskId, isDeleted: false, isCanceled: false },
      });
      if (taskSubSlaContinue?.[0]?.subSlaConnection?.edges?.length > 0) {
        currentSubSl = taskSubSlaContinue?.[0]?.subSlaConnection?.edges[0]?.node?.id;
      } else {
        const taskSubSlaNotStarted = await this.taskGeneralModel.find({
          selectionSet: `
      {
    
         subSlaConnection (where: {edge:{isDeleted:false, isCanceled:false, isDone:false, isContinue: false}, node:{isDeleted:false, isCanceled:false}} ) {
            edges {
             node {
              id
              name
              startStateConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}}) {
                edges {
                  node {
                   id
                   name
                  }
                }
                
               }
              endStateConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}}) {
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
          where: { id: +taskId, isDeleted: false, isCanceled: false },
        });

        if (taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges?.length > 0) {
          for (let st in taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges) {
            if (+taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges[st]?.node?.startStateConnection?.edges?.[0]?.node?.id == +stateId) {
              currentSubSl = taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges[st]?.node?.id;
            }
          }
        }
      }
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      const task = await this.taskGeneralModel.find({
        selectionSet: `
       {
        slaConnection(where: {node: {isActive: true, isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}} ) {
          edges {
                  node {
                   id
                   name
                  }
                }
          } 
        } 
       `,
        where: { id: +taskId, isDeleted: false, isCanceled: false },
      });
      if (!task?.[0]?.slaConnection || task?.[0]?.slaConnection?.edges?.length == 0) {
          return null
      }

      const isBlock = await this.workFlowService.isBlockedState(header, stateId, task[0]?.slaConnection?.edges?.[0]?.node?.id);

      const currentStateRel = await this.taskGeneralModel.find({
        selectionSet: `
      {
      id
      name
      timeZone

      subSlaConnection(where: 
        {edge: {isDeleted:false, isCanceled:false}, node: {isDeleted:false, isCanceled:false, id: ${+currentSubSl}}})
        
         {
       
         edges {
            node {
            id
          endStateConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}})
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



      workSpaceConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false}}) {
        edges {
          node {
            timezone
          }
        }
        }
      workSpaceCurrrentStateConnection(where: {   
        edge: {
        isDeleted:false, isCanceled:false,
        hasDone: true,
        hasAssignedToUser: true,
        readedForExtendedTimeReCalculate: false

      },
      node: {
        isDeleted:false, isCanceled:false,
        id: ${stateId}
      }
    }, 
         
    sort: [
                {
            
                  edge: {
                    startDate: DESC
                  }
                }
               ]
              ) {
        edges {
          node {
            name
          }
          startDate
          endDate
          readedForExtendedTimeReCalculate
          key
        }
      }
    }
      `,
        where: { id: +taskId },
      });
   
      if (inputStartDate && inputEndDate) {
        
        currentStateRel?.[0].workSpaceCurrrentStateConnection?.edges.sort((a, b) =>  +moment.tz(a.startDate, 'UTC') - +moment.tz(b.startDate, 'UTC'));



        let count = 0;
        let rel;
        for (let i in currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges) {
          if (currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[i]?.readedForExtendedTimeReCalculate) {
            count++;
          }
        }
        if(count % 2 == 0) {
          if (currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[count]) {
           rel =  currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[count];
            for (let i in currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges) {
              if (rel?.key !=  currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[i]?.key) {
                delete  currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[i];
              }
            }
         
          }
        console.log("The number is even.");
        }
        else {
            if (currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[count]) {
             rel =  currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[count];
            for (let i in currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges) {
              if (rel?.key !=  currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[i]?.key) {
                delete  currentStateRel?.[0]?.workSpaceCurrrentStateConnection?.edges[i];
              }
            }
            
          }

            console.log("The number is odd.");
        }


      }


      const timeZone = 
      currentStateRel[0]?.timeZone ? currentStateRel[0]?.timeZone : 'Turkey';

      if (currentStateRel[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0) {
        console.log(stateId)
        let totaltimeDuration =
          +moment.tz(currentStateRel[0]?.workSpaceCurrrentStateConnection?.edges[0]?.endDate, 'UTC') -
          +moment.tz(currentStateRel[0]?.workSpaceCurrrentStateConnection?.edges[0]?.startDate, 'UTC');

        let blockStatesTimeDuration = 0;
        let realBlockStateDuration = 0;
        if (totaltimeDuration > 0) {
          totaltimeDuration = totaltimeDuration / 1000;
          if (isBlock) {
            blockStatesTimeDuration = totaltimeDuration;

            let startDate = new Date(
              moment
                .tz(currentStateRel[0]?.workSpaceCurrrentStateConnection?.edges[0]?.startDate, 'UTC')
                .tz(timeZone, false)
                .toISOString(true)
                .slice(0, -6),
            );
            let endDate = new Date(
              moment
                .tz(currentStateRel[0]?.workSpaceCurrrentStateConnection?.edges[0]?.endDate, 'UTC')
                .tz(timeZone, false)
                .toISOString(true)
                .slice(0, -6),
            );

            realBlockStateDuration = await this.getRealTime(header, taskId, currentSubSl, startDate, endDate, stateId); // time zone lu date time gitiyor
          }

          const subSlaLastValues = await this.taskGeneralModel.find({
            selectionSet: `
          {
            subSlaConnection(where: { edge: {isDeleted:false, isCanceled:false}, node: {isDeleted:false, isCanceled:false, id: ${+currentSubSl}}}) {
              edges {
                totalTime
                expectedEndTime
                blockStatesTime
                extendTime
                blockStateRealTime
              }
            }
          }
          `,
            where: { id: +taskId, isDeleted: false, isCanceled: false },
          });

          let oldDate = subSlaLastValues[0]?.subSlaConnection?.edges[0]?.expectedEndTime;
          let newDate = subSlaLastValues[0]?.subSlaConnection?.edges[0]?.expectedEndTime;

          if (isBlock) {  

            let oldDate1 = +moment.tz(oldDate, 'UTC');


            oldDate1 = oldDate1 + blockStatesTimeDuration * 1000;

            newDate = await this.neo4jService.getLocalDateTime(
              moment
                .tz(oldDate1, 'UTC') // set offset to UTC
                .toISOString(true)
                .slice(0, -6),
            ); // remove offset to save as localDateTime
          }
           if ( (!inputStartDate || !inputEndDate) ||
                (inputStartDate && inputEndDate && +stateId !=  +currentStateRel?.[0]?.subSlaConnection?.edges?.[0]?.node?.endStateConnection?.edges?.[0]?.node?.id
                  )
                   ) {
            const subSlaRelUpdate = await this.taskGeneralModel.update({
              where: {
                id: +taskId,
              },
              update: {
              updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),   
              subSla: [
                {
                  update: {
                    edge: {
                      blockStatesTime_ADD: blockStatesTimeDuration,
                      totalTime_ADD: totaltimeDuration,
                      blockStateRealTime_ADD: realBlockStateDuration,
                      expectedEndTime: newDate,
                    },
                  },
                  where: {
                    node: {
                      isDeleted: false,
                      isCanceled: false,
                      id: +currentSubSl,
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },
                },
              ],
              subSlaOut: [
                {
                  update: {
                    edge: { expectedEndTime: newDate },
                  },
                  where: {
                    node: {
                      isDeleted: false,
                      isCanceled: false,
                      id: +currentSubSl,
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },
                },
              ],
            },
          });
              }
          
   
      const stateRelationInfo = await this.taskGeneralModel.find({
        selectionSet: `
        {
        subSlaConnection(where: 
        {edge: {isDeleted:false, isCanceled:false}, node: {isDeleted:false, isCanceled:false, id: ${+currentSubSl}}
        })
        
         {
       
         edges {
            node {
          endStateConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}})
           {
             edges {
               node {
                id
               }
             }  
           }

          startStateConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}})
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

     workSpaceCurrrentStateConnection(where: {   
        edge: {
        isDeleted:false, isCanceled:false,
        hasDone: true,
        hasAssignedToUser: true,
        readedForExtendedTimeReCalculate: false

      },
      node: {
        isDeleted:false, isCanceled:false,
        id: ${stateId}
      }
    }, 
         
    sort: [
                {
            
                  edge: {
                    startDate: DESC
                  }
                }
               ]
              ) {
        edges {
          node {
            name
          }
          startDate
          endDate
          readedForExtendedTimeReCalculate
          key
        }
      }
    }
      `,
            where: { id: +taskId },
          });

          if (
            stateRelationInfo?.length > 0 &&
            stateRelationInfo[0]?.workSpaceCurrrentStateConnection?.edges?.length > 0
          ) {





      if (inputStartDate && inputEndDate) {
        
        stateRelationInfo?.[0].workSpaceCurrrentStateConnection?.edges.sort((a, b) =>  +moment.tz(a.startDate, 'UTC') - +moment.tz(b.startDate, 'UTC'));



        let count = 0;
        let relInfo;
        for (let i in stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges) {
          if (stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[i]?.readedForExtendedTimeReCalculate) {
            count++;
          }
        }
        if(count % 2 == 0) {
          if (stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[count]) {
           relInfo =  stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[count];
            for (let i in stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges) {
              if (relInfo?.key !=  stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[i]?.key) {
                delete  stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[i];
              }
            }
            if (relInfo) {
            await this.taskGeneralModel.update({
              where: { id: +taskId,isDeleted: false,
                        isCanceled: false },
              update: {
                updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                workSpaceCurrrentState: [
                  {
                    update: {
                      edge: {
                        readedForExtendedTimeReCalculate: true,
                      },
                    },
                    where: {
                      node: {
                        id: +stateId,
                        isDeleted: false,
                        isCanceled: false,
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false,
                        key: relInfo?.key
                      }
                    },
                  },
                ],
              },
            })
           }
          }
        console.log("The number is even.");
        }
        else {
            if (stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[count]) {
             relInfo =  stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[count];
            for (let i in stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges) {
              if (relInfo?.key !=  stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[i]?.key) {
                delete  stateRelationInfo?.[0]?.workSpaceCurrrentStateConnection?.edges[i];
              }
            }
            if (relInfo) {
             await this.taskGeneralModel.update({
              where: { id: +taskId,isDeleted: false,
                        isCanceled: false },
              update: {
                 updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                workSpaceCurrrentState: [
                  {
                    update: {
                      edge: {
                        readedForExtendedTimeReCalculate: true,
                      },
                    },
                    where: {
                      node: {
                        id: +stateId,
                        isDeleted: false,
                        isCanceled: false,
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false,
                        id: +relInfo?.key
                      }
                    },
                  },
                ],
              },
            })
            }

          }

            console.log("The number is odd.");
        }


      }







            let start = new Date(
              moment
                .tz(stateRelationInfo[0]?.workSpaceCurrrentStateConnection?.edges[0]?.startDate, 'UTC')
                .tz(timeZone, false)
                .toISOString(true)
                .slice(0, -6),
            );
            let end = new Date(
              moment
                .tz(stateRelationInfo[0]?.workSpaceCurrrentStateConnection?.edges[0]?.endDate, 'UTC')
                .tz(timeZone, false)
                .toISOString(true)
                .slice(0, -6),
            );

            // const subSlaInfo = await this.taskGeneralModel.find({
            //   where: {
            //     id: +taskId,
            //     isDeleted: false,
            //     isCanceled: false,
            //   },
            //   selectionSet: `
            //     {
            //      subSlaConnection(where:{
            //        node: {
            //          isDeleted: false,
            //          isCanceled: false,
            //          id: ${+currentSubSl}
            //        },
            //        edge: {
            //          isDeleted: false,
            //          isCanceled: false
            //        }
            //      }) 
                 
                 
            //      {
            //        edges {
            //          node {
            //            endStateConnection (where: {
            //               node:{
            //                 isDeleted: false,
            //                 isCanceled: false
            //               },
            //               edge: {
            //                 isDeleted: false,
            //                 isCanceled: false
            //               }
            //            }) {
            //              edges {
            //               node {
            //                 id
            //               }
            //              } 
                         
            //            }
            //          }
            //        }
            //      }
            //     }
            //   `,
            // });

            // if (subSlaInfo) {
            //    const endStateId = subSlaInfo[0]?.subSlaConnection?.edges?.[0]?.node?.endStateConnection?.edges[0]?.node?.id;
            //    if (endStateId && +endStateId == +stateId) {
            //     const redisTime = await this.redisService.get(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);  
            //     if (redisTime) {
            //      end = new Date(
            //      moment
            //     .tz(redisTime, 'UTC')
            //     .tz(timeZone, false)
            //     .toISOString(true)
            //     .slice(0, -6),
            //    );
            //     } 
                
            //   }
            // }


            if (!inputStartDate || !inputEndDate) {
               await this.setSubSlaRealTimeAndExpectedEndDateTime(header, taskId, currentSubSl, start, end, stateId); //time zone date time gidiyor    ******
            }
            else {
               if (stateRelationInfo[0]?.subSlaConnection?.edges?.[0]?.node?.endStateConnection?.edges?.[0]?.node?.id != +stateId) {
                  await this.setSubSlaRealTimeAndExpectedEndDateTime(header, taskId, currentSubSl, start, end, stateId, inputStartDate, inputEndDate);
               }
               
            }
            
          }
        }
      }
      return currentSubSl;
    } catch (error) {
      throw error;
    }
  }
  async setSubSlaStartDate(header, taskId, stateId, subSlaId,  startDate?, endDate?) {
    try {
      const task = await this.taskGeneralModel.find({
        selectionSet: `
    {
     timeZone

      workSpaceCurrrentStateConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false, id : ${+stateId}}}) {
      edges {
        startDate
      }
     }


     workSpaceConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false}}) {
      edges {
        node {
          timezone
        }
      }
     }
     slaConnection(where: {node:{isActive: true, isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
       edges {
         node {
           id
           name
        subSlaConnection(where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
         edges {
          node {
            id
            name
       
            startStateConnection(where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
             edges {
               node {
                id
                name
               }
             }
             
           }
           endStateConnection(where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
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
    
    `,
        where: { id: +taskId, isDeleted: false, isCanceled: false },
      });

      if (task[0].slaConnection?.edges?.length > 0) {
        let isSubSlaStat = false;
        let currentSubSl;
        if (task[0].slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges?.length > 0) {
          isSubSlaStat = true;
          currentSubSl = subSlaId;
          if (isSubSlaStat) {
            const subSlRel = await this.taskGeneralModel.find({
              selectionSet: `
            {
              subSlaConnection  ( where: {edge :{ isDeleted:false, isCanceled:false}, node:{id:${currentSubSl},isDeleted:false, isCanceled:false, isActive: true}}) {
                edges {
                  subSlaStartDate
                }
              }
            }
            `,
              where: { id: +taskId, isDeleted: false, isCanceled: false },
            });

            const timeZone = task[0]?.timeZone ? task[0]?.timeZone : 'Turkey';
            if (!subSlRel[0]?.subSlaConnection?.edges[0]?.subSlaStartDate) {
              // const currentDate = await this.neo4jService.getLocalDateTime(
              //   moment.tz(moment(), 'UTC').toISOString(true).slice(0, -6),
              // ); // remove offset to save as localDateTime

              const currentDate = await this.neo4jService.getLocalDateTime(task[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.startDate);

              const subSlaRelUpdate1 = await this.taskGeneralModel.update({
                where: {
                  id: +taskId,
                },
                update: {
                   updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                  subSla: [
                    {
                      update: {
                        edge: {
                          ...(startDate && { subSlaStartDate: startDate }),
                          ...(!startDate && { subSlaStartDate: currentDate }),
                          isContinue: true,
                        },
                      },
                      where: {
                        node: {
                          isDeleted: false,
                          isCanceled: false,
                          id: +currentSubSl,
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                  subSlaOut: [
                    {
                      update: {
                        edge: {
                           ...(startDate && { subSlaStartDate: startDate }),
                          ...(!startDate && { subSlaStartDate: currentDate }),
                        },
                      },
                      where: {
                        node: {
                          isDeleted: false,
                          isCanceled: false,
                          id: +currentSubSl,
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                },
              });
           
               let subSlaRelation;
               let newExpectedDate;
               if (startDate && endDate) {
                  subSlaRelation = await this.getSubSlaExpectedTimeDurationAndCountFlag(header, taskId, stateId, undefined, startDate, endDate);
                  newExpectedDate = await this.neo4jService.getLocalDateTime(subSlaRelation?.expectedSubSlaEndTime);
               }
               else {
                  subSlaRelation = await this.getSubSlaExpectedTimeDurationAndCountFlag(header, taskId, stateId);
                  newExpectedDate = await this.neo4jService.getLocalDateTime(subSlaRelation?.expectedSubSlaEndTime);
               }


              const subSlaRelUpdate2 = await this.taskGeneralModel.update({
                where: {
                  id: +taskId,
                },
                update: {
                   updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                  subSla: [
                    {
                      update: {
                        edge: {
                          expectedEndTime: newExpectedDate,
                        },
                      },
                      where: {
                        node: {
                          isDeleted: false,
                          isCanceled: false,
                          id: +currentSubSl,
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                  subSlaOut: [
                    {
                      update: {
                        edge: {
                          expectedEndTime: newExpectedDate,
                        },
                      },
                      where: {
                        node: {
                          isDeleted: false,
                          isCanceled: false,
                          id: +currentSubSl,
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                },
              });

              //sub Sla escalation ///////
              const taskSubSla = await this.taskGeneralModel.find({
                selectionSet: `
            {
                    
                    workSpaceCurrrentStateConnection(where: {
                     edge: {isDeleted:false, isCanceled:false, hasDone: false},
                     node: {isActive: true, isDeleted:false, isCanceled:false, id:${+stateId}}
                    }) {
                      edges {
                        node {
                          nextStateStatesConnection (where:{
                             edge: {isDeleted:false, isCanceled:false},
                             node: {isActive: true, isDeleted:false, isCanceled:false}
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
                    
                    
                    subSlaConnection (where: 
                         {node: {isActive: true, isDeleted:false, isCanceled:false, id:${+subSlaId}},
                         edge: {isDeleted:false, isCanceled:false}}) {
                      edges {
                         node {
                          hasEscalation
                          escalationTime 
                          endStateConnection (where: 
                         {node: {isActive: true, isDeleted:false, isCanceled:false},
                         edge: {isDeleted:false, isCanceled:false}})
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
            `,
                where: { id: +taskId, isDeleted: false, isCanceled: false },
              });
             let isNextStateOfStateIdSubSlaEndState = false;
               taskSubSla?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.nextStateStatesConnection?.edges?. forEach((edge) => {
                if (+edge.node.id == +taskSubSla[0]?.subSlaConnection?.edges?.[0]?.node?.endStateConnection?.edges?.[0]?.node?.id) {
                  isNextStateOfStateIdSubSlaEndState =  true
                }
              })
              if (isNextStateOfStateIdSubSlaEndState) {  
              if (taskSubSla[0]?.subSlaConnection?.edges?.[0]?.node?.hasEscalation) {
                if (taskSubSla[0]?.subSlaConnection?.edges?.[0]?.node?.escalationTime != '0:0:0:0') {
                  const timeArray = taskSubSla[0]?.subSlaConnection?.edges?.[0]?.node?.escalationTime.split(':');
                  const dayms = +timeArray[0] * 24 * 60 * 60 * 1000;
                  const hourms = +timeArray[1] * 60 * 60 * 1000;
                  const minutems = +timeArray[2] * 60 * 1000;
                  const secondms = +timeArray[3] * 1000;
                  const escalationTime = dayms + hourms + minutems + secondms;

         
                  let currentTime;
                  if (startDate && endDate) {
                    const localDateTimeStartDate = await this.neo4jService.getLocalDateTime(startDate)
                    currentTime = localDateTimeStartDate.toStandardDate().getTime();
                  }
                  else {
                   currentTime = currentDate.toStandardDate().getTime();
                  }
                  
                  let newExpectedTime = newExpectedDate.toStandardDate().getTime();

                  let delay = newExpectedTime - currentTime - escalationTime; //mili sn.
                  delay =  delay > 0 ? delay : newExpectedTime - currentTime > 0 ? 0 : -1;

                  //delay = 60000  // test için
                  if (delay >=0) {
                    const idLabels = new IdentifierLabelDto();
                    idLabels.identifier = taskId.toString();
                    idLabels.identifier_target =
                      taskSubSla[0]?.subSlaConnection?.edges?.[0]?.node?.endStateConnection?.edges?.[0]?.node?.id.toString();
                    idLabels.identifier_target_target_target = stateId.toString();

                    let job;
                    if (!startDate || endDate) {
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
                         updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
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
          }
        }
      }
    } catch (error) {
      throw error;
    }
  }
  async setSubSlaEndDate(header, taskId, stateId, subSlaId, startDate?, endDate?) {
    try {
      const task = await this.taskGeneralModel.find({
        selectionSet: `
   
    {
   
     slaConnection(where: {node:{isActive: true, isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
       edges {
         node {
           id
           name
        subSlaConnection(where: {node:{id: ${subSlaId}, isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
         edges {
          node {
            id
            name
            startStateConnection(where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
             edges {
               node {
                id
                name
               }
             }
             
           }
           endStateConnection(where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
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
    `,
        where: { id: +taskId, isDeleted: false, isCanceled: false },
      });
      if (task[0]?.slaConnection?.edges?.length > 0) {
        if (task[0]?.slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges?.length > 0) {
          let subSlaEnded = false;
          for (let x = 0; x < task[0]?.slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges?.length; x++) {
            let subSla = task[0]?.slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges?.[x];
            if (
              subSla?.node?.startStateConnection?.edges?.length > 0 &&
              subSla?.node?.endStateConnection?.edges?.length > 0
            ) {
              if (+subSla?.node?.endStateConnection?.edges?.[0]?.node?.id == +stateId) {
                subSlaEnded = true;
                x = task[0]?.slaConnection?.edges?.[0]?.node?.subSlaConnection?.edges?.length;
              }
            }
          }
          if (subSlaEnded) {
            const subSlaTime = await this.taskGeneralModel.find({
              selectionSet: `
              {
                timeZone
                workSpaceConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false}}) {
                  edges {
                    node {
                      timezone
                    }
                  }
                 }
                subSlaConnection(where: {
                  edge: {
                    isDeleted:false, isCanceled:false
                  },
                  node: {
                    id: ${subSlaId},
                    isDeleted:false, isCanceled:false
                  }
                }) {
                  edges {
                    realTime
                    node {
                      time
                   }
             }
            } 
          } 
         `,
              where: { id: +taskId, isDeleted: false, isCanceled: false },
            });
            let baseTime = 0;
            if (subSlaTime[0]?.subSlaConnection?.edges[0]?.node?.time) {
              let tm = subSlaTime[0]?.subSlaConnection?.edges[0]?.node?.time?.split(':');
              baseTime = +tm[0] * 24 * 60 * 60 + +tm[1] * 60 * 60 + +tm[2] * 60;
            }
            let realTime = subSlaTime[0]?.subSlaConnection?.edges[0]?.realTime ?? 0;
            
            let delayPeriod = 0
            let isSuccess = false;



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
                                    id: ${+subSlaId},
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


                    let totalMinute = 0;

                    for  (let deliveredTime in subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges) {
                      
                      if (subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges[deliveredTime].node?.subSlaConnection?.edges?.length > 0) { 
                         const splitedDeliveredTime = subSlaExtendedTimes?.[0]?.subSlaExtendedTimeConnection?.edges[deliveredTime]?.node?.deliveredTime?.split(":");
                         const delivTime =parseInt(splitedDeliveredTime[0]) * 24 * 60 + parseInt(splitedDeliveredTime[1]) * 60 + parseInt(splitedDeliveredTime[2]) ;
                         totalMinute +=delivTime;
                      }
                    }
                    

            baseTime = baseTime + totalMinute*60; // saniye cinsinden
            if (realTime <= baseTime) {
              isSuccess = true;
            }
            else {
              // gecikme/periyod hesapla
              delayPeriod=  Math.ceil ((realTime - baseTime)/baseTime)
            }

            const timeZone = task[0]?.timeZone ? task[0]?.timeZone : 'Turkey';

            let currentDateReal;
            if (startDate && endDate) {
              currentDateReal = await this.neo4jService.getLocalDateTime(endDate);
            }
            else {
            currentDateReal = await this.neo4jService.getLocalDateTime(
              moment
                .tz(moment(), 'UTC') // set offset to UTC
                .toISOString(true)
                .slice(0, -6),
            ); // remove offset to save as localDateTime
            }
            ///////////////////////////////////   ŞÜPHELİ //////////////////////////////////////


             let currentDate;    
            
             if (startDate && endDate) {
               currentDate = currentDateReal;
             }
             else {


                const redisDate = await this.redisService.get(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
                if (!redisDate || redisDate == '') {
                  currentDate = currentDateReal;
                }
                else {
                  currentDate = await this.neo4jService.getLocalDateTime(redisDate);
                  ///(statrDate hatası) await this.redisService.delete(`updateStatuCurrentDateTimeAsUTC_${taskId}_${stateId}`);
                }
              }
              


            //  const manual_stateChange_str = await this.redisService.get(`manual_stateChange_${taskId}_${stateId}`);
            //  const escalation_stateChange_str = await this.redisService.get(`escalation_stateChange_${taskId}_${stateId}`);

            //  const manual_stateChange =  await this.neo4jService.getLocalDateTime(manual_stateChange_str);
            //  const escalation_stateChange = await this.neo4jService.getLocalDateTime(escalation_stateChange_str);

            //  const currentDate = manual_stateChange ? manual_stateChange : escalation_stateChange ? escalation_stateChange: currentDateReal;

             ///////////////////////////////////   ŞÜPHELİ //////////////////////////////////////


            const subSlaRelUpdate = await this.taskGeneralModel.update({
              where: {
                id: +taskId,
              },
              update: {
                 updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                subSla: [
                  {
                    update: {
                      edge: {
                        subSlaEndDate: currentDate,
                        isSucces: isSuccess,
                        isDone: true,
                        isContinue: false,
                        delayPeriod
                      },
                    },
                    where: {
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        id: +subSlaId,
                      },
                      edge: {
                        isDeleted: false,
                        isCanceled: false,
                      },
                    },
                  },
                ],
                subSlaOut: [
                  {
                    update: {
                      edge: {
                        isDone: true,
                        delayPeriod
                      },
                    },
                    where: {
                      node: {
                        isDeleted: false,
                        isCanceled: false,
                        id: +subSlaId,
                      },
                      edge: {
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
    } catch (error) {
      throw error;
    }
  }
  async getExpectedDateTimesWithMultiTaskStateSubSlaIds(header, taskStateSubSlaIds) {
    try {
      let taskIds = [];
      taskStateSubSlaIds?.forEach((taskStateSubSlaId) => {
        taskIds.push(+taskStateSubSlaId?.taskId);
      });

      let tasks = [];
      tasks = await this.taskGeneralModel.find({
        selectionSet: `
      { 
        timeZone
        id
        workSpaceConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false}}) {
          edges {
            node {
              timezone
            }
          }
         }           
          subSlaConnection (where: { node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}}) {
              edges {
                node {
                  id
                  name
                }
                expectedEndTime
            }
           }     
     }
      `,
        where: { id_IN: taskIds, isDeleted: false, isCanceled: false },
      });

      for (let i = 0; i < tasks?.length; i++) {
        const timeZone = tasks[i]?.timeZone ? tasks[i]?.timeZone : 'Turkey';

        for (let k = 0; k < taskStateSubSlaIds?.length; k++) {
          if (+taskStateSubSlaIds[k]?.taskId == +tasks[i]?.id) {
            for (let t = 0; t < tasks[i]?.subSlaConnection?.edges?.length; t++) {
              if (+taskStateSubSlaIds[k]?.subSlaId == +tasks[i]?.subSlaConnection?.edges[t]?.node?.id) {
                if (tasks[i]?.subSlaConnection?.edges[t]?.expectedEndTime) {
                  taskStateSubSlaIds[k]['expectedSubSlaEndTime'] = moment
                    .tz(tasks[i]?.subSlaConnection?.edges[t]?.expectedEndTime, 'UTC')
                    .tz(timeZone, false)
                    .toISOString(true)
                    .slice(0, -6);
                  t = tasks[i]?.subSlaConnection?.edges?.length;
                  k = taskStateSubSlaIds?.length;
                }
              }
            }
          }
        }
      }

      return taskStateSubSlaIds;
    } catch (error) {
      throw error;
    }
  }
  async getSubSlaOfState(header, taskId, stateId, startDate?, endDate?) {
    try {
      //12-Ocak-2025 de yazılan kodlar

      const taskSubSlaContinue = await this.taskGeneralModel.find({
        selectionSet: `
      {
        subSlaConnection(where: {edge: {isDeleted:false, isCanceled:false, isDone:false, isContinue: true}, node: {isDeleted:false, isCanceled:false}}) {
          edges {
            node {
             id
            }
          }   
        }
      }  
      `,
        where: { id: +taskId, isDeleted: false, isCanceled: false },
      });
      if (taskSubSlaContinue?.[0]?.subSlaConnection?.edges?.length > 0) {
        return taskSubSlaContinue?.[0]?.subSlaConnection?.edges[0]?.node?.id;
      } else {
        const taskSubSlaNotStarted = await this.taskGeneralModel.find({
          selectionSet: `
      {

         subSlaConnection (where: {edge:{isDeleted:false, isCanceled:false, isDone:false, isContinue: false}, node:{isDeleted:false, isCanceled:false}} ) {
            edges {
             node {
              id
              name
              startStateConnection (where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
                edges {
                  node {
                  id
                  name
                  }
                }
   
               }
               endStateConnection (where: {node:{ isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false} }) {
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
          where: { id: +taskId, isDeleted: false, isCanceled: false },
        });

        if (taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges?.length > 0) {
          let subSlaId = null;
          for (let st in taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges) {
            if (+taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges[st]?.node?.startStateConnection?.edges?.[0]?.node?.id == +stateId) {
              subSlaId = taskSubSlaNotStarted?.[0]?.subSlaConnection?.edges[st]?.node?.id;
            }
          }
          if (subSlaId && subSlaId != null) {
            return subSlaId;
          }
        }
      }
      return null;
    } catch (error) {
      throw error;
    }
  }
  async setSubSlaRealTimeAndExpectedEndDateTime(
    header,
    taskId,
    subSlaId,
    subSlasStateStartTime: Date,
    subSlasStateEndTime: Date,
    stateId,
    inputStartDate?,
    inputEndDate?
  ) {
    try {
      let realTime = await this.getRealTime(
        header,
        taskId,
        subSlaId,
        subSlasStateStartTime,
        subSlasStateEndTime,
        stateId,
         inputStartDate,
         inputEndDate

      );
      const subSlaRelUpdate = await this.taskGeneralModel.update({
        where: {
          id: +taskId,
        },
        update: {
           updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
          subSla: [
            {
              update: {
                edge: { realTime_ADD: realTime },
              },
              where: {
                node: {
                  isDeleted: false,
                  isCanceled: false,
                  id: +subSlaId,
                },
                edge: {
                  isDeleted: false,
                  isCanceled: false,
                },
              },
            },
          ],
        },
      });
    } catch (error) {
      throw error;
    }
  }
  async getRealTime(header, taskI, subSlaId, subSlasStateStartTime: Date, subSlasStateEndTime: Date, stateI, inputStartDate?, inputEndDate?) {
    try {subSlasStateEndTime
      const taskId = +taskI;
      const stateId = +stateI;
      const { realm, user } = header;

      const blockStates = await this.taskGeneralModel.find({
        selectionSet: `
      {
        subSlaConnection(where: {
          edge: {
            isDeleted:false, isCanceled:false
          },
          node: {
            id: ${subSlaId},
            isDeleted:false, isCanceled:false
          }
        }) {
           edges {
             blockStatesTime
           }  
        }

        slaConnection(where: {
          edge: {
            isDeleted:false, isCanceled:false
          },
          node: {
            isDeleted:false, isCanceled:false
          }
        }) {
          edges {
            node {
              blockStatesConnection(where: {
                edge: {
                  isDeleted:false, isCanceled:false
                },
                node: {
                  isDeleted:false, isCanceled:false,
                  id: ${stateId}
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
        where: { id: +taskId, isDeleted: false, isCanceled: false },
      });
      
      if (blockStates[0]?.slaConnection?.edges[0]?.node?.blockStatesConnection?.edges?.length > 0) {
        return 0;
        // if (inputStartDate &&  inputEndDate) {
        //    return blockStates[0]?.subSlaConnection?.edges[0]?.blockStatesTime;
        // }
        // else {
          
        //     return 0;
        // }
      
      }
      let subSla = await this.getSubSlaOfState(header, taskId, stateId);

      if (subSla) {
        const state = await this.taskGeneralModel.find({
          selectionSet: `
        {
          timeZone
          workSpaceConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false}}) {
            edges {
              node {
                timezone
              }
            }
           }
          workSpaceCurrrentStateConnection(where: {
            edge: {
              isDeleted:false, isCanceled:false
            },
            node: {
              isDeleted:false, isCanceled:false,
              id:${stateId}
            }
          }) {
            edges {
              startDate
            }
          }
          subSlaConnection(where: {
            edge: {
              isDeleted:false, isCanceled:false
            },
            node: {
              isDeleted:false, isCanceled:false
              id: ${subSla}
            }
          }) {
            edges {
              realTime
              subSlaStartDate
              blockStateRealTime
              blockStatesTime
              node {
                time
              }
              
            }
          }
       }
        `,
          where: { id: +taskId, isDeleted: false, isCanceled: false },
        });

        const timeZone = state[0]?.timeZone ? state[0]?.timeZone : 'Turkey';
        const offset = +getTimeZoneOffset(timeZone);
        const localTimeOffset = +getTimeZoneOffset(Intl.DateTimeFormat().resolvedOptions().timeZone);
        let spentRealTime = 0;
        const daysConst = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        for (let j = 1; j <= 52; j++) {
          let dy = 0;
          for (let i = 1; i <= 7; i++) {
            if (i == 1) {
              dy = subSlasStateStartTime.getDay();
            }
            let dayCode;
            if (i > 1 && dy == 6) {
              dayCode = daysConst[0];
              dy = -1;
            } else {
              if (dy + i - 1 < 7) {
                dayCode = daysConst[dy + i - 1];
              } else if (dy + i - 1 == 7) {
                dayCode = daysConst[0];
              } else {
                dayCode = daysConst[dy + i - 8];
              }
            }

            const dailyWorkingTimePlan = await this.taskGeneralModel.find({
              selectionSet: `
              {
                subSlaConnection(where: {
                  edge: {
                    isDeleted:false, isCanceled:false
                  },
                  node: {
                    id: ${subSla},
                    isDeleted:false, isCanceled:false
                  }
                }) {
                  edges {
                    node {
                      id
                      name
                      calendarOfSubSlaConnection(where: {
                        edge: {
                          isDeleted:false, isCanceled:false
                        },
                        node: {
                          isDeleted:false, isCanceled:false
                        }
                      }) {
                        edges {
                          node {
                            id
                            name
                            parentOfDayConnection(where: {
                              edge: {
                                isDeleted:false, isCanceled:false
                              },
                              node: {
                                isDeleted:false, isCanceled:false,
                                code: "${dayCode}"
                              }
                            }) {
                              edges {
                                node {
                                  code
                                  id
                                  name
                                  parentOfWorkingHourConnection(where: {
                                    edge: {
                                      isDeleted:false, isCanceled:false
                                    },
                                    node: {
                                      isDeleted:false, isCanceled:false
                                    }
                                  },  sort: [{node: {startTime: ASC}}] )
                                   {
                                    edges {
                                      node {
                                        startTime
                                        endTime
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
              where: { id: +taskId, isDeleted: false, isCanceled: false },
            });

            if (
              dailyWorkingTimePlan[0]?.subSlaConnection?.edges[0]?.node?.calendarOfSubSlaConnection?.edges[0]?.node
                ?.parentOfDayConnection?.edges[0]?.node?.parentOfWorkingHourConnection?.edges.length > 0
            ) {
              for (
                let c = 0;
                c <
                dailyWorkingTimePlan[0]?.subSlaConnection?.edges[0]?.node?.calendarOfSubSlaConnection?.edges[0]?.node
                  ?.parentOfDayConnection?.edges[0]?.node?.parentOfWorkingHourConnection?.edges?.length;
                c++
              ) {
                let hours =
                  dailyWorkingTimePlan[0]?.subSlaConnection?.edges[0]?.node?.calendarOfSubSlaConnection?.edges[0]?.node
                    ?.parentOfDayConnection?.edges[0]?.node?.parentOfWorkingHourConnection?.edges[c]?.node;

                let workStart = new Date(
                  moment.tz(hours.startTime, 'UTC').tz(timeZone, false).toISOString(true).slice(0, -6),
                );
                //let workStartStr =   moment(workStart).tz(timeZone, true).toISOString(true);

                workStart = new Date(
                  new Date(
                    new Date(new Date(workStart.setDate(subSlasStateStartTime.getDate()))).setMonth(
                      subSlasStateStartTime.getMonth(),
                    ),
                  ).setFullYear(subSlasStateStartTime.getFullYear()),
                );
                //workStartStr = moment(workStart).tz(timeZone, true).toISOString(true);

                let workEnd = new Date(
                  moment.tz(hours.endTime, 'UTC').tz(timeZone, false).toISOString(true).slice(0, -6),
                );
                //let workEndStr =   moment(workEnd).tz(timeZone, true).toISOString(true);

                workEnd = new Date(
                  new Date(
                    new Date(new Date(workEnd.setDate(subSlasStateStartTime.getDate()))).setMonth(
                      subSlasStateStartTime.getMonth(),
                    ),
                  ).setFullYear(subSlasStateStartTime.getFullYear()),
                );
                //workEndStr = moment(workEnd).tz(timeZone, true).toISOString(true);

                if (subSlasStateStartTime.getTime() < workStart.getTime()) {
                  if (subSlasStateEndTime < workStart) {
                    if (c == 0) {
                      return 0;
                    }
                  } else {
                    if (subSlasStateEndTime.getTime() <= workEnd.getTime()) {
                      spentRealTime = spentRealTime + (subSlasStateEndTime.getTime() - workStart.getTime());

                      j = 53;
                      i = 8;
                      c = 100;
                    } else {
                      spentRealTime = spentRealTime + (workEnd.getTime() - workStart.getTime());
                      subSlasStateStartTime = workEnd;
                    }
                  }
                } else if (subSlasStateStartTime.getTime() >= workStart.getTime() && subSlasStateStartTime <= workEnd) {
                  spentRealTime = spentRealTime + (subSlasStateEndTime.getTime() - subSlasStateStartTime.getTime()); //mustafa

                  j = 53;
                  i = 8;
                  c = 100;
                } else {
                }
              }

              let nextDay = new Date(subSlasStateStartTime.getTime() + 24 * 60 * 60 * 1000);
              subSlasStateStartTime = new Date(
                new Date(new Date(new Date(nextDay).setHours(0)).setMinutes(0)).setSeconds(0),
              );
            }
          }
        }
        return spentRealTime / 1000;
      }
      return 0;
    } catch (error) {
      throw error;
    }
  }
  async getSubSlaExpectedTimeDurationAndCountFlag(header, taskI, stateI, extendedTime?: string, startDate?, endDate? ) {
    try {
      const taskId = +taskI;
      const stateId = +stateI;
      const { realm, user } = header;

      let isPassiveTime = false;
      let subSla;
      if (startDate && endDate) {
      
       subSla = await this.getSubSlaOfState(header, taskId, stateId,startDate, endDate);
      } 
      
      else {
         subSla = await this.getSubSlaOfState(header, taskId, stateId);
      }
        

      if (subSla) {
        const state = await this.taskGeneralModel.find({
          selectionSet: `
        {
          timeZone
          workSpaceConnection(where: {edge :{isDeleted:false, isCanceled:false}, node:{isDeleted:false, isCanceled:false}}) {
            edges {
              node {
                timezone
              }
            }
           }
          workSpaceCurrrentStateConnection(where: {
            edge: {
              isDeleted:false, isCanceled:false
            },
            node: {
              isDeleted:false, isCanceled:false,
              id:${stateId}
            }
          }) {
            edges {
              startDate
            }
          }
          subSlaConnection(where: {
            edge: {
              isDeleted:false, isCanceled:false
            },
            node: {
              isDeleted:false, isCanceled:false
              id: ${subSla}
            }
          }) {
            edges {
              realTime
              subSlaStartDate
              blockStateRealTime
              blockStatesTime
              node {
                time
              }
              
            }
          }
       }
        `,
          where: { id: +taskId, isDeleted: false, isCanceled: false },
        });

        const blockStates = await this.taskGeneralModel.find({
          selectionSet: `
        {
          slaConnection(where: {
            edge: {
              isDeleted:false, isCanceled:false
            },
            node: {
              isDeleted:false, isCanceled:false
            }
          }) {
            edges {
              node {
                blockStatesConnection(where: {
                  edge: {
                    isDeleted:false, isCanceled:false
                  },
                  node: {
                    isDeleted:false, isCanceled:false,
                    id: ${stateId}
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
          where: { id: +taskId, isDeleted: false, isCanceled: false },
        });

        if (blockStates[0]?.slaConnection?.edges[0]?.node?.blockStatesConnection?.edges?.length > 0) {
          isPassiveTime = true; //in blocked state
        }

        const timeZone = state[0]?.timeZone ? state[0]?.timeZone : 'Turkey';
        const offset = +getTimeZoneOffset(timeZone);
        const localTimeOffset = +getTimeZoneOffset(Intl.DateTimeFormat().resolvedOptions().timeZone);

        let millisecond = moment.tz(state[0]?.subSlaConnection?.edges[0]?.subSlaStartDate, 'UTC').millisecond();
        let a;
        if ( millisecond > 499) {
          a = moment
            .tz(state[0]?.subSlaConnection?.edges[0]?.subSlaStartDate, 'UTC').add((1000-millisecond ), 'milliseconds')
            .tz(timeZone, false)
            .toISOString(true)
            .slice(0, -6);
        }
        else {
         a= moment
            .tz(state[0]?.subSlaConnection?.edges[0]?.subSlaStartDate, 'UTC').subtract(millisecond, 'milliseconds')
            .tz(timeZone, false)
            .toISOString(true)
            .slice(0, -6);
        }

        //  a= moment
        //     .tz(state[0]?.subSlaConnection?.edges[0]?.subSlaStartDate, 'UTC')
        //     .tz(timeZone, false)
        //     .toISOString(true)
        //     .slice(0, -6);
        

        let subSlaStartTimeDate = new Date(
          a
        );

        let tm = state[0]?.subSlaConnection?.edges[0]?.node?.time?.split(':');
        let remainingRealTime = +tm[0] * 24 * 60 * 60 * 1000 + +tm[1] * 60 * 60 * 1000 + +tm[2] * 60 * 1000;

        ////////////////////////////////
        if (extendedTime) {
           const eTime = extendedTime?.split(':');
           const additionalTime  = +eTime[0] * 24 * 60 * 60 * 1000 + +eTime[1] * 60 * 60 * 1000 + +eTime[2] * 60 * 1000;
           remainingRealTime += additionalTime;
        }
        ////////////////////////////////   

        let expectedEndTime = +moment.tz(state[0]?.subSlaConnection?.edges[0]?.subSlaStartDate, 'UTC');
        let midNight;

        if (!isPassiveTime) {
          if (
            state[0]?.subSlaConnection?.edges[0]?.blockStatesTime &&
            state[0]?.subSlaConnection?.edges[0]?.blockStatesTime > 0
          ) {
            expectedEndTime += +state[0]?.subSlaConnection?.edges[0]?.blockStatesTime * 1000;
          }
        }

        const daysConst = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        for (let j = 1; j <= 52; j++) {
          let dy = 0;
          for (let i = 1; i <= 7; i++) {
            if (i == 1) {
              dy = subSlaStartTimeDate.getDay();
            }
            let dayCode;
            if (i > 1 && dy == 6) {
              dayCode = daysConst[0];
              dy = -1;
            } else {
              if (dy + i - 1 < 7) {
                dayCode = daysConst[dy + i - 1];
              } else if (dy + i - 1 == 7) {
                dayCode = daysConst[0];
              } else {
                dayCode = daysConst[dy + i - 8];
              }
            }

            const dailyWorkingTimePlan = await this.taskGeneralModel.find({
              selectionSet: `
              {
                subSlaConnection(where: {
                  edge: {
                    isDeleted:false, isCanceled:false
                  },
                  node: {
                    id: ${subSla},
                    isDeleted:false, isCanceled:false
                  }
                }) {
                  edges {
                    node {
                      id
                      name
                      calendarOfSubSlaConnection(where: {
                        edge: {
                          isDeleted:false, isCanceled:false
                        },
                        node: {
                          isDeleted:false, isCanceled:false
                        }
                      }) {
                        edges {
                          node {
                            id
                            name
                            parentOfDayConnection(where: {
                              edge: {
                                isDeleted:false, isCanceled:false
                              },
                              node: {
                                isDeleted:false, isCanceled:false,
                                code: "${dayCode}"
                              }
                            }) {
                              edges {
                                node {
                                  code
                                  id
                                  name
                                  parentOfWorkingHourConnection(where: {
                                    edge: {
                                      isDeleted:false, isCanceled:false
                                    },
                                    node: {
                                      isDeleted:false, isCanceled:false
                                    }
                                  },  sort: [{node: {startTime: ASC}}] )
                                   {
                                    edges {
                                      node {
                                        startTime
                                        endTime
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
              where: { id: +taskId, isDeleted: false, isCanceled: false },
            });

            if (!isPassiveTime) {
              if (
                dailyWorkingTimePlan[0]?.subSlaConnection?.edges[0]?.node?.calendarOfSubSlaConnection?.edges[0]?.node
                  ?.parentOfDayConnection?.edges[0]?.node?.parentOfWorkingHourConnection?.edges.length > 0
              ) {
                if (i == 1 && j == 1) {
                  midNight = new Date(subSlaStartTimeDate.getTime() + 24 * 60 * 60 * 1000);
                  midNight = new Date(new Date(new Date(new Date(midNight).setHours(0)).setMinutes(0)).setSeconds(0));
                } else {
                  if (!midNight) {
                    midNight = new Date(subSlaStartTimeDate.getTime() + 24 * 60 * 60 * 1000);
                    midNight = new Date(new Date(new Date(new Date(midNight).setHours(0)).setMinutes(0)).setSeconds(0));
                  } else {
                    midNight = new Date(midNight.getTime() + 24 * 60 * 60 * 1000);
                    midNight = new Date(new Date(new Date(new Date(midNight).setHours(0)).setMinutes(0)).setSeconds(0));
                  }
                }

                for (
                  let c = 0;
                  c <
                  dailyWorkingTimePlan[0]?.subSlaConnection?.edges[0]?.node?.calendarOfSubSlaConnection?.edges[0]?.node
                    ?.parentOfDayConnection?.edges[0]?.node?.parentOfWorkingHourConnection?.edges?.length;
                  c++
                ) {
                  let hours =
                    dailyWorkingTimePlan[0]?.subSlaConnection?.edges[0]?.node?.calendarOfSubSlaConnection?.edges[0]
                      ?.node?.parentOfDayConnection?.edges[0]?.node?.parentOfWorkingHourConnection?.edges[c]?.node;

                  let workStart = new Date(
                    moment.tz(hours.startTime, 'UTC').tz(timeZone, false).toISOString(true).slice(0, -6),
                  );

                  workStart = new Date(
                    new Date(
                      new Date(new Date(workStart.setDate(subSlaStartTimeDate.getDate()))).setMonth(
                        subSlaStartTimeDate.getMonth(),
                      ),
                    ).setFullYear(subSlaStartTimeDate.getFullYear()),
                  );

                  let workEnd = new Date(
                    moment.tz(hours.endTime, 'UTC').tz(timeZone, false).toISOString(true).slice(0, -6),
                  );

                  workEnd = new Date(
                    new Date(
                      new Date(new Date(workEnd.setDate(subSlaStartTimeDate.getDate()))).setMonth(
                        subSlaStartTimeDate.getMonth(),
                      ),
                    ).setFullYear(subSlaStartTimeDate.getFullYear()),
                  );

                  if (+subSlaStartTimeDate.getTime() < +workStart.getTime()) {
                    expectedEndTime += workStart.getTime() - subSlaStartTimeDate.getTime();
                    if (workEnd.getTime() - workStart.getTime() >= remainingRealTime) {
                      expectedEndTime += remainingRealTime;
                      if (!isPassiveTime) {
                        remainingRealTime = remainingRealTime - remainingRealTime;
                      }

                      j = 53;
                      i = 8;
                      c = 100;
                    } else {
                      expectedEndTime += workEnd.getTime() - workStart.getTime();

                      if (!isPassiveTime) {
                        remainingRealTime = remainingRealTime - (workEnd.getTime() - workStart.getTime());
                      }
                      subSlaStartTimeDate = workEnd;
                    }
                  } else if (+subSlaStartTimeDate.getTime() >= +workStart.getTime() && subSlaStartTimeDate <= workEnd) {
                    let duration = workEnd.getTime() - subSlaStartTimeDate.getTime();
                    if (duration >= remainingRealTime) {
                      expectedEndTime += remainingRealTime;
                      if (!isPassiveTime) {
                        remainingRealTime = remainingRealTime - remainingRealTime;
                      }

                      j = 53;
                      i = 8;
                      c = 100;
                    } else {
                      expectedEndTime += duration;
                      if (!isPassiveTime) {
                        remainingRealTime = remainingRealTime - duration;
                      }
                      subSlaStartTimeDate = workEnd;
                    }
                  } else {
                  }
                }
                if (remainingRealTime > 0) {
                  let passiveTime = midNight.getTime() - subSlaStartTimeDate.getTime();
                  expectedEndTime += passiveTime;
                  subSlaStartTimeDate = midNight;
                }
              } else {
                if (!(i == 1 && j == 1)) {
                  midNight = new Date(midNight.getTime() + 24 * 60 * 60 * 1000);
                  midNight = new Date(new Date(new Date(new Date(midNight).setHours(0)).setMinutes(0)).setSeconds(0));
                  expectedEndTime = expectedEndTime + 1 * 24 * 60 * 60 * 1000;
                } else {
                  if (midNight) {
                    midNight = new Date(midNight.getTime() + 24 * 60 * 60 * 1000);
                    midNight = new Date(new Date(new Date(new Date(midNight).setHours(0)).setMinutes(0)).setSeconds(0));
                    expectedEndTime = expectedEndTime + (midNight.getTime() - subSlaStartTimeDate.getTime());
                  } else {
                    midNight = new Date(subSlaStartTimeDate.getTime() + 24 * 60 * 60 * 1000);
                    midNight = new Date(new Date(new Date(new Date(midNight).setHours(0)).setMinutes(0)).setSeconds(0));
                    expectedEndTime = expectedEndTime + (midNight.getTime() - subSlaStartTimeDate.getTime());
                  }
                }
                subSlaStartTimeDate = midNight;
              }
            } else {
               let expectedSubSlaEndTime = moment.tz(moment(expectedEndTime), 'UTC').toISOString(true).slice(0, -6); //utc döndürmesi gerektiği için
               return { expectedSubSlaEndTime: expectedSubSlaEndTime, isPassiveTime: isPassiveTime };
            }
          }
        }

         
        
        let expectedSubSlaEndTime = moment.tz(expectedEndTime, 'UTC').toISOString(true).slice(0, -6);
        return { expectedSubSlaEndTime: expectedSubSlaEndTime, isPassiveTime: isPassiveTime };
      } else {
        return { expectedSubSlaEndTime: null, isPassiveTime: null };
      }
    } catch (error) {
      throw error;
    }
  }
  async extendSubSlaTime(header, taskId, stateId, subSlaId, extendedTime) {
    try {
              let subSlaRelation = await this.getSubSlaExpectedTimeDurationAndCountFlag(header, taskId, stateId,  extendedTime);
              let newExpectedDate = await this.neo4jService.getLocalDateTime(subSlaRelation?.expectedSubSlaEndTime); //********************************** BURA   utc ??

              const subSlaRelUpdate2 = await this.taskGeneralModel.update({
                where: {
                  id: +taskId,
                },
                update: {
                  updatedAt: await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC')),
                  subSla: [
                    {
                      update: {
                        edge: {
                          expectedEndTime: newExpectedDate,
                        },
                      },
                      where: {
                        node: {
                          isDeleted: false,
                          isCanceled: false,
                          id: +subSlaId,
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                  subSlaOut: [
                    {
                      update: {
                        edge: {
                          expectedEndTime: newExpectedDate,
                        },
                      },
                      where: {
                        node: {
                          isDeleted: false,
                          isCanceled: false,
                          id: +subSlaId,
                        },
                        edge: {
                          isDeleted: false,
                          isCanceled: false,
                        },
                      },
                    },
                  ],
                },
              });

            
        
      
    } catch (error) {
      throw error;
    }
  }






  async virtualNodeControlAndCreate(relOutInput: RelOutInput, header) {
    const { realm, authorization } = header;
    let filteredCreateTaskRelationsOutInput = {};
    const { createTaskRelationsOutInput: taskRelOutsInputTrusted, taskTypeRelationOuts: taskTypePropertiesRelOuts } =
      relOutInput;

    await Promise.all(
      Object.entries(taskRelOutsInputTrusted).map(async ([key0, value0]) => {
        if (
          value0 &&
          value0[0]?.id &&
          value0[0]?.id != '' &&
          value0[0]?.label &&
          value0[0]?.label?.length > 0 &&
          value0[0]?.label[0] != ''
        ) {
          let modelName = taskTypePropertiesRelOuts[key0]?.relNodeLabel;
          let modelNameArray = modelName?.split('');
          modelNameArray[0] = modelNameArray[0]?.toLowerCase();
          modelName = '';
          modelNameArray.forEach((item) => (modelName += item));
          modelName = modelName + 'MainModel';
          modelName = key0 != 'requestedSpaces' ? modelName : 'facilityStructureMainModel';

          let value1 = [];
          await Promise.all(
            Object.entries(value0)?.map(async ([key, value]) => {
              let url = taskTypePropertiesRelOuts[key0]?.foreignUrl;
              if (!url?.startsWith('http')) {
                url = await this.configService.get(taskTypePropertiesRelOuts[key0]?.foreignUrl);
              }

              url +=
                taskTypePropertiesRelOuts[key0]?.variableName == 'referenceId' &&
                taskTypePropertiesRelOuts[key0]?.relNodeLabel == 'Siemens'
                  ? value['id']
                  : taskTypePropertiesRelOuts[key0]?.variableName == 'referenceId' &&
                    taskTypePropertiesRelOuts[key0]?.relNodeLabel == 'Yys'
                  ? '/YYS/getRequestInfo/' + value['id']
                  : '';

              let name;
              let userName;
              let originalNode;

              let refId = value['materialInput'] ? value['materialInput']['id'] : value['id'];
              let refValue = value['materialInput'] ? value['materialInput']['label'] : value['label'];

              if (taskTypePropertiesRelOuts[key0]?.variableName == 'requestedBy') {
                originalNode = await this.httpService.get(url + `/${refId}`, { authorization });
                console.log(
                  '-----------------------------------------------------------------------------------------user==',
                  originalNode,
                );
                name =
                  originalNode?.properties?.firstName &&
                  originalNode?.properties?.firstName != '' &&
                  originalNode?.properties?.lastName &&
                  originalNode?.properties?.lastName != ''
                    ? originalNode?.properties?.firstName + ' ' + originalNode?.properties?.lastName
                    : '-';
                userName = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
              } else if (taskTypePropertiesRelOuts[key0]?.variableName == 'requestedComponents') {
                let urlArray = url.split('/');
                if (urlArray?.length == 5) {
                  originalNode = await this.httpService.get(url + `/${refId}`, { authorization });
                  console.log(
                    '-----------------------------------------------------------------------------------------component==',
                    originalNode,
                  );
                  name = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
                } else if (urlArray?.length == 6 && urlArray[5] == '') {
                  originalNode = await this.httpService.get(url + `refId}`, { authorization });
                  console.log(
                    '-----------------------------------------------------------------------------------------component==',
                    originalNode,
                  );
                  name = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
                } else if (urlArray?.length == 6 && urlArray[5] != '') {
                  originalNode = await this.httpService.get(url, { authorization });
                  console.log(
                    '-----------------------------------------------------------------------------------------component==',
                    originalNode,
                  );
                  name = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
                }
              } else if (taskTypePropertiesRelOuts[key0]?.variableName == 'requestedSpaces') {
                originalNode = await this.httpService.post(
                  url,
                  { identifier: refId, label: refValue },
                  { authorization },
                );
                console.log(
                  '----------------------------------------------------------------------------------------- space ==',
                  originalNode,
                );
                name = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
              } else if (taskTypePropertiesRelOuts[key0]?.variableName == 'requestedSpareOf') {
                originalNode = await this.httpService.get(url + `/${refId}`, { authorization });
                console.log(
                  '-----------------------------------------------------------------------------------------spare==',
                  originalNode,
                );
                name = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
              } else if (taskTypePropertiesRelOuts[key0]?.variableName == 'requestedResourcesOf') {
                originalNode = await this.httpService.get(url + `/${refId}`, { authorization });
                console.log(
                  '-----------------------------------------------------------------------------------------spare==',
                  originalNode,
                );
                name = originalNode?.properties?.name ? originalNode?.properties?.name : '-';
              }

              let virtual = new BaseVirtualNodeEntityOgm();
              virtual.name =
                name && name != '-'
                  ? name
                  : (value['materialInput'] ? value['materialInput']['label'][0] : value['label'][0]) + ' virtual node';
              virtual.referenceId = value['materialInput'] ? value['materialInput']['id'] : value['id'];
              virtual.referenceLabel = value['materialInput'] ? value['materialInput']['label'] : value['label'];
              (virtual.url = url),
                (virtual.urlType = taskTypePropertiesRelOuts[key0]?.urlType),
                (virtual.type = value['label'][0]);

              if (value?.['materialInput'] && !value?.['materialInput']?.['id']) {
                //asset de spare/resouce'suz typelar veya virtual warehouse'a bağlı olmayan spare/resource'lar nedeniyle.
                console.log('virtual node oluşturulamadı');
              } else {
                const virtualNodeControlAndCreate = await this[modelName].update({
                  where: {
                    isCanceled: false,
                    isDeleted: false,
                    realm,
                  },
                  connectOrCreate: {
                    childs: [
                      {
                        where: {
                          node: {
                            referenceId:
                              value['materialInput'] && value['materialInput']?.['id']
                                ? value['materialInput']['id']
                                : value['id'],
                          },
                        },
                        onCreate: {
                          node: {
                            ...virtual,
                            ...(userName && { userName: userName }),
                          },
                          edge: { isDeleted: false, isCanceled: false },
                        },
                      },
                    ],
                  },
                  context: {
                    otherSystemLabel: value['label'][0],
                  },
                });

                value1.push(value);
              }
            }),
          );

          filteredCreateTaskRelationsOutInput[key0] = value1;
        }
      }),
    );
    return filteredCreateTaskRelationsOutInput;
  }
 

  async create(
    realm,
    trustedPropsInput: TaskPropsInput,
    trustedRelInsInputCode,
    trustedRelInsInputId,
    trustedRelOutsInput,
    containersInput: ContainerInput,
    containerLabelLowerCase,
    taskTypeProperties,
    taskRelOutsInputTrusted: CreateTaskRelationsOutInput,
    header: any
  ) {

    /////////////////////////////////////////////////////////////////////////////////////////////////
    let taskNo; 
    let taskTypeNo;
    let variable = '';
    let sequencesName;
    let sequenceName; 

    const { authorization, userId} = header;
    

    if (!trustedPropsInput?.taskCode && !trustedPropsInput?.taskNo) {

       
        const model = taskTypeProperties?.childsConnection?.edges[0]?.node?.type + 'SequenceModel';
        let contLabelArray = taskTypeProperties?.childsConnection?.edges[0]?.node?.type?.split('');
        contLabelArray[0] = contLabelArray[0]?.toLowerCase();
        contLabelArray.forEach((item) => (variable += item));

        sequencesName = variable + 'Sequences';
        sequenceName = variable + 'Sequence';
        const seq = variable + 'Sequence';

        taskNo = await this[model].update({
          selectionSet: `
                    {
                        ${sequencesName} {
                        ${sequenceName} (realm: "${realm}", key:"${seq}")
                      }
                    }
                      `,
        });

        taskTypeNo =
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

    }

/////////////////////////////////////////////////////////////////////////////////////////////////////////////

    const createdTaskNode = await this.taskCommonModel.create({
      selectionSet: `
      {
        taskCommons {
          id
          name
          taskCode
          taskNo
          key
          labels
          description
          appointmentDate
          issueRequestTypeConnection ( where: {edge :{isDeleted:false, isCanceled:false}, 
          node:{isDeleted:false, isCanceled:false}}) {
          
            edges {
              node {
                code
                name
             }  
            }
         }  
         
          createdByConnection ( where: {edge :{isDeleted:false, isCanceled:false}, 
          node:{isDeleted:false, isCanceled:false}}) {
          
            edges {
              node {
                referenceId
             }  
            }
         }  
        }
      }
      `,
      input: [
        {
          ...(taskNo?.[sequencesName]?.[0]?.[sequenceName][0] && {taskNo: taskNo?.[sequencesName]?.[0]?.[sequenceName][0]}),
          ...(taskNo?.[sequencesName]?.[0]?.[sequenceName][0] && {taskCode: taskTypeNo + taskNo?.[sequencesName]?.[0]?.[sequenceName]?.[0]?.toString().padStart(7, '0')}),

          finished: false,
          rejected: false,
          ...trustedPropsInput,
          ...trustedRelInsInputCode,
          ...trustedRelInsInputId,
          ...trustedRelOutsInput,
          ...(containersInput['workSpace'] && {
            workSpace: {
              connect: [
                {
                  where: {
                    node: {
                      id: +containersInput?.workSpace,
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },

                  edge: { isDeleted: false, isCanceled: false },
                },
              ],
            },
          }),

          ...(containersInput?.containerId && {
            [containerLabelLowerCase]: {
              connect: [
                {
                  where: {
                    node: {
                      id: +containersInput?.containerId,
                      isDeleted: false,
                      isCanceled: false,
                    },
                  },
                  edge: { isDeleted: false, isCanceled: false },
                },
              ],
            },
          }),
        },
      ],
      context: {
        taskTypeLabel: taskTypeProperties?.childsConnection?.edges[0]?.node?.type, //bir task bir other system node una bağlıdır.
        // bu nedenle          [0]
        ...(trustedRelOutsInput['referenceId'] && {
          otherSystemLabel: taskRelOutsInputTrusted.referenceId[0]?.label[0],
        }),
      },
    });

    // Task yaratıldı ise task ın aşağıdaki bazı edge lerine task id si yazılır.  (Eski sistemi devam ettirmek için, aslında gerek yok)
    createdTaskNode?.taskCommons[0]?.id
      ? await this.taskCommonModel.update({
          where: {
            id: +createdTaskNode?.taskCommons[0]?.id,
          },
          update: {
            currentState: [
              {
                where: { edge: { isDeleted: false, isCanceled: false }, node: { isDeleted: false, isCanceled: false } },
                update: {
                  edge: { taskId: +createdTaskNode?.taskCommons[0]?.id },
                },
              },
            ],
            defaultState: [
              {
                where: { edge: { isDeleted: false, isCanceled: false }, node: { isDeleted: false, isCanceled: false } },
                update: {
                  edge: { taskId: +createdTaskNode?.taskCommons[0]?.id },
                },
              },
            ],
            templatedBy: [
              {
                where: { edge: { isDeleted: false, isCanceled: false }, node: { isDeleted: false, isCanceled: false } },
                update: {
                  edge: { taskId: +createdTaskNode?.taskCommons[0]?.id },
                },
              },
            ],
          },

          context: {
            taskTypeLabel: taskTypeProperties?.childsConnection?.edges[0]?.node?.type, //bir task bir other system node una bağlıdır.
            // bu nedenle          [0]
            ...(trustedRelOutsInput['referenceId'] && {
              otherSystemLabel: taskRelOutsInputTrusted.referenceId[0]?.label[0],
            }),
          },
        })
      : undefined;

    if (taskRelOutsInputTrusted?.requestedSpareOf?.length > 0) {
      await Promise.all(
        taskRelOutsInputTrusted?.requestedSpareOf?.map(async (reqSpare) => {
          await this.spareModel.update({
            where: {
              referenceId: reqSpare?.materialInput?.id,
            },
            connect: {
              spareAdderUsersForRequest: [
                {
                  where: {
                    node: {
                      referenceId: reqSpare?.userInput?.userId,
                    },
                  },
                  edge: { isDeleted: false, isCanceled: false, taskId: +createdTaskNode?.taskCommons[0]?.id },
                  overwrite: false,
                },
              ],
            },
          });
        }),
      );
    }

    if (taskRelOutsInputTrusted?.requestedResourcesOf?.length > 0) {
      await Promise.all(
        taskRelOutsInputTrusted?.requestedResourcesOf?.map(async (reqResource) => {
          await this.resourceModel.update({
            where: {
              referenceId: reqResource?.materialInput?.id,
            },
            connect: {
              resourcesAdderUsersForRequest: [
                {
                  where: {
                    node: {
                      referenceId: reqResource?.userInput?.userId,
                    },
                  },

                  edge: { isDeleted: false, isCanceled: false, taskId: +createdTaskNode?.taskCommons[0]?.id },

                  overwrite: false,
                },
              ],
            },
          });
        }),
      );
    }


    if (createdTaskNode.taskCommons[0]?.issueRequestTypeConnection?.edges?.length > 0 ) {
     let res = await this.userVirtualNodeControlAndCreate({
       identifier: createdTaskNode.taskCommons[0]?.createdByConnection?.edges[0]?.node?.referenceId,
               label: [Neo4jLabelEnum.USER] }, header);
     if (res && res == "success") {
        await this.taskGeneralModel.update({
          where: {
            id: +createdTaskNode?.taskCommons[0]?.id, isCanceled:false, isDeleted:false
          },
          update: {
            issueRequestType: [{
              where: { edge: { isDeleted: false, isCanceled: false },
                node: { isDeleted: false, isCanceled: false, code: createdTaskNode.taskCommons[0]?.issueRequestTypeConnection?.edges[0]?.node?.code }
              },
              update: {
                node: {
                  addedByToTask: [{
                    connect: [{
                      where: {
                        node: {
                          referenceId: createdTaskNode.taskCommons[0]?.createdByConnection?.edges[0]?.node?.referenceId,isDeleted: false, isCanceled: false
                        },
                      },
                      edge: { isDeleted: false, isCanceled: false, taskId: +createdTaskNode?.taskCommons[0]?.id}
                  }]
                }]
              }
              
            }
          }]
        }
       })
     }
    }
   

    return createdTaskNode;
  }

  async getWorkSpaceInfo(containerInput: ContainerInput, header) {
    try {
      if (containerInput?.containerLabel?.includes('WorkSpace')) {
        return containerInput?.containerId;
      }

      let { realm, language, user } = header;
      let modelArray = containerInput?.containerLabel[0].split('');
      modelArray[0] = modelArray[0].toLowerCase();
      let model = '';
      modelArray.map((m) => (model += m));
      model = model + 'Model';

      const workSpaceNode = await this[model].find({
        selectionSet: `
      { 
       workSpace(containerId: ${containerInput?.containerId}, realm:"${realm}")
      }
      `,
        where: {
          id: +containerInput?.containerId,
        },
      });

      return workSpaceNode[0].workSpace.toString();
    } catch (error) {
      throw error;
    }
  }

  convertServerLocalDateTime(dateTime, timezone) {
    const convertedDate = moment
      .tz(dateTime, 'UTC')
      .tz(timezone, false) // timezone to be converted to
      .toISOString(true)
      .slice(0, -6);

    return convertedDate; //Daha önce servisde olan
  }


  async getTasksAndStateHistories(header, taskId: string) {
    try {
      const { realm, language } = header;
      const task = await this.taskGeneralModel.find({
   
        selectionSet: `
        {
     
        timeZone
        taskNo
        taskCode
        createdAt

        issueRequestTypeConnection ( where:
           { 
          node: {
            isCanceled: false, 
            isDeleted: false,
            language: "${language}"

          }}
         ) {
           edges {
              createdAt
              node {
                name
                code
                language
                addedByToTaskConnection ( where:{node: {isCanceled: false, 
                  isDeleted: false}, edge:{ taskId: ${+taskId}}}) {
                    edges {
                      node {
                        referenceId
                        userName
                        url
                      }
                    }
                  }
              }
           }
         } 

        documentsConnection(where: {
          edge: {
            isCanceled: false,
          },
          node: {
            isDeleted: false,
            isCanceled: false
          }
      }) {
      edges {
        node {
          createdAt
          url
          deletedByConnection(where: { edge: {
            isCanceled: false, 
            isDeleted: false
          }, 
          node: {
            isCanceled: false, 
            isDeleted: false
          }}) {
            edges {
              createdAt
              node {
                referenceId
              }
            } 
          }
          userConnection(where: {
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
              }
            }
          }
        }
      }
    }
    imagesConnection(where: {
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
          createdAt
          url
          userConnection(where: {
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
              }
            }
          }
        }
      }
    }



    effortConnection(where: {edge: {
      isCanceled: false,
    },
    node: {
      isDeleted: false,
      isCanceled: false
      }
     }, sort: [
    {
      node: {
        startDate: ASC
      }
    
      }]) {
      edges {
        node {
          createdAt
          description
          effortDuration
          effortType
          endDate
          id
          startDate
          deletedByConnection(where: { edge: {
            isCanceled: false, 
            isDeleted: false
          }, 
          node: {
            isCanceled: false, 
            isDeleted: false
          }}) {
            edges {
              createdAt
              node {
                referenceId
              }
            } 
          }
          effortOfUsersConnection(where: {
    edge: {
      taskId: ${+taskId},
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
                 
                referenceId
              }
            }
          }
       
       }
      }
    }
    notesConnection(where: {
    edge: {
      isCanceled: false
    },
    node: {
      isCanceled: false,
      isDeleted: false
    }
  }, sort: [
    {
      node: {
        noteDate:ASC 
      }
    }
  ]) {
      edges {
        node {
          noteDate
          id
          updatedAt
          note
          deletedByConnection(where: { edge: {
            isCanceled: false, 
            isDeleted: false
          }, 
          node: {
            isCanceled: false, 
            isDeleted: false
          }}) {
            edges {
              createdAt
              node {
                referenceId
              }
            } 
          }
          ownerConnection(where: {edge: {
      isCanceled: false,
      taskId: ${+taskId},
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false
      }}) {
            edges {
              node {
                referenceId
              }
            }
          }
        }
      }
    }
    taskType {
      name
      code
      language
    }


requestedMaterialsConnection(where: {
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
      createdAt
      requestedByConnection(where: {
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
            referenceId
            name
          }
        }
      }
      requestedspareofSparesConnection(where: {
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
          amount
          node {
            referenceId
            name
            id
          }
        }
      }
      requestedResourcesOfConnection(where: {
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
          amount
          node {
            referenceId
            name
            id
          }
        }
      }
    }
  }
}


 usedSparePartsConnection(where: {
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
        amount
        hasApproved
        node {
          referenceId
          spareAdderUsersForUseConnection(where: {
    edge: {
      isDeleted: false,
      isCanceled: false,
      taskId: ${+taskId}
    },
    node: {
      isDeleted: false,
      isCanceled: false
    }
  }) {
            edges {
              hasApproved
              amount
              node {
                referenceId
                usedMaterialsConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      taskId: ${+taskId}
    }
  }) {
                  edges {
                    node {
                      amount
                      id
                      key
                      taskId
                      createdAt
                      usedDate
                      updatedAt
                      parentOfSpareConnection (where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false
                      }
                    }) {
                        edges {
                          node {
                            referenceId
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
      }
    }
   }
   





 usedResourcesPartsConnection(where: {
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
        amount
        hasApproved
        node {
          referenceId
          resourcesAdderUsersForUseConnection(where: {
    edge: {
      isDeleted: false,
      isCanceled: false,
      taskId: ${+taskId}
    },
    node: {
      isDeleted: false,
      isCanceled: false
    }
  }) {
            edges {
              hasApproved
              amount
              node {
                referenceId
                usedMaterialsConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isCanceled: false,
      isDeleted: false,
      taskId: ${+taskId}
    }
  }) {
                  edges {
                    node {
                      amount
                      id
                      key
                      taskId
                      createdAt
                      usedDate
                      updatedAt
                      parentOfResourceConnection (where: {
                      edge: {
                        isDeleted: false,
                        isCanceled: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false
                      }
                    }) {
                        edges {
                          node {
                            referenceId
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
      }
    }
   }

    requestedspareofSparesConnection(where: {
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
        amount
        node {
          referenceId
        }
      }
    }


    requestedResourcesOfConnection(where: {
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
        amount
        node {
          referenceId
        }
      }
    }


    requestedByConnection(where: {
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
          referenceId
          id
        }
      }
    }


    createdByConnection(where: {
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
          referenceId
          id
        }
      }
    }
    

    workSpaceCurrrentStateConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false
    },
    node: {
      isDeleted: false,
      isCanceled: false
    }
  }, sort: [
    {
      edge: {
        startDate: ASC
      }
    }
  ],) {
      edges {
        approvedDate
        autoSentToNextState
        cursor
        id
        hasDone
        isDeleted
        isCanceled
        taskId
        hasAssignedToUser
        hasApproved
        hasApprovedDate
        startDate
        userStartDate
        userEndDate
        selectedState
        isGroupSelected
        endDate
        selectedUserGroupId
        escalationJobId
        requestedGroupBy
        requestedUserBy
        stateWhicCalledSubSlaTimeExtentionState
        requestedAt
        time
        deliveredTime
        hasRejected
        rejectedDate
        node {
          id 
          isDefault
          name
          isFinalState
          isSubSlaTimeExtentionState

    statesNextStateConnection(where: {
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
                name
                id
                isDefault
                isFinalState
                isSubSlaTimeExtentionState
              }
            }
          }
        





 rejectedByGroupConnection(
    where: {
      edge: {
        isCanceled: false,
        isDeleted: false,
        taskId: ${+taskId}
      },
      node: {
        isDeleted: false,
        isCanceled: false
      }
    }
  ) {
    edges {
      description
      hasDone
      rejectedDate
      taskId
      node {
        name
        referenceId
        hasMemberUsersConnection(
          where: {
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
              referenceId
            }
          }
        }
      }
    }
  }

  rejectedByUserConnection(
    where: {
      edge: {
        taskId: ${+taskId},
        isDeleted: false,
        isCanceled: false
      },
      node: {
        isCanceled: false,
        isDeleted: false
      }
    }
  ) {
    edges {
      description
      groupId
      hasDone
      rejectedDate
      taskId
      node {
        referenceId
      }
    }
  }





    approvedByGroupConnection(where: {
    edge: {
      isDeleted: false,
      isCanceled: false,
      taskId: ${+taskId}
    },
    node: {
      isCanceled: false,
      isDeleted: false
    }
  }) {
            edges {
              approvedDate
              hasDone
              taskId
              node {
                name
                id
                hasMemberUsersConnection(where: {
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
                 
                referenceId
                 id
              }
                  }
                }
              }
            }
          }
  approvedByUserConnection(where: {
    edge: {
      isCanceled: false,
      isDeleted: false,
      taskId: ${+taskId}
    },
    node: {
      isCanceled: false,
      isDeleted: false
    }
  }) {
            edges {
             approvedDate
              groupId
              hasDone
            
              taskId
              node {
              referenceId
                id
              }
            }
          }


  statesTaskNextStateConnection(where: {node:{isCanceled: false,isDeleted: false},
   edge: { taskId: ${+taskId}} }) {
     edges {
      node {
        name
        assignedUserConnection(where:     {edge: {
          taskId: ${+taskId} },
          node: {
            isCanceled: false,isDeleted: false
            }})  {
                  edges {
                    assignedDate
                    hasDone
                    taskId
                  node {
                    name
                    referenceId
                    }
                  }
          }

      approvedByUserConnection(where: {
        edge: {
          isCanceled: false,
          isDeleted: false,
          taskId: ${+taskId}
        },
        node: {
          isCanceled: false,
          isDeleted: false
        }
      }) {
                edges {
                approvedDate
                  groupId
                  hasDone
                
                  taskId
                  node {
                  referenceId
                    id
                  }
                }
              }    



      } 
     }
   }        


          assignedUserConnection(where:     {edge: {
          taskId: ${+taskId} },
          node: {
            isCanceled: false,isDeleted: false
            }})  {
                  edges {
                    assignedDate
                    hasDone
                    taskId
                  node {
                    name
                    referenceId
                    }
                  }
          }

  willApproveByUserGroupsConnection(where: {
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
              referenceId
              id
              name
                      hasMemberUsersConnection(
          where: {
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
              referenceId
            }
          }
        }
            }
          }
        }
        
   willAssignToUserGroupsConnection(where: {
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
              id
              name
              referenceId
                      hasMemberUsersConnection(
          where: {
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
  }
        `,
        where: {
            isCanceled: false,
            isDeleted: false,
            id: +taskId
        }
      });
    
      return task;
    }
    catch (error) {
      console.log("Get Task History Error (repository): ")
      throw error;
    }
  }

  async cancelIssue(data:any, header) {
 
    try {

      const updatedAt = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))

      const {user, language} = header;
      const sessionUser = user.id;
      const {taskId} = data;

      let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);

      const task = await this.taskGeneralModel.find({
        where: {id:+taskId, isDeleted:false, isCanceled:false},
        selectionSet:`{
           requestedByConnection(where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false}} ) {
             edges {
               node {
                 referenceId
               }
             }
           }
           workSpaceCurrrentStateConnection (where: {node:{
             isDeleted:false, isCanceled:false
           },
            edge:{
              isDeleted:false, isCanceled:false,
        
              OR: [
              {hasDone: false},
              {hasApproved: false},
              {hasAssignedToUser: false},
             ]
            }
           }) {
            edges {
              hasDone
              hasApproved 
              hasAssignedToUser
              node {
                id
              }
            } 
           } 
           workSpaceDependedOnConnection(
              where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false} }
           ) {
             edges {  
              
               node {
                  parentOfCancelledStatesConnection (
                    where: {node: {isDeleted:false, isCanceled:false}, edge: {isDeleted:false, isCanceled:false} }
                  ) {
                   edges {
                    node {
                       parentOfStatesConnection (
                          where: {node: {isDeleted:false, isCanceled:false, isFinalState:true}, edge: {isDeleted:false, isCanceled:false} }
                       )
                     {
                      edges 
                       {
                         node {
                           id
                           defaultRootCauseConnection(where: {node:{isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}}) {
                           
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
                   }      
                  }
               }
           }
          }
        }`
      });

      const stateId = task?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.parentOfCancelledStatesConnection?.edges?.[0]?.
         node?.parentOfStatesConnection?.edges?.[0]?.node?.id;
      if (stateId) {
         if (task?.[0]?.requestedByConnection?.edges?.[0]?.node?.referenceId) {
            // const removeOldLabelCypher = `match(n:Task) where id(n)= ${+taskId} remove n:Task:Issue`;
            // await this.neo4jService.write(removeOldLabelCypher);
            // const addNewLabelCypher = `match(n) where id(n)= ${+taskId} set n:TaskCanceled:IssueCanceled`;
            // await this.neo4jService.write(addNewLabelCypher);
         

            await this.taskGeneralModel.update({
              where: {id:+taskId, isDeleted:false, isCanceled:false},
              update: {
                updatedAt,
                finished:true,
                canceledByRequester: true,
                canceledBy: {
                  connect: {
                    where: {
                      node: {referenceId:user?.id , isDeleted:false, isCanceled:false},
                    },
                    edge: {isCanceled:false, isDeleted: false, createdAt:currentDateTimeAsUTC }
                  }
                },


               workSpaceCurrrentState: !task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser ?  
                [{

                 where: {node: {id: +task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id, isDeleted:false, isCanceled:false} ,
                     edge: {isCanceled:false, isDeleted: false} },
                  update: {
                    edge: {
                      taskId: +taskId,
                      userStartDate: currentDateTimeAsUTC,
                      userEndDate: currentDateTimeAsUTC,
                      hasAssignedToUser: true,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stateId,
                      valid:true,
                      readedForExtendedTimeReCalculate: false,
                      key:generateUuid()
                    }
                  }, 

                  connect: [{
                    where: {
                      node: {id: +stateId, isDeleted:false, isCanceled:false},
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      startDate: currentDateTimeAsUTC,
                      userStartDate: currentDateTimeAsUTC,
                      userEndDate: currentDateTimeAsUTC,
                      hasAssignedToUser: true,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stateId,
                      valid:true,
                      readedForExtendedTimeReCalculate: false,
                      key:generateUuid()
                     },

                     connect: [{
                        assignedUser:[{
                          where: {node: {referenceId: user?.id, isCanceled:false, isDeleted:false}
                        },
                        edge: {isCanceled:false, isDeleted:false, hasDone:true, taskId: +taskId, assignedDate:currentDateTimeAsUTC} 
                        }]
                     }]
                  }],

   
                }] : !task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasDone ?
                   [{

                    where: {node: {id: +task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id, isDeleted:false, isCanceled:false} ,
                      edge: {isCanceled:false, isDeleted: false} },
                  update: {
                    edge: {
                      taskId: +taskId,
                      userEndDate: currentDateTimeAsUTC,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stateId,
                      valid:true,
                      readedForExtendedTimeReCalculate: false,
                    }
                  },

                  connect: [{
                    where: {
                      node: {id:+stateId , isDeleted:false, isCanceled:false},
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      startDate: currentDateTimeAsUTC,
                      userStartDate: currentDateTimeAsUTC,
                      hasAssignedToUser: true,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stateId,
                      valid:true,
                      readedForExtendedTimeReCalculate: false,
                      key:generateUuid()

                     },

                      connect: [{
                        assignedUser:[{
                          where: {node: {referenceId: user?.id, isCanceled:false, isDeleted:false}
                        },
                        edge: {isCanceled:false, isDeleted:false, hasDone:true, taskId: +taskId, assignedDate:currentDateTimeAsUTC} 
                        }]
                     }]
                  }],



                  
                }]: task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasApproved != undefined && 
                    task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasApproved == false ?
                [{
                  where: {node: {id: +task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id, isDeleted:false, isCanceled:false} ,
                      edge: {isCanceled:false, isDeleted: false} },
                  update: {
                    edge: {
                    
                      hasApproved: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stateId
                    }
                  },  
                  connect: [{
                    where: {
                      node: {id:+stateId , isDeleted:false, isCanceled:false},
                    },
                    edge: {
                      isDeleted: false,
                      isCanceled: false,
                      taskId: +taskId,
                      startDate: currentDateTimeAsUTC,
                      userStartDate: currentDateTimeAsUTC,
                      hasAssignedToUser: true,
                      hasDone: true,
                      endDate: currentDateTimeAsUTC,
                      selectedState: +stateId,
                      valid:true,
                      readedForExtendedTimeReCalculate: false,
                      key:generateUuid()
                     },
                      connect: [{
                        assignedUser:[{
                          where: {node: {referenceId: user?.id, isCanceled:false, isDeleted:false}
                        },
                        edge: {isCanceled:false, isDeleted:false, hasDone:true, taskId: +taskId, assignedDate:currentDateTimeAsUTC} 
                        }]
                     }]
                  }],
                }]: []
                  
              }
            })



          if (task?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.parentOfCancelledStatesConnection?.edges?.[0]?.
               node?.parentOfStatesConnection?.edges?.[0]?.node?.defaultRootCauseConnection?.edges?.[0]?.node?.code) {
            const rootCauseCode = task?.[0]?.workSpaceDependedOnConnection?.edges?.[0]?.node?.parentOfCancelledStatesConnection?.edges?.[0]?.
               node?.parentOfStatesConnection?.edges?.[0]?.node?.defaultRootCauseConnection?.edges?.[0]?.node?.code;
            await this.taskGeneralModel.update({
              where:{id:+taskId, isCanceled:false, isDeleted:false},
              update: {
                updatedAt
              },
              connect: {

                rootCause: [{
                  where: {node:{code:rootCauseCode, isCanceled:false, isDeleted:false}},
                  edge: {isCanceled:false, isDeleted:false},
                  overwrite:false
                }]
              }
            })


          }
            
      this.taskOgmService.dispatchTaskNotifications({
        taskId: taskId,
        topic: NotificationTopic.TASK_REJECTED,
        language,
        header
      }).catch(error => {
        this.logger.error('Failed to dispatch task creation notification:', error);
      });




        } 
      }
    }
    catch(error) {
      throw(error)
    }
  }  

  async changeUserGroupOfTask(header, params:IdentifierLabelDto) {
    try {
      const {user, language} = header
      const {identifier:taskId, identifier_target: newGroupId} = params;
     const updatedAt = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      const task =  await this.taskGeneralModel.find({
        where: {id:+taskId, isCanceled:false, isDeleted:false},
        selectionSet: `{

         workSpaceCurrrentStateConnection(where: {node:{isCanceled:false, isDeleted:false},
          edge:{isCanceled:false, isDeleted:false , OR: [{hasAssignedToUser:false},{hasDone: false}]           }}) {
            edges {
              hasAssignedToUser
              hasDone
              selectedUserGroupId
              node {
                id
                willAssignToUserGroupsConnection(where: {node:{isCanceled:false, isDeleted:false},
                     edge:{isCanceled:false, isDeleted:false}}) {
                       edges {
                         node {
                           id
                         }
                       }
                    }

                assignedUserConnection(where: {node:{isCanceled:false, isDeleted:false},
                     edge:{isCanceled:false, isDeleted:false, taskId:${+taskId}, hasDone:false}}) {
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

      if (task?.[0]?.workSpaceCurrrentStateConnection?.edges?.length == 1) {
        if (!task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.selectedUserGroupId ||
          task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.selectedUserGroupId != +newGroupId
        ) {
          const group = task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.
             willAssignToUserGroupsConnection?.edges?.filter(item => item?.node?.id == +newGroupId)
          if (group?.length > 0) {


            if (task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser) {
             let cypher = `match(n:Task)-[r:CURRENT_STATE]->(m:State) where id(n) = ${+taskId} and 
              id(m)= ${+task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id} 
               set r.hasAssignedToUser= false)`;
             await this.neo4jService.write(cypher);
             cypher = `match(n:Task)-[r:CURRENT_STATE]->(m:State) where id(n) = ${+taskId} and 
              id(m)= ${+task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id} 
               remove r.userStartDate`;
              await this.neo4jService.write(cypher);  

              await this.taskGeneralModel.update({
                where: { id: +taskId, isCanceled: false, isDeleted: false },
                update: {
                  updatedAt: updatedAt,
                }
              });

              await this.stateModel.update({
              where: {id:+task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id, isCanceled:false, isDeleted:false},
              update: {
                
                assignedUser: [{
                  where: {
                    node: {isCanceled:false, isDeleted:false},
                    edge: {isCanceled:false, isDeleted:false, taskId:+taskId, hasDone:false}
                  },
                  update: {
                    edge: {hasDone: true}
                  }
                }]
              }
            });
            }

            await this.taskGeneralModel.update({
              where: {id:+taskId, isCanceled:false, isDeleted:false},
              update: {
                updatedAt,
                workSpaceCurrrentState: [{
                  where: {
                    node: {id:task?.[0]?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.id},
                  },
                  update: {
                    edge: {selectedUserGroupId: +newGroupId}
                  }
                }]
              }
            });

           return 'Group change is success'

          } {
            throw new HttpException('There in no user group for this task', HttpStatus.BAD_REQUEST)
          }   
        } {
            throw new HttpException('Task is already in selected user group', HttpStatus.BAD_REQUEST)
        }
      } else {
           throw new HttpException('Current state of task is not suitable for group change (finished or in approve)', HttpStatus.BAD_REQUEST) 
      } 
     
    }
    catch(error) {
      throw error
    }
  }

   async userVirtualNodeControlAndCreate(relOutInput: IdentifierLabelDto, header) {
    const { realm, authorization } = header;
    const { identifier: userId} = relOutInput;
    try {
    let isThereUserInWorkOrder = await this.userMainModel.find({
       where: {
                isCanceled: false,
                isDeleted: false,
                realm,
              },
              selectionSet: `{
                childsConnection(where: {
                  edge: {
                    isDeleted: false,
                    isCanceled: false
                  },
                  node: {
                    referenceId: "${userId}",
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
              
              }`       

    });
    if (isThereUserInWorkOrder?.[0]?.childsConnection?.edges?.length > 0) {
      return 'success';
    }

      let originalNode;
            let userUrl = await this.configService.get("USER_URL")+ `/${userId}`
            originalNode = await this.httpService.get(userUrl , { authorization });
            if (originalNode) {
              let userInfo = {
                isDeleted:false,
                isCanceled:false,
                userName: originalNode?.properties?.username,
                url: userUrl,
                referenceId: userId,
                referenceLabel: ['User'],
                type: 'User',
                urlType: 'GET',
              }
              

              const virtualNodeControlAndCreate = await this.userMainModel.update({
                  where: {
                    isCanceled: false,
                    isDeleted: false,
                    realm,
                  },
                  connectOrCreate: {
                    childs: [
                      {
                        where: {
                          node: {
                            referenceId: userId, 
                             
                          },
                        },
                        onCreate: {
                          node: {
                            ...userInfo,
           
                          },
                          edge: { isDeleted: false, isCanceled: false },
                        },
                      },
                    ],
                  }
  
                });
              return 'success';  
            }
         return 'unsuccess';   
    }
    catch(error) {
      throw error;
    }    
  }          
}