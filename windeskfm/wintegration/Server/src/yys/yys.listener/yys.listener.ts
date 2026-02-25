import { HttpService } from '@nestjs/axios';
import { Controller, HttpException } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { log } from 'console';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { YYSService } from 'src/yys/yys.service';
@Controller('yysOperationListener')
export class YysListenerController {
  constructor(private readonly YYSService: YYSService) {}

  @EventPattern('completeCreateYysNodes')
  async completeCreateYysNodesListener(@Payload() message) {
    try {

       await this.YYSService.completeCreateYysNodes(message);
       
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }
}
