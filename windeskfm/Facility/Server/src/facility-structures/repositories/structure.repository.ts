import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  FacilityStructureNotFountException,
  ParentFacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';
import { NestKafkaService } from '@signumtte/ifmcommon';
import {
  Neo4jService,
  assignDtoPropToEntity,
  createDynamicCyperObject,
  CustomNeo4jError,
} from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { RelationName } from 'src/common/const/relation.name.enum';

import { BaseFacilityObject } from 'src/common/baseobject/base.facility.object ';
import * as moment from 'moment';
import { JointSpaces } from '../entities/joint-spaces.entity';
import { Zones } from '../entities/zones.entity';
import {
  FacilityNodeNotFoundException,
  FacilityStructureCanNotDeleteExceptions,
  FacilityStructureDeleteExceptions,
  NotUniqueException,
  ValueNotNullException,
  WrongClassificationParentExceptions,
  WrongFacilityStructurePropsExceptions,
  WrongFacilityStructurePropsRulesExceptions,
} from 'src/common/badRequestExceptions/bad.request.exception';
import {
  has_children_error,
  node_not_found,
  not_unique,
  null_value,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { CustomIfmCommonError } from 'src/common/const/custom-ifmcommon.error.enum';
import { BaseFacilitySpaceObject } from 'src/common/baseobject/base.facility.space.object';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { Translation } from '../const/translation.enum';
import { LabelsDto } from '../dto/asset.relation.dto';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
import { FacilityExcelInterface } from 'src/common/interface/facility.excel.interface';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { ExportExcelDto } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import {
  building_already_exist,
  floor_already_exist,
  space_already_exist,
  there_are_no_jointSpaces,
  there_are_no_spaces,
  there_are_no_spaces_object,
  there_are_no_zones,
  zone_already_exist,
} from 'src/common/const/custom.classification.error';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { StructureGetDto } from '../dto/get-multiple-structure.dto';
import { SpaceParentGetArrayDto } from '../dto/get-parent-of-spaces.dto';
import { SearchByIdDto, SearchStructureByIdObject } from '../dto/searchById.types.dto';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { UpdateStructureMaterialDto } from '../dto/update.material.dto';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import {
  WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR,
  wareHouse_not_found_object,
} from 'src/common/const/custom.warehouse.error';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { ConfigService } from '@nestjs/config';
import { CreateKafkaObjectWithTrId } from 'src/common/const/kafka.object.type';
import { SpaceBlockDivideInput, SpaceInput } from 'src/graphql/gql-types';
import { FacilityStructure } from '../entities/facility-structure.entity';
import { AnyARecord } from 'node:dns';
import { BlockModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { AnyExpression } from 'mongoose';
import { OgmService } from 'src/ogm/ogm.service';
import { FacilityStructuresModelClass } from '../facility-structures.model';
import { FeatureFlagService } from '@signumtte/flag-sdk';
const exceljs = require('exceljs');

const FormData = require('form-data');

@Injectable()
export class FacilityStructureRepository extends FacilityStructuresModelClass implements FacilityExcelInterface<any> {

  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,

    private readonly featureFlagService: FeatureFlagService,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly httpService: HttpRequestHandler,
    private readonly neo4jExcelService: Neo4jExcelService,
    private readonly searchStringRepository: SearchStringRepository,

    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly virtualNodeCreator: VirtualNodeCreator,
    private readonly configService: ConfigService,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async getFacilityStructureTreeOfSpace(header, spaceId: string) {
    try {
      const { realm, user } = header;
      const spaceTree = await this.spaceModel.find({
        selectionSet: `
        {
            id
            name
            floorOfSpaceConnection(where: {
            edge: {
              isDeleted: false
            },
            node: {
              isDeleted: false
            }
          }) {
              edges {
                node {
                  id
                  name
                  blockOfFloorConnection(where: {
            node: {
              isDeleted: false
            },
            edge: {
              isDeleted: false
            }
          }) {
                    edges {
                      node {
                        id
                        name
                        buildingOfBlockConnection(where: {
            edge: {
              isDeleted: false
            },
            node: {
              isDeleted: false
            }
          }) {
                          edges {
                            node {
                              id
                              name
                            }
                          }
                        }
                        
                      }
                    }
                  }
                  buildingOfFloorConnection(where: {
            edge: {
              isDeleted: false
            },
            node: {
              isDeleted: false
            }
          }) {
                    edges {
                      node {
                        id
                        name
                      }
                    }
                  }
                }
              }
            }
  }
        `,
        where: { id: +spaceId, isDeleted: false },
      });
      if (spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.blockOfFloorConnection?.edges?.length > 0) {
        return (
          spaceTree[0]?.name +
          '/' +
          spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.name +
          '/' +
          spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.blockOfFloorConnection?.edges[0]?.node?.name +
          '/' +
          spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.blockOfFloorConnection?.edges[0]?.node
            ?.buildingOfBlockConnection?.edges[0]?.node?.name
        );
      }
      return (
        spaceTree[0]?.name +
        '/' +
        spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.name +
        '/' +
        spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.blockOfFloorConnection?.edges[0]?.node?.name +
        '/' +
        spaceTree[0]?.floorOfSpaceConnection?.edges[0]?.node?.buildingOfFloorConnection?.edges[0]?.node?.name
      );
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async getKey(buildingName: string[]) {
    try {
      const buildingFacilityKey = await this.buildingModel.find({
        selectionSet: `
           {
              name
              key
            }
        `,
        where: { name_IN: buildingName || [], isDeleted: false },
      });
      return buildingFacilityKey;
    } catch (error) {}
  }

  async connectSpaceToSite(siteKey, createNode, structureDataArg, authorization) {
    try {
      const siteResponse = await this.httpService.get(
        (await this.configService.get('SITE_MANAGEMENT_URL')) + 'site/siteByWsId/' + siteKey,
        {
          authorization,
          'Content-Type': 'application/json',
        },
      );

      if (siteResponse && siteResponse.length > 0) {
        console.log('siteResponse', siteResponse);
        const siteId = siteResponse[0]?.uid;
        console.log('createNode', createNode);
        await this.httpService.post(
          (await this.configService.get('SITE_MANAGEMENT_URL')) + 'site/connectSiteWithSpace',
          {
            siteId: siteId,
            spaceReferenceId: createNode.properties.key,
            spaceCode: createNode.properties.code,
            spaceName: createNode.properties.name,
            spaceDescription: createNode.properties.description,
            netArea: createNode.properties.netArea,
            spaceKey: createNode.properties.key,
            spaceCategory: structureDataArg['category'] || '',
            architecturalCode: createNode.properties.architecturalCode,
            architecturalName: createNode.properties.architecturalName,
          },
          {
            authorization,
            'Content-Type': 'application/json',
          },
        );
      } else {
        throw new HttpException('Site not found', HttpStatus.NOT_FOUND);
      }
    } catch (error) {
      console.error('Error in site connection logic:', error);
      throw new HttpException('Failed to connect site with space: ' + error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async create(
    key: string,
    structureDataArg: any,
    realm: string,
    language: string,
    authorization: any,
    files: any,
    siteKey?: string,
  ) {
    try {
      if (!structureDataArg['category'] || structureDataArg['category'] == null) {
        if (structureDataArg['nodeType'] != 'Block') {
          throw new HttpException(null_value({ val: 'category' }), 400);
        }
      }
      const { isBMS, ...structureData } = structureDataArg;

      //is there facility-structure parent node
      const node = await this.neo4jService.findByLabelAndFilters([], { isDeleted: false, key: key }, ['Virtual']);

      //////////////////////////// Control of childnode type which will be added to parent node. /////////////////////////////////////////
      let structureRootNode;
      if (node[0]['_fields'][0].labels.includes('FacilityStructure')) {
        structureRootNode = node;
      } else {
        structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['FacilityStructure'],
          { isDeleted: false },
          [],
          { isDeleted: false, key: node[0]['_fields'][0].properties.key },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
      }
      //!!!!!!!!!!!!
      //check if rootNode realm equal to keyclock token realm
      if (structureRootNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      ///////////////////////////// parent - child node type relation control ////////////////////////////

      const allowedStructureTypeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityTypes_en'],
        { isDeleted: false, realm: structureRootNode[0]['_fields'][0].properties.realm },
        [],
        { isDeleted: false, name: node[0]['_fields'][0].labels[0] },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const allowedStructures = await this.neo4jService.findChildrensByLabelsAndFilters(
        allowedStructureTypeNode[0]['_fields'][1].labels,
        { isDeleted: false, key: allowedStructureTypeNode[0]['_fields'][1].properties.key },
        ['AllowedStructure'],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const isExist = allowedStructures.filter((allowedStructure) => {
        if (allowedStructure['_fields'][1].properties.name === structureData['nodeType']) {
          return allowedStructure;
        }
      });
      if (!isExist.length) {
        throw new HttpException(
          wrong_parent_error({ node1: structureData['nodeType'], node2: node[0]['_fields'][0].labels[0] }),
          400,
        );
      }

      /////////////////// name property uniqueness  control   ///////////////////////////////////////////////
      if (
        node[0]['_fields'][0].labels.includes('Building') ||
        node[0]['_fields'][0].labels.includes('Block') ||
        node[0]['_fields'][0].labels.includes('Floor')
      ) {
        let building;
        let block;
        let buildingOrBlock;
        let sameCodeNode;
        if (node[0]['_fields'][0].labels[0] == 'Building') {
          building = node;

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            building[0]['_fields'][0].identity.low,
            building[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else if (node[0]['_fields'][0].labels[0] == 'Block') {
          block = node;
          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            block[0]['_fields'][0].identity.low,
            block[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else {
          buildingOrBlock = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            node[0]['_fields'][0].identity.low,
            node[0]['_fields'][0].labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            ['Root', 'FacilityStructure'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          let structure;
          buildingOrBlock.forEach((item) => {
            if (item.get('parent').labels.includes('Block')) {
              block = item;
            }
            if (item.get('parent').labels.includes('Building')) {
              building = item;
            }
          });
          structure = building;
          if (block && block !== null) {
            structure = block;
          }

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            structure['_fields'][0].identity.low,
            structure['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, code: structureData['code'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        }

        if (sameCodeNode && sameCodeNode.length > 0) {
          throw new HttpException(not_unique({ val: structureData['code'] }), 400);
        }
      } else {
        const sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
          structureRootNode[0]['_fields'][0].identity.low,
          structureRootNode[0]['_fields'][0].labels,
          { isDeleted: false },
          [structureData['nodeType']],
          { isDeleted: false, name: structureData['name'] },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
        if (sameCodeNode && sameCodeNode.length > 0) {
          throw new HttpException(not_unique({ val: structureData['name'] }), 400);
        }
      }
      //////////////////////// end of uniqness control //////////////////////////////////////////

      ////////////////////////////// Control of input properties with facility type properties //////////////////////////////////////////////////
      const properties = await this.findChildrenByFacilityTypeNode(
        structureData['nodeType'],
        structureRootNode[0]['_fields'][0].properties.realm,
        'en',
      );
      let proper = {};
      Object.keys(properties).forEach((element) => {
        let prop = properties[element]['label'].split(' ');
        let pro = '';
        Object.keys(prop).forEach((element) => {
          pro = pro + prop[element];
        });
        properties[element]['label'] = pro;
      });
      Object.keys(structureData).forEach((property) => {
        if (property != 'nodeType') {
          let i = 0;
          Object.keys(properties).forEach((element) => {
            if (
              property == properties[element]['label'] ||
              (property == 'canRent' && properties[element]['label'] == 'canRented')
            ) {
              i = 1;
              if (
                properties[element]['rules'] &&
                properties[element]['type'] == 'text' &&
                properties[element]['rules'].includes('not null')
              ) {
                if (
                  structureData[property] == null ||
                  structureData[property] == '' ||
                  structureData[property] == undefined
                ) {
                  throw new WrongFacilityStructurePropsRulesExceptions(property, 'not null');
                }
              }
            }
          });
          if (i == 0) {
            throw new WrongFacilityStructurePropsExceptions(structureData['nodeType']);
          }
        }
      });

      let baseFacilityObject;
      if (structureData['nodeType'] === 'Space') {
        baseFacilityObject = new BaseFacilitySpaceObject();
      } else {
        baseFacilityObject = new BaseFacilityObject();
      }

      Object.entries(structureData).forEach((element) => {
        if (element[1] === null || element[1] === undefined) {
          structureData[element[0]] = 0;
        }
      });

      baseFacilityObject = assignDtoPropToEntity(baseFacilityObject, structureData);

      let createdBy = baseFacilityObject['createdBy'];
      delete baseFacilityObject['createdBy'];
      delete baseFacilityObject['category'];
      delete baseFacilityObject['status'];
      delete baseFacilityObject['images'];
      delete baseFacilityObject['documents'];

      //upload files ----- start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        if (baseFacilityObject['nodeType'] == 'Building') {
          let buildingImagesFormData = new FormData();
          let buildingDocumentsFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              buildingImagesFormData.append('images', file.buffer, { filename: file.originalname });
            } else if (file.fieldname == 'documents') {
              buildingDocumentsFormData.append('documents', file.buffer, { filename: file.originalname });
            }
          }

          // images
          buildingImagesFormData.append('realmName', realm.toLowerCase());
          buildingImagesFormData.append('folderName', baseFacilityObject['key'] + '/images');

          const resImages = await this.uploadFiles(buildingImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['images'][i]['main'];
            imageObject['structureKey'] = baseFacilityObject['key'];
            let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
            images.push(createdImageNode);
          }

          // documents
          buildingDocumentsFormData.append('realmName', realm.toLowerCase());
          buildingDocumentsFormData.append('folderName', baseFacilityObject['key'] + '/documents');

          const resDocuments = await this.uploadFiles(buildingDocumentsFormData, authorization);

          for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
            let documentObject = new BaseFacilityObject();
            documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
            documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
            documentObject['type'] = structureData['documents'][i]['type'];
            documentObject['structureKey'] = baseFacilityObject['key'];
            let createdDocumentNode = await this.neo4jService.createNode(documentObject, ['Document']);
            documents.push(createdDocumentNode);
          }
        } else if (baseFacilityObject['nodeType'] == 'Space') {
          let buildingImagesFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              buildingImagesFormData.append('images', file.buffer, { filename: file.originalname });
            }
          }

          // images
          buildingImagesFormData.append('realmName', realm.toLowerCase());
          buildingImagesFormData.append('folderName', baseFacilityObject['key'] + '/images');

          const resImages = await this.uploadFiles(buildingImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['images'][i]['main'];
            imageObject['structureKey'] = baseFacilityObject['key'];
            let createdImageNode = await this.neo4jService.createNode(imageObject, ['Image']);
            images.push(createdImageNode);
          }
        }
      }
      //upload files ----- end

      const createNode = await this.neo4jService.createNode(baseFacilityObject, [structureData['nodeType']]);

      //Batuhan Serin - 15.10.2025
      ////////////////////////////// ////////////////////// / --------------  SITE -------------- //////////////////////////// ////////////////////// ///
      if ((await this.featureFlagService.isFeatureEnabled('create_site')) && siteKey) {
        await this.connectSpaceToSite(siteKey, createNode, structureDataArg, authorization);
      }
      ////////////////////////////// ////////////////////// / --------------  SITE -------------- ///////////////////////// ////////////////////// //////
      //Batuhan Serin - 15.10.2025

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            createNode.identity.low,
            createNode.labels,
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
            createNode.identity.low,
            createNode.labels,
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

      //////////////////////////////////////////////  CREATED_BY,CLASSIFIED_BY relations  ///////////////////////////////////////
      if (structureData['nodeType'] != 'Block') {
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, structureData['category']);

        const contactNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['Contacts'],
          { isDeleted: false, realm },
          ['Contact'],
          { isDeleted: false, email: createdBy },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push(createNode.identity.low);

        newCategoriesArr.push(contactNode);
        relationArr.push(RelationName.CREATED_BY);
        _root_idArr.push(createNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      }
      //////////////////////////////////////////////  STATUS_BY relations  ///////////////////////////////////////

      let newCategoriesArr = [];
      let relationArr = [];
      let _root_idArr = [];

      const newStatus = await this.nodeRelationHandler.getNewCategories(realm, structureData['status']);

      newCategoriesArr.push(newStatus);
      relationArr.push(RelationName.STATUS_BY);
      _root_idArr.push(createNode.identity.low);
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

      //////////////////////////////////////////////  STATUS_BY relations end  ///////////////////////////////////////

      //////////////////////////////////////////////  SPACE_PRIORITY_BY relations  ///////////////////////////////////////
      if (structureData['nodeType'] == 'Space') {
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        const newPriorities = await this.nodeRelationHandler.getNewCategories(realm, structureData['spacePriority']);

        newCategoriesArr.push(newPriorities);
        relationArr.push(RelationName.SPACE_PRIORITY_BY);
        _root_idArr.push(createNode.identity.low);
        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      }
      //////////////////////////////////////////////  SPACE_PRIORITY_BY relations end  ///////////////////////////////////////

      ///////create PARENT_OF relation between parent facility structure node and child facility structure node.  //////
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false, isActive: true },
        createNode.identity.low,
        createNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      let jointSpaces = new JointSpaces();
      let zones = new Zones();
      if (createNode['labels'][0] === 'Building') {
        const createJointSpacesNode = await this.neo4jService.createNode(jointSpaces, ['JointSpaces']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          createNode.identity.low,
          createNode.labels,
          { isDeleted: false },
          createJointSpacesNode.identity.low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        const createZoneNode = await this.neo4jService.createNode(zones, ['Zones']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          createNode.identity.low,
          createNode.labels,
          { isDeleted: false },
          createZoneNode.identity.low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }

      if (createNode['properties']?.nodeType == 'Space' && isBMS) {
        const kafkaData = {
          trId: 'tr_' + generateUuid(),
          referenceId: createNode['identity'].low,
          locations: [
            { locationId: createNode['properties']?.code, locationDescription: createNode['properties']?.name },
          ],
        };

        // await this.kafkaService.producerSendMessage('location_insert_update', JSON.stringify(kafkaData));
        await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_insert_update', kafkaData, {});

        // DAHA SONRA AKTİF AÇILACAK
      }

      const response = {
        id: createNode['identity'].low,
        labels: createNode['labels'],
        properties: createNode['properties'],
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async update(
    key: string,
    structureDataArg: any,
    realm: string,
    label: string[],
    language: string,
    authorization: any,
    files: any,
  ) {
    //is there facility-structure node
    try {
      const { isBMS, ...structureData } = structureDataArg;
      const node = await this.neo4jService.findByLabelAndFilters(label, { isDeleted: false, key: key }, ['Virtual']);
      const rootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityStructure'],
        { isDeleted: false },
        node[0]['_fields'][0].labels,
        { isDeleted: false, key: node[0]['_fields'][0].properties.key },
        'PARENT_OF',
        { isDeleted: false },
        '',
      );
      //check if rootNode realm equal to keyclock token realm
      if (structureRootNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      if (
        rootNode[0]['_fields'][0].labels.includes('Building') ||
        rootNode[0]['_fields'][0].labels.includes('Block') ||
        rootNode[0]['_fields'][0].labels.includes('Floor')
      ) {
        let building;
        let block;
        let buildingOrBlock;
        let sameCodeNode;
        if (rootNode[0]['_fields'][0].labels[0] == 'Building') {
          building = rootNode;

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            building[0]['_fields'][0].identity.low,
            building[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else if (rootNode[0]['_fields'][0].labels[0] == 'Block') {
          block = rootNode;
          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            block[0]['_fields'][0].identity.low,
            block[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else {
          buildingOrBlock = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            rootNode[0]['_fields'][0].identity.low,
            rootNode[0]['_fields'][0].labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            ['Root', 'FacilityStructure'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          let structure;
          buildingOrBlock.forEach((item) => {
            if (item.get('parent').labels.includes('Block')) {
              block = item;
            }
            if (item.get('parent').labels.includes('Building')) {
              building = item;
            }
          });
          structure = building;
          if (block && block !== null) {
            structure = block;
          }

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            structure['_fields'][0].identity.low,
            structure['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, code: structureData['code'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        }

        if (sameCodeNode && sameCodeNode.length > 0) {
          if (sameCodeNode[0]['_fields'][1].properties.key != key) {
            throw new HttpException(not_unique({ val: structureData['name'] }), 400);
          }
        }
      } else {
        const sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
          structureRootNode[0]['_fields'][0].identity.low,
          structureRootNode[0]['_fields'][0].labels,
          { isDeleted: false },
          [structureData['nodeType']],
          { isDeleted: false, name: structureData['name'] },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
        if (sameCodeNode && sameCodeNode.length > 0) {
          if (sameCodeNode[0]['_fields'][1].properties.key != key) {
            throw new HttpException(not_unique({ val: structureData['name'] }), 400);
          }
        }
      }
      //////////////////////// end of uniqness control //////////////////////////////////////////

      const properties = await this.findChildrenByFacilityTypeNode(
        structureData['nodeType'],
        structureRootNode[0]['_fields'][0].properties.realm,
        'en',
      );
      let proper = {};
      Object.keys(properties).forEach((element) => {
        let prop = properties[element]['label'].split(' ');
        let pro = '';
        Object.keys(prop).forEach((element) => {
          pro = pro + prop[element];
        });
        properties[element]['label'] = pro;
      });
      Object.keys(structureData).forEach((property) => {
        if (property != 'nodeType') {
          let i = 0;
          Object.keys(properties).forEach((element) => {
            if (property == properties[element]['label']) {
              i = 1;
            }
          });
          if (property == 'newImages' || property == 'newDocuments' || property == 'deleteFiles') {
            i = 1;
          }
          if (i == 0) {
            //  throw new WrongFacilityStructurePropsExceptions(structureData['nodeType']);
            return;
          }
        }
      });

      //update facility structure node
      const updatedOn = moment().toISOString(true);
      structureData['updatedOn'] = updatedOn;
      Object.entries(structureData).forEach((element) => {
        if (element[1] === null || element[1] === undefined) {
          structureData[element[0]] = 0;
        }
      });
      const dynamicObject = createDynamicCyperObject(structureData);
      delete dynamicObject['status'];
      delete dynamicObject['category'];
      delete dynamicObject['createdBy'];
      delete dynamicObject['newImages'];
      delete dynamicObject['newDocuments'];
      delete dynamicObject['deleteFiles'];
      delete dynamicObject['images'];
      delete dynamicObject['documents'];

      // delete or update files
      // delete
      if (structureData['deleteFiles'] && structureData['deleteFiles'].length > 0) {
        for (let deleteFile of structureData['deleteFiles']) {
          // await this.deleteFile(deleteFile.url, realm.toLowerCase(),authorization);

          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      let oldImages = structureData['images']
        ? structureData['images'].filter((item) => {
            let i = 0;
            structureData['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      let oldDocuments = structureData['documents']
        ? structureData['documents'].filter((item) => {
            let i = 0;
            structureData['deleteFiles'].forEach((element) => {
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

      //upload files ----- start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        if (dynamicObject['nodeType'] === 'Building') {
          let buildingImagesFormData = new FormData();
          let buildingDocumentsFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              buildingImagesFormData.append('images', file.buffer, { filename: file.originalname });
            } else if (file.fieldname == 'documents') {
              buildingDocumentsFormData.append('documents', file.buffer, { filename: file.originalname });
            }
          }

          // images
          buildingImagesFormData.append('realmName', realm.toLowerCase());
          buildingImagesFormData.append('folderName', key + '/images');

          const resImages = await this.uploadFiles(buildingImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['newImages'][i]['main'];
            imageObject['structureKey'] = key;
            let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
            images.push(createdImageNode);
          }

          // documents
          buildingDocumentsFormData.append('realmName', realm.toLowerCase());
          buildingDocumentsFormData.append('folderName', key + '/documents');

          const resDocuments = await this.uploadFiles(buildingDocumentsFormData, authorization);

          for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
            let documentObject = new BaseFacilityObject();
            documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
            documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
            documentObject['type'] = structureData['newDocuments'][i]['type'];
            documentObject['structureKey'] = key;
            let createdDocumentNode = await this.neo4jService.createNode(documentObject, ['Document']);
            documents.push(createdDocumentNode);
          }
        } else if (dynamicObject['nodeType'] == 'Space') {
          let spaceImagesFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              spaceImagesFormData.append('images', file.buffer, { filename: file.originalname });
            }
          }

          // images
          spaceImagesFormData.append('realmName', realm.toLowerCase());
          spaceImagesFormData.append('folderName', key + '/images');

          const resImages = await this.uploadFiles(spaceImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['newImages'][i]['main'];
            imageObject['structureKey'] = key;
            let createdImageNode = await this.neo4jService.createNode(imageObject, ['Image']);
            images.push(createdImageNode);
          }
        }
      }
      //upload files ----- end

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false },
        [],
        dynamicObject,
      );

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

      const category = structureData['category'];
      const status = structureData['status'];
      const spacePriority = structureData['spacePriority'];

      //////////////////////////////////// update CLASSIFIED_BY //////////////////
      if (structureData['nodeType'] != 'Block') {
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, category);
        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.CLASSIFIED_BY,
        );
        let categoriesArr = [];
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        categoriesArr.push(oldCategories);
        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push(updatedNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }
      //////////////////////////////////// update STATUS_BY //////////////////
      if (structureData['nodeType'] == 'Space' || structureData['nodeType'] == 'Building') {
        const newStatus = await this.nodeRelationHandler.getNewCategories(realm, status);
        const oldStatus = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.STATUS_BY,
        );

        let categoriesArr = [];
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        categoriesArr.push(oldStatus);
        newCategoriesArr.push(newStatus);
        relationArr.push(RelationName.STATUS_BY);
        _root_idArr.push(updatedNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }

      //////////////////////////////////////////////  SPACE_PRIORITY_BY relations  ///////////////////////////////////////

      if (structureData['nodeType'] == 'Space') {
        const newSpacePriority = await this.nodeRelationHandler.getNewCategories(realm, spacePriority);
        const oldSpacePriority = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.SPACE_PRIORITY_BY,
        );

        let categoriesArr = [];
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        categoriesArr.push(oldSpacePriority);
        newCategoriesArr.push(newSpacePriority);
        relationArr.push(RelationName.SPACE_PRIORITY_BY);
        _root_idArr.push(updatedNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }

      //////////////////////////////////////////////  SPACE_PRIORITY_BY relations end  ///////////////////////////////////////

      //////////////////////////////////// update USAGE_BY ///////////////////////////////////
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      if (updatedNode['properties']?.nodeType == 'Space' && isBMS) {
        if (updatedNode['properties']?.code !== node[0]['_fields'][0].properties.code) {
          const kafkaData = {
            trId: 'tr_' + generateUuid(),
            referenceId: updatedNode['identity'].low,
            from: node[0]['_fields'][0].properties.code,
            to: { locationId: updatedNode['properties']?.code, locationDescription: updatedNode['properties']?.name },
          };
          await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_move_change', kafkaData, {});
        } else if (updatedNode['properties']?.name !== node[0]['_fields'][0].properties.name) {
          const kafkaData = {
            trId: 'tr_' + generateUuid(),
            referenceId: updatedNode['identity'].low,
            locations: [
              { locationId: updatedNode['properties']?.code, locationDescription: updatedNode['properties']?.name },
            ],
          };
          await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_insert_update', kafkaData, {});
        }
      }

      const response = {
        id: updatedNode['identity'].low,
        labels: updatedNode['labels'],
        properties: updatedNode['properties'],
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async createSapStructure(
    key: string,
    structureDataFull: any,
    realm: string,
    language: string,
    authorization: any,
    files?: any,
  ) {
    try {
    
      const { transactionInput, oldCode, ...structureData } = structureDataFull;

      const node = await this.neo4jService.findByLabelAndFilters([], { isDeleted: false, key: key }, ['Virtual']);

      //////////////////////////// Control of childnode type which will be added to parent node. /////////////////////////////////////////
      let structureRootNode;
      if (node[0]['_fields'][0].labels.includes('FacilityStructure')) {
        structureRootNode = node;
      } else {
        structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['FacilityStructure'],
          { isDeleted: false },
          [],
          { isDeleted: false, key: node[0]['_fields'][0].properties.key },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
      }
      //!!!!!!!!!!!!
      //check if rootNode realm equal to keyclock token realm
      if (structureRootNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      ///////////////////////////// parent - child node type relation control ////////////////////////////

      const allowedStructureTypeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityTypes_en'],
        { isDeleted: false, realm: structureRootNode[0]['_fields'][0].properties.realm },
        [],
        { isDeleted: false, name: node[0]['_fields'][0].labels[0] },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const allowedStructures = await this.neo4jService.findChildrensByLabelsAndFilters(
        allowedStructureTypeNode[0]['_fields'][1].labels,
        { isDeleted: false, key: allowedStructureTypeNode[0]['_fields'][1].properties.key },
        ['AllowedStructure'],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const isExist = allowedStructures.filter((allowedStructure) => {
        if (allowedStructure['_fields'][1].properties.name === structureData['nodeType']) {
          return allowedStructure;
        }
      });
      if (!isExist.length) {
        throw new HttpException(
          wrong_parent_error({ node1: structureData['nodeType'], node2: node[0]['_fields'][0].labels[0] }),
          400,
        );
      }

      /////////////////// name property uniqueness  control   ///////////////////////////////////////////////
      if (
        node[0]['_fields'][0].labels.includes('Building') ||
        node[0]['_fields'][0].labels.includes('Block') ||
        node[0]['_fields'][0].labels.includes('Floor')
      ) {
        let building;
        let block;
        let buildingOrBlock;
        let sameCodeNode;
        if (node[0]['_fields'][0].labels[0] == 'Building') {
          building = node;

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            building[0]['_fields'][0].identity.low,
            building[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else if (node[0]['_fields'][0].labels[0] == 'Block') {
          block = node;
          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            block[0]['_fields'][0].identity.low,
            block[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else {
          buildingOrBlock = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            node[0]['_fields'][0].identity.low,
            node[0]['_fields'][0].labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            ['Root', 'FacilityStructure'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          let structure;
          buildingOrBlock.forEach((item) => {
            if (item.get('parent').labels.includes('Block')) {
              block = item;
            }
            if (item.get('parent').labels.includes('Building')) {
              building = item;
            }
          });
          structure = building;
          if (block && block !== null) {
            structure = block;
          }

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            structure['_fields'][0].identity.low,
            structure['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, code: structureData['code'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        }

        if (sameCodeNode && sameCodeNode.length > 0) {
          throw new HttpException(not_unique({ val: structureData['code'] }), 400);
        }
      } else {
        const sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
          structureRootNode[0]['_fields'][0].identity.low,
          structureRootNode[0]['_fields'][0].labels,
          { isDeleted: false },
          [structureData['nodeType']],
          { isDeleted: false, name: structureData['name'] },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
        if (sameCodeNode && sameCodeNode.length > 0) {
          throw new HttpException(not_unique({ val: structureData['name'] }), 400);
        }
      }
      //////////////////////// end of uniqness control //////////////////////////////////////////

      ////////////////////////////// Control of input properties with facility type properties //////////////////////////////////////////////////
      const properties = await this.findChildrenByFacilityTypeNode(
        structureData['nodeType'],
        structureRootNode[0]['_fields'][0].properties.realm,
        'en',
      );
      let proper = {};
      Object.keys(properties).forEach((element) => {
        console.log('.......................', properties[element]['label']);
        let prop = properties[element]['label'].split(' ');
        let pro = '';
        Object.keys(prop).forEach((element) => {
          pro = pro + prop[element];
        });
        properties[element]['label'] = pro;
      });
      Object.keys(structureData).forEach((property) => {
        if (property != 'nodeType') {
          let i = 0;
          Object.keys(properties).forEach((element) => {
            if (
              property == properties[element]['label'] ||
              (property == 'canRent' && properties[element]['label'] == 'canRented')
            ) {
              i = 1;
              if (
                properties[element]['rules'] &&
                properties[element]['type'] == 'text' &&
                properties[element]['rules'].includes('not null')
              ) {
                if (
                  structureData[property] == null ||
                  structureData[property] == '' ||
                  structureData[property] == undefined
                ) {
                  throw new WrongFacilityStructurePropsRulesExceptions(property, 'not null');
                }
              }
            }
          });
          if (i == 0) {
            throw new WrongFacilityStructurePropsExceptions(structureData['nodeType']);
          }
        }
      });

      let baseFacilityObject;
      if (structureData['nodeType'] === 'Space') {
        baseFacilityObject = new BaseFacilitySpaceObject();
      } else {
        baseFacilityObject = new BaseFacilityObject();
      }

      Object.entries(structureData).forEach((element) => {
        if (element[1] === null || element[1] === undefined) {
          structureData[element[0]] = 0;
        }
      });

      baseFacilityObject = assignDtoPropToEntity(baseFacilityObject, structureData);

      let createdBy = baseFacilityObject['createdBy'];
      delete baseFacilityObject['createdBy'];
      delete baseFacilityObject['category'];
      delete baseFacilityObject['status'];
      delete baseFacilityObject['images'];
      delete baseFacilityObject['documents'];
      delete baseFacilityObject['oldCode'];

      delete baseFacilityObject['usage'];
      delete baseFacilityObject['measurementBrut'];
      delete baseFacilityObject['measurementNet'];

      //upload files ----- start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        if (baseFacilityObject['nodeType'] == 'Building') {
          let buildingImagesFormData = new FormData();
          let buildingDocumentsFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              buildingImagesFormData.append('images', file.buffer, { filename: file.originalname });
            } else if (file.fieldname == 'documents') {
              buildingDocumentsFormData.append('documents', file.buffer, { filename: file.originalname });
            }
          }

          // images
          buildingImagesFormData.append('realmName', realm.toLowerCase());
          buildingImagesFormData.append('folderName', baseFacilityObject['key'] + '/images');

          const resImages = await this.uploadFiles(buildingImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['images'][i]['main'];
            imageObject['structureKey'] = baseFacilityObject['key'];
            let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
            images.push(createdImageNode);
          }

          // documents
          buildingDocumentsFormData.append('realmName', realm.toLowerCase());
          buildingDocumentsFormData.append('folderName', baseFacilityObject['key'] + '/documents');

          const resDocuments = await this.uploadFiles(buildingDocumentsFormData, authorization);

          for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
            let documentObject = new BaseFacilityObject();
            documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
            documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
            documentObject['type'] = structureData['documents'][i]['type'];
            documentObject['structureKey'] = baseFacilityObject['key'];
            let createdDocumentNode = await this.neo4jService.createNode(documentObject, ['Document']);
            documents.push(createdDocumentNode);
          }
        } else if (baseFacilityObject['nodeType'] == 'Space') {
          let buildingImagesFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              buildingImagesFormData.append('images', file.buffer, { filename: file.originalname });
            }
          }

          // images
          buildingImagesFormData.append('realmName', realm.toLowerCase());
          buildingImagesFormData.append('folderName', baseFacilityObject['key'] + '/images');

          const resImages = await this.uploadFiles(buildingImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['images'][i]['main'];
            imageObject['structureKey'] = baseFacilityObject['key'];
            let createdImageNode = await this.neo4jService.createNode(imageObject, ['Image']);
            images.push(createdImageNode);
          }
        }
      }
      //upload files ----- end

      let labels = [structureData['nodeType']];

      if (structureDataFull['nodeType'] == 'Space') {
        if (structureDataFull['oldCode'] && structureDataFull['oldCode'] == structureDataFull['code']) {
          labels.push('JointSpace');
        }
      }
      const createNode = await this.neo4jService.createNode(
        { ...baseFacilityObject, ...(transactionInput?.transactionId ? { trId: transactionInput.transactionId } : {}) },
        labels,
      );

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            createNode.identity.low,
            createNode.labels,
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
            createNode.identity.low,
            createNode.labels,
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

      //////////////////////////////////////////////  CREATED_BY, CATEGORY_BY, USAGE_BY ......etc relations  ///////////////////////////////////////
      let newCategoriesArr = [];
      let relationArr = [];
      let _root_idArr = [];
      if (structureData['nodeType'] != 'Block') {
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, structureData['category']);
        const newUsageTypes = await this.nodeRelationHandler.getNewCategories(realm, structureData['usage']);
        const newMeasurmentBruts = await this.nodeRelationHandler.getNewCategories(
          realm,
          structureData['measurementBrut'],
        );
        const newMeasurmentNets = await this.nodeRelationHandler.getNewCategories(
          realm,
          structureData['measurementNet'],
        );
        const contactNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['Contacts'],
          { isDeleted: false, realm },
          ['Contact'],
          { isDeleted: false, email: createdBy },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CATEGORY_BY);
        _root_idArr.push(createNode.identity.low);

        newCategoriesArr.push(newUsageTypes);
        relationArr.push(RelationName.USAGE_BY);
        _root_idArr.push(createNode.identity.low);

        newCategoriesArr.push(newMeasurmentBruts);
        relationArr.push(RelationName.MEASUREMENT_BRUT_BY);
        _root_idArr.push(createNode.identity.low);

        newCategoriesArr.push(newMeasurmentNets);
        relationArr.push(RelationName.MEASUREMENT_NET_BY);
        _root_idArr.push(createNode.identity.low);

        newCategoriesArr.push(contactNode);
        relationArr.push(RelationName.CREATED_BY);
        _root_idArr.push(createNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

        if (createNode.labels.includes('Space')) {
          let brutRelationUpdateCypher = `MATCH (n:Space {isDeleted:false})-[r:MEASUREMENT_BRUT_BY {isDeleted:false}]->
          (m:SpaceMeasurementUnit {isDeleted:false}) where id(n)= ${createNode.identity.low} SET r.buildingArea = ${
            structureData?.grossArea || 0
          }`;
          await this.neo4jService.write(brutRelationUpdateCypher);

          let netRelationUpdateCypher = `MATCH (n:Space {isDeleted:false})-[r:MEASUREMENT_NET_BY {isDeleted:false}]->
            (m:SpaceMeasurementUnit {isDeleted:false}) where id(n)= ${createNode.identity.low} SET r.objectArea = ${
            structureData?.netArea || 0
          }`;
          await this.neo4jService.write(netRelationUpdateCypher);
        }
      }

      newCategoriesArr = [];
      relationArr = [];
      _root_idArr = [];

      const newStatus = await this.nodeRelationHandler.getNewCategories(realm, structureData['status']);
      newCategoriesArr.push(newStatus);
      relationArr.push(RelationName.STATUS_BY);
      _root_idArr.push(createNode.identity.low);
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

      ///////create PARENT_OF relation between parent facility structure node and child facility structure node.  //////
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false, isActive: true },
        createNode.identity.low,
        createNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      let jointSpaces = new JointSpaces();
      let zones = new Zones();
      if (createNode['labels'][0] === 'Building') {
        const createJointSpacesNode = await this.neo4jService.createNode(jointSpaces, ['JointSpaces']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          createNode.identity.low,
          createNode.labels,
          { isDeleted: false },
          createJointSpacesNode.identity.low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        const createZoneNode = await this.neo4jService.createNode(zones, ['Zones']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          createNode.identity.low,
          createNode.labels,
          { isDeleted: false },
          createZoneNode.identity.low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }
      ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
      if (structureDataFull['nodeType'] == 'Space') {
        if (
          structureDataFull['transactionInput']?.transactionId &&
          structureDataFull['transactionInput']?.transactionType
        ) {
          const payload = assignDtoPropToEntity(new FacilityStructure(), structureDataFull['transactionInput']);
          const createdTransactionNode = await this.neo4jService.createNode(payload, ['SapMahal', 'Transaction']);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            createNode.identity.low,
            createNode.labels,
            { isDeleted: false },
            createdTransactionNode.identity.low,
            createdTransactionNode.labels,
            { isDeleted: false },
            RelationName.TRANSACTION,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          const lastCreatedSpace = await this.neo4jService.findByIdAndFilters(
            createNode.identity.low,
            createNode.labels,
            { isDeleted: false },
            [],
          );
          const url = await this.configService.get('SPACE_URL');
          const wintegrationspaceVirtual = {
            referenceId: lastCreatedSpace?.properties?.uid,
            referenceLabel: createNode.labels,
            url: url,
            urlType: 'POST',
            transactionId: structureDataFull['transactionInput']?.transactionId,
            transactionType: structureDataFull['transactionInput']?.transactionType,
          };
          await this.kafkaService.producerSendMessage(
            'createMahalVirtualNode',
            JSON.stringify(wintegrationspaceVirtual),
          );
        }
        if (
          structureDataFull['oldCode'] &&
          structureDataFull['oldCode'] != '' &&
          structureDataFull['oldCode'] != structureDataFull['code']
        ) {
          const spaceRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            ['FacilityStructure'],
            { isDeleted: false, realm },
            [Neo4jLabelEnum.SPACE],
            { isDeleted: false, code: structureDataFull['oldCode'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          if (spaceRootNode[0]?.get('parent')?.properties.realm !== realm) {
            throw new HttpException({ message: 'You dont have permission' }, 403);
          }

          if (
            structureDataFull['oldCode'] &&
            structureDataFull['oldCode'] != '' &&
            structureDataFull['oldCode'] != structureDataFull['code']
          ) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              spaceRootNode[0]?.get('children')?.identity?.low,
              spaceRootNode[0]?.get('children')?.labels,
              { isDeleted: false },
              createNode.identity.low,
              createNode.labels,
              { isDeleted: false },
              RelationName.DIVIDED_INTO,
              { isDeleted: false },
              RelationDirection.RIGHT,
            );
          }
        } else if (structureDataFull['oldCode'] == structureDataFull['code']) {
          ///////////////////////////////////////////////////////   ??????????????????????????????   ///////////////////////////////
          if (createNode?.labels?.includes('JointSpace')) {
            const blockGroupCode = structureDataFull['code'].split('-')[1];
            const blockGroupNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              ['FacilityStructure'],
              { isDeleted: false, realm },
              [Neo4jLabelEnum.BUILDING],
              { isDeleted: false, code: blockGroupCode },
              RelationName.PARENT_OF,
              { isDeleted: false },
              1,
            );
            if (blockGroupNode?.length > 0) {
              const jointSpacesNode = await this.neo4jService.findChildrensByIdAndFilters(
                blockGroupNode[0]?.get('children')?.identity?.low,
                blockGroupNode[0]?.get('children')?.labels,
                { isDeleted: false },
                [Neo4jLabelEnum.JOINT_SPACES],
                { isDeleted: false },
                RelationName.PARENT_OF,
                { isDeleted: false },
                1,
              );

              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                jointSpacesNode[0]?.get('children')?.identity?.low,
                jointSpacesNode[0]?.get('children')?.labels,
                { isDeleted: false },
                createNode.identity.low,
                createNode?.labels,
                { isDeleted: false },
                RelationName.PARENT_OF,
                { isDeleted: false },
              );
            }

            const blockedNodes = await this.neo4jService.findChildrensByIdAndFilters(
              structureRootNode[0]['_fields'][0].identity.low,
              structureRootNode[0]['_fields'][0].labels,
              { isDeleted: false },
              [Neo4jLabelEnum.SPACE],
              { isDeleted: false, newParentCode: structureDataFull['code'] },
              RelationName.PARENT_OF,
              { isDeleted: false },
              '',
            );

            if (blockedNodes?.length > 0) {
              await Promise.all(
                blockedNodes.map(async (oldSpace) => {
                  await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                    oldSpace?.get('children').identity.low,
                    oldSpace?.get('children').labels,
                    { isDeleted: false },
                    createNode.identity.low,
                    createNode?.labels,
                    { isDeleted: false },
                    RelationName.MERGEDJS,
                    { isDeleted: false },
                    RelationDirection.RIGHT,
                  );

                  let removeNewParentCodeFromOldNode = `MATCH (n:${
                    oldSpace?.get('children').labels[0]
                  }) WHERE id(n) = ${oldSpace?.get('children').identity.low} remove n.newParentCode RETURN n`;
                  await this.neo4jService.write(removeNewParentCodeFromOldNode);
                }),
              );
            }
          }
          //////////////////////////////////////////   ?????   //////////////////////////////////////////////////////////////
        }
      }

      const response = {
        id: createNode['identity'].low,
        labels: createNode['labels'],
        properties: createNode['properties'],
      };

      if (createNode['properties']?.code === structureDataFull['oldCode']) {
        //joıntspace oluşturma- birleştirme için (desigo)
        const kafkaData = {
          trId: transactionInput.transactionId,
          referenceId: createNode['identity'].low,
          data: {
            to: { locationId: structureDataFull['oldCode'], locationDescription: createNode['properties']?.name },
          },
          isCreateJointSpace: true,
        };

        // await this.kafkaService.producerSendMessage('location_merger', JSON.stringify(kafkaData));
        await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_merger', kafkaData, {});

        // move components to new location

        // get merged spaces
        // match (n:JointSpace:Space{isDeleted:false})<-[:MERGEDJS{isDeleted:false}]-(m:Space{isDeleted:false}) where n.code = "1-11-106-091-224" return n,m
        const mergedSpaces = await this.neo4jService.read(
          `MATCH (mergedSpace:JointSpace:Space{isDeleted:false})<-[:MERGEDJS{isDeleted:false}]-(space:Space{isDeleted:false}) where mergedSpace.code = "${createNode?.properties?.code}" return mergedSpace,space`,
        );
        console.log('mergedSpaces', mergedSpaces);
        const mappedMergedSpaces = mergedSpaces.records.map((record) => record.get('space'));
        console.log('mergedSpaces', mappedMergedSpaces);
        const bulkUpdateComponentsInStructureToNewLocationDto = {
          items: mappedMergedSpaces.map((space) => ({
            oldLocationId: space.identity.low.toString(),
            newLocation: {
              id: createNode.identity.low.toString(),
              code: createNode.properties.code,
              label: createNode.labels,
            },
          })),
        };
        console.log('bulkUpdateComponentsInStructureToNewLocationDto', bulkUpdateComponentsInStructureToNewLocationDto);
        this.httpService.post(
          this.configService.get('COMPONENT_URL') + '/bulk/update/component/structure/newLocation',
          bulkUpdateComponentsInStructureToNewLocationDto,
          { authorization },
        );
      } else if ('oldCode' in structureDataFull && createNode['properties']?.code !== structureDataFull['oldCode']) {
        //bölünme (desigo)
        // check count of DIVIDED_INTO relations
        const dividedSpaces = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['Space'],
          { code: structureDataFull['oldCode'], isDeleted: false },
          ['Space'],
          { isDeleted: false },
          RelationName.DIVIDED_INTO,
          { isDeleted: false },
          1,
          false,
        );
        console.log(dividedSpaces);

        // create divided operation
        if (dividedSpaces?.length >= 2) {
          const payload = {
            name: structureDataFull['oldCode'],
            operation_type: 'divide',
            divided_space_code: structureDataFull['oldCode'],
            new_space_codes: dividedSpaces.map((dividedSpace) => dividedSpace.get('children').properties.code),
          };
          console.log(payload);
          await this.httpService.post(this.configService.get('FACILITY_URL') + '/facility-operations', payload, {
            authorization,
          });
        }
      } else if (typeof transactionInput?.transactionId !== 'undefined') {
        //create (desigo)
        const kafkaData = {
          ...(transactionInput.transactionId ? { trId: transactionInput.transactionId } : {}),
          referenceId: createNode['identity'].low,
          locations: [
            { locationId: createNode['properties']?.code, locationDescription: createNode['properties']?.name },
          ],
        };

        // await this.kafkaService.producerSendMessage('location_insert_update', JSON.stringify(kafkaData));
        await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_insert_update', kafkaData, {});
      }

      return response;
    } catch (error) {
      console.log(error);

      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          throw new WrongClassificationParentExceptions(
            error.response?.params['node1'],
            error.response?.params['node2'],
          );
        }
        if (error.response?.code == CustomTreeError.NULL_VALUE) {
          throw new ValueNotNullException(error.response?.params['val']);
        }
        if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
          throw new NotUniqueException(error.response?.params['val']);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async updateSapStructure(
    key: string,
    structureDataFull: any,
    realm: string,
    label: string[],
    language: string,
    authorization: any,
    files?: any,
  ) {
    //is there facility-structure node
    try {
      const { transactionInput, oldCode, ...structureData } = structureDataFull;
      const node = await this.neo4jService.findByLabelAndFilters(label, { isDeleted: false, key: key }, ['Virtual']);

      const rootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityStructure'],
        { isDeleted: false },
        node[0]['_fields'][0].labels,
        { isDeleted: false, key: node[0]['_fields'][0].properties.key },
        'PARENT_OF',
        { isDeleted: false },
        '',
      );
      //check if rootNode realm equal to keyclock token realm
      if (structureRootNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      if (
        rootNode[0]['_fields'][0].labels.includes('Building') ||
        rootNode[0]['_fields'][0].labels.includes('Block') ||
        rootNode[0]['_fields'][0].labels.includes('Floor')
      ) {
        let building;
        let block;
        let buildingOrBlock;
        let sameCodeNode;
        if (rootNode[0]['_fields'][0].labels[0] == 'Building') {
          building = rootNode;

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            building[0]['_fields'][0].identity.low,
            building[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else if (rootNode[0]['_fields'][0].labels[0] == 'Block') {
          block = rootNode;
          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            block[0]['_fields'][0].identity.low,
            block[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else {
          buildingOrBlock = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            rootNode[0]['_fields'][0].identity.low,
            rootNode[0]['_fields'][0].labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            ['Root', 'FacilityStructure'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          let structure;
          buildingOrBlock.forEach((item) => {
            if (item.get('parent').labels.includes('Block')) {
              block = item;
            }
            if (item.get('parent').labels.includes('Building')) {
              building = item;
            }
          });
          structure = building;
          if (block && block !== null) {
            structure = block;
          }

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            structure['_fields'][0].identity.low,
            structure['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, code: structureData['code'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        }

        if (sameCodeNode && sameCodeNode.length > 0) {
          if (sameCodeNode[0]['_fields'][1].properties.key != key) {
            throw new HttpException(not_unique({ val: structureData['name'] }), 400);
          }
        }
      } else {
        const sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
          structureRootNode[0]['_fields'][0].identity.low,
          structureRootNode[0]['_fields'][0].labels,
          { isDeleted: false },
          [structureData['nodeType']],
          { isDeleted: false, name: structureData['name'] },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
        if (sameCodeNode && sameCodeNode.length > 0) {
          if (sameCodeNode[0]['_fields'][1].properties.key != key) {
            throw new HttpException(not_unique({ val: structureData['name'] }), 400);
          }
        }
      }
      //////////////////////// end of uniqness control //////////////////////////////////////////

      const properties = await this.findChildrenByFacilityTypeNode(
        structureData['nodeType'],
        structureRootNode[0]['_fields'][0].properties.realm,
        'en',
      );
      let proper = {};
      Object.keys(properties).forEach((element) => {
        let prop = properties[element]['label'].split(' ');
        let pro = '';
        Object.keys(prop).forEach((element) => {
          pro = pro + prop[element];
        });
        properties[element]['label'] = pro;
      });
      Object.keys(structureData).forEach((property) => {
        if (property != 'nodeType' && property != 'oldCode') {
          let i = 0;
          Object.keys(properties).forEach((element) => {
            if (property == properties[element]['label']) {
              i = 1;
            }
          });
          if (property == 'newImages' || property == 'newDocuments' || property == 'deleteFiles') {
            i = 1;
          }
          if (i == 0) {
            throw new WrongFacilityStructurePropsExceptions(structureData['nodeType']);
          }
        }
      });

      //update facility structure node
      const updatedOn = moment().toISOString(true);
      structureData['updatedOn'] = updatedOn;
      Object.entries(structureData).forEach((element) => {
        if (element[1] === null || element[1] === undefined) {
          structureData[element[0]] = 0;
        }
      });

      const dynamicObject = createDynamicCyperObject(structureData);
      delete dynamicObject['status'];
      delete dynamicObject['category'];
      delete dynamicObject['createdBy'];
      delete dynamicObject['newImages'];
      delete dynamicObject['newDocuments'];
      delete dynamicObject['deleteFiles'];
      delete dynamicObject['images'];
      delete dynamicObject['documents'];

      //delete dynamicObject['usage'];    ????????????????????????????????????????
      delete dynamicObject['measurementBrut'];
      delete dynamicObject['measurementNet'];

      delete dynamicObject['code']; // CODE UPDATE EDİLMİYOR ?????????????????????????????**

      ////////////////////////////////////// SAP transaction type 3 ve 4 //////////////////////////////////////////////////////
      if (transactionInput?.transactionType == '3' || transactionInput?.transactionType == '4') {
        if (structureDataFull['nodeType'] == 'Space') {
          delete dynamicObject['canRent'];
          delete dynamicObject['name'];
          delete dynamicObject['tag'];
          delete dynamicObject['measurementBrut'];
          delete dynamicObject['measurementNet'];
          delete dynamicObject['grossArea'];
          delete dynamicObject['netArea'];
          delete dynamicObject['usage'];
          delete dynamicObject['code'];
          delete dynamicObject['category'];
          delete dynamicObject['status'];
          delete dynamicObject['architecturalName'];
          delete dynamicObject['nodeType'];
          delete dynamicObject['description'];
          delete dynamicObject['architecturalName'];
          delete dynamicObject['roomTag'];
          delete dynamicObject['oldCode']; //3 ve 4 için zaten oldNode gelmeyecek ama yine de ..
          //blocked zaten olacak

          const updatedNodeForBlockUnBlock = await this.neo4jService.updateByIdAndFilter(
            node[0]['_fields'][0].identity.low,
            node[0]['_fields'][0].labels,
            { isDeleted: false },
            [],
            dynamicObject,
          );

          if (
            structureDataFull['transactionInput']?.transactionId &&
            structureDataFull['transactionInput']?.transactionType
          ) {
            const payload = assignDtoPropToEntity(new FacilityStructure(), structureDataFull['transactionInput']);
            const createdTransactionNode = await this.neo4jService.createNode(payload, ['SapMahal', 'Transaction']);
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              node[0]['_fields'][0].identity.low,
              node[0]['_fields'][0].labels,
              { isDeleted: false },
              createdTransactionNode.identity.low,
              createdTransactionNode.labels,
              { isDeleted: false },
              RelationName.TRANSACTION,
              { isDeleted: false },
              RelationDirection.RIGHT,
            );
            const url = await this.configService.get('SPACE_URL');
            const wintegrationspaceVirtual = {
              referenceId: node[0]['_fields'][0]?.properties?.uid,
              referenceLabel: node[0]['_fields'][0].labels,
              url: url,
              urlType: 'POST',
              transactionId: structureDataFull['transactionInput']?.transactionId,
              transactionType: structureDataFull['transactionInput']?.transactionType,
            };
            await this.kafkaService.producerSendMessage(
              'createMahalVirtualNode',
              JSON.stringify(wintegrationspaceVirtual),
            );
          }

          const resp = {
            id: updatedNodeForBlockUnBlock['identity'].low,
            labels: updatedNodeForBlockUnBlock['labels'],
            properties: updatedNodeForBlockUnBlock['properties'],
          };

          // if (updatedNodeForBlockUnBlock['properties']?.code === oldCode) {
          //   //mahal bölme
          //   // const kafkaData={trId:transactionInput?.transactionId,referenceId:updatedNodeForBlockUnBlock['identity'].low,from:oldCode,to:[{locationId:"",locationDescription:"",componentsId:[]}]};
          //   // await this.kafkaService.producerSendMessage('location_partition', JSON.stringify(kafkaData));
          // }
          // else if ('oldCode' in structureDataFull && updatedNodeForBlockUnBlock['properties']?.code !== structureDataFull['oldCode']) {
          //   //mahal birleştirme
          //   const kafkaData = {
          //     trId: transactionInput?.transactionId,
          //     referenceId: updatedNodeForBlockUnBlock['identity'].low,
          //     data: { to: { locationId: structureDataFull['oldCode'], locationDescription: updatedNodeForBlockUnBlock['properties']?.description }, from: [{ locationId: updatedNodeForBlockUnBlock['properties']?.code, locationDescription: updatedNodeForBlockUnBlock['properties']?.name }] },
          //     isCreateJointSpace: false
          //   };
          //   // await this.kafkaService.producerSendMessage('location_merger', JSON.stringify(kafkaData));
          //   await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_merger', kafkaData, {});
          // }

          // if (updatedNodeForBlockUnBlock['properties'].name !== node[0]['_fields'][0].properties.name) {
          //   const kafkaData = { trId: transactionInput.transactionId, referenceId: updatedNodeForBlockUnBlock['identity'].low, locations: [{ locationId: updatedNodeForBlockUnBlock['properties']?.code, locationDescription: updatedNodeForBlockUnBlock['properties']?.name }] };

          //   // await this.kafkaService.producerSendMessage('location_insert_update', JSON.stringify(kafkaData));
          //   await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_insert_update', kafkaData, {});

          // }

          // if (updatedNodeForBlockUnBlock['properties']?.code !== node[0]['_fields'][0].properties.code) {
          //   const kafkaData = { trId: transactionInput.transactionId, referenceId: updatedNodeForBlockUnBlock['identity'].low, locations: [{ locationId: updatedNodeForBlockUnBlock['properties']?.code, locationDescription: updatedNodeForBlockUnBlock['properties']?.name }] };
          //   // await this.kafkaService.producerSendMessage('location_move_change', JSON.stringify(kafkaData));
          //   await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_move_change', kafkaData, {});
          // }

          return resp;
        }
      }
      ///////////////////////////////////// SAP integration transaction type 2 ////////////////////////////////////////////////

      if (transactionInput?.transactionType == '2') {
        if (structureDataFull['nodeType'] == 'Space') {
          if (
            structureDataFull['transactionInput']?.transactionId &&
            structureDataFull['transactionInput']?.transactionType
          ) {
            const payload = assignDtoPropToEntity(new FacilityStructure(), structureDataFull['transactionInput']);
            const createdTransactionNode = await this.neo4jService.createNode(payload, ['SapMahal', 'Transaction']);
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              node[0]['_fields'][0].identity.low,
              node[0]['_fields'][0].labels,
              { isDeleted: false },
              createdTransactionNode.identity.low,
              createdTransactionNode.labels,
              { isDeleted: false },
              RelationName.TRANSACTION,
              { isDeleted: false },
              RelationDirection.RIGHT,
            );
            const url = await this.configService.get('SPACE_URL');
            const wintegrationspaceVirtual = {
              referenceId: node[0]['_fields'][0]?.properties?.uid,
              referenceLabel: node[0]['_fields'][0].labels,
              url: url,
              urlType: 'POST',
              transactionId: structureDataFull['transactionInput']?.transactionId,
              transactionType: structureDataFull['transactionInput']?.transactionType,
            };
            await this.kafkaService.producerSendMessage(
              'createMahalVirtualNode',
              JSON.stringify(wintegrationspaceVirtual),
            );
          }
          const thisnode = await this.neo4jService.findChildrensByLabelsAndFilters(
            ['FacilityStructure'],
            { isDeleted: false, realm },
            [Neo4jLabelEnum.SPACE],
            { isDeleted: false, code: structureDataFull['code'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          if (thisnode[0]?.get('parent')?.properties.realm !== realm) {
            throw new HttpException({ message: 'You dont have permission' }, 403);
          }
          if (structureDataFull['oldCode']) {
            // oldCode ile yeni birleşmiş mahalin code u gelmektedir.
            // Yani bu bölüm sadece birleşmiş mahal durumu içindir. Buraya gelen istekte bloklanacak mahallerin bir tanesi vardır.
            // oldCode un içersinde de yaratılacak olan birşelemiş mahalin kodu geliyor.  (Bu aşamada henüz yaratılmamış olan)

            await this.neo4jService.updateByIdAndFilter(
              thisnode?.[0]?.get('children')?.identity?.low,
              thisnode?.[0]?.get('children')?.labels,
              {},
              [],
              {
                newParentCode: structureDataFull['oldCode'],
              },
            );

            if (
              'oldCode' in structureDataFull &&
              thisnode?.[0]?.get('children')?.properties?.code !== structureDataFull['oldCode']
            ) {
              //mahal birleştirme (desigo)
              const kafkaData = {
                isCreateJointSpace: false,
                trId: transactionInput?.transactionId,
                referenceId: thisnode?.[0]?.get('children')?.identity?.low,
                data: {
                  to: {
                    locationId: structureDataFull['oldCode'],
                    locationDescription: thisnode?.[0]?.get('children')?.properties?.name,
                  },
                  from: [thisnode?.[0]?.get('children')?.properties?.code],
                },
              };
              // await this.kafkaService.producerSendMessage('location_merger', JSON.stringify(kafkaData));
              await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_merger', kafkaData, {});
            }

            const resp = {
              id: thisnode?.[0]?.get('children')?.identity?.low,
              label: thisnode?.[0]?.get('children')?.labels,
              properties: thisnode?.[0]?.get('children')?.properties,
            };
            return resp;
          }
        }
      }

      if (structureData['deleteFiles'] && structureData['deleteFiles'].length > 0) {
        for (let deleteFile of structureData['deleteFiles']) {
          // await this.deleteFile(deleteFile.url, realm.toLowerCase(),authorization);

          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      let oldImages = structureData['images']
        ? structureData['images'].filter((item) => {
            let i = 0;
            structureData['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      let oldDocuments = structureData['documents']
        ? structureData['documents'].filter((item) => {
            let i = 0;
            structureData['deleteFiles'].forEach((element) => {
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

      //upload files ----- start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        if (dynamicObject['nodeType'] === 'Building') {
          let buildingImagesFormData = new FormData();
          let buildingDocumentsFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              buildingImagesFormData.append('images', file.buffer, { filename: file.originalname });
            } else if (file.fieldname == 'documents') {
              buildingDocumentsFormData.append('documents', file.buffer, { filename: file.originalname });
            }
          }

          // images
          buildingImagesFormData.append('realmName', realm.toLowerCase());
          buildingImagesFormData.append('folderName', key + '/images');

          const resImages = await this.uploadFiles(buildingImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['newImages'][i]['main'];
            imageObject['structureKey'] = key;
            let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
            images.push(createdImageNode);
          }

          // documents
          buildingDocumentsFormData.append('realmName', realm.toLowerCase());
          buildingDocumentsFormData.append('folderName', key + '/documents');

          const resDocuments = await this.uploadFiles(buildingDocumentsFormData, authorization);

          for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
            let documentObject = new BaseFacilityObject();
            documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
            documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
            documentObject['type'] = structureData['newDocuments'][i]['type'];
            documentObject['structureKey'] = key;
            let createdDocumentNode = await this.neo4jService.createNode(documentObject, ['Document']);
            documents.push(createdDocumentNode);
          }
        } else if (dynamicObject['nodeType'] == 'Space') {
          let spaceImagesFormData = new FormData();
          for (let file of files) {
            if (file.fieldname == 'images') {
              spaceImagesFormData.append('images', file.buffer, { filename: file.originalname });
            }
          }

          // images
          spaceImagesFormData.append('realmName', realm.toLowerCase());
          spaceImagesFormData.append('folderName', key + '/images');

          const resImages = await this.uploadFiles(spaceImagesFormData, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new BaseFacilityObject();
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = structureData['newImages'][i]['main'];
            imageObject['structureKey'] = key;
            let createdImageNode = await this.neo4jService.createNode(imageObject, ['Image']);
            images.push(createdImageNode);
          }
        }
      }
      //upload files ----- end

      delete dynamicObject['oldCode'];
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false },
        [],
        { ...dynamicObject, trId: transactionInput.transactionId },
      );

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

      const category = structureData['category'];
      const status = structureData['status'];
      const usage = structureData['usage'];
      const measurementUnitBrut = structureData['measurementBrut'];
      const measurementUnitNet = structureData['measurementNet'];

      //////////////////////////////////// update CATEGORY_BY //////////////////
      if (structureData['nodeType'] != 'Block') {
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, category);
        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.CATEGORY_BY,
        );
        let categoriesArr = [];
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        categoriesArr.push(oldCategories);
        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CATEGORY_BY);
        _root_idArr.push(updatedNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }
      //////////////////////////////////// update STATUS_BY //////////////////
      if (structureData['nodeType'] == 'Space' || structureData['nodeType'] == 'Building') {
        const newStatus = await this.nodeRelationHandler.getNewCategories(realm, status);
        const oldStatus = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.STATUS_BY,
        );

        let categoriesArr = [];
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        categoriesArr.push(oldStatus);
        newCategoriesArr.push(newStatus);
        relationArr.push(RelationName.STATUS_BY);
        _root_idArr.push(updatedNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }

      if (structureData['nodeType'] == 'Space') {
        const newMeasurementBrut = await this.nodeRelationHandler.getNewCategories(realm, measurementUnitBrut);
        const oldMeasurementBrut = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.MEASUREMENT_BRUT_BY,
        );

        let categoriesArr = [];
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        categoriesArr.push(oldMeasurementBrut);
        newCategoriesArr.push(newMeasurementBrut);
        relationArr.push(RelationName.MEASUREMENT_BRUT_BY);
        _root_idArr.push(updatedNode.identity.low);
        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);

        const brutRelationUpdateCypher = `MATCH (n:${updatedNode.labels} {isDeleted:false})-[r:MEASUREMENT_BRUT_BY {isDeleted:false}]->
        (m:SpaceMeasurementUnit {isDeleted:false}) where id(n)= ${updatedNode.identity.low} SET r.buildingArea = ${structureData?.grossArea}`;
        await this.neo4jService.write(brutRelationUpdateCypher);

        const newMeasurementNet = await this.nodeRelationHandler.getNewCategories(realm, measurementUnitNet);
        const oldMeasurementNet = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.MEASUREMENT_NET_BY,
        );

        categoriesArr = [];
        newCategoriesArr = [];
        relationArr = [];
        _root_idArr = [];

        categoriesArr.push(oldMeasurementNet);
        newCategoriesArr.push(newMeasurementNet);
        relationArr.push(RelationName.MEASUREMENT_NET_BY);
        _root_idArr.push(updatedNode.identity.low);
        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);

        const netRelationUpdateCypher = `MATCH (n:${updatedNode.labels} {isDeleted:false})-[r:MEASUREMENT_NET_BY {isDeleted:false}]->
        (m:SpaceMeasurementUnit {isDeleted:false}) where id(n)= ${updatedNode.identity.low} SET r.objectArea = ${structureData?.netArea}`;
        await this.neo4jService.write(netRelationUpdateCypher);

        const newUsage = await this.nodeRelationHandler.getNewCategories(realm, usage);
        const oldUsage = await this.nodeRelationHandler.getOldCategories(
          updatedNode.properties.key,
          RelationName.USAGE_BY,
        );

        categoriesArr = [];
        newCategoriesArr = [];
        relationArr = [];
        _root_idArr = [];

        categoriesArr.push(oldUsage);
        newCategoriesArr.push(newUsage);
        relationArr.push(RelationName.USAGE_BY);
        _root_idArr.push(updatedNode.identity.low);
        await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      }

      const response = {
        id: updatedNode['identity'].low,
        labels: updatedNode['labels'],
        properties: updatedNode['properties'],
      };

      // if (updatedNode['properties']?.code !== node[0]['_fields'][0].properties.code) {
      //   //id değiştirme (desigo)
      //   const kafkaData = { trId: transactionInput.transactionId, referenceId: updatedNode['identity'].low, from: structureData['code'], to: { locationId: updatedNode['properties']?.code, locationDescription: updatedNode['properties']?.name } };
      //   // await this.kafkaService.producerSendMessage('location_move_change', JSON.stringify(kafkaData));
      //   await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_move_change', kafkaData, {});
      // }

      if (updatedNode['properties'].name !== node[0]['_fields'][0].properties.name) {
        // mahal update (desigo)
        const kafkaData = {
          trId: transactionInput.transactionId,
          referenceId: updatedNode['identity'].low,
          locations: [
            { locationId: updatedNode['properties']?.code, locationDescription: updatedNode['properties']?.name },
          ],
        };
        // await this.kafkaService.producerSendMessage('location_insert_update', JSON.stringify(kafkaData));
        await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_insert_update', kafkaData, {});
      }

      return response;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          throw new WrongClassificationParentExceptions(
            error.response?.params['node1'],
            error.response?.params['node2'],
          );
        }
        if (error.response?.code == CustomTreeError.NULL_VALUE) {
          throw new ValueNotNullException(error.response?.params['val']);
        }
        if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
          throw new NotUniqueException(error.response?.params['val']);
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }

  async findWithLimitedIdSearchString(header: any, searchIdDto: SearchByIdDto, neo4jQuery: any, searchString: any) {
    try {
      const { realm, language } = header;
      const { structureIdObjectArray } = searchIdDto;

      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.FACILITY_STRUCTURE], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      let structureIdArray = structureIdObjectArray.map((typeIdObject) => {
        return typeIdObject.id;
      });
      console.log(structureIdArray);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.searchStringRepository.searchByStringWithLimitedChildIdAndOrLabel(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [Neo4jLabelEnum.BLOCK, Neo4jLabelEnum.SPACE, Neo4jLabelEnum.FLOOR, Neo4jLabelEnum.BUILDING],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
        structureIdArray,
      );
      let totalCount = await this.searchStringRepository.searchByStringWithLimitedChildIdAndOrLabelTotalCount(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [Neo4jLabelEnum.BLOCK, Neo4jLabelEnum.SPACE, Neo4jLabelEnum.FLOOR, Neo4jLabelEnum.BUILDING],
        'PARENT_OF',
        { isDeleted: false },
        '',
        searchString,
        structureIdArray,
      );
      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          // put integration sap code to type node

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...typesNode[0].get('n').properties, totalCount, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchString(searchString: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm } = header;
      //get root id by realm
      const root = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { realm, canDelete: false },
        [],
      );

      if (!root) {
        throw new FacilityNodeNotFoundException();
      }

      const tree = await this.searchStringRepository.searchStringInTree({
        rootNodeId: root[0].get('n').identity.low,
        rootLabels: [Neo4jLabelEnum.FACILITY_STRUCTURE],
        rootFilters: { isDeleted: false, canDisplay: true },
        childrenLabels: [
          Neo4jLabelEnum.BUILDING,
          Neo4jLabelEnum.SPACE,
          Neo4jLabelEnum.FLOOR,
          Neo4jLabelEnum.BLOCK,
          Neo4jLabelEnum.WAREHOUSES,
          Neo4jLabelEnum.WAREHOUSE,
        ],
        childrenFilters: { isDeleted: false, canDisplay: true },
        childrenExcludedLabels: [''],
        relationName: RelationName.PARENT_OF,
        relationFilters: {},
        relationDepth: '',
        neo4jQuery: neo4jQuery,
        searchString,
        fields: ['name', 'code'],
      });

      return tree;
    } catch (error) {
      throw new HttpException(error?.response || '', error?.status || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findOneNodeByKey(key: string, labelsDto: LabelsDto, realm: string, language: string) {
    try {
      const { labels } = labelsDto;
      let node = await this.neo4jService.findByLabelAndFilters(labels, { isDeleted: false, key: key }, ['Virtual']);
      if (!node || node.length == 0) {
        throw new HttpException(node_not_found({ node1: '', node2: '' }), 404);
      }

      node = node[0]['_fields'][0];

      const classNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        labels,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );
      if (classNode && classNode.length) {
        node['properties']['category'] = classNode[0]['_fields'][1]['properties'].code;
      }

      const statusNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        labels,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.STATUS_BY,
        { isDeleted: false },
        1,
      );
      if (statusNode && statusNode.length) {
        node['properties']['status'] = statusNode[0]['_fields'][1]['properties'].code;
      }

      const categoryByNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );
      if (categoryByNode && categoryByNode.length) {
        node['properties']['createdBy'] = categoryByNode[0]['_fields'][1]['properties'].key;
      }

      // images and documents
      const images = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (images && images.length) {
        node['properties']['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      }

      const documents = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documents && documents.length) {
        node['properties']['documents'] = documents.map((document) => {
          document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
          return document['_fields'][1]['properties'];
        });
      }

      const result = {
        id: node['identity'].low,
        labels: node['labels'],
        properties: node['properties'],
      };

      return result;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new FacilityNodeNotFoundException();
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }
  async findOneNodeById(id: string, label: string[], realm: string, language: string) {
    try {
       let node = await this.neo4jService.findByIdAndFilters(+id, label, { isDeleted: false }, [Neo4jLabelEnum.VIRTUAL]);
      
      
      if (!node) {
        throw new HttpException(node_not_found({ node1: '', node2: '' }), 404);
      }

      let nodeParents = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      nodeParents.forEach((item) => {
        if (!item.get('parent').labels.includes('FacilityStructure')) {
          node['properties'][item.get('parent').labels[0]] = item.get('parent').properties.name;
        }
      });

      const classNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );
      if (classNode && classNode.length) {
        node['properties']['category'] = classNode[0]['_fields'][1]['properties'].code;
      }

      const statusNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.STATUS_BY,
        { isDeleted: false },
        1,
      );
      if (statusNode && statusNode.length) {
        node['properties']['status'] = statusNode[0]['_fields'][1]['properties'].code;
      }

      const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );
      if (createdByNode && createdByNode.length) {
        node['properties']['createdBy'] = createdByNode[0]['_fields'][1]['properties'].key;
      }

      const sparesUsers = await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
        node['identity'].low,
        node['labels'],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        [Neo4jLabelEnum.CONTACT],
        { isDeleted: false },
        [],
        RelationName.SUPPLIER_OF,
        { isDeleted: false },
        1,
        false,
      );
      if (sparesUsers?.length > 0) {
        const spares = sparesUsers.map((spareUser) => {
          spareUser.get('parent').properties.id = spareUser.get('parent').identity.low;
          spareUser.get('parent').properties.labels = spareUser.get('parent').labels;
          spareUser.get('children').properties.id = spareUser.get('children').identity.low;
          spareUser.get('children').properties.labels = spareUser.get('children').labels;
          spareUser.get('children_children').properties.id = spareUser.get('children_children').identity.low;
          spareUser.get('children_children').properties.labels = spareUser.get('children_children').labels;
          return {
            wareHouse: spareUser.get('parent').properties,
            spare: spareUser.get('children').properties,
            contact: spareUser.get('children_children').properties,
          };
        });
        node['properties']['spares'] = spares;
      }

      const result = {
        id: node['identity'].low,
        labels: node['labels'],
        properties: node['properties'],
      };

      return result;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new FacilityNodeNotFoundException();
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }
  async findOneNodeByIdThin(id: string, label: string[], realm: string, language: string) {
    try {
      let node = await this.neo4jService.findByIdAndFilters(+id, label, { isDeleted: false }, [Neo4jLabelEnum.VIRTUAL]);
      if (!node) {
        throw new HttpException(node_not_found({ node1: '', node2: '' }), 404);
      }
      const url = `${process.env.STRUCTURE_URL}/findOne`;
      node['properties']['url'] = url;
      const result = {
        id: node['identity'].low,
        labels: node['labels'],
        properties: node['properties'],
      };

      return result;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new FacilityNodeNotFoundException();
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }

  async delete(_id: string, realm: string, label: string[], language: string) {
    try {
      const trId = generateUuid();
      const node = await this.neo4jService.findByIdAndFilters(+_id, label, { isDeleted: false }, ['Virtual']);

      await this.neo4jService.getParentByIdAndFilters(
        +_id,
        label,
        { isDeleted: false },
        [''],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        1,
      );

      const hasChildren = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        1,
      );

      let canDelete = false;
      if (hasChildren.length == 0) {
        canDelete = true;
      } else if (
        node['properties']['nodeType'] == 'Building' &&
        hasChildren.length == 1 &&
        hasChildren[0]['_fields'][1]['labels'][0] == 'JointSpaces'
      ) {
        canDelete = true;
      } else if (
        node['properties']['nodeType'] == 'Building' &&
        hasChildren.length == 1 &&
        hasChildren[0]['_fields'][1]['labels'][0] == 'Zones'
      ) {
        canDelete = true;
      } else if (
        node['properties']['nodeType'] == 'Building' &&
        hasChildren.length == 2 &&
        (hasChildren[0]['_fields'][1]['labels'][0] == 'JointSpaces' ||
          hasChildren[0]['_fields'][1]['labels'][0] == 'Zones') &&
        (hasChildren[1]['_fields'][1]['labels'][0] == 'JointSpaces' ||
          hasChildren[1]['_fields'][1]['labels'][0] == 'Zones')
      ) {
        canDelete = true;
      }
      if (!canDelete) {
        throw new HttpException(has_children_error({ node1: node['properties']['name'], node2: '' }), 400);
      } else {
        //delete CLASSIFIED_BY , CREATED_BY /////////////////////////////////////////////////////
        if (!node.labels.includes('Block')) {
          let categoriesArr = [];
          let relationArr = [];
          let _root_idArr = [];

          const oldCategories = await this.nodeRelationHandler.getOldCategories(
            node.properties.key,
            RelationName.CLASSIFIED_BY,
          );
          const oldCreatedBy = await this.nodeRelationHandler.getOldCategories(
            node.properties.key,
            RelationName.CREATED_BY,
          );

          categoriesArr.push(oldCategories, oldCreatedBy);
          relationArr.push(RelationName.CLASSIFIED_BY, RelationName.CREATED_BY);
          _root_idArr.push(node.identity.low, node.identity.low);
          await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        }
        //delete STATUS_BY relations in this database /////////////////////////////////////////////////////
        if (node.labels.includes('Space') || node.labels.includes('Building')) {
          let categoriesArr = [];
          let relationArr = [];
          let _root_idArr = [];
          const oldStatus = await this.nodeRelationHandler.getOldCategories(
            node.properties.key,
            RelationName.STATUS_BY,
          );
          categoriesArr.push(oldStatus);
          relationArr.push(RelationName.STATUS_BY);
          _root_idArr.push(node.identity.low);
          await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        }
        //delete USAGE_BY relations in this database /////////////////////////////////////////////////////
        if (node.labels.includes('Space')) {
          let categoriesArr = [];
          let relationArr = [];
          let _root_idArr = [];

          const oldUsages = await this.nodeRelationHandler.getOldCategories(node.properties.key, RelationName.USAGE_BY);

          categoriesArr.push(oldUsages);
          relationArr.push(RelationName.USAGE_BY);
          _root_idArr.push(node.identity.low);
          await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        }

        ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

        let deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          node.labels,
          { isDeleted: false, canDelete: true },
          [],
          {
            isDeleted: true,
            trId,
          },
        );
        if (!deletedNode) {
          throw new FacilityStructureNotFountException(_id);
        }

        // const hasAssetRelation = await this.neo4jService.findChildrensByIdOneLevel(
        //   +_id,
        //   { isDeleted: true }, // yukarıda silindi
        //   [],
        //   { isDeleted: false },
        //   'HAS',
        // );

        const hasAssetRelation = await this.neo4jService.findChildrensByIdAndFilters(
          +_id,
          node.labels,
          { isDeleted: true }, // yukarıda silindi
          [],
          { isDeleted: false },
          'HAS',
          {},
          1,
        );

        if (hasAssetRelation.length > 0) {
          await this.kafkaService.producerSendMessage(
            'deleteStructure',
            JSON.stringify({ referenceId: node.identity.low }),
          );
        }

        const kafkaData = {
          trId: deletedNode['properties']?.trId,
          referenceId: deletedNode['identity'].low,
          locations: [deletedNode['properties']?.code],
        };

        // await this.kafkaService.producerSendMessage('location_delete', JSON.stringify(kafkaData));
        await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_delete', kafkaData, {});

        return deletedNode;
      }
    } catch (error) {
      const { code, message } = error?.response;
      if (code === CustomNeo4jError.NOT_FOUND) {
        throw new FacilityStructureNotFountException(_id);
      } else if (code === CustomNeo4jError.PARENT_NOT_FOUND) {
        throw new ParentFacilityStructureNotFountException(_id);
      } else if (code === CustomTreeError.HAS_CHILDREN) {
        throw new FacilityStructureDeleteExceptions(error.response?.params['node1']);
      } else if (code === CustomNeo4jError.NODE_CANNOT_DELETE) {
        throw new FacilityStructureCanNotDeleteExceptions(_id);
      } else {
        throw new HttpException(message, code);
      }
    }
  }

  //REVISED FOR NEW NEO4J
  async changeNodeBranch(
    _id: string,
    target_parent_id: string,
    label:string[],
    label_target: string[],
    realm: string,
    language: string,
  ) {
    try {
      const new_parent = await this.neo4jService.findByIdAndFilters(
        +target_parent_id,
        label_target,
        { isDeleted: false },
        [],
      );
      const node = await this.neo4jService.findByIdAndFilters(+_id, label, { isDeleted: false }, []);
      const nodeChilds = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        '',
      );

      const parent_of_new_parent = await this.neo4jService.getParentByIdAndFilters(
        new_parent['identity'].low,
        label_target,
        { isDeleted: false },
        [],
        {},
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (parent_of_new_parent && parent_of_new_parent['_fields'][0]['identity'].low == _id) {
        if (language == 'tr') {
          node.properties.nodeType = Translation[node.properties.nodeType];
          new_parent['properties'].nodeType = Translation[new_parent['properties'].nodeType];
        }

        throw new HttpException(
          wrong_parent_error({ node1: node['properties'].nodeType, node2: new_parent['properties'].nodeType }),
          400,
        );
      }
      for (let i = 0; i < nodeChilds['length']; i++) {
        if (
          parent_of_new_parent &&
          parent_of_new_parent['_fields'][0]['identity'].low == nodeChilds[i]['_fields'][1]['identity'].low
        ) {
          if (language == 'tr') {
            node.properties.nodeType = Translation[node.properties.nodeType];
            new_parent['properties'].nodeType = Translation[new_parent['properties'].nodeType];
          }

          throw new HttpException(
            wrong_parent_error({ node1: node['properties'].nodeType, node2: new_parent['properties'].nodeType }),
            400,
          );
        }
      }

      if (new_parent['labels'] && new_parent['labels'][0] == 'FacilityStructure') {
        if (!node['labels'] || node['labels'].length == 0 || node['labels'][0] != 'Building') {
          if (language == 'tr') {
            node.properties.nodeType = Translation[node.properties.nodeType];
            new_parent['properties'].nodeType = Translation[new_parent['properties'].nodeType];
          }

          throw new HttpException(
            wrong_parent_error({ node1: node['properties'].nodeType, node2: new_parent['properties'].nodeType }),
            400,
          );
        }
      }

      //Control of moving  between facility type nodes ////////////////////////////////////////////
      let structureRootNode;
      if (new_parent.labels[0] === 'FacilityStructure') {
        structureRootNode = node;
      } else {
        structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['FacilityStructure'],
          { isDeleted: false },
          [],
          { isDeleted: false, key: new_parent.properties.key },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
      }
      const allowedStructureTypeNode = await this.neo4jService.findChildrensByLabelsOneLevel(
        ['FacilityTypes_en'],
        { isDeleted: false, realm: structureRootNode[0]['_fields'][0].properties.realm },
        [],
        { isDeleted: false, name: new_parent.labels[0] },
      );

      const allowedStructures = await this.neo4jService.findChildrensByLabelsOneLevel(
        [],
        { isDeleted: false, key: allowedStructureTypeNode[0]['_fields'][1].properties.key },
        ['AllowedStructure'],
        { isDeleted: false },
      );

      const isExist = allowedStructures.filter((allowedStructure) => {
        if (allowedStructure['_fields'][1].properties.name === node.properties.nodeType) {
          return allowedStructure;
        }
      });
      if (!isExist.length) {
        if (language == 'tr') {
          node.properties.nodeType = Translation[node.properties.nodeType];
          new_parent.properties.nodeType = Translation[new_parent.properties.nodeType];
        }
        throw new HttpException(
          wrong_parent_error({ node1: node.properties.nodeType, node2: new_parent.properties.nodeType }),
          400,
        );
      }
      const old_parent = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [],
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      // const old_parent = await this.neo4jService.getParentByIdAndFilters(
      //   +_id,
      //   { isDeleted: false },
      //   { isDeleted: false },
      // );

      if (old_parent != undefined) {
        await this.neo4jService.deleteRelationByIdAndRelationNameWithFilters(
          old_parent['_fields'][0]['identity'].low,
          [],
          {},
          +_id,
          [],
          {},
          RelationName.PARENT_OF,
          RelationDirection.RIGHT,
        );
      }
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +target_parent_id,
        [],
        { isDeleted: false, isActive: true },
        +_id,
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
          // örnek değişecek
          throw new WrongClassificationParentExceptions(_id, target_parent_id);
        }
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          throw new WrongClassificationParentExceptions(
            error.response?.params['node1'],
            error.response?.params['node2'],
          );
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }

  //REVISED FOR NEW NEO4J
  async findChildrenByFacilityTypeNode(typename: string, realm: string, language: string) {
    let parent_node = await this.neo4jService.findByLabelAndFilters(
      ['FacilityTypes_' + language],
      { isDeleted: false, realm: realm },
      [],
    );

    let type_node = await this.neo4jService.findChildrensByIdAndFilters(
      parent_node[0]['_fields'][0]['identity'].low,
      parent_node[0]['_fields'][0].labels,
      { isDeleted: false },
      ['FacilityType'],
      { isDeleted: false, name: typename },
      RelationName.PARENT_OF,
      { isDeleted: false },
      '',
    );
    // let type_node = await this.neo4jService.findChildrensByIdOneLevel(
    //   parent_node[0]['_fields'][0]['identity'].low,
    //   { isDeleted: false },
    //   ['FacilityType'],
    //   { isDeleted: false, name: typename },
    //   RelationName.PARENT_OF,
    // );

    let node = await this.neo4jService.findChildrensByIdAndFilters(
      type_node[0]['_fields'][1]['identity'].low,
      type_node[0]['_fields'][1].labels,
      { isDeleted: false },
      ['FacilityTypeProperty'],
      { isDeleted: false, isActive: true, canDisplay: true },
      RelationName.PARENT_OF,
      { isDeleted: false },
      '',
    );

    // let node = await this.neo4jService.findChildrensByIdOneLevel(
    //   type_node[0]['_fields'][1]['identity'].low,
    //   { isDeleted: false },
    //   ['FacilityTypeProperty'],
    //   { isDeleted: false, isActive: true, canDisplay: true },
    //   RelationName.PARENT_OF,
    // );

    if (!node) {
      throw new FacilityStructureNotFountException(realm); //DEĞİŞECEK
    }
    if (node && node[0]) {
      let propertyList = [];
      for (let i = 0; i < node.length; i++) {
        let property = node[i];
        property['_fields'][1]['properties']._id = property['_fields'][1]['identity']['low'];
        propertyList.push(property['_fields'][1]['properties']);
      }
      return propertyList;
    }
    return [];
  }

  //////////////////////////  Dynamic DTO  /////////////////////////////////////////////////////////////////////////////////////////

  async addPlanToFloor(key: string, realm: string, language: string) {
    //is there facility-structure node
    const node = await this.neo4jService.findByLabelAndFilters([], { isDeleted: false, key: key }, ['Virtual']);
    const structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      ['FacilityStructure'],
      { isDeleted: false },
      [],
      { isDeleted: false, key: node[0]['_fields'][0].properties.key },
      RelationName.PARENT_OF,
      { isDeleted: false },
      '',
    );

    //check if rootNode realm equal to keyclock token realm
    if (structureRootNode[0]['_fields'][0].properties.realm !== realm) {
      throw new HttpException({ message: 'You dont have permission' }, 403);
    }

    if (node[0]['_fields'][0].properties.nodeType !== 'Floor') {
      throw new HttpException({ message: 'You can add plan only to floor' }, 403);
    }

    node[0]['_fields'][0].properties.hasPlan = true;
    const updatedNode = await this.neo4jService.updateByIdAndFilter(
      node[0]['_fields'][0].identity.low,
      [],
      { isDeleted: false },
      [],
      node[0]['_fields'][0].properties,
    );
    const response = {
      id: updatedNode['identity'].low,
      labels: updatedNode['labels'],
      properties: updatedNode['properties'],
    };
    return response;
  }

  async addBuildingWithCobie(file: Express.Multer.File, header: MainHeaderInterface) {
    try {
      await this.neo4jExcelService.addBuildingWithCobie(file, header);
    } catch (error) {
      if (error.response?.code === CustomClassificationError.BUILDING_ALREADY_EXIST) {
        building_already_exist();
      } else {
        throw error;
      }
    }
  }

  async addFloorsToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    try {
      await this.neo4jExcelService.addFloorsToBlockOrBuilding(file, header, buildingKey);
    } catch (error) {
      const { name, currentRow } = error?.response;
      if (error.response?.code === CustomClassificationError.FLOOR_ALREADY_EXIST) {
        floor_already_exist(name, currentRow);
      } else {
        throw error;
      }
    }
  }

  async addSpacesToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    try {
      await this.neo4jExcelService.addSpacesToBlockOrBuilding(file, header, buildingKey);
    } catch (error) {
      const { name, currentRow } = error?.response;
      if (error.response?.code === CustomClassificationError.SPACE_ALREADY_EXIST) {
        space_already_exist(name, currentRow);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addZonesToBuilding(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string) {
    try {
      await this.neo4jExcelService.addZonesToBuilding(file, header, buildingKey);
    } catch (error) {
      if (error.response?.code === CustomClassificationError.ZONE_ALREADY_EXIST) {
        zone_already_exist(error.response.name);
      } else {
        throw error;
      }
    }
  }

  async getJointSpacesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getJointSpacesAnExcelFile(res, body, header);
    } catch (error) {
      if (error.response?.code === CustomClassificationError.THERE_ARE_NO_JOINTSPACES) {
        there_are_no_jointSpaces();
      } else {
        throw error;
      }
    }
  }

  async getZonesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getZonesAnExcelFile(res, body, header);
    } catch (error) {
      if (error.response?.code === CustomClassificationError.THERE_ARE_NO_ZONES) {
        there_are_no_zones();
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getSpacesAnExcelFile(res, body: ExportExcelDto, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getSpacesAnExcelFile(res, body, header);
    } catch (error) {
      if (error.response?.code === CustomClassificationError.THERE_ARE_NO_SPACES) {
        there_are_no_spaces();
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getPropsOfSpace(locationCode: string, buildingKey: string, header: MainHeaderInterfaceWithToken) {
    try {
      let data = await this.neo4jExcelService.getPropsOfSpace(locationCode, buildingKey, header);
      return data;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getFacilityStructureWithChildren(header: MainHeaderInterface) {
    const { realm } = header;
    try {
      const result = await this.neo4jService.findChildrensByLabelsAndNotLabelsAsTree(
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        [],
        { realm, canDelete: false },
        [],
        [Neo4jLabelEnum.CONTACT, Neo4jLabelEnum.CLASSIFICATION, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
      );

      return result;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findOneSpaceOrJointSpaceByKey(key: string, header) {
    try {
      let node = await this.neo4jService.findByLabelAndFilters([], { isDeleted: false, key: key }, ['Virtual']);
      if (!node || node.length == 0) {
        throw new HttpException(node_not_found({ node1: '', node2: '' }), 404);
      }

      node = node[0]['_fields'][0];

      const result = {
        id: node['identity'].low,
        labels: node['labels'],
        properties: node['properties'],
      };

      return result;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new FacilityNodeNotFoundException();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async multipleGet(data: StructureGetDto, header) {
    try {
      const { structureGetArray } = data;
      const { language, realm } = header;
      let structureArray = [];
      for (let index = 0; index < structureGetArray.length; index++) {
        const structure = await this.findOneNodeById(
          structureGetArray[index].id,
          [structureGetArray[index].label],
          realm,
          language,
        );

        structureArray.push(structure);

      }1
       structureArray = structureArray?.filter(item => item != undefined)
      return structureArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getParentsOfStructure(data: SpaceParentGetArrayDto, header) {
    try {
      const { spaceParentGetArray } = data;
      const { language, realm } = header;
      const spaceParentArray = [];

      for (let index = 0; index < spaceParentGetArray.length; index++) {
        const findAlreadyExists = await this.neo4jService.findByIdAndFilters(+spaceParentGetArray[index].id, [
          spaceParentGetArray[index].label,
        ]);

        const parentOfSpace = await this.neo4jService.findParentsOfChildrenByIdAndFilters(
          { isDeleted: false },
          spaceParentGetArray[index].id,
          [spaceParentGetArray[index].label],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
        );
        //  parentOfSpace.unshift(spaceParentGetArray[index].id);
        spaceParentArray.push(parentOfSpace);
      }

      return spaceParentArray;
    } catch (error) {
      let code = error.response?.code;
      if (code == CustomNeo4jError.NOT_FOUND) {
        throw new FacilityNodeNotFoundException();
      } else {
        throw new HttpException(error, 500);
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

  async howManyComponentsAreThere(key: string, header: any): Promise<any> {
    try {
      let cypher = `match (n {key:"${key}"})-[:HAS {isDeleted:true}]->(m:Component {isDeleted:false}) return count(m);`;

      let value = await this.neo4jService.read(cypher);
      return value;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  // async deleteFile(url: string, realm: string, authorization: any) {
  //   try {
  //     const minioUrl = `${process.env.MINIO_URL}/file-upload/removeOne`;

  //     let temp = url.split('/');
  //     let urlIndex = temp.findIndex((item: any) => item === realm);
  //     let temp2 = temp.slice(urlIndex + 1);
  //     let fileName = temp2.join('/');

  //     const res = await this.httpService.delete(
  //       minioUrl,
  //       { fileName, realmName:realm },
  //       {
  //         authorization,
  //       },
  //     );
  //     return res;
  //   } catch (error) {
  //     throw new HttpException(error, 500);
  //   }
  // }

  async updateStructureMaterial(updateStructureMaterialDto: UpdateStructureMaterialDto, header) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, authorization } = header;

      let updatedMaterials;
      let isAdd;
      if (Array.isArray(updateStructureMaterialDto.add)) {
        updatedMaterials = updateStructureMaterialDto.add;
        isAdd = true;
      } else {
        updatedMaterials = updateStructureMaterialDto.deducted;
        isAdd = false;
      }

      await Promise.all(
        updatedMaterials.map(async (material) => {
          const ___TEMPORARY_WAREHOUSE_ID = material.wareHouseId;
          const ___TEMPORARY_WAREHOUSE_LABEL = material.wareHouseLabel;

          const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
            +___TEMPORARY_WAREHOUSE_ID,
            ___TEMPORARY_WAREHOUSE_LABEL,
            { isDeleted: false },
          );

          if (wareHouseNode.length == 0) {
            throw new HttpException(wareHouse_not_found_object(), 404);
          }
          const wareHouseMaterials = await this.neo4jService.findChildrensByIdAndFilters(
            +___TEMPORARY_WAREHOUSE_ID,
            ___TEMPORARY_WAREHOUSE_LABEL,
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            {},
            '',
          );
          const existingMaterialNodes = wareHouseMaterials
            .map((record) => ({ node: record.get('children'), rel: record.get('relation') }))
            .map(({ node, rel }) => {
              console.log(node);
              return {
                referenceId: node.properties.referenceId,
                nodeId: node.identity.low,
                rel,
              };
            });

          let materialAmount: string;
          //material already exists and needs to be updated
          if (existingMaterialNodes.map((idsObj) => ~~idsObj.referenceId).includes(~~material.id)) {
            const currentMaterialRecord = existingMaterialNodes.find((node) => node.referenceId == material.id);
            const storedInRelation = currentMaterialRecord.rel.find((rel) => rel.type == RelationName.STORED_IN);
            const storedInRelationProps = storedInRelation['properties'];
            const currentAmount = ~~Number(storedInRelationProps.amount).toFixed(0);
            const nodeId = currentMaterialRecord.nodeId;
            const newAmount = isAdd
              ? currentAmount + ~~Number(material.amount).toFixed(0)
              : currentAmount - ~~Number(material.amount).toFixed(0);
            if (!isAdd && currentAmount < ~~Number(material.amount).toFixed(0)) {
              WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR();
            }

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +___TEMPORARY_WAREHOUSE_ID,
              ___TEMPORARY_WAREHOUSE_LABEL,
              { isDeleted: false },
              +nodeId,
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              {},
              { amount: newAmount.toFixed(0), updatedAt: moment().toISOString(true) },
            );
            materialAmount = newAmount.toFixed(0);
          }
          //material needs to be created
          else if (isAdd) {
            let spareUrl = await this.configService.get('SPARE_URL');
            spareUrl = spareUrl + 'identifier' + '/' + material.id;
            const spareNode = await this.httpService.get(spareUrl, { authorization });
            let spareName = '';
            if (spareNode) {
              spareName = spareNode.properties.name;
            }
            const newNode = await this.virtualNodeCreator.createVirtualNode(
              {
                identifier: ___TEMPORARY_WAREHOUSE_ID,
                label: ___TEMPORARY_WAREHOUSE_LABEL,
              },
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              {
                referenceId: material.id.toString(),
                referenceLabel: [Neo4jLabelEnum.SPARE],
                urlType: 'GET',
                url: spareUrl,
                name: spareName,
              },
              RelationName.STORED_IN,
              {
                amount: ~~Number(material.amount).toFixed(0),
                isDeleted: false,
                updatedAt: moment().toISOString(true),
              },
            );
            materialAmount = material.amount.toFixed(0);
          }

          /////////////////  KAFKA  ///////////////////////////

          const wareHouseUrl = (await this.configService.get('STRUCTURE_URL')) + '/findOne';
          const virtualPropertyFieldForTargetDatabase = 'name';
          let wareHouseName = wareHouseNode.properties.name;

          let virtualLabel = ___TEMPORARY_WAREHOUSE_LABEL;
          virtualLabel.push(Neo4jLabelEnum.VIRTUAL);
          const itemKafkaObject: CreateKafkaObjectWithTrId = {
            parentId: material.id,
            parentLabel: [Neo4jLabelEnum.SPARE],
            referenceId: ___TEMPORARY_WAREHOUSE_ID,
            referenceLabel: ___TEMPORARY_WAREHOUSE_LABEL,
            url: wareHouseUrl,
            urlType: 'POST',
            relationName: RelationName.STORED_IN,
            virtualNodeLabels: virtualLabel,
            virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
            name: wareHouseName,
            amount: +materialAmount,
            reserved: 0, // bu metod kullanılmıyor o nedenle hata vermesin diye şimdilik bu satır eklendi.
            trId: trId,
          };

          await this.kafkaService.producerSendMessage('createSpareRelation', JSON.stringify(itemKafkaObject));

          /////////////////////////////////////////////////////
        }),
      );
      return 'Success!';
    } catch (e) {
      throw e;
    }
  }

  async updateStructureMaterialForResource(updateStructureMaterialDto: UpdateStructureMaterialDto, header) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, authorization } = header;

      let updatedMaterials;
      let isAdd;
      if (Array.isArray(updateStructureMaterialDto.add)) {
        updatedMaterials = updateStructureMaterialDto.add;
        isAdd = true;
      } else {
        updatedMaterials = updateStructureMaterialDto.deducted;
        isAdd = false;
      }

      await Promise.all(
        updatedMaterials.map(async (material) => {
          const ___TEMPORARY_WAREHOUSE_ID = material.wareHouseId;
          const ___TEMPORARY_WAREHOUSE_LABEL = material.wareHouseLabel;

          const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
            +___TEMPORARY_WAREHOUSE_ID,
            ___TEMPORARY_WAREHOUSE_LABEL,
            { isDeleted: false },
          );

          if (wareHouseNode.length == 0) {
            throw new HttpException(wareHouse_not_found_object(), 404);
          }
          const wareHouseMaterials = await this.neo4jService.findChildrensByIdAndFilters(
            +___TEMPORARY_WAREHOUSE_ID,
            ___TEMPORARY_WAREHOUSE_LABEL,
            { isDeleted: false },
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            {},
            '',
          );
          const existingMaterialNodes = wareHouseMaterials
            .map((record) => ({ node: record.get('children'), rel: record.get('relation') }))
            .map(({ node, rel }) => {
              return {
                referenceId: node.properties.referenceId,
                nodeId: node.identity.low,
                rel,
              };
            });

          let materialAmount: string;
          //material already exists and needs to be updated
          if (existingMaterialNodes.map((idsObj) => ~~idsObj.referenceId).includes(~~material.id)) {
            const currentMaterialRecord = existingMaterialNodes.find((node) => node.referenceId == material.id);
            const storedInRelation = currentMaterialRecord.rel.find((rel) => rel.type == RelationName.STORED_IN);
            const storedInRelationProps = storedInRelation['properties'];
            const currentAmount = ~~Number(storedInRelationProps.amount).toFixed(0);
            const nodeId = currentMaterialRecord.nodeId;
            const newAmount = isAdd
              ? currentAmount + ~~Number(material.amount).toFixed(0)
              : currentAmount - ~~Number(material.amount).toFixed(0);
            if (!isAdd && currentAmount < ~~Number(material.amount).toFixed(0)) {
              WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR();
            }

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +___TEMPORARY_WAREHOUSE_ID,
              ___TEMPORARY_WAREHOUSE_LABEL,
              { isDeleted: false },
              +nodeId,
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              {},
              { amount: newAmount.toFixed(0), updatedAt: moment().toISOString(true) },
            );
            materialAmount = newAmount.toFixed(0);
          }
          //material needs to be created
          else if (isAdd) {
            let resourceUrl = await this.configService.get('RESOURCE_URL');
            resourceUrl = resourceUrl + 'identifier' + '/' + material.id;
            const resourceNode = await this.httpService.get(resourceUrl, { authorization });
            let resourceName = '';
            if (resourceNode) {
              resourceName = resourceNode.properties.name;
            }
            const newNode = await this.virtualNodeCreator.createVirtualNode(
              {
                identifier: ___TEMPORARY_WAREHOUSE_ID,
                label: ___TEMPORARY_WAREHOUSE_LABEL,
              },
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              {
                referenceId: material.id.toString(),
                referenceLabel: [Neo4jLabelEnum.RESOURCE],
                urlType: 'GET',
                url: resourceUrl,
                name: resourceName,
              },
              RelationName.STORED_IN,
              {
                amount: ~~Number(material.amount).toFixed(0),
                isDeleted: false,
                updatedAt: moment().toISOString(true),
              },
            );
            materialAmount = material.amount.toFixed(0);
          }

          /////////////////  KAFKA  ///////////////////////////

          const wareHouseUrl = (await this.configService.get('STRUCTURE_URL')) + '/findOne';
          const virtualPropertyFieldForTargetDatabase = 'name';
          let wareHouseName = wareHouseNode.properties.name;

          let virtualLabel = ___TEMPORARY_WAREHOUSE_LABEL;
          virtualLabel.push(Neo4jLabelEnum.VIRTUAL);
          const itemKafkaObject: CreateKafkaObjectWithTrId = {
            parentId: material.id,
            parentLabel: [Neo4jLabelEnum.RESOURCE],
            referenceId: ___TEMPORARY_WAREHOUSE_ID,
            referenceLabel: ___TEMPORARY_WAREHOUSE_LABEL,
            url: wareHouseUrl,
            urlType: 'POST',
            relationName: RelationName.STORED_IN,
            virtualNodeLabels: virtualLabel,
            virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
            name: wareHouseName,
            amount: +materialAmount,
            reserved: 0, // bu metod kullanılmıyor o nedenle hata vermesin diye şimdilik bu satır eklendi.
            trId: trId,
          };

          //! resource eklenecek

          await this.kafkaService.producerSendMessage('createResourceRelationV2', JSON.stringify(itemKafkaObject));

          /////////////////////////////////////////////////////
        }),
      );
      return 'Success!';
    } catch (e) {
      throw e;
    }
  }

  async getMainStructure(header) {
    try {
      const { realm } = header;

      const mainNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.FACILITY_STRUCTURE], {
        realm,
        isDeleted: false,
      });

      if (!mainNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const response = {
        id: mainNode[0].get('n').identity.low,
        labels: mainNode[0].get('n').labels,
        properties: mainNode[0].get('n').properties,
      };

      return response;
    } catch (error) {
      throw error;
    }
  }

  async buildingExample(key: string, structureData: any, header) {
    try {
      const { realm } = header;

      if (!structureData['category'] || structureData['category'] == null) {
        if (structureData['nodeType'] != 'Block') {
          throw new HttpException(null_value({ val: 'category' }), 400);
        }
      }
      //is there facility-structure parent node
      const node = await this.neo4jService.findByLabelAndFilters([], { isDeleted: false, key: key }, ['Virtual']);

      //////////////////////////// Control of childnode type which will be added to parent node. /////////////////////////////////////////
      let structureRootNode;
      if (node[0]['_fields'][0].labels.includes('FacilityStructure')) {
        structureRootNode = node;
      } else {
        structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['FacilityStructure'],
          { isDeleted: false },
          [],
          { isDeleted: false, key: node[0]['_fields'][0].properties.key },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
      }
      //!!!!!!!!!!!!
      //check if rootNode realm equal to keyclock token realm
      if (structureRootNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      ///////////////////////////// parent - child node type relation control ////////////////////////////

      const allowedStructureTypeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityTypes_en'],
        { isDeleted: false, realm: structureRootNode[0]['_fields'][0].properties.realm },
        [],
        { isDeleted: false, name: node[0]['_fields'][0].labels[0] },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const allowedStructures = await this.neo4jService.findChildrensByLabelsAndFilters(
        allowedStructureTypeNode[0]['_fields'][1].labels,
        { isDeleted: false, key: allowedStructureTypeNode[0]['_fields'][1].properties.key },
        ['AllowedStructure'],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const isExist = allowedStructures.filter((allowedStructure) => {
        if (allowedStructure['_fields'][1].properties.name === structureData['nodeType']) {
          return allowedStructure;
        }
      });
      if (!isExist.length) {
        throw new HttpException(
          wrong_parent_error({ node1: structureData['nodeType'], node2: node[0]['_fields'][0].labels[0] }),
          400,
        );
      }

      /////////////////// name property uniqueness  control   ///////////////////////////////////////////////
      if (
        node[0]['_fields'][0].labels.includes('Building') ||
        node[0]['_fields'][0].labels.includes('Block') ||
        node[0]['_fields'][0].labels.includes('Floor')
      ) {
        let building;
        let block;
        let buildingOrBlock;
        let sameCodeNode;
        if (node[0]['_fields'][0].labels[0] == 'Building') {
          building = node;

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            building[0]['_fields'][0].identity.low,
            building[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else if (node[0]['_fields'][0].labels[0] == 'Block') {
          block = node;
          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            block[0]['_fields'][0].identity.low,
            block[0]['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, name: structureData['name'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        } else {
          buildingOrBlock = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            node[0]['_fields'][0].identity.low,
            node[0]['_fields'][0].labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            ['Root', 'FacilityStructure'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          let structure;
          buildingOrBlock.forEach((item) => {
            if (item.get('parent').labels.includes('Block')) {
              block = item;
            }
            if (item.get('parent').labels.includes('Building')) {
              building = item;
            }
          });
          structure = building;
          if (block && block !== null) {
            structure = block;
          }

          sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
            structure['_fields'][0].identity.low,
            structure['_fields'][0].labels,
            { isDeleted: false },
            [structureData['nodeType']],
            { isDeleted: false, code: structureData['code'] },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
        }

        if (sameCodeNode && sameCodeNode.length > 0) {
          throw new HttpException(not_unique({ val: structureData['code'] }), 400);
        }
      } else {
        const sameCodeNode = await this.neo4jService.findChildrensByIdAndFilters(
          structureRootNode[0]['_fields'][0].identity.low,
          structureRootNode[0]['_fields'][0].labels,
          { isDeleted: false },
          [structureData['nodeType']],
          { isDeleted: false, name: structureData['name'] },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
        if (sameCodeNode && sameCodeNode.length > 0) {
          throw new HttpException(not_unique({ val: structureData['name'] }), 400);
        }
      }

      let baseFacilityObject;
      if (structureData['nodeType'] === 'Space') {
        baseFacilityObject = new BaseFacilitySpaceObject();
      } else {
        baseFacilityObject = new BaseFacilityObject();
      }

      Object.entries(structureData).forEach((element) => {
        if (element[1] === null || element[1] === undefined) {
          structureData[element[0]] = 0;
        }
      });

      baseFacilityObject = assignDtoPropToEntity(baseFacilityObject, structureData);

      let createdBy = baseFacilityObject['createdBy'];
      delete baseFacilityObject['createdBy'];
      delete baseFacilityObject['category'];
      // delete baseFacilityObject['usage'];
      delete baseFacilityObject['status'];
      delete baseFacilityObject['images'];
      delete baseFacilityObject['documents'];

      const createNode = await this.neo4jService.createNode(baseFacilityObject, [structureData['nodeType']]);

      //////////////////////////////////////////////  CREATED_BY,CLASSIFIED_BY relations  ///////////////////////////////////////
      if (structureData['nodeType'] != 'Block') {
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, structureData['category']);

        const contactNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['Contacts'],
          { isDeleted: false, realm },
          ['Contact'],
          { isDeleted: false, email: createdBy },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push(createNode.identity.low);

        newCategoriesArr.push(contactNode);
        relationArr.push(RelationName.CREATED_BY);
        _root_idArr.push(createNode.identity.low);

        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      }
      //////////////////////////////////////////////  STATUS_BY relations  ///////////////////////////////////////
      if (structureData['nodeType'] == 'Space' || structureData['nodeType'] == 'Building') {
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        const newStatus = await this.nodeRelationHandler.getNewCategories(realm, structureData['status']);

        newCategoriesArr.push(newStatus);
        relationArr.push(RelationName.STATUS_BY);
        _root_idArr.push(createNode.identity.low);
        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      }
      //////////////////////////////////////////////  STATUS_BY relations  ///////////////////////////////////////
      //////////////////////////////////////////////////////////////////////////////////////////////////////////////

      ///////create PARENT_OF relation between parent facility structure node and child facility structure node.  //////
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        node[0]['_fields'][0].identity.low,
        node[0]['_fields'][0].labels,
        { isDeleted: false, isActive: true },
        createNode.identity.low,
        createNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      let jointSpaces = new JointSpaces();
      let zones = new Zones();
      if (createNode['labels'][0] === 'Building') {
        const createJointSpacesNode = await this.neo4jService.createNode(jointSpaces, ['JointSpaces']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          createNode.identity.low,
          createNode.labels,
          { isDeleted: false },
          createJointSpacesNode.identity.low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        const createZoneNode = await this.neo4jService.createNode(zones, ['Zones']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          createNode.identity.low,
          createNode.labels,
          { isDeleted: false },
          createZoneNode.identity.low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }

      const response = {
        id: createNode['identity'].low,
        labels: createNode['labels'],
        properties: createNode['properties'],
      };
      return response;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          throw new WrongClassificationParentExceptions(
            error.response?.params['node1'],
            error.response?.params['node2'],
          );
        }
        if (error.response?.code == CustomTreeError.NULL_VALUE) {
          throw new ValueNotNullException(error.response?.params['val']);
        }
        if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
          throw new NotUniqueException(error.response?.params['val']);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getStructureOrWarehouse(id: string, label: string, header) {
    try {
      switch (label) {
        case Neo4jLabelEnum.SPACE:
          const space = await this.neo4jService.findByLabelAndFilters([label], {
            architecturalCode: id,
            isDeleted: false,
          });

          return space[0].get('n')?.identity?.low?.toString();

        case Neo4jLabelEnum.WAREHOUSE:
          const warehouse = await this.neo4jService.findByLabelAndFilters([label], {
            wareHouseCode: id,
            isDeleted: false,
          });
          return warehouse[0].get('n')?.identity?.low?.toString();

        default:
          break;
      }
    } catch (error) {
      throw error;
    }
  }

  async blokSpace(header, spaceCode: String) {
    try {
      const { realm } = header;
      const structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityStructure'],
        { isDeleted: false, realm },
        [],
        { isDeleted: false, code: spaceCode },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (structureRootNode[0]?.get('children')?.properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      await this.neo4jService.updateByIdAndFilter(
        structureRootNode[0]?.get('children')?.identity?.low,
        structureRootNode[0]?.get('children')?.labels,
        { isDeleted: false },
        [],
        { BlockModel: true },
      );
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async divideSpace(header, oldSpaceCode: String, structureDataFull: SpaceBlockDivideInput) {
    try {
      const { realm, language, authorization } = header;
      const structureRootNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['FacilityStructure'],
        { isDeleted: false, realm },
        [],
        { isDeleted: false, code: oldSpaceCode },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (structureRootNode[0]?.get('children')?.properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      if (structureRootNode?.[0]?.get('children')?.labels?.includes('Space')) {
        const parentOfOldSpace = await this.neo4jService.getParentByIdAndFilters(
          structureRootNode[0]?.get('children')?.identity?.low,
          structureRootNode[0]?.get('children')?.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.FLOOR],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        if (parentOfOldSpace?.length == 0) {
          throw new HttpException({ message: 'Parent node not found' }, 404);
        }
        const createdNode = await this.createSapStructure(
          parentOfOldSpace[0]?.get('parent')?.properties?.key,
          structureDataFull.facilityStructureInput.spaceInput,
          realm,
          language,
          authorization,
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parentOfOldSpace[0]?.get('parent')?.identity?.low,
          parentOfOldSpace[0]?.get('parent')?.labels,
          { isDeleted: false },
          createdNode?.id,
          createdNode?.labels,
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          structureRootNode[0]?.get('children')?.identity?.low,
          structureRootNode[0]?.get('children')?.labels,
          { isDeleted: false },
          createdNode?.id,
          createdNode?.labels,
          { isDeleted: false },
          RelationName.DIVIDED_INTO,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }
    } catch (error) {
      throw error;
    }
  }

  async getSpaceByCode(code: string, header) {
    try {
      const facilityStructure = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SPACE], {
        code,
        isDeleted: false,
      });

      if (facilityStructure.length == 0) {
        throw new HttpException({ message: 'Space not found' }, 404);
      }

      return {
        ...facilityStructure[0]?.get('n')?.properties,
        id: facilityStructure[0]?.get('n')?.identity?.low?.toString(),
        labels: facilityStructure[0]?.get('n')?.labels,
      };
    } catch (error) {
      throw error;
    }
  }

  // Search terimini optimize et (partial matching için)
  optimizeSearchTerm(searchTerm) {
    const terms = searchTerm.trim().split(/\s+/);
    const optimizedTerms = [];

    terms.forEach((term) => {
      // Orijinal terimi ekle
      optimizedTerms.push(term);

      // Kısa kelimeler için wildcard ekle (3-6 karakter arası)
      if (term.length >= 3 && term.length <= 6) {
        optimizedTerms.push(term + '*');
      }

      // // Fuzzy search ekle (4+ karakter için)
      // if (term.length >= 4) {
      //   optimizedTerms.push(term + '~');
      // }
    });

    return optimizedTerms.join(' OR ');
  }

  buildHierarchyString(building, block, floor, space) {
    const parts = [];
    if (space && space.properties) {
      parts.push(space.properties.code);
    }
    if (building && building.properties) {
      parts.push(building.properties.name || building.properties.code);
    }
    if (block && block.properties) {
      parts.push(block.properties.name || block.properties.code);
    }
    if (floor && floor.properties) {
      parts.push(floor.properties.name || floor.properties.code);
    }
    if (space && space.properties) {
      parts.push(space.properties.name);
    }
    return parts.join(' >> ');
  }

  async searchSpaces(searchTerm, limit = 20) {
    try {
      // Search terimini optimize et
      const optimizedSearchTerm = this.optimizeSearchTerm(searchTerm);
      console.log(`Original: "${searchTerm}" → Optimized: "${optimizedSearchTerm}"`);

      const result = await this.neo4jService.read(
        `
          CALL db.index.fulltext.queryNodes("spaceIndexing", $searchTerm)
          YIELD node, score
          WITH node, score
          ORDER BY score DESC
          LIMIT $prelimit

          // If hierarchy is top-down, prefer one direction
          MATCH (node)-[:PARENT_OF*0..3]->(space:Space)

          // Deduplicate BEFORE optional fan-out
          WITH space, max(score) AS maxScore
          WITH collect(DISTINCT {space: space, maxScore: maxScore}) AS hits
          UNWIND hits AS h
          WITH h.space AS space, h.maxScore AS maxScore

          // Fetch hierarchy pieces
          OPTIONAL MATCH (floor:Floor)-[:PARENT_OF]->(space)
          OPTIONAL MATCH (block:Block)-[:PARENT_OF]->(floor)
          OPTIONAL MATCH (b1:Building)-[:PARENT_OF]->(block)
          OPTIONAL MATCH (b2:Building)-[:PARENT_OF]->(floor)

          RETURN space,
                coalesce(b1, b2) AS building,
                block, floor,
                maxScore AS score
          ORDER BY score DESC
          LIMIT $limit;
      `,
        {
          searchTerm: optimizedSearchTerm,
          limit: this.neo4jService.int(limit),
          prelimit: this.neo4jService.int(limit * 5),
        },
      );

      const spaces = result.records.map((record) => {
        const space = record.get('space');
        const building = record.get('building');
        const block = record.get('block');
        const floor = record.get('floor');
        const score = record.get('score');

        return {
          space: space ? space.properties : null,
          spaceId: space ? space?.elementId || space?.identity : null, // Neo4j node ID
          building: building ? building.properties : null,
          block: block ? block.properties : null,
          floor: floor ? floor.properties : null,
          score: score,
          hierarchy: this.buildHierarchyString(building, block, floor, space),
        };
      });

      console.log(
        'spaces--------------------------------------------------------------------------------------',
        spaces,
        'spaces fini--------------------------------------------------------------------------------------',
      );
      return spaces;
    } catch (error) {
      console.error('Error searching spaces:', error);
      throw error;
    }
  }

  async searchSpacesUsingFulltext(q: string, limit: number, header: any) {
    try {
      if (!q || q.trim().length === 0) {
        throw new HttpException({ message: 'Search query is required' }, 400);
      }

      console.log(`Searching for: "${q}"`);

      const results = await this.searchSpaces(q.trim(), limit);

      return {
        query: q,
        total: results.length,
        results: results,
      };
    } catch (error) {
      console.error('Search error:', error);
      throw new HttpException({ message: 'Search failed' }, 500);
    }
  }

  async getBuildingByChildId(childId: any, header: any) {
    try {
      const building = await this.neo4jService.read(
        `
        MATCH (n)<-[:PARENT_OF*0..]-(building:Building)
        WHERE id(n) = $childId
          AND any(label IN labels(n) WHERE label IN ['Space','Block','Floor','Building'])
        RETURN building
        `,
        {
          childId: this.neo4jService.int(+childId),
        },
      );

      if (building.records.length == 0) {
        throw new HttpException({ message: 'Building not found' }, 404);
      }

      return {
        ...building.records[0]?.get('building')?.properties,
        id: building.records[0]?.get('building')?.identity?.low?.toString(),
        labels: building.records[0]?.get('building')?.labels,
      };
    } catch (error) {
      console.error('Error getting building by child key:', error);
      throw new HttpException({ message: 'Error getting building by child key' }, 500);
    }
  }

  async getZoneBySpaceId(spaceId: any, header: any) {
    try {
      const zone = await this.neo4jService.read(
        `
        MATCH (n:Space)-[:MERGEDZN]->(zone:Zone)
        WHERE id(n) = $spaceId
        RETURN zone
      `,
        {
          spaceId: this.neo4jService.int(+spaceId),
        },
      );

      if (zone.records.length == 0) {
        //throw new HttpException({ message: 'Zone not found..' }, 404);
        return null;
      }

      return {
        ...zone.records[0]?.get('zone')?.properties,
        id: zone.records[0]?.get('zone')?.identity?.low?.toString(),
        labels: zone.records[0]?.get('zone')?.labels,
      };
    } catch (error) {
      console.error('Error getting zone by space id:', error);
      throw new HttpException({ message: 'Error getting zone by space id' }, 500);
    }
  }


    async findOneNodeByCode(label: string[], realm: string, language: string, code:string) {
    try {
      //let node = await this.neo4jService.findByIdAndFilters(+id, label, { isDeleted: false }, [Neo4jLabelEnum.VIRTUAL]);
      let cypher = `match(n:Space {code:"${code}",isDeleted:false}) return n`;
      let nodes = await this.neo4jService.read(cypher);
      let node = nodes?.records?.[0]?.['_fields']?.[0]

      // let node = await this.neo4jService.findByLabelAndFilters(
      //   [],
      //   {code:code, isDeleted:false},
      //   [Neo4jLabelEnum.VIRTUAL]
      // )

      if (!node) {
        throw new HttpException(node_not_found({ node1: '', node2: '' }), 404);
      }

      let nodeParents = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        node?.identity?.low,
         node?.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      nodeParents.forEach((item) => {
        if (!item.get('parent').labels.includes('FacilityStructure')) {
          node['properties'][item.get('parent').labels[0]] = item.get('parent').properties.name;
        }
      });

      const classNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );
      if (classNode && classNode.length) {
        node['properties']['category'] = classNode[0]['_fields'][1]['properties'].code;
      }

      const statusNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.STATUS_BY,
        { isDeleted: false },
        1,
      );
      if (statusNode && statusNode.length) {
        node['properties']['status'] = statusNode[0]['_fields'][1]['properties'].code;
      }

      const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
        node['identity'].low,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );
      if (createdByNode && createdByNode.length) {
        node['properties']['createdBy'] = createdByNode[0]['_fields'][1]['properties'].key;
      }

      const sparesUsers = await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
        node['identity'].low,
        node['labels'],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        [Neo4jLabelEnum.CONTACT],
        { isDeleted: false },
        [],
        RelationName.SUPPLIER_OF,
        { isDeleted: false },
        1,
        false,
      );
      if (sparesUsers?.length > 0) {
        const spares = sparesUsers.map((spareUser) => {
          spareUser.get('parent').properties.id = spareUser.get('parent').identity.low;
          spareUser.get('parent').properties.labels = spareUser.get('parent').labels;
          spareUser.get('children').properties.id = spareUser.get('children').identity.low;
          spareUser.get('children').properties.labels = spareUser.get('children').labels;
          spareUser.get('children_children').properties.id = spareUser.get('children_children').identity.low;
          spareUser.get('children_children').properties.labels = spareUser.get('children_children').labels;
          return {
            wareHouse: spareUser.get('parent').properties,
            spare: spareUser.get('children').properties,
            contact: spareUser.get('children_children').properties,
          };
        });
        node['properties']['spares'] = spares;
      }

      const result = {
        id: node?.identity.low,
        labels: node?.labels,
        properties: node['properties'],
      };

      return result;
    } catch (error) {
      let code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new FacilityNodeNotFoundException();
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }

  async updateFacilityStructureFromSAP(header, structureData: any) {
    try {
      const {realm, language, authorization} = header;
      const {architecturalName,architecturalCode,canRent, name: mahalName, usage, code: mahalCode} = structureData.spaceInput;
      const {name: floorName, code: floorCode} = structureData.floorInput;
      const {code: blockCode} = structureData.blockInput;
      const {code: buildingCode} = structureData.buildingInput;

      await this.spaceModel.update({
        selectionSet: `{
          __typename
        }`,
        where : {architecturalCode, isDeleted: false},
        update: {
          architecturalName: architecturalName,
          canRent: canRent,
          name: mahalName,
          code: mahalCode,
          usageBySpaceUsageTypes: [{
            where: {node: {isDeleted:false}, edge: {isDeleted:false} },
            update: {edge: {isDeleted:true}},
          }],
          floorOfSpace: [{
            where: {node: {isDeleted:false} },
            update: {node: {name: floorName, code: floorCode,
            blockOfFloor: [{
              where: {node: {isDeleted:false} },
              update: {node: { code: blockCode,
                buildingOfBlock: [{
                  where: {node: {isDeleted:false} },
                  update: {node: { code: buildingCode}}
              }]}}
            }]
          }}
          }]
        },
        connect: {
          usageBySpaceUsageTypes: [{
            where: {node: {code: usage, isDeleted:false} },
            edge: {isDeleted:false},
          }]
        }
      })
  
      return 'Success!';
        
    }
    catch (error) {
      throw error;
    }
  }

  async getParentsAndChildrenByAnyGivenStructureId(structureId: string, header: any) {
    try {
      const query = `
        MATCH (n { isDeleted: false, key: $structureKey })

        // Collect all parents (ancestors) via PARENT_OF
        OPTIONAL MATCH pathUp = (parent)-[:PARENT_OF*1..]->(n)
        WHERE parent.isDeleted = false
        WITH n, collect(DISTINCT { node: parent, depth: length(pathUp) }) AS parentRows

        // Collect only direct children (one level down)
        OPTIONAL MATCH (n)-[:PARENT_OF]->(child)
        WHERE child.isDeleted = false
        WITH
          n,
          [row IN parentRows WHERE row.node IS NOT NULL | row.node] AS parents,
          collect(DISTINCT child) AS children

        RETURN n AS node, parents, children
      `;

      const result = await this.neo4jService.read(query, {
        structureKey: String(structureId),
      });

      if (!result.records.length) {
        throw new HttpException({ message: 'Structure not found' }, 404);
      }

      const record = result.records[0];
      const node = record.get('node');
      const parents = record.get('parents') || [];
      const children = record.get('children') || [];

      const mapNode = (n) =>
        n && n.identity && n.labels
          ? {
              id: n.identity.low,
              key: n.properties?.key,
              name: n.properties?.name,
              code: n.properties?.code,
              type: n.properties?.nodeType || n.labels[0],
            }
          : null;

      return {
        node: mapNode(node),
        parents: parents.map(mapNode).filter((p) => p !== null),
        children: children.map(mapNode).filter((c) => c !== null),
      };
    } catch (error) {
      console.error('Error getting parents and children by structure id:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException({ message: 'Error getting parents and children by structure id' }, 500);
    }
  }
}
