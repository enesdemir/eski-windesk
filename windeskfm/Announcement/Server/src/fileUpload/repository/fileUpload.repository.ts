import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FileUploadInterface } from '../interface/fileUpload.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { NODE_NOTE_FOUND } from 'src/common/const/custom.announcement.error';
import { DocumentEntity } from '../entities/fileUpload.entity';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { FilesDeleteDto, NodeDataObject } from 'src/common/dto/fileUpload.dto';


const moment = require('moment');

const FormData = require('form-data');

@Injectable()
export class FileUploadRepository implements FileUploadInterface {
  constructor(
    protected readonly neo4jService: Neo4jService,
    protected readonly configService: ConfigService,
    protected readonly httpService: HttpRequestHandler,
  ) {}

  async checkForRootNode(errorCallback, { rootNodeId = null, rootNodeLabels, rootFilters }) {
    try {
      let rootNode;
      //check by id
      if (!rootNodeId)
        rootNode = await this.neo4jService.findByLabelAndFilters(rootNodeLabels, {
          ...rootFilters,
        });
      //check by label
      else rootNode = await this.neo4jService.findByIdAndFilters(+rootNodeId, rootNodeLabels, rootFilters);

      //  if (!rootNode.length) {
      // throw new Error root not found
      //  errorCallback();
      //  }

      return rootNode;
    } catch (error) {
      throw error;
    }
  }

  async createRelatedNode({ labels, properties }) {
    try {
      return await this.neo4jService.createNode(properties, labels);
    } catch (e) {
      throw e;
    }
  }

  async uploadFiles(formData: any, authorization: any) {
    try {
      const res = await this.httpService.post(process.env.MINIO_URL, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      error;
    }
  }

  async addRelation({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, targetLabels },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false
      },
    },
  }) {
    return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +sourceId,
      sourceLabels,
      { isDeleted: false },
      +targetId,
      targetLabels,
      { isDeleted: false },
      relationName,
      { ...relationProperties },
    );
  }

  async addDocumentToNode({ node, documentData, header, content_type }){
    try {
      const { realm, authorization } = header;
      let deneme = await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: +node.id,
        rootNodeLabels: node.labels,
        rootFilters: {
          isDeleted: false

        },
      });
      const announc = await this.neo4jService.findChildrensByIdAndFilters(
        +node.id,
        node.labels,
        { isDeleted: false},
        [Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON],
        { isDeleted: false },
        RelationName.HAS_INTEGRATION,
        { isDeleted: false },
        1   
      )


      const documentEntity = new DocumentEntity();
      delete documentEntity?.transactionId;
      if (announc?.[0]?.get('parent')?.properties?.transactionId) {
        documentEntity.transactionId = announc?.[0]?.get('parent')?.properties?.transactionId 
      }
      
      documentEntity.url = documentData.url;
      documentEntity.name = documentData.name;
      content_type ? documentEntity.content_type = content_type: undefined;

      const createdNode = await this.createRelatedNode({
        labels: [Neo4jLabelEnum.DOCUMENT],
        properties: { ...documentEntity },
      });

      await this.addRelation({
        sourceNode: {
          sourceId: +node.id,
          sourceLabels: node.labels,
        },
        targetNode: {
          targetId: +createdNode.identity.low,
          targetLabels: createdNode.labels,
        },
        relation: {
          relationName: RelationName.ATTACHEDDOCUMENTS,
          relationProperties: {
            isDeleted: false,
            isCanceled: false
          },
        },
      });

       const interation = await this.neo4jService.findChildrensByIdAndFilters(
        +node.id,
        node.labels,
        {isDeleted:false},
        [Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON],
        {isDeleted:false},
        RelationName.HAS_INTEGRATION,
        {isDeleted:false},
        1
      )

 if (interation?.[0]?.get('children')?.properties && interation?.[0]?.get('children')?.properties?.type == 'YYS') {

      let announcementWintegrationUrl = await this.configService.get('WINTEGRATION_YYS_ANNOUNCEMENT_URL');
      announcementWintegrationUrl= announcementWintegrationUrl+'/files';

      const announcementVirtualDto = {
        payload: {
          wdId: node?.id.toString(), 
          fileUrl: documentData?.url,
          title: announc?.[0]?.get("parent")?.properties?.title,
          description: announc?.[0]?.get("parent")?.properties?.description,
          startDate: moment.tz(announc?.[0]?.get("parent")?.properties?.startDate, 'Asia/Dhaka').toISOString(true), //Daha sonra timezone generic hale getirilmeli
          endDate:   moment.tz(announc?.[0]?.get("parent")?.properties?.endDate, 'Asia/Dhaka').toISOString(true), //Daha sonra timezone generic hale getirilmeli
          announcementStatus: "2",  //update
        },
        processType: 'CREATE',
        ...(createdNode?.properties?.transactionId && {transactionId: createdNode?.properties?.transactionId})
      };
      const n8nusername = await this.configService.get("N8N_USER_NAME");
        const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
        const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
        const n8nAuth = {
          "Authorization": `Basic ${apikey}`
        };
      await this.httpService.post(announcementWintegrationUrl,announcementVirtualDto, n8nAuth);

      }
      return createdNode;
    } catch (err) {
      throw err;
    }
  }

  async attachImageToNode({ node, imageData, header, content_type }) {
    try {
      const { realm, authorization } = header;
      let deneme = await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: +node.id,
        rootNodeLabels: node.labels,
        rootFilters: {
          isDeleted: false

        },
      });
      const announc = await this.neo4jService.findChildrensByIdAndFilters(
        +node.id,
        node.labels,
        { isDeleted: false},
        [Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON],
        { isDeleted: false },
        RelationName.HAS_INTEGRATION,
        { isDeleted: false },
        1  
      )
     

      const documentEntity = new DocumentEntity();
      delete documentEntity?.transactionId;
      if (announc?.[0]?.get('parent')?.properties?.transactionId) {
        documentEntity.transactionId = announc?.[0]?.get('parent')?.properties?.transactionId 
      } 
      documentEntity.url = imageData.url;
      documentEntity.name = imageData.name;
      content_type ? documentEntity.content_type = content_type: undefined;

      const createdNode = await this.createRelatedNode({
        labels: [Neo4jLabelEnum.IMAGE],
        properties: { ...documentEntity },
      });

      await this.addRelation({
        sourceNode: {
          sourceId: +node.id,
          sourceLabels: node.labels,
        },
        targetNode: {
          targetId: +createdNode.identity.low,
          targetLabels: createdNode.labels,
        },
        relation: {
          relationName: RelationName.ATTACHEDIMAGES,
          relationProperties: {
            isDeleted: false,
            isCanceled: false
          },
        },
      });

      const interation = await this.neo4jService.findChildrensByIdAndFilters(
        +node.id,
        node.labels,
        {isDeleted:false},
        [Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON],
        {isDeleted:false},
        RelationName.HAS_INTEGRATION,
        {isDeleted:false},
        1
      )

      if (interation?.[0]?.get('children')?.properties && interation?.[0]?.get('children')?.properties?.type == 'YYS') {


      let announcementWintegrationUrl = await this.configService.get('WINTEGRATION_YYS_ANNOUNCEMENT_URL');
      announcementWintegrationUrl= announcementWintegrationUrl+'/files';

      const announcementVirtualDto = {
        payload: {
          wdId: node?.id.toString(), 
          pictureUrl: imageData?.url,
          title: announc?.[0]?.get("parent")?.properties?.title,
          description: announc?.[0]?.get("parent")?.properties?.description,
          startDate: moment.tz(announc?.[0]?.get("parent")?.properties?.startDate, 'Asia/Dhaka').toISOString(true), //Daha sonra timezone generic hale getirilmeli
          endDate:   moment.tz(announc?.[0]?.get("parent")?.properties?.endDate, 'Asia/Dhaka').toISOString(true), //Daha sonra timezone generic hale getirilmeli
          announcementStatus: "2",  //update
        },
        processType: 'CREATE',
        ...(createdNode?.properties?.transactionId && {transactionId: createdNode?.properties?.transactionId})
      };
       const n8nusername = await this.configService.get("N8N_USER_NAME");
        const n8nuserpassword = await this.configService.get("N8N_USER_PASSWORD");
        const apikey = Buffer.from(`${n8nusername}:${n8nuserpassword}`).toString("base64");
        const n8nAuth = {
          "Authorization": `Basic ${apikey}`
        };
      await this.httpService.post(announcementWintegrationUrl,announcementVirtualDto, n8nAuth);

      } 



      return createdNode;
    } catch (err) {
      throw err;
    }
  }

  async addFiles(nodeData: NodeDataObject, files: Express.Multer.File[], header) {
    try {
      const { id, labels, key } = nodeData;

      let data = { id, labels, key };
      const { realm, authorization } = header;

      if (files && files.length > 0) {
        for (const file of files) {

          if (file.mimetype.split('/')[0] === 'application') {
            const documentsFormdata = new FormData();
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
            documentsFormdata.append('realmName', realm.toLowerCase());
            documentsFormdata.append('folderName', key + '/documents');
           

            const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

            if (resDocuments?.uploadedFiles?.length > 0) {
              const response = { node: data, documentData: resDocuments?.uploadedFiles[0], header: header, content_type: file.mimetype};
              await this.addDocumentToNode(response);
            } else {
              throw new HttpException(resDocuments?.message, 500);
            }
          } else if (file.mimetype.split('/')[0] === 'image') {
            const imagesFormdata = new FormData();
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
            imagesFormdata.append('realmName', realm.toLowerCase());
            imagesFormdata.append('folderName', key + '/images');
    

            const resImages = await this.uploadFiles(imagesFormdata, authorization);

            if (resImages?.uploadedFiles?.length > 0) {
              const response = { node: data, imageData: resImages?.uploadedFiles[0], header: header, content_type: file.mimetype};
              await this.attachImageToNode(response);
              
            } else {
              throw new HttpException(resImages?.message, 500);
            }
          }
        }
      }
      
      return { message: 'Files uploaded successfully', code: 200 };
    } catch (error) {
      throw error;
    }
  }

  async delete(body: FilesDeleteDto, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { realm } = header;
      const { idLabel, mainNode } = body;
      let hasChildrenArray;
      for (let index = 0; index < idLabel.length; index++) {
        await this.neo4jService.updateByIdAndFilter(
          +idLabel[index].id,
          idLabel[index].labels,
          { isDeleted: false, isCanceled: false },
          [],
          {
            isDeleted: true,
            isCanceled: false,
            main: false,
            updatedAt: currentDateTimeAsUTC,
          },
        );
      }

      const hasChildrenMainArray = await this.neo4jService.findChildrensByIdAndFilters(
        +mainNode[0].id,
        mainNode[0].labels,
        { isDeleted: false, isCanceled: false },
        [],
        { main: true, isDeleted: false, isCanceled: false },
        RelationName.ATTACHEDIMAGES,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (hasChildrenMainArray.length === 0) {
        hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
          +mainNode[0].id,
          mainNode[0].labels,
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.ATTACHEDIMAGES,
          { isDeleted: false, isCanceled: false },
          '',
        );

        if (hasChildrenArray.length > 0) {
          let deneme = [];
          for (let index = 0; index < hasChildrenArray.length; index++) {
            let child = hasChildrenArray[index].get('children');
            deneme.push(child);
          }

          let test = deneme.sort((a, b) => {
            const dateA: any = a.properties.createdAt;
            const dateB: any = b.properties.createdAt;
            return dateB - dateA;
          });
          await this.neo4jService.updateByIdAndFilter(
            +test[0].identity.low,
            test[0].labels,
            { isDeleted: false, isCanceled: false },
            [],
            {
              main: true,
              updatedAt: currentDateTimeAsUTC,
            },
          );
        }
      }

      return 'success !....';
    } catch (error) {
      throw error;
    }
  }
}
