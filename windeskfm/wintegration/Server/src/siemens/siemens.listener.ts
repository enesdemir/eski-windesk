import { HttpService } from '@nestjs/axios';
import { Controller, HttpException } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { log } from 'console';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { ComponentSuppressionDto, WoUpdateStatusDto } from './dto/create.siemens.dto';
import { SiemensService } from './siemens.service';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { MongoSchemaEnum } from 'src/sap/dto/sap.response.dto';
import { Model } from 'mongoose';
import { LogDocument } from 'src/sap/schemas/log.schema';

@Controller('organizationListener')
@Unprotected()
export class SiemensListenerController {
  constructor(private readonly siemensService: SiemensService,
    private readonly configService: ConfigService,
    @InjectModel(MongoSchemaEnum.LOG) private readonly logModel: Model<LogDocument>,
  )
   {}

  @EventPattern('workOrderStatusChange')
  async sendWorkOrderStatus(@Payload() message) {
    try {
      const body: WoUpdateStatusDto = {
        woId: message.woId,
        workOrderStatus: message.woStatus,
        //,pointSystemId: message.pointSystemId, relEventID: message.relEventID
      };
      await this.siemensService.woStatusUpdate(body, {});
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }

  @EventPattern('componentSuppression')
  async componentSuppression(@Payload() message) {
    try {
      const { cmd, componentId, componentType, key, start } = message;
      const body: ComponentSuppressionDto = { cmd, componentId, componentType, key, start };
      await this.siemensService.componentSuppression(body, {});
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }

  @EventPattern('completeCreateSiemensNodes')
  async completeCreateSiemensNodesListener(@Payload() message) {
    try {
      await this.siemensService.completeCreateSiemensNodes(message);
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }




    
}


