import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FileUploadInterface } from '../interface/fileUpload.interface';
import { FilesDeleteDto, NodeDataObject } from '../dto/fileUpload.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { NODE_NOTE_FOUND } from 'src/common/const/custom.fileUpload.error';
import { DocumentEntity, DocumentEntityOgm } from 'src/common/baseobject/base.file.object';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';

const moment = require('moment');

const FormData = require('form-data');

@Injectable()
export class FileUploadRepository implements FileUploadInterface {
  constructor(
    protected readonly neo4jService: Neo4jService,
    protected readonly configService: ConfigService,
    protected readonly httpService: HttpRequestHandler,
  ) {}

  async addFiles(nodeData: NodeDataObject, files: Express.Multer.File[], header, mains) {
    try {
      const { id, labels, key } = nodeData;

      const data = { id, labels, key };
      const { realm, authorization } = header;
      let documents = [];
      let images = [];

      for (let i = 0; i < files.length; i++) {
        if (files[i]['mimetype']?.split('/')[0] === 'application') {
          documents.push(files[i]);
        } else if (files[i]['mimetype']?.split('/')[0] === 'image') {
          images.push(files[i]);
        }
      }
      if (documents.length > 0) {
        for (let i = 0; i < documents.length; i++) {
          const documentsFormdata = new FormData();
          documentsFormdata.append('documents', documents[i].buffer, { filename: documents[i].originalname } as any);
          documentsFormdata.append('realmName', realm.toLowerCase());
          documentsFormdata.append('folderName', key + '/documents');

          const resDocuments = await this.uploadFiles(documentsFormdata, authorization);
          const response = { node: data, documentData: resDocuments.uploadedFiles[0] };

          await this.addDocumentToNode(response);
        }
      }

      if (images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const imagesFormdata = new FormData();
          imagesFormdata.append('images', images[i].buffer, { filename: images[i].originalname } as any);
          imagesFormdata.append('realmName', realm.toLowerCase());
          imagesFormdata.append('folderName', key + '/images');

          const resImages = await this.uploadFiles(imagesFormdata, authorization);

          const response = {
            node: data,
            imageData: resImages.uploadedFiles[0],
            ...(mains.length > 0 && { main: Array.isArray(mains[i]) ? mains[i] : mains }),
          };

          await this.attachImageToNode(response);
        }
      }

      return files.length > 0
        ? { message: 'Files uploaded successfully', code: 200 }
        : { message: 'There are no files to upload them', code: 301 };
    } catch (error) {
      throw error;
    }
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
      //BURA
      const documentEntity = new DocumentEntityOgm();
      documentEntity.url = documentData.url;
      documentEntity.name = documentData.name;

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
            isCanceled: false,
          },
        },
      });

      return createdNode;
    } catch (err) {
      throw err;
    }
  }

  async addRelation({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, targetLabels },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }) {
    return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +sourceId,
      sourceLabels,
      { isDeleted: false, isCanceled: false },
      +targetId,
      targetLabels,
      { isDeleted: false, isCanceled: false },
      relationName,
      { ...relationProperties },
    );
  }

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

  async attachImageToNode({ node, imageData, main }) {
    try {
      let documentEntity;
      await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: +node.id,
        rootNodeLabels: node.labels,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });
      if ((main = !undefined && main.includes('true'))) {
        main = JSON.parse(main);

        documentEntity = new DocumentEntityOgm();
        documentEntity.url = imageData.url;
        documentEntity.name = imageData.name;
        documentEntity.main = main;
      } else {
        documentEntity = new DocumentEntity();
        documentEntity.url = imageData.url;
        documentEntity.name = imageData.name;
      }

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
            isCanceled: false,
          },
        },
      });

      return createdNode;
    } catch (err) {
      throw err;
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
