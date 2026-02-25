import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { v4 as uuidv4 } from 'uuid';
import { RelationName } from 'src/common/const/relation.name.enum';
import {
  DocumentEntity,
  SupportScopeMainNodeEntity,
  WorkSpaceSupportMainChecksEntity,
  SupportMainEntity,
} from '../entities/support.entity';
import * as moment from 'moment';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { MAINTENANCE_MAIN_NODE_NOT_FOUND, NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FileUploadMetaInput, Upload } from 'src/graphql/gql-types';
import { FileUploadDto, FileUploadDtoV2, NodeDataObject } from 'src/task/dto/create-task.dto';
import { SupportModelClass } from '../model/support.model';
import { ConfigService } from '@nestjs/config';
import { OgmService } from 'src/ogm/ogm.service';
import { SupportStatusCodesEnum } from '../consts/support.constants';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
const FormData = require('form-data');
/**
 * Task Type Repository
 */

@Injectable()
export class SupportRepository extends SupportModelClass {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    protected readonly configService: ConfigService,
    protected readonly virtualNodeCreator: VirtualNodeCreator,
    protected readonly httpService: HttpRequestHandler,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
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

  async create(supportMainEntity, headers) {
    try {
      const { realm } = headers;
      const mainsRootNode = await this.checkForRootNode(MAINTENANCE_MAIN_NODE_NOT_FOUND, {
        rootNodeLabels: [Neo4jLabelEnum.SUPPORT_MAINS],
        rootFilters: { realm, isDeleted: false, isCanceled: false },
      });

      // create new node
      const createdSupportMainEntity = await this.neo4jService.createNode(supportMainEntity, [
        Neo4jLabelEnum.SUPPORT_MAIN,
      ]);

      await this.addRelation({
        sourceNode: {
          sourceId: mainsRootNode[0].get('n').identity.low,
          sourceLabels: mainsRootNode.labels,
        },
        targetNode: {
          targetId: createdSupportMainEntity.identity.low,
          targetLabels: createdSupportMainEntity.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
          },
        },
      });
      return createdSupportMainEntity;
    } catch (e) {
      throw e;
    }
  }

  async createRelatedNode({ labels, properties }) {
    try {
      return await this.neo4jService.createNode(properties, labels);
    } catch (e) {
      throw e;
    }
  }

  async createAndConnectVirtualNode({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, trId = '', targetLabels, targetUrl, referenceLabels },
    virtualNodeContext: { urlType } = { urlType: 'GET' },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }) {
    try {
      await this.virtualNodeCreator.createVirtualNode(
        {
          identifier: sourceId,
          label: sourceLabels,
        },
        [...targetLabels, Neo4jLabelEnum.VIRTUAL],
        {
          referenceId: targetId,
          referenceLabel: referenceLabels ?? targetLabels,
          urlType,
          url: targetUrl,
          trId,
        },
        relationName,
        {
          ...relationProperties,
        },
      );
    } catch (e) {
      throw e;
    }
  }

  async updateRelatedNode({ node: { id, labels, props = {} }, update: { updatedLabels = [], updatedProps = {} } }) {
    try {
      await this.neo4jService.updateByIdAndFilter(id, labels, props, updatedLabels, updatedProps);
    } catch (e) {
      throw e;
    }
  }

  async getNode({ node: { id = null, labels, props } }) {
    try {
      if (id === null) return await this.neo4jService.findByLabelAndFilters(labels, props);
      else return await this.neo4jService.findByIdAndFilters(id, labels, props);
    } catch (err) {
      throw err;
    }
  }

  async getRelatedNodes({
    sourceNode: { sourceId, sourceLabels, sourceProps, sourceNodeDateTimeParams },
    targetNode: { targetLabels, targetProps, targetDateTimeParams },
    relation: {
      isReverse = false,
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }: {
    sourceNode: {
      sourceId?: any;
      sourceLabels: any;
      sourceProps: any;
      sourceNodeDateTimeParams?: any;
    };
    targetNode: { targetLabels: any; targetProps: any; targetDateTimeParams?: any };
    relation: {
      isReverse?: any;
      relationName: any;
      relationProperties?: any;
    };
  }) {
    try {
      //search by label
      if (!sourceId)
        if (!targetDateTimeParams && !sourceNodeDateTimeParams)
          //search by label without date filters
          return await this.neo4jService.findChildrensByLabelsAndFilters(
            sourceLabels,
            sourceProps,
            targetLabels,
            targetProps,
            relationName,
            relationProperties,
            1,
            isReverse,
          );
        //search with date filters
        else
          return await this.neo4jService.findChildrensByLabelsAndDateFilters(
            sourceLabels,
            sourceProps,
            sourceNodeDateTimeParams,
            targetLabels,
            targetProps,
            targetDateTimeParams,
            relationName,
            relationProperties,
            1,
            isReverse,
          );

      return await this.neo4jService.findChildrensByIdAndFilters(
        sourceId,
        sourceLabels,
        sourceProps,
        targetLabels,
        targetProps,
        relationName,
        relationProperties,
        1,
        isReverse,
      );
    } catch (err) {
      throw err;
    }
  }

  async connectWorkflowsWithNode({ node, workflow }, headers) {
    await this.addRelation({
      targetNode: {
        targetId: node.id,
        targetLabels: node.labels,
      },
      sourceNode: {
        sourceId: workflow.id,
        sourceLabels: workflow.labels,
      },
      relation: {
        relationName: RelationName.DEPENDED_ON,
      },
    });
  }

  async createChecksNodeForNode(data, headers) {
    try {
      const { node } = data;
      await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeLabels: node.labels,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      // create
      const checksNode = new WorkSpaceSupportMainChecksEntity();
      const createdNode = await this.createRelatedNode({
        labels: [Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN_CHECKS],
        properties: checksNode,
      });

      //connect
      const relation = await this.addRelation({
        sourceNode: {
          sourceId: node.id,
          sourceLabels: node.labels,
        },
        targetNode: {
          targetId: createdNode.identity.low,
          targetLabels: createdNode.labels,
        },
        relation: {
          relationName: RelationName.HAS_CHECKS,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
          },
        },
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * connects workspace node with the workspace main node
   *
   * @param rootNode - contains labels
   * @param scope
   * @returns void
   *
   */
  async createSupportScopeMainNodeForNode({ rootNode, scope }, headers) {
    try {
      await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeLabels: rootNode.labels,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      // create
      const scopeMainNode = new SupportScopeMainNodeEntity();
      scopeMainNode.trId = rootNode.trId;

      scopeMainNode.name = scope.labels.join(' ');
      const createdNode = await this.createRelatedNode({
        labels: scope.labels,
        properties: scopeMainNode,
      });

      //connect
      const relation = await this.addRelation({
        sourceNode: {
          sourceId: rootNode.id,
          sourceLabels: rootNode.labels,
        },
        targetNode: {
          targetId: createdNode.identity.low,
          targetLabels: createdNode.labels,
        },
        relation: {
          relationName: RelationName.MAINTAINS,
          relationProperties: {
            isDeleted: false,
            isCanceled: false,
          },
        },
      });

      return createdNode;
    } catch (e) {
      throw e;
    }
  }

  async attachImageToNode({ node, imageData }) {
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
      documentEntity.url = imageData.url;
      documentEntity.name = imageData.name;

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
        labels: [Neo4jLabelEnum.Document],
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

  async addClassification({ classification, supportMain }) {
    try {
      const languagesPriorityNode = await this.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeId: +classification.id,
        rootNodeLabels: classification.labels,
        rootFilters: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      const classificationNodes = await this.getNode({
        node: {
          labels: languagesPriorityNode.labels,
          props: {
            isDeleted: false,
            isCanceled: false,
            code: languagesPriorityNode.properties.code,
          },
        },
      });
      console.log({ classificationNodes });
      console.log({ classificationNodes });
      return await Promise.all(
        classificationNodes?.map(async (classificationRecord) => {
          const classificationNode = classificationRecord.get('n');
          await this.addRelation({
            sourceNode: {
              sourceId: supportMain.id,
              sourceLabels: supportMain.labels,
            },
            targetNode: {
              targetId: +classificationNode.identity.low,
              targetLabels: classificationNode.labels,
            },
            relation: {
              relationName: RelationName.CLASSIFIED_BY,
              relationProperties: {
                isDeleted: false,
                isCanceled: false,
              },
            },
          });
        }),
      );
    } catch (err) {
      throw err;
    }
  }

  async addPriority({ priority, supportMain }) {
    try {
      // const languagesPriorityNode = await this.checkForRootNode(NODE_NOTE_FOUND, {
      //   rootNodeId: +priority.id,
      //   rootNodeLabels: priority.labels,
      //   rootFilters: {
      //     isDeleted: false,
      //     isCanceled: false,
      //   },
      // });

      const priorityNodes = await this.getNode({
        node: {
          labels: priority.labels,
          props: {
            isDeleted: false,
            isCanceled: false,
            code: priority.code,
          },
        },
      });
      return await Promise.all(
        priorityNodes?.map(async (classificationRecord) => {
          const classificationNode = classificationRecord.get('n');
          await this.addRelation({
            sourceNode: {
              sourceId: supportMain.id,
              sourceLabels: supportMain.labels,
            },
            targetNode: {
              targetId: +classificationNode.identity.low,
              targetLabels: classificationNode.labels,
            },
            relation: {
              relationName: RelationName.CLASSIFIED_BY,
              relationProperties: {
                isDeleted: false,
                isCanceled: false,
              },
            },
          });
        }),
      );
    } catch (err) {
      throw err;
    }
  }

  async addFiles(data: FileUploadMetaInput, files: Upload[], headers) {
    try {
      const { authorization, realm } = headers;
      const { key } = data;
      // console.log(
      //   data,
      //   'FileUploadMetaInput*****************************************************************',
      //   files,
      //   "filesfilesfiles-----------------------------------------"
      // );
      // return false;
      for (let index = 0; index < files.length; index++) {
        const { createReadStream, filename, mimetype } = files[index].file;

        const dataBuffer = [];
        let buffer;

        const readStream = createReadStream();

        readStream.on('data', (chunk) => {
          dataBuffer.push(chunk);
        });

        readStream.on('end', async () => {
          buffer = Buffer.concat(dataBuffer);

          const formData = new FormData();

          formData.append('realmName', realm);
          formData.append('folderName', key);
          formData.append('file', buffer, {
            filename,
            contentType: mimetype,
          });

          const { uploadedFiles } = await this.uploadFiles(formData, authorization);

          const response = { node: data, documentData: uploadedFiles[0] };

          await this.addDocumentToNode(response);
        });
      }

      return {
        status: 200,
        message: 'Documents successfully added',
      };
    } catch (error) {
      throw error;
    }
  }

  async addFilesV2(nodeData: NodeDataObject, files: Express.Multer.File[], header) {
    try {
      const { id, labels, key } = nodeData;

      const data = { id, labels, key };
      const { realm, authorization } = header;

      if (files && files.length > 0) {
        for (const file of files) {
          if (file.mimetype.split('/')[0] === 'application') {
            const documentsFormdata = new FormData();
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
            documentsFormdata.append('realmName', realm.toLowerCase());
            documentsFormdata.append('folderName', key + '/documents');

            const resDocuments = await this.uploadFiles(documentsFormdata, authorization);
            const response = { node: data, documentData: resDocuments.uploadedFiles[0] };

            await this.addDocumentToNode(response);
          } else if (file.mimetype.split('/')[0] === 'image') {
            const imagesFormdata = new FormData();
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
            imagesFormdata.append('realmName', realm.toLowerCase());
            imagesFormdata.append('folderName', key + '/images');

            const resImages = await this.uploadFiles(imagesFormdata, authorization);
            const response = { node: data, imageData: resImages.uploadedFiles[0] };

            await this.attachImageToNode(response);
          }
        }
      }

      return { message: 'Files uploaded successfully', code: 200 };
    } catch (error) {
      throw error;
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

  async rollbackSupportPlanCreation({ workspaceSupportMainId, user }) {
    try {
      const res = await this.WorkSpaceSupportMainModel.update({
        selectionSet: `
        {
          workSpaceSupportMains {
            trId
          }
        }`,
        where: {
          id: workspaceSupportMainId,
          // createdbyUsers_SINGLE: {
          //   referenceId: user.id,
          // },
        },
        update: {
          isDeleted: true,
          isCanceled: false,
          supportMains: [
            {
              update: {
                edge: { isDeleted: true, isCanceled: false },
                node: { isDeleted: true, isCanceled: false },
              },
            },
          ],
        },
      });

      return res.workSpaceSupportMains[0];
    } catch (error) {
      error;
    }
  }

  async updateSupportPlansStatus(supportMainIds: number[], statusCode: SupportStatusCodesEnum) {
    try {
      await this.SupportMainModel.update({
        where: {
          OR: supportMainIds.map((supportMainId) => ({ id: supportMainId, isDeleted: false, isCanceled: false })),
        },
        update: {
          Status: [
            {
              where: { edge: { isDeleted: false, isCanceled: false } },
              update: { edge: { isDeleted: true, isCanceled: false } },
            },
          ],
        },
      });
      return await this.SupportMainStatusModel.update({
        where: { code: statusCode },
        connect: {
          SupportPlan: [
            {
              where: { node: { id_IN: supportMainIds } },
              edge: { isDeleted: false, isCanceled: false },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }
}
