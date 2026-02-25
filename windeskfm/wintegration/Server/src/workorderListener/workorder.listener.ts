import { HttpService } from '@nestjs/axios';
import { Controller, Get, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';
import { MongoSchemaEnum } from 'src/sap/dto/sap.response.dto';
import { LogDocument, SiemensLogDocument } from 'src/sap/schemas/log.schema';
import * as moment from 'moment';

@Controller('workorderListener')
@Unprotected()
export class WorkOrderListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @InjectModel(MongoSchemaEnum.LOG) private readonly logModel: Model<LogDocument>,
     @InjectModel(MongoSchemaEnum.SIEMENSLOG) private readonly siemensLogModel: Model<SiemensLogDocument>,
  ) {}

  @EventPattern(WintegrationTopics.INTEGRATION_LOG_TOPIC)
  async workorderLogListener(@Payload() message) {
    try {
      const appLocaleTimeLang = await this.configService.get('APPLICATION_LOCAL_TIME_LANGUAGE');

      let msg = {};

      if (message.activityName == 'Request State') {
        //date formatı burada değiştirildi, geldiği yerde dokunulmadı
        // const taskUrl = await this.configService.get('TASK_URL')+'/'+message.task;
        // const task = await this.httpService.get(taskUrl,{})
        let taskType;
        if (message.taskType?.length > 0) {
          for (let i = 0; i < message.taskType.length; i++) {
            if (message.taskType[i] != 'Task') {
              taskType = message.taskType[i];
            }
          }
        }

        msg = {
          transactionId: message.transactionId,
          // date: moment().add(3, 'hour').locale('tr').format(),
          date: message.date,
          activityName: message.activityName,
          state: message.state,
          groups: message.groups,
          user: message.user,
          wdId: message.task,
          ...(taskType && { windeskTaskType: taskType }),
        };
      } else {
        const { date, ...rest } = message;

        //msg = { date: moment().add(3, 'hour').locale('tr').format(), ...rest };
        msg = { date, ...rest };
      }

      const logEntry = new this.logModel(msg);
      return await logEntry.save();
    } catch (error) {
      throw error;
    }
  }


  @EventPattern(WintegrationTopics.INTEGRATION_LOG_TOPIC_SIEMENS)
    async workorderLogListenerSiemens(@Payload() message) {
      try {
        //const message = JSON.parse(message1);
        const appLocaleTimeLang = await this.configService.get('APPLICATION_LOCAL_TIME_LANGUAGE');
  
        let msg = {};
  
        if (message.activityName == 'Request State') {

          let taskType;
          if (message.taskType?.length > 0) {
            for (let i = 0; i < message.taskType.length; i++) {
              if (message.taskType[i] != 'Task') {
                taskType = message.taskType[i];
              }
            }
          }
  
          msg = {
            transactionId: message.transactionId,
            date: message.date,
            activityName: message.activityName,
            state: message.state,
            groups: message.groups,
            user: message.user,
            wdId: message.task,
            ...(taskType && { windeskTaskType: taskType }),
          };
        } else {
          const { date, ...rest } = message;
          msg = { date, ...rest };
        }
  
        const siemenslogEntry = new this.siemensLogModel(msg);
        await siemenslogEntry.save();
        let x = siemenslogEntry.toJSON();
        console.log(x)

// const allLogs = await this.siemensLogModel.find({});
// console.log("-----------------------------",allLogs);

      } catch (error) {
        throw error;
      }
    }
 }
