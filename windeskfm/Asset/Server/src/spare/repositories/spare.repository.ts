import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { v4 as uuid4 } from 'uuid';
import { Spare } from '../entities/spare.entity';
import { fieldSorter, NestKafkaService } from '@signumtte/ifmcommon';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CreateSpareDto, CreateSpareDtoArr, SpareDeleteDto, SpareGetDto } from '../dto/create.spare.dto';
import { SpareUpdateDto, UpdateSpareDto } from '../dto/update.spare.component.dto';
import { WrongIdProvided } from 'src/common/bad.request.exception';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import {
  wrong_parent_error,
  node_not_found,
  has_children_error,
  invalid_measurement_unit_classification,
} from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import {
  avaiableCreateVirtualPropsGetter,
  avaiableUpdateVirtualPropsGetter,
} from 'src/common/func/virtual.node.props.functions';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ConfigService } from '@nestjs/config';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { PaginationParams } from '../dto/pagination.query';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { otherNodesObjProps } from '@signumtte/sgnm-neo4j/dist/constant/pagination.object.type';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
import {
  CreateKafka,
  CreateKafkaObject,
  CreateKafkaRelationObject,
  CreateKafkaRelationObjectExternalNode,
} from 'src/common/const/kafka.object.type';
const axios = require('axios');
const exceljs = require('exceljs');
const moment = require('moment');
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import {
  component_already_exists,
  component_already_exists_object,
  default_error,
  there_are_no_type_or_component_or_type_id_is_wrong_object,
} from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import {
  AssetNotFoundException,
  FacilityStructureNotFountException,
} from 'src/common/notFoundExceptions/not.found.exception';
import { SpareInterface } from 'src/common/interface/spare.interface';
import {
  spareCreateKafkaTopicArray,
  spareUpdateKafkaTopicArray,
  spareVirtualProps,
} from 'src/common/const/virtual.node.properties';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { FileObjectNode } from 'src/common/baseobject/file.object.node';
import { CreateSpareInput, SpareAddToWareHouseInput, UpdateSpareInput } from 'src/graphql/gql-types';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { OgmService } from 'src/ogm/ogm.service';
import { SpareModelClass } from '../model/spare.model';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
const FormData = require('form-data');
function generateUuid() {
  return uuid4();
}
@Injectable()
export class SpareRepository extends SpareModelClass implements SpareInterface<Spare> {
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
  async create(createSpareDto: any, header, files?: any) {
    try {
      const { realm, authorization, language } = header;
      const trId = 'tr_' + generateUuid();
      const typeParentNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +createSpareDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (!typeParentNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      const spareOfType = await this.neo4jService.findChildrensByIdAndFilters(
        +createSpareDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (spareOfType?.length > 0) {
        throw new HttpException(wrong_parent_error({}), 400);
        //return spareOfType[0].get('children').identity.low;   // client, bu spare e ait  edit ekranını açacak
      }

      const typeNode = await this.neo4jService.findByIdAndFilters(
        +createSpareDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
      );

      if (!typeNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const spare = new Spare();
      const spareFinalObject = assignDtoPropToEntity(spare, createSpareDto);

      delete spareFinalObject['structure'];
      delete spareFinalObject['supplier'];
      delete spareFinalObject['category'];
      delete spareFinalObject['creatorId'];
      delete spareFinalObject['parentId'];
      delete spareFinalObject['images'];
      delete spareFinalObject['documents'];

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
        imagesFormdata.append('folderName', spareFinalObject['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = createSpareDto['images'][i]['main'];
          imageObject['spareKey'] = spareFinalObject['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', spareFinalObject['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = createSpareDto['documents'][i]['type'];
          documentObject['spareKey'] = spareFinalObject['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }
      //upload files ------ end

      const spareNode = await this.neo4jService.createNode(spareFinalObject, [Neo4jLabelEnum.SPARE]);
      spareNode['properties']['id'] = spareNode.identity.low;
      spareNode['properties']['labels'] = spareNode.labels;

      const result = {
        id: spareNode['identity'].low,
        labels: spareNode['labels'],
        spareProperties: spareNode['properties'],
      };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeNode.identity.low,
        typeNode.labels,
        { isDeleted: false },
        spareNode.identity.low,
        [Neo4jLabelEnum.SPARE],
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
            spareNode.identity.low,
            spareNode.labels,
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
            spareNode.identity.low,
            spareNode.labels,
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
      const category = await this.nodeRelationHandler.getNewCategories(realm, createSpareDto['category']);
      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      newCategoriesArr.push(category);
      relationArr.push(RelationName.CLASSIFIED_BY);

      _root_idArr.push({ identifier: spareNode.identity.low, label: spareNode.labels });
      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      let structureTypeNode;
      if (createSpareDto.structure.label.includes(Neo4jLabelEnum.WAREHOUSE)) {
        const wareHouseyUrl = (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/warehouse/materials/update';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: createSpareDto.structure.id,
          wareHouseLabel: createSpareDto.structure.label,
          taskId: 'manual',
          add: [
            {
              id: spareNode['identity'].low,
              amount: parseFloat(createSpareDto.count.toString() ?? '0.0'),
              wareHouseId: createSpareDto.structure.id,
              wareHouseLabel: createSpareDto.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseyUrl, wareHouseDto, { authorization });
      } else {
        const wareHouseyUrl = (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/structure/materials/update';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: createSpareDto.structure.id,
          wareHouseLabel: createSpareDto.structure.label,
          taskId: 'manual',
          add: [
            {
              id: spareNode['identity'].low,
              amount: parseFloat(createSpareDto.count.toString() ?? '0.0'),
              wareHouseId: createSpareDto.structure.id,
              wareHouseLabel: createSpareDto.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseyUrl, wareHouseDto, { authorization });
      }
      //////////////////////  KAFKA  ///////////////////////////

      const suplierUrl = (await this.configService.get('CONTACT_URL')) + '/' + createSpareDto.supplier;

      const itemKafkaObject: CreateKafkaRelationObjectExternalNode = {
        parentId: spareNode.identity.low.toString(),
        parentLabel: [Neo4jLabelEnum.SPARE],
        externalNode: createSpareDto.externalNode,
        parentOfParentId: createSpareDto.structure.id,
        parentOfParentLabel: createSpareDto.structure.label,
        referenceId: createSpareDto.supplier,
        referenceLabel: [Neo4jLabelEnum.CONTACT],
        relationName: RelationName.SUPPLIER_OF,
        amount: parseFloat(createSpareDto.count ?? '0.0'),
        url: suplierUrl,
        trId: createSpareDto.hasOwnProperty(createSpareDto, 'trId') ? createSpareDto.trId : trId,
      };

      await this.kafkaService.producerSendMessage('createSupplierRelationInWareHouse', JSON.stringify(itemKafkaObject));

      /////////////////////////////////////////////////////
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

  async multiCreate(createSpares: any, header) {
    try {
      const createNodesArr = [];

      for (let index = 0; index < createSpares['length']; index++) {
        const createdNodes = await this.create(createSpares[index], header);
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

  async spareAddToWareHouse(id: string, spareAddToWareHouseInput: SpareAddToWareHouseInput, header) {
    try {
      const { realm, authorization } = header;
      const trId = 'tr_' + generateUuid();
      const { structure, count, supplier, externalNode } = spareAddToWareHouseInput;
      const spareNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (spareNode.length == 0) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      if (spareAddToWareHouseInput.structure?.label?.includes(Neo4jLabelEnum.WAREHOUSE)) {
        const wareHouseUpdateUrl = (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/warehouse/materials/update';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: spareAddToWareHouseInput.structure.id,
          wareHouseLabel: spareAddToWareHouseInput.structure.label,
          taskId: 'manual',
          add: [
            {
              id: id,
              amount: parseFloat(spareAddToWareHouseInput.count.toString() ?? '0.0'),
              wareHouseId: spareAddToWareHouseInput.structure.id,
              wareHouseLabel: spareAddToWareHouseInput.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseUpdateUrl, wareHouseDto, { authorization });
      } else {
        const wareHouseUpdateUrl = (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/structure/materials/update';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: spareAddToWareHouseInput.structure.id,
          wareHouseLabel: spareAddToWareHouseInput.structure.label,
          taskId: 'manual',
          add: [
            {
              id: id,
              amount: parseFloat(spareAddToWareHouseInput.count.toString() ?? '0.0'),
              wareHouseId: spareAddToWareHouseInput.structure.id,
              wareHouseLabel: spareAddToWareHouseInput.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseUpdateUrl, wareHouseDto, { authorization });
      }

      //Spare node update:
      if (spareNode[0].get('children')) {
        let currentAmount = spareNode[0].get('children').properties?.count ?? 0.0;
        let willAddAmount = parseFloat(spareAddToWareHouseInput?.count.toString() ?? '0.0');
        let newAmount = currentAmount + willAddAmount;
        await this.neo4jService.updateByIdAndFilter(
          spareNode[0].get('children').identity.low,
          spareNode[0].get('children').labels,
          { isDeleted: false },
          [],
          { count: newAmount },
        );
      }

      /////////////////  KAFKA  ///////////////////////////

      const suplierUrl = (await this.configService.get('CONTACT_URL')) + '/' + spareAddToWareHouseInput.supplier;

      const itemKafkaObject: CreateKafkaRelationObjectExternalNode = {
        parentId: id,
        parentLabel: [Neo4jLabelEnum.SPARE],
        parentOfParentId: spareAddToWareHouseInput.structure.id,
        parentOfParentLabel: spareAddToWareHouseInput.structure.label,
        referenceId: spareAddToWareHouseInput.supplier,
        referenceLabel: [Neo4jLabelEnum.CONTACT],
        relationName: RelationName.SUPPLIER_OF,
        amount: parseFloat(spareAddToWareHouseInput.count.toString() ?? '0.0'),
        url: suplierUrl,
        trId: trId,
        externalNode: externalNode,
      };

      await this.kafkaService.producerSendMessage('createSupplierRelationInWareHouse', JSON.stringify(itemKafkaObject));

      /////////////////////////////////////////////////////
      return 'success !....';
    } catch (error) {
      return error;
    }
  }

  async update(_id: string, updateSpareDto: any, header, files?: any) {
    try {
      const { realm, authorization } = header;

      if (!updateSpareDto.trId) {
        updateSpareDto.trId = 'tr_' + generateUuid();
      }

      if (!updateSpareDto.updatedAt) {
        updateSpareDto.updatedAt = moment().toISOString(true);
      }

      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SPARE],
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

      const nodeForTypes = await this.neo4jService.getParentByIdAndFilters(
        node['_fields'][1].identity.low,
        node['_fields'][1].labels,
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPES],
        { realm, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!nodeForTypes.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      /////////////////////////////////// update classified_by  relation, if duration unit changed //////////////////////////////////////////////////////

      if (updateSpareDto['category']) {
        const category = updateSpareDto['category'];
        delete updateSpareDto['category'];

        const newCategory = await this.nodeRelationHandler.getNewCategories(realm, category);

        const oldCategory = await this.nodeRelationHandler.getOldCategories(
          node['_fields'][1].properties.key,
          node['_fields'][1].labels,
          RelationName.CLASSIFIED_BY,
        );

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

      // delete or update files
      // delete
      if (updateSpareDto['deleteFiles'] && updateSpareDto['deleteFiles'].length > 0) {
        for (let deleteFile of updateSpareDto['deleteFiles']) {
          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      let oldImages = updateSpareDto['images']
        ? updateSpareDto['images'].filter((item) => {
            let i = 0;
            updateSpareDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      let oldDocuments = updateSpareDto['documents']
        ? updateSpareDto['documents'].filter((item) => {
            let i = 0;
            updateSpareDto['deleteFiles'].forEach((element) => {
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
        if (!node.get('children')) {
          throw new HttpException('Node children not found', 400);
        }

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
          imageObject['main'] = updateSpareDto['newImages'][i]['main'];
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
          documentObject['type'] = updateSpareDto['newDocuments'][i]['type'];
          documentObject['spareKey'] = node.get('children').properties['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      delete updateSpareDto['images'];
      delete updateSpareDto['documents'];
      delete updateSpareDto['newImages'];
      delete updateSpareDto['newDocuments'];
      delete updateSpareDto['deleteFiles'];

      delete updateSpareDto.structure;
      delete updateSpareDto.structureType;
      delete updateSpareDto.creatorId;
      delete updateSpareDto.supplier;
      delete updateSpareDto.parentId;
      delete updateSpareDto.count;
      delete updateSpareDto.externalNode;

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        updateSpareDto,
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
      return {
        id: updatedNode.identity.low,
        labels: updatedNode.labels,
        spareProperties: updatedNode.properties,
      };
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
  async multipleUpdate(data: SpareUpdateDto, header) {
    try {
      const { updateSpareArr } = data;
      const updatedArray = [];
      for (let index = 0; index < updateSpareArr.length; index++) {
        let spare = await this.update(updateSpareArr[index].id, updateSpareArr[index].newData, header);

        updatedArray.push(spare);
      }
      return updatedArray;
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

  async delete(_id: string, header) {
    try {
      const { realm } = header;

      const nodeForTypes = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +_id,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPES],
        { realm, isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!nodeForTypes.length) {
        throw new HttpException(node_not_found({}), 404);
      } else if (nodeForTypes[0].get('parent') && nodeForTypes[0].get('parent').properties.realm != realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const node = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +_id,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      let deletedNode;

      const hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SPARE],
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
          [Neo4jLabelEnum.SPARE],
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false },
          1,
        );

        virtualNode.forEach(async (item) => {
          if (item.get('children')) {
            await this.neo4jService.updateByIdAndFilter(
              +item.get('children').identity.low,
              item.get('children').labels,
              { isDeleted: false },
              [],
              { isDeleted: true },
            );
          }
        });
        //delete virtual nodes in target database

        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: +_id }),
        );

        //delete warrantyunit relations in this database
        // const categoriesArr = [];
        // const relationArr = [];
        // const _root_idArr = [];
        // const oldCategories = await this.nodeRelationHandler.getOldCategories(
        //   node[0].get('children').properties.key,
        //   node[0].get('children').labels,
        //   RelationName.CLASSIFIED_BY,
        // );
        // categoriesArr.push(oldCategories);
        // relationArr.push(RelationName.CLASSIFIED_BY);
        // _root_idArr.push({ identifier: node[0].get('children').identity.low, label: node[0].get('children').labels });

        // await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);

        await this.neo4jService.updateByIdAndFilter(+_id, [Neo4jLabelEnum.SPARE], { isDeleted: false }, [], {
          isDeleted: true,
          isActive: false,
        });
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      // await this.kafkaService.producerSendMessage(
      //   'deletedSpareNode',
      //   JSON.stringify({ referenceId: +_id, labels: node[0]['_fields'][1].labels }),
      // );

      return node[0]['_fields'][1];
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
  async multipleDelete(idArray: SpareDeleteDto, header) {
    try {
      const { spareDeleteArray } = idArray;
      const deletedArray = [];
      for (let index = 0; index < spareDeleteArray.length; index++) {
        let spare = await this.delete(spareDeleteArray[index].id, header);
        deletedArray.push(spare);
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

  async updateSpareCount(_id: string, amount: string, header) {
    try {
      const { realm, authorization } = header;
      const spareNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +_id,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (spareNode.length == 0) {
        throw new HttpException(node_not_found({}), 400);
      }
      if (spareNode[0].get('children')) {
        let currentAmount = spareNode[0].get('children').properties?.count ?? 0.0;
        let willDeductedAmount = parseFloat(amount ?? '0.0');
        let newAmount = currentAmount - willDeductedAmount;
        await this.neo4jService.updateByIdAndFilter(
          spareNode[0].get('children').identity.low,
          spareNode[0].get('children').labels,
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
  //NEO4J REVISED.
  async findNodesWithAdvancedSearchTotalCount(relationsPropsArray: any, header: any): Promise<any> {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      let totalCount = await this.neo4jService.findTotalCountsOfMainNodesRelationsWithFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        relationsPropsArray,
      );
      totalCount = totalCount[0].get('count').low;

      const finalResponse = { totalCount };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //NEO4J REVISED.
  async findNodesWithOrderByAdvancedSearch(
    relationsPropsArray: any,
    searchedStringTotalCount: any,
    neo4jQuery: any,
    header: any,
  ) {
    try {
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      const paginationParam = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.neo4jService.findMainNodesRelationsWithFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        relationsPropsArray,
        paginationParam,
      );
      children = children.map((item) => {
        item.get('n').properties['id'] = item.get('n').identity.low;
        return item.get('n').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getSpareByKey(key: string, header: any) {
    try {
      const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SPARE], {
        key,
        isDeleted: false,
      });

      if (nodes.length == 0) {
        return 'Node not found';
      }

      nodes[0].get('n').properties['id'] = nodes[0].get('n').identity.low;
      return nodes[0]['_fields'][0];
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //NEO4J REVISED
  async getSpareRelationArray(header: any) {
    try {
      const relations_right = await this.neo4jService.getNodeRelationsArray(
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationDirection.RIGHT,
      );
      let filteredRelations = [];
      relations_right[0].get('relationships').forEach((item) => {
        if (item['relationName'] !== RelationName.HAS_VIRTUAL_RELATION) {
          let obj = {};
          if (item['node']['target'].includes('Virtual')) {
            item['node']['target'].forEach((label) => {
              if (label !== 'Virtual') {
                obj['type'] = label;
              }
            });
          } else {
            obj['type'] = item['node']['target'][0];
          }
          obj['relationName'] = item['relationName'];
          obj['labels'] = item['node']['target'];
          obj['filters'] = { isDeleted: false };

          filteredRelations.push(obj);
        }
      });

      const relations_left = await this.neo4jService.getNodeRelationsArray(
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationDirection.LEFT,
      );

      relations_left[0].get('relationships').forEach((item) => {
        if (item['relationName'] !== RelationName.HAS_VIRTUAL_RELATION) {
          let obj = {};
          obj['type'] = item['node']['source'][0];
          obj['relationName'] = item['relationName'];
          obj['labels'] = item['node']['source'];
          obj['filters'] = { isDeleted: false };

          filteredRelations.push(obj);
        }
      });

      return filteredRelations;
      //return relations[0].get('relationships');
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //NEO4J REVISED
  async findOneNodeById(id: string, header: any) {
    try {
      const { realm, language, authorization } = header;
      // const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], { key });

      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      let nodes;
      try {
        nodes = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.SPARE], { isDeleted: false }, []);
      } catch {
        return null;
      }

      if (!nodes) {
        return null;
        //throw new AssetNotFoundException(id);
      } else {
        console.log(nodes);

        const supplierNode = await this.neo4jService.findChildrensByIdAndFilters(
          +id,
          [Neo4jLabelEnum.SPARE],
          { isDeleted: false },
          ['Virtual'],
          { isDeleted: false },
          RelationName.SUPPLIER_OF,
          { isDeleted: false },
          1,
        );

        if (supplierNode.length > 0 && supplierNode[0].get('children')) {
          nodes.properties['supplier'] = supplierNode[0].get('children').properties.referenceId;
        }

        const structureNode = await this.neo4jService.findChildrensByIdAndFilters(
          +id,
          [Neo4jLabelEnum.SPARE],
          { isDeleted: false },
          ['Virtual'],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        if (structureNode.length > 0 && structureNode[0].get('children')) {
          nodes.properties['structure'] = {
            identifier: structureNode[0].get('children').properties.referenceId,
            label: structureNode[0].get('children').properties.referenceLabel,
          };
          nodes.properties['structureName'] = structureNode[0].get('children').properties.name;
        }

        const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
          +id,
          [Neo4jLabelEnum.SPARE],
          { isDeleted: false },
          [],
          { isDeleted: false, language },
          RelationName.CLASSIFIED_BY,
          { isDeleted: false },
          1,
        );

        if (categoryNode.length > 0 && categoryNode[0].get('children')) {
          nodes.properties['category'] = categoryNode[0].get('children').properties.code;
        }

        const typeNode = await this.neo4jService.getParentByIdAndFilters(
          nodes.identity.low,
          [Neo4jLabelEnum.SPARE],
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        if (typeNode && typeNode.length > 0 && typeNode.get('parent')) {
          nodes.properties['type'] = typeNode.get('parent').identity.low;

          const getMeasurementUnitOfType = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('parent').identity.low,
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            ['MeasurementUnit'],
            { isDeleted: false, language },
            RelationName.MEASUREMENT_UNIT_BY,
            { isDeleted: false },
            1,
          );
          //if (getMeasurementUnitOfType && getMeasurementUnitOfType.length > 0) böyleydi bug için koşul içine ekleme yapıldı
          if (
            getMeasurementUnitOfType &&
            getMeasurementUnitOfType.length > 0 &&
            getMeasurementUnitOfType[0]['_fields'] &&
            getMeasurementUnitOfType[0]['_fields'][1]
          ) {
            nodes.properties['measurementUnit'] = getMeasurementUnitOfType[0]['_fields'][1].properties.name;
          }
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
          nodes['properties']['images'] = images
            .filter((image) => image['_fields'] && image['_fields'][1])
            .map((image) => {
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
          nodes['properties']['documents'] = documents
            .filter((document) => document['_fields'] && document['_fields'][1])
            .map((document) => {
              document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
              return document['_fields'][1]['properties'];
            });
        }
      }
      return nodes;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED
  async findOneByRealm(header, neo4jQuery: PaginationParams) {
    try {
      const { authorization } = header;
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let spareChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [''],
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [''],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        neo4jQuery,
      );

      if (neo4jQuery?.orderBy === 'DESC') {
        spareChildren = spareChildren.sort(
          (a, b) => b.get('children').properties.count - a.get('children').properties.count,
        );
      } else if (neo4jQuery?.orderBy === 'ASC') {
        spareChildren = spareChildren.sort(
          (a, b) => a.get('children').properties.count - b.get('children').properties.count,
        );
      }

      const children = await Promise.all(
        spareChildren.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          // put integration sap code
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.SPARE],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_SPARE_OF,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }
          }

          /////////////////////////////////////////
          const supplıerNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.SPARE],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.SUPPLIER_OF,
            { isDeleted: false },
            1,
          );

          if (supplıerNode.length > 0 && supplıerNode[0].get('children')) {
            item.get('children').properties[supplıerNode[0].get('children').properties.type] =
              supplıerNode[0].get('children').properties.name;
          }

          const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.SPARE],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
          );

          // if (spaceNode.length > 0) {
          //   const url = spaceNode[0].get('children').properties.url;
          //   let structureParents;
          //   if (spaceNode[0].get('children').properties.urlType == 'POST') {
          //     structureParents = await this.httpService.post(
          //       url,
          //       {
          //         identifier: spaceNode[0].get('children').properties.referenceId,
          //         label: spaceNode[0].get('children').properties.referenceLabel,
          //       },
          //       { authorization },
          //     );
          //     item.get('children').properties['structureName'] = structureParents.properties.name;
          //   } else if (spaceNode[0].get('children').properties.urlType == 'GET') {
          //     structureParents = await this.httpService.get(url, { authorization });
          //     item.get('children').properties['structureName'] = structureParents.properties.name;
          //   }

          //   item.get('children').properties[spaceNode[0].get('children').properties.type] = structureParents;
          // }

          const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.SPARE],
            { isDeleted: false },
            [],
            { isDeleted: false, language },
            RelationName.CLASSIFIED_BY,
            { isDeleted: false },
            1,
          );

          if (categoryNode.length > 0 && categoryNode[0].get('children')) {
            item.get('children').properties['category'] = {
              name: categoryNode[0].get('children').properties.name,
              code: categoryNode[0].get('children').properties.code,
            };
          }
          const typeNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            item.get('children').properties['id'],
            item.get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            [],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          if (typeNode.length > 0 && typeNode[0].get('parent')) {
            item.get('children').properties['type'] = typeNode[0].get('parent').properties.name;

            const getMeasurementUnitOfType = await this.neo4jService.findChildrensByIdAndFilters(
              typeNode[0].get('parent').identity.low,
              [Neo4jLabelEnum.TYPE],
              { isDeleted: false },
              ['MeasurementUnit'],
              { isDeleted: false },
              RelationName.MEASUREMENT_UNIT_BY,
              { isDeleted: false },
              1,
            );
            if (
              getMeasurementUnitOfType &&
              getMeasurementUnitOfType.length > 0 &&
              getMeasurementUnitOfType[0]['_fields'] &&
              getMeasurementUnitOfType[0]['_fields'][1]
            ) {
              item.get('children').properties['measurementUnit'] =
                getMeasurementUnitOfType[0]['_fields'][1].properties.name;
            }
          }
          /////////////////////////////////////////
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
  async findOneByRealmTotalCount(header) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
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

  async findWithSearchString(header, neo4jQuery, searchString) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let children = await this.searchStringRepository.searchByString(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
      );
      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          // put integration sap code to type node
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.SPARE],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_SPARE_OF,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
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

  async findWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        searchString,
      );
      console.log(totalCount);

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumn(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      if (searchColumn === 'sap_code') {
        const { records: matchNodes } = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF*1..]->(n{isDeleted:false,externalNode:true}) match(n:Spare)-[:WD_SPARE_OF]-(m:Virtual:Spare{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return n,m skip ${
            neo4jQuery.skip * 2
          } limit ${neo4jQuery.limit * 2}`,
        );
        const addedSpareIds = [];
        const children = matchNodes
          .map((item) => {
            if (addedSpareIds.includes(item.get('n').identity.low)) {
              return null;
            }
            item.get('n').properties['id'] = item.get('n').identity.low;
            addedSpareIds.push(item.get('n').identity.low);
            item.get('n').properties['sap_code'] = item.get('m').properties.name;
            return item.get('n').properties;
          })
          .filter((item) => item !== null);

        const finalResponse = { ...typesNode[0].get('n').properties, children };

        return finalResponse;
      }

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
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

      const finalResponse = { ...typesNode[0].get('n').properties, children };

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
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      if (searchColumn === 'sap_code') {
        const wintegrationTypeVirtualNodeS = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF*1..]->(n{isDeleted:false,externalNode:true}) match(n:Spare)-[:WD_SPARE_OF]-(m:Virtual:Spare{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return n,m`,
        );

        return { totalCount: wintegrationTypeVirtualNodeS.records.length };
      }

      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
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
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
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

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        typesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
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

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findNodesWithAdvancedSearch(relationsPropsArray: otherNodesObjProps[], neo4jQuery, header: any) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      //neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.neo4jService.findMainNodesRelationsWithFilters(
        [Neo4jLabelEnum.TYPES],
        { realm, isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        relationsPropsArray,
        neo4jQuery,
      );
      children = children.map((item) => {
        item.get('n').properties['id'] = item.get('n').identity.low;
        return item.get('n').properties;
      });

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getSparesExcel(res, body: ExportExcelDtoForType, header) {
    try {
      await this.neo4jExcelService.getSparesWithExcel(res, body, header);
    } catch (error) {
      if (error.response?.code == CustomClassificationError.THERE_ARE_NO_TYPE_OR_COMPONENT_OR_TYPE_ID_IS_WRONG) {
        there_are_no_type_or_component_or_type_id_is_wrong_object('');
      } else {
        default_error();
      }
    }
  }

  async addSpareWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    let { realm, authorization } = header;
    const trId = 'tr_' + uuid4();
    let currentRow = 0;
    try {
      let data = [];

      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(11);
        firstSheet.eachRow({ includeEmpty: false }, function (row) {
          data.push(row.values);
        });
      });

      for (let i = 1; i < data.length; i++) {
        currentRow = i++;
        const emailData = await this.neo4jExcelService.getValueFromRichText([data[i][2], data[i][6]]);

        const endPoints = [
          `${process.env.CONTACT_URL_FOR_DATA}/${emailData[0]}`,
          `${process.env.CONTACT_URL_FOR_DATA}/${emailData[1]}`,
        ];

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

        const findStructure = await this.httpService.get(
          `${await this.configService.get('STRUCTURE_AND_WAREHOUSE_URL_FOR_DATA')}/${data[i][8]}/${data[i][9]}`,
          { authorization },
        );

        const createSpare = {
          description: data[i][10],
          documents: '',
          images: '',
          category: data[i][4],
          count: +data[i][7],
          externalNode: true,
          supplier: retrieveAllProps[1]?.id?.toString(),
          name: data[i][1],
          parentId: findType[0].get('n')?.identity?.low?.toString(),
          structure: { id: findStructure.toString(), label: [data[i][9]] },
          setNumber: data[i][11],
          partNumber: data[i][12],
          tagNumber: data[i][13],
          tag: [],
          trId,
        };
        await this.create(createSpare, header);
      }
    } catch (error) {
      await this.kafkaService.producerSendMessage(
        'deleteNodesWithTransactionId',
        JSON.stringify({ transactionId: trId }),
      );
      throw error;
    }
  }

  async multipleGet(data: SpareGetDto, header) {
    try {
      const { spareGetArray } = data;
      const spareArray = [];
      for (let index = 0; index < spareGetArray.length; index++) {
        const spare = await this.findOneNodeById(spareGetArray[index].id, header);

        spareArray.push(spare);
      }
      return spareArray;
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

  async spareExample(createSpareDto: any, header) {
    try {
      const { realm, authorization, language } = header;
      const trId = 'tr_' + generateUuid();
      const typeParentNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +createSpareDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (!typeParentNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      const spareOfType = await this.neo4jService.findChildrensByIdAndFilters(
        +createSpareDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (spareOfType?.length > 0) {
        throw new HttpException(wrong_parent_error({}), 400);
        //return spareOfType[0].get('children').identity.low;   // client, bu spare e ait  edit ekranını açacak
      }

      const typeNode = await this.neo4jService.findByIdAndFilters(
        +createSpareDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
      );

      if (!typeNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const spare = new Spare();
      const spareFinalObject = assignDtoPropToEntity(spare, createSpareDto);

      delete spareFinalObject['structure'];
      delete spareFinalObject['supplier'];
      delete spareFinalObject['category'];
      delete spareFinalObject['creatorId'];
      delete spareFinalObject['parentId'];
      delete spareFinalObject['images'];
      delete spareFinalObject['documents'];

      const spareNode = await this.neo4jService.createNode(spareFinalObject, [Neo4jLabelEnum.SPARE]);
      spareNode['properties']['id'] = spareNode.identity.low;
      spareNode['properties']['labels'] = spareNode.labels;

      const result = {
        id: spareNode['identity'].low,
        labels: spareNode['labels'],
        spareProperties: spareNode['properties'],
      };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeNode.identity.low,
        typeNode.labels,
        { isDeleted: false },
        spareNode.identity.low,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
      const category = await this.nodeRelationHandler.getNewCategories(realm, createSpareDto['category']);
      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      newCategoriesArr.push(category);
      relationArr.push(RelationName.CLASSIFIED_BY);

      _root_idArr.push({ identifier: spareNode.identity.low, label: spareNode.labels });
      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      let structureTypeNode;
      if (createSpareDto.structure.label.includes(Neo4jLabelEnum.WAREHOUSE)) {
        const wareHouseyUrl = (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/warehouse/materials/update';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: createSpareDto.structure.id,
          wareHouseLabel: createSpareDto.structure.label,
          taskId: 'manual',
          add: [
            {
              id: spareNode['identity'].low,
              amount: parseFloat(createSpareDto.count.toString() ?? '0.0'),
              wareHouseId: createSpareDto.structure.id,
              wareHouseLabel: createSpareDto.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseyUrl, wareHouseDto, { authorization });
      } else {
        const wareHouseyUrl = (await this.configService.get('WAREHOUSE_MAIN_URL')) + '/structure/materials/update';
        let wareHouseDto = {
          wareHouseType: 'wareHouse',
          wareHouseId: createSpareDto.structure.id,
          wareHouseLabel: createSpareDto.structure.label,
          taskId: 'manual',
          add: [
            {
              id: spareNode['identity'].low,
              amount: parseFloat(createSpareDto.count.toString() ?? '0.0'),
              wareHouseId: createSpareDto.structure.id,
              wareHouseLabel: createSpareDto.structure.label,
            },
          ],
        };
        await this.httpService.post(wareHouseyUrl, wareHouseDto, { authorization });
      }
      //////////////////////  KAFKA  ///////////////////////////

      const suplierUrl = (await this.configService.get('CONTACT_URL')) + '/' + createSpareDto.supplier;

      const itemKafkaObject: CreateKafkaRelationObjectExternalNode = {
        parentId: spareNode.identity.low.toString(),
        parentLabel: [Neo4jLabelEnum.SPARE],
        externalNode: createSpareDto.externalNode,
        parentOfParentId: createSpareDto.structure.id,
        parentOfParentLabel: createSpareDto.structure.label,
        referenceId: createSpareDto.supplier,
        referenceLabel: [Neo4jLabelEnum.CONTACT],
        relationName: RelationName.SUPPLIER_OF,
        amount: parseFloat(createSpareDto.count.toString() ?? '0.0'),
        url: suplierUrl,
        trId: trId,
      };

      await this.kafkaService.producerSendMessage('createSupplierRelationInWareHouse', JSON.stringify(itemKafkaObject));

      /////////////////////////////////////////////////////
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

  // async spareExample(createSpareDto: any, header) {
  //   try {
  //     const { realm, authorization, language } = header;
  //     const trId = 'tr_' + generateUuid();
  //     const typeParentNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
  //       +createSpareDto.parentId,
  //       [Neo4jLabelEnum.TYPE],
  //       {isDeleted:false},
  //       [Neo4jLabelEnum.TYPES],
  //       {isDeleted:false, realm},
  //       [],
  //       RelationName.PARENT_OF,
  //       {isDeleted:false},
  //       1
  //     );
  //     if (!typeParentNode.length) {
  //       throw new HttpException(wrong_parent_error({}), 400);
  //     }
  //     const spareOfType = await this.neo4jService.findChildrensByIdAndFilters(
  //       +createSpareDto.parentId,
  //       [Neo4jLabelEnum.TYPE],
  //       {isDeleted:false},
  //       [Neo4jLabelEnum.SPARE],
  //       {isDeleted:false},
  //       RelationName.PARENT_OF,
  //       {isDeleted:false},
  //       1
  //     )

  //     if (spareOfType?.length > 0) {
  //       throw new HttpException(wrong_parent_error({}), 400);
  //       //return spareOfType[0].get('children').identity.low;   // client, bu spare e ait  edit ekranını açacak
  //     }

  //     const typeNode = await this.neo4jService.findByIdAndFilters(
  //       +createSpareDto.parentId,
  //       [Neo4jLabelEnum.TYPE],
  //       { isDeleted: false },
  //       [],
  //     );

  //     if (!typeNode) {
  //       throw new HttpException(wrong_parent_error({}), 400);
  //     }

  //     const spare = new Spare();
  //     const spareFinalObject = assignDtoPropToEntity(spare, createSpareDto);

  //     delete spareFinalObject['structureType'];
  //     delete spareFinalObject['supplier'];
  //     delete spareFinalObject['category'];
  //     delete spareFinalObject['creatorId'];
  //     delete spareFinalObject['parentId'];
  //     delete spareFinalObject['images'];
  //     delete spareFinalObject['documents'];

  //     const spareNode = await this.neo4jService.createNode(spareFinalObject, [Neo4jLabelEnum.SPARE]);
  //     spareNode['properties']['id'] = spareNode.identity.low;
  //     spareNode['properties']['labels'] = spareNode.labels;

  //     const result = {
  //       id: spareNode['identity'].low,
  //       labels: spareNode['labels'],
  //       spareProperties: spareNode['properties'],
  //     };

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       typeNode.identity.low,
  //       typeNode.labels,
  //       { isDeleted: false },
  //       spareNode.identity.low,
  //       [Neo4jLabelEnum.SPARE],
  //       { isDeleted: false },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false },
  //       RelationDirection.RIGHT,
  //     );

  //     /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
  //     const category = await this.nodeRelationHandler.getNewCategories(realm, createSpareDto['category']);
  //     const categoriesArr = [];
  //     const newCategoriesArr = [];
  //     const relationArr = [];
  //     const _root_idArr = [];

  //     newCategoriesArr.push(category);
  //     relationArr.push(RelationName.CLASSIFIED_BY);

  //     _root_idArr.push({ identifier: spareNode.identity.low, label: spareNode.labels });
  //     await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
  //     ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //     let structureTypeNode;
  //     if (createSpareDto.structureType.structureTypeLabel.includes(Neo4jLabelEnum.WAREHOUSE)) {

  //       const wareHouseyUrl = await this.configService.get('WAREHOUSE_MAIN_URL')+'/warehouse/materials/update';
  //       let wareHouseDto  =  {
  //         wareHouseType: 'wareHouse',
  //         wareHouseId: createSpareDto.structureType.structureTypeId,
  //         wareHouseLabel: createSpareDto.structureType.structureTypeLabel,
  //         taskId: 'manual',
  //         add: [{id: spareNode['identity'].low, amount:createSpareDto.count, wareHouseId:createSpareDto.structureType.structureTypeId,
  //          wareHouseLabel: createSpareDto.structureType.structureTypeLabel}]
  //       };
  //       await this.httpService.post(
  //         wareHouseyUrl,
  //         wareHouseDto,
  //           { authorization },
  //       );

  //     }
  //     else {

  //       const wareHouseUrl = await this.configService.get('WAREHOUSE_MAIN_URL')+'/structure/materials/update';
  //       let wareHouseDto  =  {
  //         wareHouseType: 'wareHouse',
  //         wareHouseId: createSpareDto.structure.structureTypeId,
  //         wareHouseLabel: createSpareDto.structure.structureTypeLabel,
  //         taskId: 'manual',
  //         add: [{id: spareNode['identity'].low, amount:createSpareDto.count, wareHouseId:createSpareDto.structureType.structureTypeId,
  //          wareHouseLabel: createSpareDto.structure.structureTypeLabel}]
  //       };
  //       await this.httpService.post(
  //         wareHouseUrl,
  //         wareHouseDto,
  //           { authorization },
  //       );
  //     }
  //     //////////////////////  KAFKA  ///////////////////////////

  //             const suplierUrl = await this.configService.get('CONTACT_URL')+'/'+createSpareDto.supplier;

  //             const itemKafkaObject: CreateKafkaRelationObjectExternalNode = {
  //               parentId: spareNode.identity.low.toString(),
  //               parentLabel: [Neo4jLabelEnum.SPARE],
  //               externalNode: createSpareDto.externalNode,
  //               parentOfParentId: createSpareDto.structureType.structureTypeId,
  //               parentOfParentLabel: createSpareDto.structureType.structureTypeLabel,
  //               referenceId: createSpareDto.supplier,
  //               referenceLabel: [Neo4jLabelEnum.CONTACT],
  //               relationName: RelationName.SUPPLIER_OF,
  //               amount: +createSpareDto.count,
  //               url : suplierUrl,
  //               trId: trId,

  //             };

  //             await this.kafkaService.producerSendMessage(
  //               'createSupplierRelationInWareHouse',
  //               JSON.stringify(itemKafkaObject),
  //             );

  //            /////////////////////////////////////////////////////
  //     return result;
  //     //return "success !!";
  //   } catch (error) {
  //     const code = error.response?.code;

  //     if (code >= 1000 && code <= 1999) {
  //     } else if (code >= 5000 && code <= 5999) {
  //       if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
  //       }
  //     } else if (code >= 9500 && code <= 9750) {
  //       if (error.response?.code == CustomAssetError.WRONG_PARENT) {
  //         throw new WrongIdProvided();
  //       }
  //       if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
  //         throw new HttpException(error.response.message, error.status);
  //       }
  //       if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
  //         throw new HttpException({ message: error.response.message }, error.status);
  //       }
  //     } else {
  //       throw new HttpException(error, 500);
  //     }
  //   }
  // }

  async getTypeOfSpare(spareId: number, header: any) {
    try {
      const { realm, language, authorization } = header;

      const spareRealmControl = await this.neo4jService.getParentByIdAndFilters(
        +spareId,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (spareRealmControl?.length == 0) {
        throw new HttpException({ message: 'Spare not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      const spareType = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +spareId,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (spareType?.length == 0) {
        throw new HttpException({ message: 'Spares type not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      return {
        id: spareType[0].get('parent').identity.low,
        labels: spareType[0].get('parent').labels,
        properties: spareType[0].get('parent').properties,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getMeasurmentUnitOfSpare(typeId: number, header: any) {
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

  async checkVirtualAndFindSpare(spareId: string, header: any) {
    try {
      const getVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +spareId,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        RelationName.WD_SPARE_OF,
        { isDeleted: false },
        1,
      );

      if (getVirtualNode.length == 0) {
        return [];
      } else {
        //const spare = await this.neo4jService.findByIdAndFilters(+spareId,[Neo4jLabelEnum.SPARE],{isDeleted:false});
        return getVirtualNode[0].get('children');
      }
    } catch (error) {
      throw error;
    }
  }

  async cancelSparesReservedInAssetBasedOnATask(dto: CancelMaterialReservedDto, headers) {
    try {
      const results = [];
      await Promise.all(
        dto?.wareHouseMaterialIds?.map(async (item) => {
          const result = await this.spareModel.update({
            where: {
              id: +item?.materialId,
              isDeleted: false,
            },
            update: {
              storedInSpareHasVirtual: [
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
