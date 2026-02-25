import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  AssetNotFoundException,
  CannotProcessExternalNodes,
  FacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';
import { Service } from '../entities/services.entity';
import { fieldSorter, NestKafkaService } from '@signumtte/ifmcommon';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { CreateServiceDto, ServiceTypeEnum, TypeGetDto } from '../dto/create.services.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  cannot_process_external_node,
  has_children_error,
  node_not_found,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { NodeNotFound, WrongIdProvided } from 'src/common/bad.request.exception';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { AscendingEnum } from 'src/common/const/pagination.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
const axios = require('axios');
const exceljs = require('exceljs');
const moment = require('moment');
import { there_is_no_type_object } from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { UpdateServiceDto } from '../dto/update.services.dto';
import { ServiceInterface } from 'src/common/interface/service.interface';
import { getKeyByValue } from 'src/common/func/common.func';
import { FileObjectNode } from 'src/common/baseobject/file.object.node';

const FormData = require('form-data');

@Injectable()
export class ServicesRepository implements ServiceInterface<Service> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly searchStringRepository: SearchStringRepository,
    private readonly neo4jExcelService: Neo4jExcelService,
  ) {}
  //NEO4J REVISED
  async findByKey(key: string, header) {
    try {
      let { language } = header;
      const nodes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key },
        ['Virtual'],
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        1,
      );

      if (!nodes.length) {
        throw new AssetNotFoundException(key);
      }

      nodes.map((record) => {
        record.get('children').properties.SERVICE;
        nodes[0].get('parent').properties[record.get('children').properties.SERVICE] =
          record.get('children').properties.referenceId;
      });

      // const warrantyDurationUnitNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SERVICE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.WARRANTY_DURATION_UNIT_BY,
      // );
      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.WARRANTY_DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (warrantyDurationUnitNode.length > 0) {
        nodes[0].get('parent').properties['warrantyDurationUnit'] =
          warrantyDurationUnitNode[0].get('children').properties.code;
      }

      // const durationUnitNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SERVICE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.DURATION_UNIT_BY,
      // );

      const durationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (durationUnitNode.length > 0) {
        nodes[0].get('parent').properties['durationUnit'] = durationUnitNode[0].get('children').properties.code;
      }

      // const categoryNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SERVICE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.CLASSIFIED_BY,
      // );

      const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (categoryNode.length > 0) {
        nodes[0].get('parent').properties['category'] = categoryNode[0].get('children').properties.code;
      }

      // const assetTypeNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SERVICE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.ASSET_TYPE_BY,
      // );
      const assetTypeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.ASSET_TYPE_BY,
        { isDeleted: false },
        1,
      );

      if (assetTypeNode.length > 0) {
        nodes[0].get('parent').properties['assetType'] = assetTypeNode[0].get('children').properties.code;
      }

      // const typeCategoryNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SERVICE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.TYPE_CLASSIFIED_BY,
      // );

      const typeCategoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.TYPE_CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (typeCategoryNode.length > 0) {
        nodes[0].get('parent').properties['typeCategory'] = typeCategoryNode[0].get('children').properties.code;
      }

      // const brandModelNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SERVICE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false },
      //   RelationName.BRAND_BY,
      // );
      const brandModelNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.BRAND_BY,
        { isDeleted: false },
        1,
      );

      if (brandModelNode.length > 0) {
        nodes[0].get('parent').properties['brandModel'] = brandModelNode[0].get('children').properties.code;
      }

      return nodes[0].get('parent');
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findOneNodeById(id: string, header) {
    try {
      let { language, realm } = header;

      const node = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.SERVICES],
        { realm, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      if (!node.length) {
        throw new AssetNotFoundException(id);
      }

      const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['_fields'][1]['identity'].low,
        node['_fields'][1]['labels'],
        { isDeleted: false },
        ['ServiceCategories'],
        { isDeleted: false, language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (categoryNode.length > 0) {
        node['_fields'][1].properties['category'] = categoryNode[0].get('children').properties.code;
      }

      const serviceType = await this.neo4jService.findByLabelAndFilters(['ServiceTypes'], {
        isDeleted: false,
        name: node['_fields'][1].properties['serviceType'],
      });

      if (serviceType.length > 0) {
        node['_fields'][1].properties['serviceType'] = serviceType[0]['_fields'][0].properties.code;
      }

      // images
      const images = await this.neo4jService.findChildrensByIdAndFilters(
        node['_fields'][1].identity.low,
        node['_fields'][1].labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (images && images.length) {
        node['_fields'][1]['properties']['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      }

      // documents
      const documents = await this.neo4jService.findChildrensByIdAndFilters(
        node['_fields'][1].identity.low,
        node['_fields'][1].labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documents && documents.length) {
        node['_fields'][1]['properties']['documents'] = documents.map((document) => {
          document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
          return document['_fields'][1]['properties'];
        });
      }

      return node['_fields'][1];
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findRootByRealm(header) {
    try {
      const { realm } = header;
      let node = await this.neo4jService.findByLabelAndNotLabelAndFiltersWithTreeStructure(
        [Neo4jLabelEnum.SERVICES],
        [],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.SERVICE],
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
      );

      if (!node) {
        throw new HttpException(node_not_found({}), 400);
      }

      node = await this.neo4jService.changeObjectChildOfPropToChildren(node);
      return node;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
          NodeNotFound();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //NEO4J REVISED
  async create(createServiceDto: CreateServiceDto, header, files?: any) {
    try {
      const { realm, authorization, language } = header;

      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        isDeleted: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const serviceType = getKeyByValue(ServiceTypeEnum, createServiceDto.serviceType);
      const service = new Service();
      createServiceDto['serviceType'] = serviceType as ServiceTypeEnum;
      const serviceObject = assignDtoPropToEntity(service, createServiceDto);

      delete serviceObject['category'];

      delete serviceObject['images'];
      delete serviceObject['documents'];

      //upload files ------ start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        let imagesFormdata = new FormData();
        let documentsFormdata = new FormData();

        for (let file of files) {
          if (file.fieldname == 'documents') {
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
          } else if (file.fieldname == 'images') {
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
          }
        }

        // images
        imagesFormdata.append('realmName', realm.toLowerCase());
        imagesFormdata.append('folderName', serviceObject['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = createServiceDto['images'][i]['main'];
          imageObject['serviceKey'] = serviceObject['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', serviceObject['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = createServiceDto['documents'][i]['type'];
          documentObject['serviceKey'] = serviceObject['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      const serviceNode = await this.neo4jService.createNode(serviceObject, [Neo4jLabelEnum.SERVICE]);

      serviceNode['properties']['id'] = serviceNode['identity'].low;

      await this.neo4jService.updateByIdAndFilter(
        serviceNode['identity'].low,
        [serviceNode['labels'][0]],
        { isDeleted: false },
        [],
        {
          id: serviceNode['identity'].low,
        },
      );
      const result = {
        id: serviceNode['identity'].low,
        labels: serviceNode['labels'],
        properties: serviceNode['properties'],
      };

      // await this.neo4jService.addParentRelationByIdAndFilters(result['id'], {}, rootNode[0].get('n').identity.low, {});

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootNode[0].get('n').identity.low,
        rootNode[0].get('n').labels,
        { isDeleted: false },
        result['id'],
        result.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            serviceNode.identity.low,
            serviceNode.labels,
            { isDeleted: false },
            image.identity.low,
            image.labels,
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        // documents
        for (let document of documents) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            serviceNode.identity.low,
            serviceNode.labels,
            { isDeleted: false },
            document.identity.low,
            document.labels,
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }

      /////////////////////////////////// create classified_by  relations for duration unit, warranty duration unit, asset type, category ////////////

      let newCategoriesArr = [];
      let relationArr = [];
      let _root_idArr = [];
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, createServiceDto['category']);

      newCategoriesArr.push(newCategories);

      relationArr.push(RelationName.CLASSIFIED_BY);
      _root_idArr.push({ identifier: serviceNode.identity.low, label: serviceNode.labels });
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      return result;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //NEO4j REVISED
  async update(_id: string, updateServiceDto: UpdateServiceDto, header, files?: any) {
    try {
      const { realm, authorization, language } = header;

      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.SERVICES],
        { realm, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      // if external node, then it can not be updated
      if (node.get('children').properties.externalNode && !header.isexternalrequest) {
        throw new HttpException(cannot_process_external_node({ no: node.get('children').identity.low }), 400);
      }

      const category = updateServiceDto['category'];
      delete updateServiceDto['category'];

      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, category);
      const oldCategories = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.CLASSIFIED_BY,
      );

      let categoriesArr = [];
      let newCategoriesArr = [];
      let relationArr = [];
      let _root_idArr = [];

      categoriesArr.push(oldCategories);
      newCategoriesArr.push(newCategories);
      relationArr.push(RelationName.CLASSIFIED_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
      if (updateServiceDto.serviceType) {
        const serviceType = getKeyByValue(ServiceTypeEnum, updateServiceDto.serviceType);
        updateServiceDto['serviceType'] = serviceType as ServiceTypeEnum;
      }

      // delete or update files
      // delete
      if (updateServiceDto['deleteFiles'] && updateServiceDto['deleteFiles'].length > 0) {
        for (let deleteFile of updateServiceDto['deleteFiles']) {
          // await this.deleteFile(deleteFile.url, realm.toLowerCase(), authorization);

          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      let oldImages = updateServiceDto['images']
        ? updateServiceDto['images'].filter((item) => {
            let i = 0;
            updateServiceDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      let oldDocuments = updateServiceDto['documents']
        ? updateServiceDto['documents'].filter((item) => {
            let i = 0;
            updateServiceDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      for (let oldImage of oldImages) {
        await this.neo4jService.updateByIdAndFilter(oldImage.id, oldImage.labels, { isDeleted: false }, [], {
          main: oldImage.main,
        });
      }

      for (let oldDocument of oldDocuments) {
        await this.neo4jService.updateByIdAndFilter(oldDocument.id, oldDocument.labels, { isDeleted: false }, [], {
          type: oldDocument.type,
        });
      }

      //upload files ------ start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        let imagesFormdata = new FormData();
        let documentsFormdata = new FormData();

        for (let file of files) {
          if (file.fieldname == 'documents') {
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
          } else if (file.fieldname == 'images') {
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
          }
        }

        // images
        imagesFormdata.append('realmName', realm.toLowerCase());
        imagesFormdata.append('folderName', node.get('children').properties['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = updateServiceDto['newImages'][i]['main'];
          imageObject['spareKey'] = node.get('children').properties['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', node.get('children').properties['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = updateServiceDto['newDocuments'][i]['type'];
          documentObject['spareKey'] = node.get('children').properties['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      delete updateServiceDto['images'];
      delete updateServiceDto['documents'];
      delete updateServiceDto['newImages'];
      delete updateServiceDto['newDocuments'];
      delete updateServiceDto['deleteFiles'];

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, isActive: true },
        [],
        updateServiceDto,
      );
      if (!updatedNode) {
        throw new FacilityStructureNotFountException(_id);
      }
      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            updatedNode.identity.low,
            updatedNode.labels,
            { isDeleted: false },
            image.identity.low,
            image.labels,
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        // documents
        for (let document of documents) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            updatedNode.identity.low,
            updatedNode.labels,
            { isDeleted: false },
            document.identity.low,
            document.labels,
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }
      return updatedNode;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, status: error.status }, 400);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.CANNOT_PROCESS_EXTERNAL_NODE) {
          throw new CannotProcessExternalNodes({ args: error.response.params });
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //NEO4J REVISED
  async delete(_id: string, header) {
    try {
      const { realm, authorization } = header;
      const serviceNode = await this.neo4jService.findByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
      );
      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.SERVICES],
        { realm, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      let deletedNode;
      let deletedVirtualNode;

      // external node can not be deleted
      if (serviceNode.properties.externalNode && !header.isexternalrequest) {
        throw new HttpException(cannot_process_external_node({ no: node.get('children').identity.low }), 400);
      }

      const hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        { isDeleted: false, isActive: true },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (hasChildrenArray.length === 0) {
        const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
          +_id,
          [Neo4jLabelEnum.SERVICE],
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false },
          1,
        );

        Object.keys(virtualNodes).forEach(async (element) => {
          deletedVirtualNode = await this.neo4jService.updateByIdAndFilter(
            +virtualNodes[element]['_fields'][1].identity.low,
            virtualNodes[element]['_fields'][1].labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        });

        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: serviceNode.identity.low }),
        );

        //delete warrantyunit..etc relations in this database
        let categoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];
        const oldWarrantyDurationUnits = await this.nodeRelationHandler.getOldCategories(
          serviceNode.properties.key,
          serviceNode.labels,
          RelationName.WARRANTY_DURATION_UNIT_BY,
        );
        const olDurationUnits = await this.nodeRelationHandler.getOldCategories(
          serviceNode.properties.key,
          serviceNode.labels,
          RelationName.DURATION_UNIT_BY,
        );
        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          serviceNode.properties.key,
          serviceNode.labels,
          RelationName.CLASSIFIED_BY,
        );
        const oldTypeNodes = await this.nodeRelationHandler.getOldCategories(
          serviceNode.properties.key,
          serviceNode.labels,
          RelationName.ASSET_TYPE_BY,
        );
        const oldTypeCategories = await this.nodeRelationHandler.getOldCategories(
          serviceNode.properties.key,
          serviceNode.labels,
          RelationName.TYPE_CLASSIFIED_BY,
        );
        const oldBrandModels = await this.nodeRelationHandler.getOldCategories(
          serviceNode.properties.key,
          serviceNode.labels,
          RelationName.BRAND_BY,
        );
        categoriesArr.push(
          oldWarrantyDurationUnits,
          olDurationUnits,
          oldCategories,
          oldTypeNodes,
          oldTypeCategories,
          oldBrandModels,
        );
        relationArr.push(
          RelationName.WARRANTY_DURATION_UNIT_BY,
          RelationName.DURATION_UNIT_BY,
          RelationName.CLASSIFIED_BY,
          RelationName.ASSET_TYPE_BY,
          RelationName.TYPE_CLASSIFIED_BY,
          RelationName.BRAND_BY,
        );
        _root_idArr.push(
          { identifier: serviceNode.identity.low, label: serviceNode.labels },
          { identifier: serviceNode.identity.low, label: serviceNode.labels },
          { identifier: serviceNode.identity.low, label: serviceNode.labels },
          { identifier: serviceNode.identity.low, label: serviceNode.labels },
          { identifier: serviceNode.identity.low, label: serviceNode.labels },
          { identifier: serviceNode.identity.low, label: serviceNode.labels },
        );
        await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        //////////////////////////////////////////////

        // deletedNode = await this.neo4jService.updateByIdAndFilter(+_id, {}, [], { isDeleted: true, isActive: false });
        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          [Neo4jLabelEnum.SERVICE],
          { isDeleted: false },
          [],
          { isDeleted: true, isActive: false },
        );
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      return deletedNode;
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_id);
      } else if (code === 5001) {
        AssetNotFoundException(_id);
      } else if (error.response?.code == CustomAssetError.CANNOT_PROCESS_EXTERNAL_NODE) {
        throw new CannotProcessExternalNodes({ args: error.response.params });
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //NEO4J REVISED
  async findOneByRealm(header, neo4jQuery: PaginationParams) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      neo4jQuery.orderByColumn;

      let children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        servicesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.SERVICES],
        { isDeleted: false },
        [],
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        neo4jQuery,
      );
      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.SERVICE],
            { isDeleted: false },
            ['ServiceCategories'],
            { isDeleted: false, language },
            RelationName.CLASSIFIED_BY,
            { isDeleted: false },
            1,
          );

          if (categoryNode.length > 0) {
            item.get('children').properties['category'] = categoryNode[0].get('children').properties.name;
          }

          const unit = await this.neo4jService.findByLabelAndFilters(['MeasurementUnit'], {
            language,
            isDeleted: false,
            code: item.get('children').properties['unit'],
          });

          if (unit.length > 0) {
            item.get('children').properties['unit'] = unit[0]['_fields'][0].properties.name;
          }

          const purchasingGroup = await this.neo4jService.findByLabelAndFilters(['PurchasingGroup'], {
            language,
            isDeleted: false,
            code: item.get('children').properties['purchaseGroupCode'],
          });

          if (purchasingGroup.length > 0) {
            item.get('children').properties['purchasingGroup'] = purchasingGroup[0]['_fields'][0].properties.name;
          }

          const materialGroup = await this.neo4jService.findByLabelAndFilters(['MaterialGroup'], {
            language,
            isDeleted: false,
            code: item.get('children').properties['materialGroupCode'],
          });

          if (materialGroup.length > 0) {
            item.get('children').properties['materialGroup'] = materialGroup[0]['_fields'][0].properties.name;
          }

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //NEO4J REVISED
  async findOneByRealmTotalCount(header) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchString(header, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {}
  }

  async findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        paginationParam,
        searchString,
      );

      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }
      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SERVICES], {
        realm,
        isDeleted: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        paginationParam,
        searchColumn,
        searchString,
        searchType,
      );
      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getTypesExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getTypesExcel(res, body, header);
    } catch (error) {
      if (error.response?.code == CustomClassificationError.THERE_IS_NO_TYPE) {
        there_is_no_type_object(error.response.name);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async multipleGet(data: TypeGetDto, header) {
    try {
      const { typeGetArray } = data;
      const typeArray = [];
      for (let index = 0; index < typeGetArray.length; index++) {
        const type = await this.findOneNodeById(typeGetArray[index].id, header);

        typeArray.push(type);
      }
      return typeArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getExternalNodeById(id: string, header) {
    try {
      const { realm, authorization } = header;

      let serviceNode = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.SERVICE], {
        isDeleted: false,
      });

      if (!serviceNode) {
        throw new HttpException({}, 404);
      }

      let virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.SERVICE],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.WD_RELATION,
        { isDeleted: false },
        1,
      );

      if (virtualNodes.length > 0) {
        const referenceId = virtualNodes[0]['_fields'][1].properties.referenceId.toString();
        const superSet = virtualNodes[0]['_fields'][0].properties.superSet;

        const wintegrationTypeNode = await this.httpService.post(
          this.configService.get('WINTEGRATION_SAP_URL') + '/types/identifier',
          { id: referenceId, superSet },
          { authorization },
        );

        const wintegrationTypeNodeProperties = wintegrationTypeNode.properties;
        delete wintegrationTypeNodeProperties.canDelete;
        delete wintegrationTypeNodeProperties.canDisplay;
        delete wintegrationTypeNodeProperties.className;
        delete wintegrationTypeNodeProperties.createdAt;
        delete wintegrationTypeNodeProperties.externalNode;
        delete wintegrationTypeNodeProperties.isActive;
        delete wintegrationTypeNodeProperties.isDeleted;
        delete wintegrationTypeNodeProperties.key;
        delete wintegrationTypeNodeProperties.trId;
        delete wintegrationTypeNodeProperties.updatedAt;
        delete wintegrationTypeNodeProperties.das;

        return { ...wintegrationTypeNode, properties: wintegrationTypeNodeProperties };
      } else {
        throw new HttpException({ message: 'external node not found' }, 404);
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async uploadFiles(formData: any, authorization: any) {
    try {
      const minioUrl = `${process.env.MINIO_URL}/file-upload/many`;
      const res = await this.httpService.post(minioUrl, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
