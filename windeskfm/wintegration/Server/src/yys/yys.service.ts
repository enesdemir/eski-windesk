import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { YYSInterface } from 'src/common/interface/sap.interface ';
import { CreateYYSDto } from './dto/create.yys.dto';
import { OtelMethodCounter, Span } from 'nestjs-otel';
import { YYSAddClassificationDto } from './dto/yys.addClassification.dto';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { InvalidRequest } from 'src/common/bad.request.exception';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
const mime = require('mime-types');

const FormData = require('form-data');

@Injectable()
export class YYSService {
  constructor(
    @Inject(RepositoryEnums.YYS)
    private readonly yYSRepository: YYSInterface,
    @Inject(forwardRef(() => Neo4jService))
    public readonly neo4jService: Neo4jService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
  ) {}

  @Span('YYS - create request for YYS')
  @OtelMethodCounter()
  async createYYS(createYYSDto: CreateYYSDto, header) {
    return await this.yYSRepository.createYYS(createYYSDto, header);
  }

  @Span('YYS - get YYS request')
  @OtelMethodCounter()
  async getYYS(id, header) {
    return await this.yYSRepository.getYYS(id, header);
  }

  @Span('YYS - send request state to YYS')
  @OtelMethodCounter()
  async sendRequestState(yYSRequestStateDto, header) {
    return await this.yYSRepository.sendRequestState(yYSRequestStateDto, header);
  }

  @Span('YYS - create announcement for YYS end send to YYS')
  @OtelMethodCounter()
  async createAnnouncement(createAnnouncementDto, header) {
    return await this.yYSRepository.createAnnouncement(createAnnouncementDto, header);
  }

  @Span('YYS - post  announcement files  to YYS')
  @OtelMethodCounter()
  async postAnnouncementFiles(createAnnouncementDto, header) {
    return await this.yYSRepository.postAnnouncementFiles(createAnnouncementDto, header); 
  }

  @Span('YYS - add request type to YYS')
  @OtelMethodCounter()
  async addRequestType(yYSAddClassificationDto: YYSAddClassificationDto, header) {
    return await this.yYSRepository.addRequestType(yYSAddClassificationDto, header);
  }

  @Span('YYS - delete request type from YYS')
  @OtelMethodCounter()
  async deleteRequestType(requestTypeCode:string, language:string, header) {
    return await this.yYSRepository.deleteRequestType(requestTypeCode,language,header);
  }
  

  

  @Span('YYS - complete create yys nodes')
  @OtelMethodCounter()
  async completeCreateYysNodes(payload) {
    try {
      const { header, createYYSDto, yysRootNode, yysNode, trId, name}  = payload;
      const { authorization } = payload.header;

      //////    files ////////////////////////////////////////////////
      let attachedDocuments;
      let attachedDocumentsName;
      let attachedImages;
      let attachedImagesName;

      console.log('WINTEGRATION DOSYA EKLEME İŞLEMİ BAŞLADI.');

      const yysFileUrl = this.configService.get('YYS_FILE_READ_URL');
      const fileReadKey = await this.configService.get('YYS_FILE_READ_BASIC_KEY');

      try {
        if (createYYSDto?.['fileUrl']) {
          const fileUrlArr = createYYSDto['fileUrl'].split('&');
          const path = fileUrlArr[0].split('=')[1];
          attachedDocumentsName = fileUrlArr[1].split('=')[1];

          const attachedDocumenttUrl = yysFileUrl + '?path=' + path + '&filename=' + attachedDocumentsName;
          attachedDocuments = await this.httpService.get(attachedDocumenttUrl, { Authorization: fileReadKey });

          attachedDocuments = await this.httpService.get(
            attachedDocumenttUrl,
            { Authorization: fileReadKey },
            { responseType: 'arraybuffer' },
          );


          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU.');
          

          const mimeTypeArr = attachedDocumentsName.split('.');
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU1.');
          const mimeType = mime.lookup(mimeTypeArr[mimeTypeArr.length - 1]);
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU2.');
          const files = {
            buffer: attachedDocuments,
            fieldname: 'files',
            mimeType,
            originalname: attachedDocumentsName,
          };
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU3.');
          const formData = new FormData();
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU4.');
          formData.append('document', JSON.stringify(files));
           console.log('WINTEGRATION DOCUMENT YYS den OKUNDU5.');
           formData.append('body', JSON.stringify({ id: payload.id, labels: ['Task'], key: payload.key }));
           console.log('WINTEGRATION DOCUMENT YYS den OKUNDU6.');
          const taskFileUploadUrl = this.configService.get('CREATE_TASK_URL') + '/addDocumentsImages';
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU7.');
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU**************************',formData);
          await this.httpService.post(taskFileUploadUrl, formData, {
            authorization,
            'Content-Type': 'multipart/form-data',
          });
          console.log('WINTEGRATION DOCUMENT YYS den OKUNDU8.');

          console.log('WINTEGRATION DOCUMENT WINDESK MINIO ya YAZILDI.');
        }
      } catch (error) {
        console.log('Doküman hatalı');
        console.log(error);
      }

      try {
        if (createYYSDto?.['pictureUrl']) {
          const fileUrlArr = createYYSDto['pictureUrl'].split('&');
          const path = fileUrlArr[0].split('=')[1];
          attachedImagesName = fileUrlArr[1].split('=')[1];
          const attachedImagestUrl = yysFileUrl + '?path=' + path + '&filename=' + attachedImagesName;
          attachedImages = await this.httpService.get(attachedImagestUrl, { Authorization: fileReadKey });

          attachedImages = await this.httpService.get(
            attachedImagestUrl,
            { Authorization: fileReadKey },
            { responseType: 'arraybuffer' },
          );

          console.log('WINTEGRATION PICTURE YYS den OKUNDU.');

       


          const mimeTypeArr = attachedImagesName.split('.');
          const mimeType = mime.lookup(mimeTypeArr[mimeTypeArr.length - 1]);


          const files = { buffer: attachedImages, fieldname: 'files', mimeType, originalname: attachedImagesName };

          const formData = new FormData();
          formData.append('document', JSON.stringify(files));
          formData.append('body', JSON.stringify({ id: payload.id, labels: ['Task'], key: payload.key }));
          const taskFileUploadUrl = this.configService.get('CREATE_TASK_URL') + '/addDocumentsImages';

          await this.httpService.post(taskFileUploadUrl, formData, {
            authorization,
            'Content-Type': 'multipart/form-data',
          });
          console.log('WINTEGRATION PICTURE WINDESK MINIO ya YAZILDI.');
        }
      } catch (error) {
        console.log('Dosya hatalı');
        console.log(error)
      }
      ////////////////////////////// files sonu  ////////////////////////////////

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        yysRootNode[0]['_fields'][0].identity.low,
        yysRootNode[0]['_fields'][0].labels,
        { isDeleted: false },
        yysNode.identity.low,
        yysNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false, trId },
        RelationDirection.RIGHT,
      );

      const virtualNodeProps = new VirtualNode();

      const getTaskUrl = (await this.configService.get('CREATE_TASK_URL')) + '/' + payload.id;

      virtualNodeProps['url'] = getTaskUrl;
      virtualNodeProps['urlType'] = 'GET';
      virtualNodeProps['referenceId'] = payload?.id;
      virtualNodeProps['referenceLabel'] = payload?.labels;
      virtualNodeProps['type'] = 'task';
      virtualNodeProps['virtualPropertyField'] = 'name';
      virtualNodeProps['name'] = payload?.name;
      virtualNodeProps['trId'] = trId;

      const createdVirtualNode = await this.neo4jService.createNode(virtualNodeProps, [
        Neo4jLabelEnum.YYS,
        Neo4jLabelEnum.TASK,
        Neo4jLabelEnum.ISSUE,
        Neo4jLabelEnum.VIRTUAL,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        yysNode.identity.low,
        yysNode.labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        'CREATED_BY',
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        yysNode.identity.low,
        yysNode.labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        yysNode.identity.low,
        yysNode.labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const wdId = yysNode.identity.low;
      return { wdId, id: createYYSDto.id };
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
}
