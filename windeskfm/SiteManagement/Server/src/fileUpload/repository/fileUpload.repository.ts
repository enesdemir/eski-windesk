import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from 'sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FileUploadInterface } from '../interface/fileUpload.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { NODE_NOTE_FOUND } from 'src/common/const/custom.employee.error';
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
      const url = `${process.env.MINIO_URL}/file-upload/many`;
      const res = await this.httpService.post(url, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      throw error;
    }
  }

  async addRelation({
    sourceNode: { sourceUid, sourceLabels },
    targetNode: { targetKey, targetLabels },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
      },
    },
  }) {
    return await this.neo4jService.addRelationByLabelsAndFiltersAndRelationName(
      sourceLabels,
      { isDeleted: false, uid: sourceUid },
      targetLabels,
      { isDeleted: false, key: targetKey },
      relationName,
      { ...relationProperties },
    );

    // return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
    //   +sourceId,
    //   sourceLabels,
    //   { isDeleted: false, isCanceled: false },
    //   +targetId,
    //   targetLabels,
    //   { isDeleted: false, isCanceled: false },
    //   relationName,
    //   { ...relationProperties },
    // );
  }

  async addDocumentToNode({ node, documentData }) {
    try {
      await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: +node.id,
        rootNodeLabels: node.labels,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      const documentEntity = new DocumentEntity();
      documentEntity.url = documentData.url;
      documentEntity.name = documentData.name;

      const createdNode = await this.createRelatedNode({
        labels: [Neo4jLabelEnum.DOCUMENT],
        properties: { ...documentEntity },
      });

      await this.addRelation({
        sourceNode: {
          sourceUid: node.uid,
          sourceLabels: node.labels,
        },
        targetNode: {
          targetKey: createdNode.properties.key,
          targetLabels: createdNode.labels,
        },
        relation: {
          relationName: RelationName.ATTACHEDDOCUMENTS,
          relationProperties: {
            isDeleted: false,
          },
        },
      });

      return createdNode;
    } catch (err) {
      throw err;
    }
  }

  async attachImageToNode({ node, imageData }) {
    try {
      let deneme = await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: +node.id,
        rootNodeLabels: node.labels,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      const documentEntity = new DocumentEntity();
      documentEntity.url = imageData.url;
      documentEntity.name = imageData.name;

      const createdNode = await this.createRelatedNode({
        labels: [Neo4jLabelEnum.IMAGE],
        properties: { ...documentEntity },
      });

      await this.addRelation({
        sourceNode: {
          sourceUid: node.uid,
          sourceLabels: node.labels,
        },
        targetNode: {
          targetKey: createdNode.properties.key,
          targetLabels: createdNode.labels,
        },
        relation: {
          relationName: RelationName.ATTACHEDIMAGES,
          relationProperties: {
            isDeleted: false,
          },
        },
      });

      return createdNode;
    } catch (err) {
      throw err;
    }
  }

  async addFiles(nodeData: NodeDataObject, files: Express.Multer.File[], header) {
    try {
      const { uid, labels, key } = nodeData;

      const data = { uid, labels, key };
      const { realm, authorization } = header;

      if (files && files.length > 0) {
        for (const file of files) {
          if (file.mimetype.split('/')[0] === 'application') {
            const documentsFormdata = new FormData();
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
            documentsFormdata.append('realmName', (realm ?? 'IFM').toLowerCase());
            documentsFormdata.append('folderName', key + '/documents');

            const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

            if (resDocuments?.uploadedFiles?.length > 0) {
              const response = { node: data, documentData: resDocuments?.uploadedFiles[0] };
              await this.addDocumentToNode(response);
            } else {
              throw new HttpException(resDocuments?.message, 500);
            }
          } else if (file.mimetype.split('/')[0] === 'image') {
            const imagesFormdata = new FormData();
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
            imagesFormdata.append('realmName', (realm ?? 'IFM').toLowerCase());
            imagesFormdata.append('folderName', key + '/images');

            const resImages = await this.uploadFiles(imagesFormdata, authorization);

            if (resImages?.uploadedFiles?.length > 0) {
              const response = { node: data, imageData: resImages?.uploadedFiles[0] };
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
        await this.neo4jService.updateByLabelAndFilter(
          idLabel[index].labels,
          { isDeleted: false, uid: idLabel[index].uid },
          [],
          {
            isDeleted: true,
            isCanceled: false,
            main: false,
            updatedAt: currentDateTimeAsUTC,
          },
        );

        // await this.neo4jService.updateByIdAndFilter(
        //   +idLabel[index].id,
        //   idLabel[index].labels,
        //   { isDeleted: false, isCanceled: false },
        //   [],
        //   {
        //     isDeleted: true, isCanceled: false,
        //     main: false,
        //     updatedAt: currentDateTimeAsUTC,
        //   },
        // );
      }

      const hasChildrenMainArray = await this.neo4jService.findChildrensByLabelsAndFilters(
        mainNode[0].labels,
        { isDeleted: false, uid: mainNode[0].uid },
        [],
        { main: true, isDeleted: false, isCanceled: false },
        RelationName.ATTACHEDIMAGES,
        { isDeleted: false, isCanceled: false },
        '',
      );

      // const hasChildrenMainArray = await this.neo4jService.findChildrensByIdAndFilters(
      //   +mainNode[0].id,
      //   mainNode[0].labels,
      //   { isDeleted: false, isCanceled: false },
      //   [],
      //   { main: true, isDeleted: false, isCanceled: false },
      //   RelationName.ATTACHEDIMAGES,
      //   { isDeleted: false, isCanceled: false },
      //   '',
      // );

      if (hasChildrenMainArray.length === 0) {
        hasChildrenArray = await this.neo4jService.findChildrensByLabelsAndFilters(
          mainNode[0].labels,
          { isDeleted: false, uid: mainNode[0].uid },
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.ATTACHEDIMAGES,
          { isDeleted: false, isCanceled: false },
          '',
        );

        // hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        //   +mainNode[0].id,
        //   mainNode[0].labels,
        //   { isDeleted: false, isCanceled: false },
        //   [],
        //   { isDeleted: false, isCanceled: false },
        //   RelationName.ATTACHEDIMAGES,
        //   { isDeleted: false, isCanceled: false },
        //   '',
        // );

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

          await this.neo4jService.updateByLabelAndFilter(
            test[0].labels,
            { isDeleted: false, uid: test[0].properties.uid },
            [],
            {
              main: true,
              updatedAt: currentDateTimeAsUTC,
            },
          );

          // await this.neo4jService.updateByIdAndFilter(
          //   +test[0].identity.low,
          //   test[0].labels,
          //   { isDeleted: false, isCanceled: false },
          //   [],
          //   {
          //     main: true,
          //     updatedAt: currentDateTimeAsUTC,
          //   },
          // );
        }
      }

      return 'success !....';
    } catch (error) {
      throw error;
    }
  }
}
