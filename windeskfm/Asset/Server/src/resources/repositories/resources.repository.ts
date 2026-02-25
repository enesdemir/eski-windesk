import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  AssetNotFoundException,
  FacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';
import { Resource } from '../entities/resources.entity';
import { fieldSorter, NestKafkaService } from '@signumtte/ifmcommon';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
  required_fields_must_entered,
} from '@signumtte/sgnm-neo4j/dist';
import { CreateResourceDto, CreateResourceDtoV2, ResourceDeleteDto, ResourceGetDto } from '../dto/create.resource.dto';
import { ResourceUpdateDto, UpdateResourceDto } from '../dto/update.resource.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  has_children_error,
  invalid_classification,
  invalid_measurement_unit_classification,
  node_not_found,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { NodeNotFound, WrongIdProvided } from 'src/common/bad.request.exception';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ConfigService } from '@nestjs/config';
import {
  avaiableCreateVirtualPropsGetter,
  avaiableUpdateVirtualPropsGetter,
} from 'src/common/func/virtual.node.props.functions';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { AscendingEnum } from 'src/common/const/pagination.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { TypeInterface } from 'src/common/interface/type.interface';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
import { CreateKafkaObject, CreateKafkaRelationObjectExternalNode } from 'src/common/const/kafka.object.type';
const axios = require('axios');
const exceljs = require('exceljs');
const moment = require('moment');
import { v4 as uuid4 } from 'uuid';
import {
  default_error,
  there_is_no_type_object,
  type_already_exists,
  type_already_exists_object,
} from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import {
  createKafkaTopicArray,
  resourceCreateKafkaTopicArray,
  resourceUpdateKafkaTopicArray,
  resourceVirtualProps,
} from 'src/common/const/virtual.node.properties';
import { ResourcesInterface } from 'src/common/interface/resources.interface';
import { FileObjectNode } from 'src/common/baseobject/file.object.node';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { SuperSet } from 'src/common/const/type.superSet.enum';
import { v4 as uuidv4 } from 'uuid';
import { ResourceAddToWareHouseInput } from 'src/graphql/gql-types';
import { OgmService } from 'src/ogm/ogm.service';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
import { ResourceModelClass } from '../model/resource.model';
function generateUuid() {
  return uuidv4();
}
const FormData = require('form-data');
@Injectable()
export class ResourcesRepository extends ResourceModelClass implements ResourcesInterface<Resource> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly neo4jExcelService: Neo4jExcelService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly searchStringRepository: SearchStringRepository,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  findRootByRealm(header: any) {
    throw new Error('Method not implemented.');
  }
  //NEO4J REVISED
  //*tamam
  async findByKey(key: string, header) {
    try {
      let { language } = header;
      // const nodes = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.TYPE],
      //   { key, isDeleted: false },
      //   [],
      //   { isDeleted: false },
      //   RelationName.HAS_VIRTUAL_RELATION,
      // );

      const nodes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.RESOURCE],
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
        nodes[0].get('parent').properties[record.get('children').properties.type] =
          record.get('children').properties.referenceId;
      });

      // const warrantyDurationUnitNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.TYPE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.WARRANTY_DURATION_UNIT_BY,
      // );
      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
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
      //   [Neo4jLabelEnum.TYPE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.DURATION_UNIT_BY,
      // );

      const durationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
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
      //   [Neo4jLabelEnum.TYPE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.CLASSIFIED_BY,
      // );

      const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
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
      //   [Neo4jLabelEnum.TYPE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.ASSET_TYPE_BY,
      // );
      const assetTypeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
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
      //   [Neo4jLabelEnum.TYPE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.TYPE_CLASSIFIED_BY,
      // );

      const typeCategoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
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
      //   [Neo4jLabelEnum.TYPE],
      //   { key: nodes[0].get('parent').properties.key },
      //   [],
      //   { isDeleted: false },
      //   RelationName.BRAND_BY,
      // );
      const brandModelNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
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

  //*tamam
  async findOneNodeById(id: string, header) {
    try {
      const { realm, language, authorization } = header;

      // const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
      //   realm,
      //   isDeleted: false,
      // });

      // if (!resourcesNode.length) {
      //   throw new FacilityStructureNotFountException(realm);
      // }

      let parent;
      try {
        parent = await this.neo4jService.getParentByIdAndFilters(
          +id,
          [Neo4jLabelEnum.RESOURCE],
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet: SuperSet.Resource },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
      } catch (e) {
        // parent bulunamadı, devam et
        parent = null;
      }

      const nodes = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
      );

      if (!nodes) {
        throw new AssetNotFoundException(id);
      }

      const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        { isDeleted: false, language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (categoryNode && categoryNode.length > 0) {
        nodes.properties['category'] = categoryNode[0].get('children').properties.code;
      }

      const measurementUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        { isDeleted: false, language },
        RelationName.MEASUREMENT_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (measurementUnitNode && measurementUnitNode.length > 0) {
        nodes.properties['measurementUnit'] = measurementUnitNode[0].get('children').properties.code;
      }

      const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );

      if (spaceNode && spaceNode.length > 0) {
        nodes.properties['structure'] = {
          identifier: spaceNode[0].get('children').properties.referenceId,
          label: spaceNode[0].get('children').properties.referenceLabel,
        };

        // const structureData = await this.httpService.post(process.env.STRUCTURE_URL, {
        //   identifier: spaceNode[0]['_fields'][1].properties.referenceId,
        //   label: spaceNode[0]['_fields'][1].properties.referenceLabel
        // }, header);
      }
      //   nodes.properties['structure'] = {
      //     identifier: structureData.id, //spaceNode[0].get('children').properties.referenceId,
      //     label: structureData.labels, //spaceNode[0].get('children').properties.referenceLabel,
      //     key: structureData.properties.key
      //   };
      //   nodes.properties['structureType'] = 'Structure'
      //   nodes.properties['structureName'] = structureData.properties.name
      // }

      // const typeNode = await this.neo4jService.getParentByIdAndFilters(
      //   +id,
      //   [Neo4jLabelEnum.RESOURCE],
      //   { isDeleted: false, isActive: true },
      //   [Neo4jLabelEnum.TYPE],
      //   { isDeleted: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false },
      //   '',
      // );

      if (parent && parent.length > 0) {
        nodes.properties['type'] = parent['_fields'][0].properties.name;
      }

      // images
      const images = await this.neo4jService.findChildrensByIdAndFilters(
        nodes.identity.low,
        nodes.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (images && images.length) {
        nodes['properties']['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      }

      // documents
      const documents = await this.neo4jService.findChildrensByIdAndFilters(
        nodes.identity.low,
        nodes.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documents && documents.length) {
        nodes['properties']['documents'] = documents.map((document) => {
          document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
          return document['_fields'][1]['properties'];
        });
      }

      return nodes;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED
  //! this function used to create resource
  async create(createResourceDto: CreateResourceDto, header, files?: any) {
    // try {
    //   const { realm, authorization } = header;
    //   // const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
    //   //   isDeleted: false,
    //   //   realm,
    //   // });
    //   // if (!resourcesNode.length) {
    //   //   throw new HttpException(wrong_parent_error({}), 400);
    //   // }
    //   const typeNode = await this.neo4jService.findByIdAndFilters(
    //     +createResourceDto.parentId,
    //     [Neo4jLabelEnum.TYPE],
    //     { isDeleted: false ,superSet:SuperSet.Resource},
    //     [],
    //   );
    //   if (!typeNode) {
    //     throw new HttpException(wrong_parent_error({}), 400);
    //   }
    //   if (!createResourceDto['measurementUnit'] || createResourceDto['measurementUnit'].length == 0) {
    //     throw new HttpException(invalid_measurement_unit_classification(), 400);
    //   }
    //   const recource = new Resource();
    //   const resourceFinalObject = assignDtoPropToEntity(recource, createResourceDto);
    //   delete resourceFinalObject['structure'];
    //   delete resourceFinalObject['structureType'];
    //   delete resourceFinalObject['category'];
    //   delete resourceFinalObject['measurementUnit'];
    //   delete resourceFinalObject['images'];
    //   delete resourceFinalObject['documents'];
    //   //upload files ------ start
    //   let images = [];
    //   let documents = [];
    //   if (files && files.length > 0) {
    //     let imagesFormdata = new FormData();
    //     let documentsFormdata = new FormData();
    //     for (let file of files) {
    //       if (file.fieldname == 'documents') {
    //         documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
    //       } else if (file.fieldname == 'images') {
    //         imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
    //       }
    //     }
    //     // images
    //     imagesFormdata.append('realmName', realm.toLowerCase());
    //     imagesFormdata.append('folderName', resourceFinalObject['key'] + '/images');
    //     const resImages = await this.uploadFiles(imagesFormdata, authorization);
    //     for (let i = 0; i < resImages.uploadedFiles.length; i++) {
    //       let imageObject = new FileObjectNode('Image');
    //       imageObject['name'] = resImages.uploadedFiles[i]['name'];
    //       imageObject['url'] = resImages.uploadedFiles[i]['url'];
    //       imageObject['main'] = createResourceDto['images'][i]['main'];
    //       imageObject['resourceKey'] = resourceFinalObject['key'];
    //       let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
    //       images.push(createdImageNode);
    //     }
    //     // documents
    //     documentsFormdata.append('realmName', realm.toLowerCase());
    //     documentsFormdata.append('folderName', resourceFinalObject['key'] + '/documents');
    //     const resDocuments = await this.uploadFiles(documentsFormdata, authorization);
    //     for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
    //       let documentObject = new FileObjectNode('Document');
    //       documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
    //       documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
    //       documentObject['type'] = createResourceDto['documents'][i]['type'];
    //       documentObject['resourceKey'] = resourceFinalObject['key'];
    //       let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
    //       documents.push(createdDocumentNode);
    //     }
    //   }
    //   //upload files ------ end
    //   const resourceNode = await this.neo4jService.createNode(resourceFinalObject, [Neo4jLabelEnum.RESOURCE]);
    //   resourceNode['properties']['id'] = resourceNode['identity'].low;
    //   const resourceUrl = `${process.env.RESOURCES_URL}/${resourceNode.identity.low}`;
    //   const result = {
    //     id: resourceNode['identity'].low,
    //     labels: resourceNode['labels'],
    //     properties: resourceNode['properties'],
    //   };
    //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
    //     typeNode.identity.low,
    //     [Neo4jLabelEnum.TYPE],
    //     { isDeleted: false },
    //     resourceNode.identity.low,
    //     [resourceNode.labels[0]],
    //     { isDeleted: false },
    //     RelationName.PARENT_OF,
    //     { isDeleted: false },
    //     RelationDirection.RIGHT,
    //   );
    //   const finalObjectArray = avaiableCreateVirtualPropsGetter(
    //     createResourceDto,
    //     resourceCreateKafkaTopicArray,
    //     resourceVirtualProps,
    //   );
    //   // for (let index = 0; index < finalObjectArray.length; index++) {
    //   //   let url = await this.configService.get(finalObjectArray[index].url);
    //   //   if (finalObjectArray[index].urlType == 'GET') {
    //   //     url = url + '/' + finalObjectArray[index].referenceId;
    //   //     await this.httpService.get(url, { authorization });
    //   //   } else {
    //   //     await this.httpService.post(
    //   //       url,
    //   //       {
    //   //         identifier: finalObjectArray[index].referenceId.toString(),
    //   //         label: finalObjectArray[index].referenceLabel,
    //   //       },
    //   //       { authorization },
    //   //     );
    //   //   }
    //   // }
    //   await this.virtualNodeHandler.createVirtualNode(
    //     { id: resourceNode.identity.low, label: resourceNode.labels, trId: createResourceDto.trId },
    //     resourceUrl,
    //     finalObjectArray,
    //     header,
    //   );
    //   ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
    //   if (files && files.length > 0) {
    //     // images
    //     for (let image of images) {
    //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
    //         resourceNode.identity.low,
    //         resourceNode.labels,
    //         { isDeleted: false },
    //         image.identity.low,
    //         image.labels,
    //         { isDeleted: false },
    //         RelationName.IMAGE_OF,
    //         { isDeleted: false },
    //         RelationDirection.RIGHT,
    //       );
    //     }
    //     // documents
    //     for (let document of documents) {
    //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
    //         resourceNode.identity.low,
    //         resourceNode.labels,
    //         { isDeleted: false },
    //         document.identity.low,
    //         document.labels,
    //         { isDeleted: false },
    //         RelationName.DOCUMENT_OF,
    //         { isDeleted: false },
    //         RelationDirection.RIGHT,
    //       );
    //     }
    //   }
    //   /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
    //   const category = await this.nodeRelationHandler.getNewCategories(realm, createResourceDto['category']);
    //   const measurementUnit = await this.nodeRelationHandler.getNewCategories(
    //     realm,
    //     createResourceDto['measurementUnit'],
    //   );
    //   const categoriesArr = [];
    //   const newCategoriesArr = [];
    //   const relationArr = [];
    //   const _root_idArr = [];
    //   newCategoriesArr.push(category);
    //   newCategoriesArr.push(measurementUnit);
    //   relationArr.push(RelationName.CLASSIFIED_BY);
    //   relationArr.push(RelationName.MEASUREMENT_UNIT_BY);
    //   _root_idArr.push(
    //     { identifier: resourceNode.identity.low, label: resourceNode.labels },
    //     { identifier: resourceNode.identity.low, label: resourceNode.labels },
    //   );
    //   await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
    //   ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    //   const spaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
    //     resourceNode.identity.low,
    //     resourceNode.labels,
    //     { isDeleted: false },
    //     ['Virtual'],
    //     { isDeleted: false },
    //     RelationName.STORED_IN,
    //     { isDeleted: false },
    //     1,
    //   );
    //   if (spaceVirtualNode['length'] > 0) {
    //     const url = spaceVirtualNode[0].get('children').properties.url;
    //     let constSpace;
    //     if (spaceVirtualNode[0].get('children').properties.urlType == 'POST') {
    //       constSpace = await this.httpService.post(
    //         url,
    //         {
    //           identifier: spaceVirtualNode[0].get('children').properties.referenceId,
    //           label: spaceVirtualNode[0].get('children').properties.referenceLabel,
    //         },
    //         { authorization },
    //       );
    //     } else {
    //       constSpace = await this.httpService.get(url, { authorization });
    //     }
    //     result.properties['spaceName'] = constSpace.properties.name;
    //   }
    //   return result;
    // } catch (error) {
    //   const code = error.response?.code;
    //   if (code >= 1000 && code <= 1999) {
    //   } else if (code >= 5000 && code <= 5999) {
    //     if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
    //     }
    //   } else if (code >= 9500 && code <= 9750) {
    //     if (error.response?.code == CustomAssetError.WRONG_PARENT) {
    //       throw new WrongIdProvided();
    //     }
    //     if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
    //       throw new HttpException(error.response.message, error.status);
    //     }
    //     if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
    //       throw new HttpException({ message: error.response.message }, error.status);
    //     }
    //   } else {
    //     throw new HttpException(error, 500);
    //   }
    // }
  }

  //NEO4j REVISED
  async update(_id: string, updateResourceDto: any, header, files?: any) {
    try {
      const { realm, authorization } = header;

      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      if (!updateResourceDto['measurementUnit'] || updateResourceDto['measurementUnit'].length == 0) {
        throw new HttpException(invalid_measurement_unit_classification(), 400);
      } else {
        const measurementUnit = updateResourceDto['measurementUnit'];
        delete updateResourceDto['measurementUnit'];
        const oldMeasurementUnit = await this.nodeRelationHandler.getOldCategories(
          node['_fields'][1].properties.key,
          node['_fields'][1].labels,
          RelationName.MEASUREMENT_UNIT_BY,
        );
        const newMeasurementUnit = await this.nodeRelationHandler.getNewCategories(realm, measurementUnit);
        const categoriesArr = [];
        const newCategoriesArr = [];
        const relationArr = [];
        const _root_idArr = [];

        categoriesArr.push(oldMeasurementUnit);
        newCategoriesArr.push(newMeasurementUnit);
        relationArr.push(RelationName.MEASUREMENT_UNIT_BY);
        _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels });

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }

      // const nodeForTypes = await this.neo4jService.getParentByIdAndFilters(
      //   node['_fields'][0].identity.low,
      //   node['_fields'][0].labels,
      //   { isDeleted: false, isActive: true },
      //   [Neo4jLabelEnum.TYPES],
      //   { realm, isDeleted: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false },
      //   '',
      // );

      // if (!nodeForTypes.length) {
      //   throw new HttpException(node_not_found({}), 400);
      // }

      /////////////////////////////////// update classified_by  relation, if duration unit changed //////////////////////////////////////////////////////
      if (updateResourceDto['category']) {
        const category = updateResourceDto['category'];
        delete updateResourceDto['category'];
        const oldCategory = await this.nodeRelationHandler.getOldCategories(
          node['_fields'][1].properties.key,
          node['_fields'][1].labels,
          RelationName.CLASSIFIED_BY,
        );
        const newCategory = await this.nodeRelationHandler.getNewCategories(realm, category);
        const categoriesArr = [];
        const newCategoriesArr = [];
        const relationArr = [];
        const _root_idArr = [];

        categoriesArr.push(oldCategory);
        newCategoriesArr.push(newCategory);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels });

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }

      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      const resourcesUrl = `${process.env.RESOURCES_URL}/identifier/${node.get('children').identity.low}`;
      const finalObjectArray = await avaiableUpdateVirtualPropsGetter(
        updateResourceDto,
        resourceUpdateKafkaTopicArray,
        resourceVirtualProps,
      );

      await this.virtualNodeHandler.updateVirtualNode(
        { id: _id, label: [Neo4jLabelEnum.RESOURCE], trId: updateResourceDto.trId },
        resourcesUrl,
        finalObjectArray,
        header,
      );

      const spaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        ['Virtual', 'FacilityStructure'],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );

      if (spaceVirtualNode['length'] > 0) {
        const url = spaceVirtualNode[0].get('children').properties.url;
        let constSpace;
        if (spaceVirtualNode[0].get('children').properties.urlType == 'POST') {
          constSpace = await this.httpService.post(
            url,
            {
              identifier: spaceVirtualNode[0].get('children').properties.referenceId,
              label: spaceVirtualNode[0].get('children').properties.referenceLabel,
            },
            { authorization },
          );
        } else {
          constSpace = await this.httpService.get(url, { authorization });
        }

        if (constSpace.properties) {
          updateResourceDto['structureName'] = constSpace.properties.name;
        }
      }

      delete updateResourceDto['structure'];
      delete updateResourceDto['structureType'];

      // delete or update files
      // delete
      if (updateResourceDto['deleteFiles'] && updateResourceDto['deleteFiles'].length > 0) {
        for (let deleteFile of updateResourceDto['deleteFiles']) {
          // await this.deleteFile(deleteFile.url, realm.toLowerCase(), authorization);

          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      let oldImages = updateResourceDto['images']
        ? updateResourceDto['images'].filter((item) => {
            let i = 0;
            updateResourceDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      let oldDocuments = updateResourceDto['documents']
        ? updateResourceDto['documents'].filter((item) => {
            let i = 0;
            updateResourceDto['deleteFiles'].forEach((element) => {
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
          imageObject['main'] = updateResourceDto['newImages'][i]['main'];
          imageObject['resourceKey'] = node.get('children').properties['key'];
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
          documentObject['type'] = updateResourceDto['newDocuments'][i]['type'];
          documentObject['resourceKey'] = node.get('children').properties['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      delete updateResourceDto['images'];
      delete updateResourceDto['documents'];
      delete updateResourceDto['newImages'];
      delete updateResourceDto['newDocuments'];
      delete updateResourceDto['deleteFiles'];

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        updateResourceDto,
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
      } else {
        throw new HttpException(error, 400);
      }
    }
  }
  //NEO4J REVISED
  async delete(_id: string, header) {
    try {
      const { realm } = header;
      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, superSet: SuperSet.Resource },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      // const nodeForTypes = await this.neo4jService.getParentByIdAndFilters(
      //   node[0].get('children').identity.low,
      //   node[0].get('children').labels,
      //   { isDeleted: false, isActive: true },
      //   [Neo4jLabelEnum.TYPES],
      //   { realm, isDeleted: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false },
      //   '',
      // );

      // if (!nodeForTypes.length) {
      //   throw new HttpException(node_not_found({}), 400);
      // }

      let deletedNode;

      const hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (hasChildrenArray.length === 0) {
        const virtualNode = await this.neo4jService.findChildrensByIdAndFilters(
          +_id,
          [Neo4jLabelEnum.RESOURCE],
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false },
          1,
        );

        virtualNode.forEach(async (item) => {
          await this.neo4jService.updateByIdAndFilter(
            +item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        });
        //delete virtual nodes in target database
        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: node['_fields'][1].identity.low }),
        );

        //delete warrantyunit relations in this database
        const categoriesArr = [];
        const relationArr = [];
        const _root_idArr = [];
        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          node['_fields'][1].properties.key,
          node['_fields'][1].labels,
          RelationName.CLASSIFIED_BY,
        );
        categoriesArr.push(oldCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels });

        await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);

        await this.neo4jService.updateByIdAndFilter(+_id, [Neo4jLabelEnum.RESOURCE], { isDeleted: false }, [], {
          isDeleted: true,
          isActive: false,
        });
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      await this.kafkaService.producerSendMessage(
        'deletedResourceNode',
        JSON.stringify({ referenceId: +_id, labels: node['_fields'][1].labels }),
      );

      return node['_fields'][1];
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_id);
      } else if (code === 5001) {
        AssetNotFoundException(_id);
      } else {
        throw new HttpException(error, code);
      }
    }
  }

  async getResourceByKey(key: string, header) {
    try {
      const { realm } = header;
      const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCE], {
        key,
        isDeleted: false,
      });

      if (!nodes.length) {
        return 'Node not found';
      }
      nodes[0].get('n').properties['id'] = nodes[0].get('n').identity.low;
      return nodes[0]['_fields'][0];
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED

  //*tamam
  async findOneByRealm(header, neo4jQuery: PaginationParams) {
    try {
      const { realm, authorization, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      // let children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
      //   resourcesNode[0].get('n').identity.low,
      //   {},
      //   [Neo4jLabelEnum.TYPE],
      //   { isDeleted: false },
      //   'PARENT_OF',
      //   neo4jQuery,
      // );

      //  neo4jQuery.orderByColumn;

      let resourceChildren = await this.neo4jService.findChildrensByLabelAndFiltersWithPagination(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        2,
        neo4jQuery,
      );
      // let compChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
      //   resourcesNode[0].get('n').identity.low,
      //   resourcesNode[0].get('n').labels,
      //   { isDeleted: false },
      //   [],
      //   [Neo4jLabelEnum.RESOURCE],
      //   { isDeleted: false },
      //   [],
      //   RelationName.PARENT_OF,
      //   { isDeleted: false },
      //   '',
      //   neo4jQuery,
      // );
      const children = await Promise.all(
        resourceChildren.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          // put integration sap code
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.RESOURCE],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_RESOURCE_OF,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }
          }
          /////////////////////////////////////////
          const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false },
            1,
          );

          for (let index = 0; index < virtualNodes.length; index++) {
            if (virtualNodes[index].get('children').labels.includes('FacilityStructure')) {
              // item.get('children').properties['structure'] = {
              //   identifier: virtualNodes[index].get('children').identity.low,
              //   key: virtualNodes[index].get('children').properties.key,
              //   label: virtualNodes[index].get('children').properties.referenceLabel
              // };

              // item.get('children').properties['structureName']=virtualNodes[index].get('children').properties.name;

              let structureParents;
              if (virtualNodes[index].get('children').properties.urlType == 'POST') {
                structureParents = await this.httpService.post(
                  virtualNodes[index].get('children').properties.url,
                  {
                    identifier: virtualNodes[index].get('children').properties.referenceId,
                    label: virtualNodes[index].get('children').properties.referenceLabel,
                  },
                  { authorization },
                );
                item.get('children').properties['structure'] = structureParents;
              } else if (virtualNodes[index].get('children').properties.urlType == 'GET') {
                structureParents = await this.httpService.get(virtualNodes[index].get('children').properties.url, {
                  authorization,
                });
                item.get('children').properties['structure'] = structureParents;
              }
            } else {
              const virtualPropertyField = virtualNodes[index].get('children').properties.virtualPropertyField;
              const type = virtualNodes[index].get('children').properties.type;
              item.get('children').properties[type] =
                virtualNodes[index].get('children').properties[virtualPropertyField];
            }

            const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').properties['id'],
              [Neo4jLabelEnum.RESOURCE],
              { isDeleted: false },
              [],
              { isDeleted: false },
              RelationName.CLASSIFIED_BY,
              { isDeleted: false },
              1,
            );

            if (categoryNode.length > 0) {
              item.get('children').properties['category'] = categoryNode[0].get('children').properties.code;
            }

            const measurementUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').properties['id'],
              [Neo4jLabelEnum.RESOURCE],
              { isDeleted: false },
              [],
              { isDeleted: false, language },
              RelationName.MEASUREMENT_UNIT_BY,
              { isDeleted: false },
              1,
            );

            if (measurementUnitNode.length > 0) {
              item.get('children').properties['measurementUnit'] =
                measurementUnitNode[0].get('children').properties.code;
            }
          }

          return item.get('children').properties;
        }),
      );
      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //NEO4J REVISED
  //*tamam
  async findOneByRealmTotalCount(header) {
    try {
      const { realm } = header;
      // const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
      //   realm,
      //   isDeleted: false,
      // });

      let totalCount = await this.findChildrensByLabelAndFiltersTotalCount(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        2,
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //* kütüphaneye eklenecek
  async findChildrensByLabelAndFiltersTotalCount(
    root_labels: string[] = [],
    root_filters: object = {},
    children_labels: string[] = [],
    children_filters: object = {},
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException(required_fields_must_entered, 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);

      let parameters = { ...root_filters };
      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '3') +
        ` RETURN count(m) as count`;
      relation_filters = changeObjectKeyName(relation_filters, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //*tamam
  async findWithSearchString(header, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm, language } = header;
      const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!resourcesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      //neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.searchStringRepository.searchByStringWithoutRootId(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        2,
        neo4jQuery,
        searchString,
      );
      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          // put integration sap code
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.RESOURCE],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_RESOURCE_OF,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }

            const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').properties['id'],
              [Neo4jLabelEnum.RESOURCE],
              { isDeleted: false },
              [],
              { isDeleted: false, language },
              RelationName.CLASSIFIED_BY,
              { isDeleted: false },
              1,
            );

            if (categoryNode.length > 0) {
              item.get('children').properties['category'] = categoryNode[0].get('children').properties.code;
            }

            const measurementUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').properties['id'],
              [Neo4jLabelEnum.RESOURCE],
              { isDeleted: false },
              [],
              { isDeleted: false, language },
              RelationName.MEASUREMENT_UNIT_BY,
              { isDeleted: false },
              1,
            );

            if (measurementUnitNode.length > 0) {
              item.get('children').properties['measurementUnit'] =
                measurementUnitNode[0].get('children').properties.code;
            }
          }

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...resourcesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //*tamam
  async findWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
        realm,
        isDeleted: false,
      });
      if (!resourcesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCountWithoutRootId(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        2,
        searchString,
      );

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  //*tamam
  async findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm } = header;
      const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
        realm,
        isDeleted: false,
      });
      if (!resourcesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      if (searchColumn === 'sap_code') {
        const { records: matchNodes } = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF*2..]->(n:Resource {isDeleted:false,externalNode:true}) match(n)-[:WD_RESOURCE_OF]-(m:Virtual:Resource{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return n,m skip ${
            neo4jQuery.skip * 2
          } limit ${neo4jQuery.limit * 2}`,
        );
        const addedResourceIds = [];
        const children = matchNodes
          .map((item) => {
            if (addedResourceIds.includes(item.get('n').identity.low)) {
              return null;
            }
            item.get('n').properties['id'] = item.get('n').identity.low;
            addedResourceIds.push(item.get('n').identity.low);
            item.get('n').properties['sap_code'] = item.get('m').properties.name;
            return item.get('n').properties;
          })
          .filter((item) => item !== null);

        const finalResponse = { ...resourcesNode[0].get('n').properties, children };

        return finalResponse;
      }

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnWithoutRootId(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        2,
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...resourcesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //*tamam
  async findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      const { realm } = header;
      const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
        realm,
        isDeleted: false,
      });
      if (!resourcesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      if (searchColumn === 'sap_code') {
        const wintegrationTypeVirtualNodeS = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF*2..]->(n:Resource {isDeleted:false,externalNode:true}) match(n)-[:WD_RESOURCE_OF]-(m:Virtual:Resource{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return n,m`,
        );

        return { totalCount: wintegrationTypeVirtualNodeS.records.length };
      }

      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCountWithoutRootId(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        2,
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {
      console.log(error.message);
      throw new HttpException(error, 500);
    }
  }

  //*tamam
  async findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
        realm,
        isDeleted: false,
      });
      if (!resourcesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringWithoutRootId(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        2,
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

      const finalResponse = { ...resourcesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //*tamam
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
      const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
        realm,
        isDeleted: false,
      });
      if (!resourcesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnWithoutRootId(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        2,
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

      const finalResponse = { ...resourcesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getResourcesExcel(res, body: ExportExcelDtoForType, header) {
    try {
      await this.neo4jExcelService.getResourcesWithExcel(res, body, header);
    } catch (error) {
      if (error.response?.code == CustomClassificationError.THERE_IS_NO_TYPE) {
        there_is_no_type_object(error.response.name);
      } else {
        default_error();
      }
    }
  }

  //*ok
  async addResourcesWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    let { realm, authorization } = header;
    const trId = 'tr_' + uuid4();
    let currentRow = 0;
    try {
      let data = [];

      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(12);
        firstSheet.eachRow({ includeEmpty: false }, function (row) {
          data.push(row.values);
        });
      });

      for (let i = 1; i < data.length; i++) {
        currentRow = i++;
        const emailData = await this.neo4jExcelService.getValueFromRichText([data[i][2]]);

        const endPoints = [`${process.env.CONTACT_URL_FOR_DATA}/${emailData[0]}`];

        const config = {
          headers: {
            'content-type': 'application/json',
            Authorization: authorization,
            realm,
          },
        };

        const retrieveAllProps = await Promise.all(endPoints.map((endpoint) => axios.get(endpoint, config))).then(
          axios.spread((...allData) => allData.map((v) => v.data)),
        );

        const findType = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPE], {
          name: data[i][5],
          isDeleted: false,
        });

        const findMeasurementOfType = await this.neo4jService.findChildrensByIdAndFilters(
          findType[0].get('n')?.identity?.low,
          findType[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.MEASUREMENT_UNIT],
          { isDeleted: false },
          RelationName.MEASUREMENT_UNIT_BY,
          { isDeleted: false },
          1,
        );

        const findStructure = await this.httpService.get(
          `${await this.configService.get('STRUCTURE_AND_WAREHOUSE_URL_FOR_DATA')}/${data[i][7]}/${data[i][8]}`,
          { authorization },
        );

        const createResource = {
          externalNode: false,
          measurementUnit: findMeasurementOfType[0]?.get('children')?.properties?.code,
          trId,
          name: data[i][1],
          tag: [],
          category: data[i][4],
          type: findType[0].get('n')?.identity?.low?.toString(),
          description: data[i][11],
          supplier: retrieveAllProps[0]?.id?.toString(),
          count: +data[i][6],
          resourceNumber: data[i][9],
          setNumber: data[i][10],
          structure: { id: findStructure.toString(), label: [data[i][8]] },
          documents: '',
          images: '',
          structureType: 'Structure',
        };

        await this.createV2(createResource, header);
      }
    } catch (error) {
      await this.kafkaService.producerSendMessage(
        'deleteNodesWithTransactionId',
        JSON.stringify({ transactionId: trId }),
      );

      throw error;
    }
  }

  //*tamam
  async findAllResources(header: MainHeaderInterface) {
    const { realm } = header;
    try {
      let resourceChildren = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        2,
      );

      if (resourceChildren.length > 0) {
        resourceChildren = resourceChildren.map((resource) => {
          let data = resource.get('children');
          return data;
        });
      }

      return resourceChildren;
    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }

  //*tamam
  async multipleCreator(dtoArray: CreateResourceDtoV2[], header: MainHeaderInterface) {
    try {
      const createNodesArr = [];
      for (let index = 0; index < dtoArray.length; index++) {
        const createdNodes = await this.createV2(dtoArray[index], header);
        createNodesArr.push(createdNodes);
      }
      return createNodesArr;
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
          throw new HttpException(error.response.message, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //*tamam
  async multipleDelete(isArray: ResourceDeleteDto, header) {
    try {
      const { resourceDeleteArray } = isArray;
      const deletedArray = [];
      for (let index = 0; index < resourceDeleteArray.length; index++) {
        let resource = await this.delete(resourceDeleteArray[index].id, header);
        deletedArray.push(resource);
      }

      return deletedArray;
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException('node');
      } else {
        throw new HttpException(error, code);
      }
    }
  }

  //*tamam
  async multipleGet(data: ResourceGetDto, header) {
    try {
      const { resourceGetArray } = data;
      const resourceArray = [];
      for (let index = 0; index < resourceGetArray.length; index++) {
        const resource = await this.findOneNodeById(resourceGetArray[index].id, header);

        resourceArray.push(resource);
      }
      return resourceArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //*ok
  async multipleUpdate(data: ResourceUpdateDto, header) {
    try {
      const { updateResourceArr } = data;
      const resourceArray = [];
      for (let index = 0; index < updateResourceArr.length; index++) {
        const resource = await this.update(updateResourceArr[index].id, updateResourceArr[index].newData, header);
        resourceArray.push(resource);
      }
      return resourceArray;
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
      } else {
        throw new HttpException(error, 400);
      }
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

  //*ok
  async resourceExample(createResourceDto: CreateResourceDto, header) {
    try {
      const { realm, authorization } = header;
      // const resourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
      //   isDeleted: false,
      //   realm,
      // });
      // if (!resourcesNode.length) {
      //   throw new HttpException(wrong_parent_error({}), 400);
      // }

      const typeNode = await this.neo4jService.findByIdAndFilters(+createResourceDto.parentId, [Neo4jLabelEnum.TYPE]);

      if (!createResourceDto['measurementUnit'] || createResourceDto['measurementUnit'].length == 0) {
        throw new HttpException(invalid_measurement_unit_classification(), 400);
      }

      const recource = new Resource();
      const resourceFinalObject = assignDtoPropToEntity(recource, createResourceDto);

      delete resourceFinalObject['structure'];
      delete resourceFinalObject['structureType'];
      delete resourceFinalObject['category'];
      delete resourceFinalObject['measurementUnit'];

      delete resourceFinalObject['images'];
      delete resourceFinalObject['documents'];

      const resourceNode = await this.neo4jService.createNode(resourceFinalObject, [Neo4jLabelEnum.RESOURCE]);

      resourceNode['properties']['id'] = resourceNode['identity'].low;
      const componentUrl = `${process.env.RESOURCES_URL}/${resourceNode.identity.low}`;
      const result = {
        id: resourceNode['identity'].low,
        labels: resourceNode['labels'],
        properties: resourceNode['properties'],
      };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeNode[0].get('n').identity.low,
        typeNode[0].get('n').labels,
        { isDeleted: false },
        resourceNode.identity.low,
        [resourceNode.labels[0]],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const finalObjectArray = avaiableCreateVirtualPropsGetter(
        createResourceDto,
        resourceCreateKafkaTopicArray,
        resourceVirtualProps,
      );

      await this.virtualNodeHandler.createVirtualNode(
        { id: resourceNode.identity.low, label: resourceNode.labels, trId: createResourceDto.trId },
        componentUrl,
        finalObjectArray,
        header,
      );

      /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
      const category = await this.nodeRelationHandler.getNewCategories(realm, createResourceDto['category']);
      const measurementUnit = await this.nodeRelationHandler.getNewCategories(
        realm,
        createResourceDto['measurementUnit'],
      );

      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      newCategoriesArr.push(category);
      newCategoriesArr.push(measurementUnit);

      relationArr.push(RelationName.CLASSIFIED_BY);
      relationArr.push(RelationName.MEASUREMENT_UNIT_BY);

      _root_idArr.push(
        { identifier: resourceNode.identity.low, label: resourceNode.labels },
        { identifier: resourceNode.identity.low, label: resourceNode.labels },
      );
      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      const spaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        resourceNode.identity.low,
        resourceNode.labels,
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );

      if (spaceVirtualNode['length'] > 0) {
        const url = spaceVirtualNode[0].get('children').properties.url;
        let constSpace;
        if (spaceVirtualNode[0].get('children').properties.urlType == 'POST') {
          constSpace = await this.httpService.post(
            url,
            {
              identifier: spaceVirtualNode[0].get('children').properties.referenceId,
              label: spaceVirtualNode[0].get('children').properties.referenceLabel,
            },
            { authorization },
          );
        } else {
          constSpace = await this.httpService.get(url, { authorization });
        }

        result.properties['spaceName'] = constSpace.properties.name;
      }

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
          throw new HttpException(error.response.message, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //*tamam
  async createV2(createResourceDto: CreateResourceDtoV2, header, files?: any) {
    try {
      const { realm, authorization } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!typesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      // if (!createResourceDto['measurementUnit'] || createResourceDto['measurementUnit'].length == 0) {
      //   throw new HttpException(invalid_measurement_unit_classification(), 400);
      // }

      const typeNode = await this.neo4jService.findByIdAndFilters(
        +createResourceDto.type,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, superSet: SuperSet.Resource },
        [],
      );

      if (!typeNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const measurementUnitOfType = await this.neo4jService.findChildrensByIdAndFilters(
        +typeNode?.identity?.low,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.MEASUREMENT_UNIT],
        { isDeleted: false, language: 'en' },
        RelationName.MEASUREMENT_UNIT_BY,
        { isDeleted: false },
        1,
      );

      const recource = new Resource();
      const resourceFinalObject = assignDtoPropToEntity(recource, createResourceDto);

      delete resourceFinalObject['structure'];
      delete resourceFinalObject['structureType'];
      delete resourceFinalObject['category'];
      delete resourceFinalObject['measurementUnit'];

      delete resourceFinalObject['images'];
      delete resourceFinalObject['documents'];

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
        imagesFormdata.append('folderName', resourceFinalObject['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = createResourceDto['images'][i]['main'];
          imageObject['resourceKey'] = resourceFinalObject['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', resourceFinalObject['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = createResourceDto['documents'][i]['type'];
          documentObject['resourceKey'] = resourceFinalObject['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      const resourceNode = await this.neo4jService.createNode(resourceFinalObject, [Neo4jLabelEnum.RESOURCE]);

      resourceNode['properties']['id'] = resourceNode['identity'].low;
      const resourceUrl = `${process.env.RESOURCES_URLV2}/${resourceNode.identity.low}`;
      const result = {
        id: resourceNode['identity'].low,
        labels: resourceNode['labels'],
        properties: resourceNode['properties'],
      };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeNode?.identity?.low,
        typeNode?.labels,
        { isDeleted: false },
        resourceNode.identity.low,
        [resourceNode.labels[0]],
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
            resourceNode.identity.low,
            resourceNode.labels,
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
            resourceNode.identity.low,
            resourceNode.labels,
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

      /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
      const category = await this.nodeRelationHandler.getNewCategories(realm, createResourceDto['category']);
      const measurementUnit = await this.nodeRelationHandler.getNewCategories(
        realm,
        measurementUnitOfType[0].get('children').properties.code,
      );

      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      newCategoriesArr.push(category);
      newCategoriesArr.push(measurementUnit);

      relationArr.push(RelationName.CLASSIFIED_BY);
      relationArr.push(RelationName.MEASUREMENT_UNIT_BY);

      _root_idArr.push(
        { identifier: resourceNode.identity.low, label: resourceNode.labels },
        { identifier: resourceNode.identity.low, label: resourceNode.labels },
      );
      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      if (createResourceDto.structure.label.includes(Neo4jLabelEnum.WAREHOUSE)) {
        const wareHouseUrl =
          (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/warehouse/materials/update/for/resource';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: createResourceDto.structure.id,
          wareHouseLabel: createResourceDto.structure.label,
          taskId: 'manual',
          add: [
            {
              id: resourceNode['identity'].low,
              amount: parseFloat(createResourceDto?.count?.toString() ?? '0.0'),
              wareHouseId: createResourceDto.structure.id,
              wareHouseLabel: createResourceDto.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseUrl, wareHouseDto, { authorization });
      } else {
        const wareHouseUrl =
          (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/structure/materials/update/for/resource';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: createResourceDto.structure.id,
          wareHouseLabel: createResourceDto.structure.label,
          taskId: 'manual',
          add: [
            {
              id: resourceNode['identity'].low,
              amount: parseFloat(createResourceDto?.count?.toString() ?? '0.0'),
              wareHouseId: createResourceDto.structure.id,
              wareHouseLabel: createResourceDto.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseUrl, wareHouseDto, { authorization });
      }

      const suplierUrl = (await this.configService.get('CONTACT_URL')) + '/' + createResourceDto.supplier;

      const itemKafkaObject: CreateKafkaRelationObjectExternalNode = {
        parentId: resourceNode.identity.low.toString(),
        parentLabel: [Neo4jLabelEnum.RESOURCE],
        externalNode: createResourceDto.externalNode,
        parentOfParentId: createResourceDto.structure.id,
        parentOfParentLabel: createResourceDto.structure.label,
        referenceId: createResourceDto.supplier,
        referenceLabel: [Neo4jLabelEnum.CONTACT],
        relationName: RelationName.SUPPLIER_OF,
        amount: parseFloat(createResourceDto.count.toString() ?? '0.0'),
        url: suplierUrl,
        trId: createResourceDto.trId,
      };

      await this.kafkaService.producerSendMessage(
        'createSupplierRelationInWareHouseForResource',
        JSON.stringify(itemKafkaObject),
      );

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
          throw new HttpException(error.response.message, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //*tamam
  async updateResourceCount(_id: string, amount: string, header) {
    try {
      const { realm, authorization } = header;
      const resourceNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +_id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        2,
      );

      if (resourceNode.length == 0) {
        throw new HttpException(node_not_found({}), 400);
      }
      let currentAmount = resourceNode[0].get('children').properties?.count ?? 0.0;
      let willDeductedAmount = parseFloat(amount ?? '0.0');

      if (currentAmount < willDeductedAmount) {
        throw new HttpException('There are not enough resources to deduct', 404);
      } else {
        let newAmount = currentAmount - willDeductedAmount;
        await this.neo4jService.updateByIdAndFilter(
          resourceNode[0].get('children').identity.low,
          resourceNode[0].get('children').labels,
          { isDeleted: false },
          [],
          { count: newAmount },
        );
      }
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
          throw new HttpException(error.response.message, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async resourceAddToWareHouse(id: string, resourceAddToWareHouseInput: ResourceAddToWareHouseInput, header) {
    try {
      const { realm, authorization } = header;
      const trId = 'tr_' + generateUuid();
      const { structure, count, supplier, externalNode } = resourceAddToWareHouseInput;
      const resourceNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (resourceNode.length == 0) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      if (resourceAddToWareHouseInput.structure?.label?.includes(Neo4jLabelEnum.WAREHOUSE)) {
        const wareHouseUpdateUrl =
          (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/warehouse/materials/update/for/resource';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: resourceAddToWareHouseInput.structure.id,
          wareHouseLabel: resourceAddToWareHouseInput.structure.label,
          taskId: 'manual',
          add: [
            {
              id: id,
              amount: parseFloat(resourceAddToWareHouseInput.count.toString() ?? '0.0'),
              wareHouseId: resourceAddToWareHouseInput.structure.id,
              wareHouseLabel: resourceAddToWareHouseInput.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseUpdateUrl, wareHouseDto, { authorization });
      } else {
        const wareHouseUpdateUrl =
          (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/structure/materials/update/for/resource';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: resourceAddToWareHouseInput.structure.id,
          wareHouseLabel: resourceAddToWareHouseInput.structure.label,
          taskId: 'manual',
          add: [
            {
              id: id,
              amount: parseFloat(resourceAddToWareHouseInput?.count?.toString() ?? '0.0'),
              wareHouseId: resourceAddToWareHouseInput.structure.id,
              wareHouseLabel: resourceAddToWareHouseInput.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseUpdateUrl, wareHouseDto, { authorization });
      }

      //Resource node update:
      let currentAmount = resourceNode[0].get('children').properties?.count ?? 0.0;
      let willAddAmount = parseFloat(resourceAddToWareHouseInput?.count?.toString() ?? '0.0');
      let newAmount = currentAmount + willAddAmount;
      await this.neo4jService.updateByIdAndFilter(
        resourceNode[0].get('children').identity.low,
        resourceNode[0].get('children').labels,
        { isDeleted: false },
        [],
        { count: newAmount },
      );

      /////////////////  KAFKA  ///////////////////////////

      const suplierUrl = (await this.configService.get('CONTACT_URL')) + '/' + resourceAddToWareHouseInput.supplier;

      const itemKafkaObject: CreateKafkaRelationObjectExternalNode = {
        parentId: id,
        parentLabel: [Neo4jLabelEnum.RESOURCE],
        parentOfParentId: resourceAddToWareHouseInput.structure.id,
        parentOfParentLabel: resourceAddToWareHouseInput.structure.label,
        referenceLabel: [Neo4jLabelEnum.CONTACT],
        referenceId: resourceAddToWareHouseInput.supplier,
        relationName: RelationName.SUPPLIER_OF,
        amount: parseFloat(resourceAddToWareHouseInput?.count?.toString() ?? '0.0'),
        url: suplierUrl,
        trId: trId,
        externalNode: externalNode,
      };

      await this.kafkaService.producerSendMessage(
        'createSupplierRelationInWareHouseForResource',
        JSON.stringify(itemKafkaObject),
      );

      /////////////////////////////////////////////////////
      return 'success !....';
    } catch (error) {
      return error;
    }
  }

  async getTypeOfResource(resourceId: number, header: any) {
    try {
      const { realm, language, authorization } = header;

      const resourceRealmControl = await this.neo4jService.getParentByIdAndFilters(
        +resourceId,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (resourceRealmControl?.length == 0) {
        throw new HttpException({ message: 'Resource not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      const resourceType = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +resourceId,
        [Neo4jLabelEnum.RESOURCE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (resourceType?.length == 0) {
        throw new HttpException({ message: 'REsource type not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      return {
        id: resourceType[0].get('parent').identity.low,
        labels: resourceType[0].get('parent').labels,
        properties: resourceType[0].get('parent').properties,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async getMeasurmentUnitOfResource(typeId: number, header: any) {
    try {
      const { realm, language, authorization } = header;

      const typeRealmControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +typeId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (typeRealmControl?.length == 0) {
        throw new HttpException({ message: 'Type not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      const typeMeasurmentUnit = await this.neo4jService.findChildrensByIdAndFilters(
        +typeId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.MEASUREMENT_UNIT],
        { isDeleted: false, language },
        RelationName.MEASUREMENT_UNIT_BY,
        { isDeleted: false },
        1,
      );
      if (typeMeasurmentUnit?.length == 0) {
        throw new HttpException({ message: 'Measurment unit not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      return {
        id: typeMeasurmentUnit[0].get('children').identity.low,
        labels: typeMeasurmentUnit[0].get('children').labels,
        properties: typeMeasurmentUnit[0].get('children').properties,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async cancelResourcesReservedInAssetBasedOnATask(dto: CancelMaterialReservedDto, headers) {
    try {
      const results = [];
      await Promise.all(
        dto?.wareHouseMaterialIds?.map(async (item) => {
          const result = await this.resourceModel.update({
            where: {
              id: +item?.materialId,
              isDeleted: false,
            },
            update: {
              storedInResourceHasVirtual: [
                {
                  where: {
                    edge: { isDeleted: false },
                    node: { isDeleted: false, referenceId: item?.wareHouseId?.toString() },
                  },
                  update: {
                    edge: {
                      reserved_SUBTRACT: parseFloat(item?.amount?.toString() ?? '0.0'),
                    },
                  },
                },
              ],
            },
          });
          results.push(result);
        }),
      );
    } catch (e) {
      throw e;
    }
  }
}
