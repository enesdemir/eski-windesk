/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { YYSInterface } from 'src/common/interface/sap.interface ';
import { CreateYYSDto } from '../dto/create.yys.dto';
import { YYSEntity } from '../entities/header.entity';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { InvalidRequest } from 'src/common/bad.request.exception';
import { invalid_request } from 'src/common/const/custom.error.object';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { YYSAddClassificationDto } from '../dto/yys.addClassification.dto';
import { RequestStatusEnum } from 'src/common/const/classification.enum';
import { CreateYYSAnnouncementDto } from '../dto/create.announcement.dto';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
const FormData = require('form-data');
const mime = require('mime-types');
import * as moment from 'moment';
@Injectable()
export class InfraRepository implements YYSInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly kafkaService: NestKafkaService,
  ) {}
  async createAnnouncement(createAnnouncementDto: CreateYYSAnnouncementDto, header: any) {
    try {
      const { transactionId } = createAnnouncementDto;
      const yysAnnouncementUrl = await this.configService.get('YYS_ANNOUNCEMENT_URL');
      const YYSBasicKey = await this.configService.get('YYS_BASIC_KEY');
      console.log(createAnnouncementDto);

      createAnnouncementDto.payload['wdAnnouncemetStatus'] = createAnnouncementDto?.payload?.announcementStatus;
      delete createAnnouncementDto?.payload?.announcementStatus;
      let reqLogObj = {
        transactionId,
        activityName: 'YYScreateAnnouncement',
        date: moment().toISOString(true),
        requestBody: createAnnouncementDto?.payload,
        type: 'request',
        integrationType: 'YYS',
      };
 
      console.log('********* '+yysAnnouncementUrl+' **********(YYS gönderim öncesi)  payload === ', createAnnouncementDto);

      console.log("WINTEGRATION ANNOUNCEMENT YYS YE GÖNDERİLİYOR");
      const announcement = await this.httpService.post(yysAnnouncementUrl, createAnnouncementDto.payload, {
        Authorization: YYSBasicKey,
        'X-Global-Transaction-Id': transactionId,
        YYSApiKey: YYSBasicKey,
      });
      console.log("WINTEGRATION ANNOUNCEMENT YYS YE GÖNDERİLDİ");
      console.log('********* '+yysAnnouncementUrl+' **********(YYS gönderim respose  ===== )',announcement);


      let resLogObj = {
        transactionId,
        activityName: 'YYS Announcement Service',
        date: moment().toISOString(true),
        requestBody: createAnnouncementDto?.payload,
        responseBody: announcement,
        type: 'response',
        integrationType: 'YYS',
      };
      await this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));
      console.log('yys-responce', announcement);

      return { wdId: createAnnouncementDto.payload.wdId, message: 'success', status: 200 };
    } catch (error) {
      throw error;
    }
  }
  async getYYS(id: number, header: any) {
    try {
      const type = typeof +id;

      if (!id || type !== 'number') {
        throw new HttpException({ code: '9505' }, 400);
      }
      const yysNode = await this.neo4jService.findByIdAndFilters(id, [Neo4jLabelEnum.YYS], {
        isDeleted: false,
      });

      if (!yysNode.properties) {
        invalid_request({ id });
      }
      return yysNode.properties;
    } catch (error) {
      if (error.response?.code) {
        console.log(error.response?.code);
        console.log(error.response?.message);

        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }

          if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
            InvalidRequest();
          }
        } else if (code >= 9500 && code <= 9750) {
          console.log('hereeeeee');

          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
          }

          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }
        } else {
          throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async createYYS(createYYSDto: CreateYYSDto, header) {
    try {
      const trId = generateUuid();
      const { realm, authorization } = header;
      let otherSystemTransactionId;

      if (header['X-Global-Transaction-Id']) {
        otherSystemTransactionId = header['X-Global-Transaction-Id'];
      } else if (header['x-global-transaction-id']) {
        otherSystemTransactionId = header['x-global-transaction-id'];
      } else {
        otherSystemTransactionId = 'test';
      }

      const yysEntity = new YYSEntity();

      const yysObject = assignDtoPropToEntity(yysEntity, createYYSDto);
      yysObject['status'] = 1;

      const yysRootNode = await this.neo4jService.findByLabelAndFilters(['YysMain'], { realm });

      const yysNode = await this.neo4jService.createNode(yysObject, [Neo4jLabelEnum.YYS]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        yysRootNode[0].get('n').identity.low,
        yysRootNode[0].get('n').labels,
        { isDeleted: false },
        yysNode.identity.low,
        yysNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      const createTaskUrl = await this.configService.get('CREATE_TASK_URL');
      const { requestTitle, requestDescription } = createYYSDto;
      //const workSpaceId = await this.configService.get('YYS_WORKSPACE_ID');

      // const x = {
      //   //idLabel: { label: ['WorkSpace'], identifier: workSpaceId },
      //   name: requestTitle,

      //   requestedBy: [header?.user?.id],
      //   description: requestDescription,
      //   //appointmentDate: "2023-06-19 13:19:26",
      //   templatedBy: ['Issue001'],
      //   priority: createYYSDto['priority'],
      //   issueRequestType: createYYSDto['requestType'],
      //   otherService: { service: 'Yys', id: yysNode.identity.low, integration_code: yysNode.properties.id, integrationTransactionId: otherSystemTransactionId, fromIntegration: true },
      //   url: 'WINTEGRATION_YYS_URL',
      //   isMyWork: true   // dmn ile belirlenen workspace e gitmesi için

      // };
      const wintYysUrl = await this.configService.get('WINTEGRATION_YYS_URL');

      const userGetByEmailUrlOrOtherUserProps = await this.configService.get('USER_URL');
      const requestByUserFomDb = await this.httpService.post(userGetByEmailUrlOrOtherUserProps, {email:  createYYSDto?.email} , { authorization });

    
       const facilityStructureUrl = await this.configService.get('FACILITY_STRUCTURE_URL')+`/get/space/by/code/${createYYSDto?.uniqueId}`;
      let facilityStructureResponse;
      if (createYYSDto?.uniqueId) {
        facilityStructureResponse = await this.httpService.get(facilityStructureUrl, { authorization });
      }
       

      const y = {
        createTaskInput: {
          createTaskParamsInput: {
            isMyWork: true,
          },
          taskPropsInput: {
            name: requestTitle,
            description: requestDescription,
            timeZone: 'otherServiceTimeZone', //workorder da task create edilirken workorder env den timeZone set edilecek.

            fromIntegration: true,
            integrationCode: yysNode.properties.id,
            integrationSource: 'Yys',
            integrationTransactionId: otherSystemTransactionId,

            url: wintYysUrl,
            urlType: 'GET',
          },
          createTaskRelationsInCodeInput: {
           priority: [createYYSDto['priority']],
           templatedBy: "Issue001",
           issueRequestType: [createYYSDto['requestType']],
        },
        createTaskRelationsOutInput: {

          ...(facilityStructureResponse && {requestedSpaces: [{id:facilityStructureResponse?.id?.toString(), label: ["Space"] }]}),
  
          requestedBy: requestByUserFomDb?.length == 1 ? [{id: requestByUserFomDb[0]?.referenceId, label: ["User"] }]: [],
                 


          

          referenceId: [{
            id:  yysNode.identity.low.toString(),
            label: [
              "Yys"
            ]
          }] 
        }
       },
       header,
       createYYSDto,
       trId,
       yysNode,
       yysRootNode
      }
      console.log("------------------------------------------------------", "createIssueTaskForOtherService topic")
      await this.kafkaService.producerSendMessage('createIssueTaskForOtherService', JSON.stringify(y));


      return {transactionId: otherSystemTransactionId , id: createYYSDto.id, wdId: yysNode.identity.low.toString() }; 
                                                                             //buranın taskid olması gerekir aslında  

      // let createdTask = await this.httpService.post(createTaskUrl, y, { authorization });

      // //////    files ////////////////////////////////////////////////
      // let attachedDocuments;
      // let attachedDocumentsName;
      // let attachedImages;
      // let attachedImagesName;

      // const yysFileUrl = this.configService.get('YYS_FILE_READ_URL');
      // const fileReadKey = await this.configService.get('YYS_FILE_READ_BASIC_KEY');

      // try {
      //   if (createYYSDto['fileUrl']) {
      //     const fileUrlArr = createYYSDto['fileUrl'].split('&');
      //     const path = fileUrlArr[0].split('=')[1];
      //     attachedDocumentsName = fileUrlArr[1].split('=')[1];

      //     const attachedDocumenttUrl = yysFileUrl + '?path=' + path + '&filename=' + attachedDocumentsName;
      //     attachedDocuments = await this.httpService.get(attachedDocumenttUrl, { Authorization: fileReadKey });

      //     attachedDocuments = await this.httpService.get(
      //       attachedDocumenttUrl,
      //       { Authorization: fileReadKey },
      //       { responseType: 'arraybuffer' },
      //     );
      //     const mimeType = mime.lookup(attachedDocumentsName.split('.')[2]);
      //     const files = {
      //       buffer: attachedDocuments,
      //       fieldname: 'files',
      //       mimeType,
      //       originalname: attachedDocumentsName,
      //     };

      //     const formData = new FormData();
      //     formData.append('document', JSON.stringify(files));
      //     formData.append(
      //       'body',
      //       JSON.stringify({ id: createdTask.id, labels: ['Task'], key: createdTask.properties.key }),
      //     );
      //     const taskFileUploadUrl = this.configService.get('CREATE_TASK_URL') + '/addDocumentsImages';

      //     await this.httpService.post(taskFileUploadUrl, formData, {
      //       authorization,
      //       'Content-Type': 'multipart/form-data',
      //     });
      //   }
      // } catch (error) {
      //   console.log('Doküman hatalı');
      //   //console.log(error);
      // }

      // try {
      //   if (createYYSDto['pictureUrl']) {
      //     const fileUrlArr = createYYSDto['pictureUrl'].split('&');
      //     const path = fileUrlArr[0].split('=')[1];
      //     attachedImagesName = fileUrlArr[1].split('=')[1];
      //     const attachedImagestUrl = yysFileUrl + '?path=' + path + '&filename=' + attachedImagesName;
      //     attachedImages = await this.httpService.get(attachedImagestUrl, { Authorization: fileReadKey });

      //     attachedImages = await this.httpService.get(
      //       attachedImagestUrl,
      //       { Authorization: fileReadKey },
      //       { responseType: 'arraybuffer' },
      //     );

      //     const mimeType = mime.lookup(attachedImagesName.split('.')[2]);
      //     const files = { buffer: attachedImages, fieldname: 'files', mimeType, originalname: attachedImagesName };

      //     const formData = new FormData();
      //     formData.append('document', JSON.stringify(files));
      //     formData.append(
      //       'body',
      //       JSON.stringify({ id: createdTask.id, labels: ['Task'], key: createdTask.properties.key }),
      //     );
      //     const taskFileUploadUrl = this.configService.get('CREATE_TASK_URL') + '/addDocumentsImages';

      //     await this.httpService.post(taskFileUploadUrl, formData, {
      //       authorization,
      //       'Content-Type': 'multipart/form-data',
      //     });
      //   }
      // } catch (error) {
      //   console.log('Dosya hatalı');
      // }
      // ////////////////////////////// files sonu  ////////////////////////////////

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   yysRootNode[0].get('n').identity.low,
      //   yysRootNode[0].get('n').labels,
      //   { isDeleted: false },
      //   yysNode.identity.low,
      //   yysNode.labels,
      //   { isDeleted: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false, trId },
      //   RelationDirection.RIGHT,
      // );

      // const virtualNodeProps = new VirtualNode();

      // const getTaskUrl = (await this.configService.get('CREATE_TASK_URL')) + '/' + createdTask.id;

      // virtualNodeProps['url'] = getTaskUrl;
      // virtualNodeProps['urlType'] = 'GET';
      // virtualNodeProps['referenceId'] = createdTask.id;
      // virtualNodeProps['referenceLabel'] = createdTask.labels;
      // virtualNodeProps['type'] = 'task';
      // virtualNodeProps['virtualPropertyField'] = 'name';
      // //virtualNodeProps['name'] = createdTask.properties['name'];
      // virtualNodeProps['trId'] = trId;

      // const createdVirtualNode = await this.neo4jService.createNode(virtualNodeProps, [
      //   Neo4jLabelEnum.YYS,
      //   Neo4jLabelEnum.TASK,
      //   Neo4jLabelEnum.ISSUE,
      //   Neo4jLabelEnum.VIRTUAL,
      // ]);

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   yysNode.identity.low,
      //   yysNode.labels,
      //   { isDeleted: false },
      //   createdVirtualNode.identity.low,
      //   createdVirtualNode.labels,
      //   { isDeleted: false },
      //   'CREATED_BY',
      //   { isDeleted: false },
      //   RelationDirection.RIGHT,
      // );

      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   yysNode.identity.low,
      //   yysNode.labels,
      //   { isDeleted: false },
      //   createdVirtualNode.identity.low,
      //   createdVirtualNode.labels,
      //   { isDeleted: false },
      //   'PARENT_OF',
      //   { isDeleted: false },
      //   RelationDirection.RIGHT,
      // );
      // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      //   yysNode.identity.low,
      //   yysNode.labels,
      //   { isDeleted: false },
      //   createdVirtualNode.identity.low,
      //   createdVirtualNode.labels,
      //   { isDeleted: false },
      //   RelationName.HAS_VIRTUAL_RELATION,
      //   { isDeleted: false },
      //   RelationDirection.RIGHT,
      // );

      // const wdId = yysNode.identity.low;
      // return { wdId, id: createYYSDto.id };
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }
        } else if (code >= 9500 && code <= 9750) {
          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
          }

          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            throw new HttpException(
              { message: 'bu alan üzerinde artık işlem yapılamaz', code: 400 },
              HttpStatus.BAD_REQUEST,
            );
          }
        } else {
          throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async sendRequestState(yYSRequestStateDto, header) {
    try {
      const { realm, authorizationi, language } = header;
      const yysUrl = await this.configService.get('YYS_REQUEST_UPDATE_URL');
      const YYSBasicKey = await this.configService.get('YYS_BASIC_KEY');
      const appLocaleTimeLang = await this.configService.get('APPLICATION_LOCAL_TIME_LANGUAGE');

      let taskVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.YYS],
        { isDeleted: false, id: yYSRequestStateDto?.Id },
        [Neo4jLabelEnum.TASK, Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.YYS, Neo4jLabelEnum.ISSUE],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
        false,
      );

      if (yYSRequestStateDto?.RequestStatus == RequestStatusEnum.RequestStatus3) {
        if (taskVirtualNode?.length > 0) {
          if (language == 'tr') {
            yYSRequestStateDto.Status_Desc =
              taskVirtualNode[0]?.get('children').properties.name + ' talebi tamamlandı.';
          } else {
            yYSRequestStateDto.Status_Desc =
              'Request ' + taskVirtualNode[0]?.get('children').properties.name + ' completed.';
          }
        }
      }

      if (
        yYSRequestStateDto?.RequestStatus == RequestStatusEnum.RequestStatus3 ||
        yYSRequestStateDto?.RequestStatus == RequestStatusEnum.RequestStatus4
      ) {
        // let newDate =
        //   yYSRequestStateDto?.StatusDate.substring(0, 10) +
        //   'T' +
        //   yYSRequestStateDto?.StatusDate.substring(11, 19) +
        //   '.279Z';
        // console.log('**********************', newDate);
        // //yYSRequestStateDto.StatusDate = "2023-09-24T08:21:04.279Z";
        // yYSRequestStateDto.StatusDate = newDate;
       
        //yYSRequestStateDto.StatusDate = moment().add(3, 'hour').locale('tr').format();
       
      }

      const body = {
        id: yYSRequestStateDto?.Id,
        wdId: taskVirtualNode[0]?.get('children').properties.referenceId.toString(),
        requestStatus: yYSRequestStateDto?.RequestStatus,
        newArea: '',
        requestAnswer: yYSRequestStateDto?.Status_Desc,
        dateOfSolution: yYSRequestStateDto?.StatusDate,
      };
      console.log(body)

     
      const res = await this.httpService.put(yysUrl, body, { "X-Global-Transaction-Id": yYSRequestStateDto.transactionId,"YYSApiKey":YYSBasicKey, Authorization: YYSBasicKey });
     
     
    } catch (error) {
      console.log('YYS güncelleme hatası ...................................................');
    }
  }

  async addRequestType(yYSAddClassificationDto: YYSAddClassificationDto, header) {
    try {
      const { realm, authorization } = header;

      if (yYSAddClassificationDto.ClassificationName == 'IssueRequestType') {
        yYSAddClassificationDto.ClassificationName = 'RequestType';
      }

      if (yYSAddClassificationDto.Names?.length > 0) {
        for (let i = 0; i < yYSAddClassificationDto.Names.length; i++) {
          let lang = yYSAddClassificationDto.Names[i].VariableName.split('_')[1];
          const clsRootNode = await this.neo4jService.findByLabelAndFilters(
            [yYSAddClassificationDto.ClassificationName + '_' + lang],
            { isDeleted: false, realm },
            [],
          );
          if (clsRootNode?.length > 0) {
            const code = yYSAddClassificationDto.Id;
            const clsNode = await this.neo4jService.findChildrensByIdAndFilters(
              clsRootNode[0].get('n').identity.low,
              clsRootNode[0].get('n').labels,
              { isDeleted: false },
              [yYSAddClassificationDto.ClassificationName],
              { isDeleted: false, code: code, language: lang },
              RelationName.PARENT_OF,
              { isDeleted: false },
              '',
              false,
            );
            if (clsNode?.length > 0) {
              //node update
              await this.neo4jService.updateByIdAndFilter(
                clsNode[0].get('children').identity.low,
                clsNode[0].get('children').labels,
                { isDeleted: false },
                [],
                { name: yYSAddClassificationDto.Names[i].Value },
              );
            } else {
              // node add
              const body = {
                canDelete: true,
                code: yYSAddClassificationDto.Id,
                createdAt: '',
                isActive: true,
                isDeleted: false,
                key: '',
                language: yYSAddClassificationDto.Names[i].VariableName.split('_')[1],
                name: yYSAddClassificationDto.Names[i].Value,
                tag: [],
                updatedOn: '',
              };

              const createdNode = await this.neo4jService.createNode(body, [
                yYSAddClassificationDto.ClassificationName,
              ]);

              if (yYSAddClassificationDto.Id.split('_')[1] == '0') {
                const parentClassNode = await this.neo4jService.findByLabelAndFilters(
                  [
                    yYSAddClassificationDto.ClassificationName +
                      '_' +
                      yYSAddClassificationDto.Names[i].VariableName.split('_')[1],
                  ],
                  { isDeleted: false, realm, language: yYSAddClassificationDto.Names[i].VariableName.split('_')[1] },
                  [],
                );
                if (parentClassNode?.length > 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    parentClassNode[0].get('n').identity.low,
                    parentClassNode[0].get('n').labels,
                    { isDeleted: false },
                    createdNode.identity.low,
                    createdNode.labels,
                    { isDeleted: false },
                    RelationName.PARENT_OF,
                    { isDeleted: false },
                    RelationDirection.RIGHT,
                  );
                }
              } else {
                const parentClassNode = await this.neo4jService.findByLabelAndFilters(
                  [yYSAddClassificationDto.ClassificationName],
                  {
                    isDeleted: false,
                    code: yYSAddClassificationDto.Id.split('_')[0] + '_0',
                    language: yYSAddClassificationDto.Names[i].VariableName.split('_')[1],
                  },
                  [],
                );
                if (parentClassNode?.length > 0) {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    parentClassNode[0].get('n').identity.low,
                    parentClassNode[0].get('n').labels,
                    { isDeleted: false },
                    createdNode.identity.low,
                    createdNode.labels,
                    { isDeleted: false },
                    RelationName.PARENT_OF,
                    { isDeleted: false },
                    RelationDirection.RIGHT,
                  );
                }
              }
            }
          }
        }
      }

      await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.CLASSIFICATION],
        { isDeleted: false, realm },
        [yYSAddClassificationDto.ClassificationName],
        { isDeleted: false, code: yYSAddClassificationDto.Id },
        RelationName.PARENT_OF,
        { idDeleted: false },
        '',
        false,
      );

      const YYSBasicKey = await this.configService.get('YYS_REQUEST_TYPE_BASIC');

      const idArr = yYSAddClassificationDto.Id.split('_');

      let yysUrl;

      let body = {};
      for (let i = 0; i < yYSAddClassificationDto.Names.length; i++) {
        body[yYSAddClassificationDto.Names[i].VariableName] = yYSAddClassificationDto.Names[i].Value;
      }

      if (idArr[1] == '0') {
        body['requestTypeEntegrationCode'] = idArr[0];
        yysUrl = await this.configService.get('YYS_ADD_REQUEST_TYPE_URL');
      } else {
        body['requestTypeEntegrationCode'] = idArr[0];
        body['requestSubTypeEntegrationCode'] = idArr[1];
        yysUrl = await this.configService.get('YYS_ADD_SUB_REQUEST_TYPE_URL');
      }
  
      body['isActive'] = yYSAddClassificationDto.isActive;
      console.log('*********'+yysUrl+'**********(YYS gönderim öncesi (request type ekleme))  payload ====',body);
      const res = await this.httpService.post(yysUrl, body,  {"YYSApiKey":YYSBasicKey, Authorization: YYSBasicKey });
      console.log('********* '+yysUrl+' **********(YYS gönderim sonrası (request type ekleme)) response ====',res);
      console.log(res);
    } catch (error) {
      console.log('YYS request type ekleme hatası ...................................................');
    }
  }

  async deleteRequestType(requestTypeCode:string, language, header) {
    try {
      const { realm, authorization} = header;
      const requestTypeEntegrationCode = requestTypeCode.split('_')[0]; 
      let requestSubTypeEntegrationCode;
      
      if (requestTypeCode?.split('_')[1] !== "0") {
        requestSubTypeEntegrationCode = requestTypeCode.split('_')[1];
      }
  
        
      const YYSBasicKey = await this.configService.get('YYS_REQUEST_TYPE_BASIC');
      if (requestSubTypeEntegrationCode) {

        const yysUrl = await this.configService.get('YYS_DELETE_SUB_REQUEST_TYPE_URL')+`?RequestTypeEntegrationCode=${requestTypeEntegrationCode}&RequestSubTypeEntegrationCode=${requestSubTypeEntegrationCode}&language=${language}`;

        console.log("WINTEGRATION  SUB REQUEST TYPE SİLİNMEK ÜZERE YYS YE GÖNDERİLİYOR");
        const res = await this.httpService.delete(yysUrl,  {"YYSApiKey":YYSBasicKey, Authorization: YYSBasicKey });
        console.log("WINTEGRATION  SUB REQUEST TYPE SİLİNMEK ÜZERE YYS YE GÖNDERİLDİ");
        return res;
      }
      else if (requestTypeEntegrationCode) {
        const yysUrl = await this.configService.get('YYS_DELETE_REQUEST_TYPE_URL')+`?EntegrationCode=${requestTypeEntegrationCode}&language=${language}`; 
                                                                                
        console.log("WINTEGRATION  REQUEST TYPE SİLİNMEK ÜZERE YYS YE GÖNDERİLİYOR");
        const res = await this.httpService.delete(yysUrl,  {"YYSApiKey":YYSBasicKey, Authorization: YYSBasicKey });
        console.log("WINTEGRATION  REQUEST TYPE SİLİNMEK ÜZERE YYS YE GÖNDERİLDİ");
        return res;
      }
      
    }
    catch (error) {
      console.log('YYS request type silme hatası ...................................................');
      throw error;
    }

  }

  async postAnnouncementFiles(createAnnouncementDto: CreateYYSAnnouncementDto, header: any) {
    try {
      const { transactionId } = createAnnouncementDto;
      const yysAnnouncementUrl = await this.configService.get('YYS_ANNOUNCEMENT_URL');
      const YYSBasicKey = await this.configService.get('YYS_BASIC_KEY');

      let reqLogObj = {
        transactionId,
        activityName: 'YYSAddAnnouncementFiles',
        date: moment().toISOString(true),
        requestBody: createAnnouncementDto?.payload,
        type: 'request',
        integrationType: 'YYS',
      };
 
      console.log("WINTEGRATION ANNOUNCEMENT YYS DOSYALARI YE GÖNDERİLİYOR");
      const announcement = await this.httpService.post(yysAnnouncementUrl, createAnnouncementDto.payload, {
        Authorization: YYSBasicKey,
        'X-Global-Transaction-Id': transactionId,
        YYSApiKey: YYSBasicKey,
      });
      console.log("WINTEGRATION ANNOUNCEMENT DOSYALARI YYS YE GÖNDERİLDİ");
     


      let resLogObj = {
        transactionId,
        activityName: 'YYS Announcement Service',
        date: moment().toISOString(true),
        requestBody: createAnnouncementDto?.payload,
        responseBody: announcement,
        type: 'response',
        integrationType: 'YYS',
      };
      await this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));
      console.log('yys-responce', announcement);

      return { wdId: createAnnouncementDto.payload.wdId, message: 'success', status: 200 };
    } catch (error) {
      throw error;
    }
  }
}
