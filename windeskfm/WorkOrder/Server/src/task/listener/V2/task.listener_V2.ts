import { Controller, HttpException, UseFilters, Logger } from '@nestjs/common';
import { EventPattern, Payload, RpcException } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { WorkOrderTopics } from 'src/common/const/kafta.topic.enum';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('taskListener')
@Unprotected()
export class TaskListenerControllerV2 {
  constructor(
    private readonly taskOGMService: TaskOGMService,
    private readonly kafkaService: NestKafkaService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler
  ) {}

  @EventPattern('createIssueTaskForOtherService')
  async createIssueTask(@Payload() message) {
    try {

       const createdTask = await this.taskOGMService.createTaskWithOGM(message.createTaskInput, message.header);
    
       if (createdTask?.["length"] > 0) {
          const payload =    createdTask[0];
          payload["header"] = message.header;
          payload["createYYSDto"] = message.createYYSDto;
          payload["trId"] = message.trId;
          payload["yysNode"] = message.yysNode;
          payload["yysRootNode"] = message.yysRootNode;
          payload["labels"] = ['Task','Issue'];

          const wintUrl = await this.configService.get('WINTEGRATION_YYS_URL')+'/complete/create/yys/nodes/listener';
          await this.httpService.post(wintUrl, payload, { authorization:payload["header"]["authorization"] });
          }
      else {
          throw new RpcException('Task creation failed');
      }  
    } catch (error) {
          console.log(error);
          throw new HttpException(error, 500);
    }
  }

  @EventPattern('createFaultTaskForOtherService')
  async createTask(@Payload() message) {
    try {
      
       const createdTask = await this.taskOGMService.createTaskWithOGM(message.createTaskInput, message.header);
      
       if (createdTask?.["length"] > 0) {
       
          const payload =    createdTask[0];
          payload["header"] = message.header;
          payload["createSiemensDto"] = message.createSiemensDto;
          payload["trId"] = message.trId;
          payload["siemensFaultNode"] = message.siemensFaultNode;
          payload["siemnsRootNode"] = message.siemnsRootNode;
       
          await this.kafkaService.producerSendMessage('completeCreateSiemensNodes', JSON.stringify(payload));
      }
      else {
        throw new RpcException('Task creation failed');
      }  
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }
  
  // @EventPattern( WorkOrderTopics.socket_event)
  // async createTaskResponse(@Payload() message) {
  //   try {
  //       console.log('createTaskResponse', message);
       
  //     }
  //    catch (error) {
  //     console.log(error);
  //     throw new HttpException(error, 500);
  //   }
  // }
}
 

