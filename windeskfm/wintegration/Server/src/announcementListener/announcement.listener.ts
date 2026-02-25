import { HttpService } from '@nestjs/axios';
import { Controller, HttpException } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { log } from 'console';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { YYSService } from 'src/yys/yys.service';
@Controller('organizationListener')
@Unprotected()
export class AnnouncementListenerController {
  constructor(private readonly YYSService: YYSService) {}

  @EventPattern('sendAnnouncement')
  async announcenetListener(@Payload() message) {
    try {
      let announcement;
      if (message.type === 'YYS') {
        if (message.processType === 'CREATE') {
          announcement = await this.YYSService.createAnnouncement(message.payload, {
            authorization: message.authorization,
            transactionId: message.transactionId,
          });
        } else {
          console.log(message.transactionId);

          announcement = await this.YYSService.createAnnouncement(message.payload, {
            authorization: message.authorization,
            transactionId: message.transactionId,
          });
        }
      }
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }
}
