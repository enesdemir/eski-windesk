import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { AnnouncementRepository } from './repositories/announcement.repository';
import {
  AddIntegrationToAnnouncementInput,
  CreateAnnouncementInput,
  CreateAnnouncementIntegrationInput,
  UpdateAnnouncementInput,
  UpdateAnnouncementIntegrationInput,
  UpdateAnnouncementTypeEnum,
} from 'src/graphql/gql-types';
import { AnnouncementEntity, AnnouncementIntegrationEntity } from './entities/announcement.entity';
import { assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { NOT_FOUND, UNHANDLED_OPERATION } from './exceptions/announcement.exceptions';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import * as moment from 'moment';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AnnouncementService {
  constructor(
    @Inject(RepositoryEnums.ANNOUNCEMENT)
    private readonly announcementRepository: AnnouncementRepository,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService
  ) {}

  async test() {
    try {
      const scheduleNodes = await this.announcementRepository.AnnouncementMainModel.find({
        selectionSet: `
        {
          id
          labels
          isDeleted
          realm
        }
        `,
        where: {
          isDeleted: false,
        },
      });
      return scheduleNodes;
    } catch (e) {
      throw e;
    }
  }
  async createAnnouncementIntegration(createAnnouncementIntegrationDto: CreateAnnouncementIntegrationInput, headers) {
    try {
      const { realm, authorization } = headers;

      const announcementIntegrationEntity = new AnnouncementIntegrationEntity();
      const announcementFinalObject = assignDtoPropToEntity(
        announcementIntegrationEntity,
        createAnnouncementIntegrationDto,
      );

      console.log(announcementFinalObject);

      const announcementIntegrationMainNode = await this.announcementRepository.AnnouncementIntegrationMainModel.find({
        where: { isDeleted: false, realm },
      });

      if (!announcementIntegrationMainNode.length) {
        NOT_FOUND();
      }

      const announcementIntegrationNode = await this.announcementRepository.AnnouncementIntegrationModel.create({
        input: [
          {
            ...announcementFinalObject,
            announcementIntegrationMain: {
              connect: [{ where: { node: { realm, isDeleted: false } }, edge: { isDeleted: false } }],
            },
          },
        ],
      });

      return announcementIntegrationNode.announcementIntegrations;
    } catch (e) {
      throw e;
    }
  }

  async updateAnnouncementIntegration(updateAnnouncementIntegrationDto: UpdateAnnouncementIntegrationInput, headers) {
    try {
      const { id, payload } = updateAnnouncementIntegrationDto;
      const { realm, authorization } = headers;

      let announcementNode;

      announcementNode = await this.announcementRepository.AnnouncementIntegrationModel.update({
        where: {
          id: +id,
          isDeleted: false,
        },
        update: {
          ...payload,
        },
      });

      return announcementNode.announcements;
    } catch (e) {
      throw e;
    }
  }
  async createAnnouncement(createAnnouncementDto: CreateAnnouncementInput, headers) {
    try {
      const { realm } = headers;

      createAnnouncementDto.startDate = moment
        .tz(createAnnouncementDto?.startDate, 'Turkey')
        .add(2, 'minutes')
        .toISOString(true);
      createAnnouncementDto.endDate = moment
        .tz(createAnnouncementDto?.endDate, 'Turkey')
        .add(2, 'minutes')
        .toISOString(true);

      const announcementEntity = new AnnouncementEntity();
      const announcementFinalObject = assignDtoPropToEntity(announcementEntity, createAnnouncementDto);
      delete announcementFinalObject['entegrationIDs'];

      const announcementMainNode = await this.announcementRepository.AnnouncementMainModel.find({
        where: { realm, isDeleted: false },
      });

      if (!announcementMainNode.length) {
        NOT_FOUND();
      }

      const announcementNode = await this.announcementRepository.AnnouncementModel.create({
        input: [
          {
            ...announcementFinalObject,
            announcementMain: {
              connect: [{ where: { node: { realm, isDeleted: false } }, edge: { isDeleted: false } }],
            },
          },
        ],
      });
      return announcementNode.announcements;
    } catch (e) {
      throw e;
    }
  }

  async addIntegrationToAnnouncement(addIntegrationToAnnouncementInput: AddIntegrationToAnnouncementInput, headers) {
    try {
      const { authorization } = headers;
      let { integrationIDs, id } = addIntegrationToAnnouncementInput;

      integrationIDs = [...new Set(integrationIDs)];

      let announcementNode = await this.announcementRepository.AnnouncementModel.find({
        where: { id: +id, isDeleted: false },
      });
      if (!announcementNode.length) {
        NOT_FOUND();
      }
      for (let index = 0; index < integrationIDs.length; index++) {
        const announcementIntegrationNode = await this.announcementRepository.AnnouncementIntegrationModel.update({
          where: { id: +integrationIDs[index], isDeleted: false },
          connect: {
            announcement: [{ where: { node: { id: +id } }, edge: { isDeleted: false } }],
          },
        });

        let announcementNodeTransactionInfo = await this.announcementRepository.AnnouncementModel.find({
          selectionSet: `{
            transactionId
            announcementIntegrationConnection (
              where : {node : {id : ${integrationIDs[index]}, isDeleted : false}, edge : {isDeleted : false}}
            ) {
              edges {
                node {
                  transactionId
                }
              }  
            } 
          }`,
          where: { id: +id, isDeleted: false },

        });

        //Kafka İle wintegration katmanına gönderilecek

        const announcementVirtualDto = {
          payload: {
            wdId: id,
            title: announcementNode[0].title,
            description: announcementNode[0].description,
            startDate: moment.tz(announcementNode[0].startDate, 'Asia/Dhaka').toISOString(true), //Daha sonra timezone generic hale getirilmeli
            endDate: moment.tz(announcementNode[0].endDate, 'Asia/Dhaka').toISOString(true), //Daha sonra timezone generic hale getirilmeli
            announcementStatus: announcementNode[0].announcementStatus,
          },
          processType: 'CREATE',
          transactionId: announcementNodeTransactionInfo?.[0]?.transactionId,
          type: announcementIntegrationNode.announcementIntegrations[0].type,
          url: announcementIntegrationNode.announcementIntegrations[0].createAnnouncementWintegrationUrl,
        };

        if (!announcementIntegrationNode?.announcementIntegrations.length) {
          NOT_FOUND();
        }

        const announcementWintegrationUrl = await this.configService.get('WINTEGRATION_YYS_ANNOUNCEMENT_URL');

        console.log('ANNOUNCEMENT servis  ANNOUNCEMENT WINTEGRATION a  YE GÖNDERİLİYOR');
        const n8nusername = await this.configService.get("N8N_USER_NAME");
        const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
        const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
        const n8nAuth = {
          "Authorization": `Basic ${apikey}`
        };
        await this.httpService.post(announcementWintegrationUrl,announcementVirtualDto, n8nAuth);
        
        console.log('ANNOUNCEMENT servis  ANNOUNCEMENT WINTEGRATION a  YE GÖNDERİLDİ');
      //  await this.kafkaService.producerSendMessage('sendAnnouncement', JSON.stringify(announcementVirtualDto));
      }
      return announcementNode;
    } catch (e) {
      
      throw e;
    }
  }

  async updateAnnouncement(updateAnnouncementDto: UpdateAnnouncementInput, headers) {
    try {
      const { id, payload } = updateAnnouncementDto;
      const { realm, authorization } = headers;

      let announcementNode;

      if (payload.updateAnnouncementTypeEnum === UpdateAnnouncementTypeEnum.UPDATE) {
        delete payload.updateAnnouncementTypeEnum;
        announcementNode = await this.announcementRepository.AnnouncementModel.update({
          where: {
            id: +id,
            isDeleted: false,
            announcementMain_SOME: { realm, isDeleted: false },
          },
          update: {
            ...payload,
          },
        });
      } else if (payload.updateAnnouncementTypeEnum === UpdateAnnouncementTypeEnum.DELETE) {
        delete payload.updateAnnouncementTypeEnum;
        announcementNode = await this.announcementRepository.AnnouncementModel.update({
          where: {
            id: +id,
            isDeleted: false,
            announcementMain_SOME: { realm, isDeleted: false },
          },
          update: {
            announcementStatus: payload.announcementStatus,
            isDeleted: true,
          },
        });
      } else {
        UNHANDLED_OPERATION();
      }

      const integrationNodes = await this.announcementRepository.AnnouncementIntegrationModel.find({
        where: { announcement_SOME: { id: +id } },
      });

      for (let index = 0; index < integrationNodes.length; index++) {
        const announcementVirtualDto = {
          payload: {
            wdId: announcementNode.announcements[0].id.toString(),
            title: announcementNode.announcements[0].title,
            description: announcementNode.announcements[0].description,
            startDate: announcementNode.announcements[0].startDate,
            endDate: announcementNode.announcements[0].endDate,
            announcementStatus: announcementNode.announcements[0].announcementStatus,
          },
          transactionId: announcementNode.announcements[0].transactionId,
          processType: 'UPDATE',
          authorization,
          type: integrationNodes[index].type,
        };
        console.log(announcementVirtualDto);

        await this.kafkaService.producerSendMessage('sendAnnouncement', JSON.stringify(announcementVirtualDto));
      }
      return announcementNode.announcements;
    } catch (e) {
      throw e;
    }
  }
}
