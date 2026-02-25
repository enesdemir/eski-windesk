import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  AssetNotFoundException,
  FacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';

import { NestKafkaService } from '@signumtte/ifmcommon';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { has_children_error, node_not_found, wrong_parent_error } from 'src/common/const/custom.error.object';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { NodeNotFound, WrongIdProvided } from 'src/common/bad.request.exception';
import { RelationName } from 'src/common/const/relation.name.enum';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
import { SystemsInterface } from 'src/common/interface/systems.interface';
import { System } from '../entities/systems.entity';
import { SystemsDto } from '../dto/systems.dto';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import {
  avaiableCreateVirtualPropsGetter,
  avaiableUpdateVirtualPropsGetter,
} from 'src/common/func/virtual.node.props.functions';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ConfigService } from '@nestjs/config';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { ExportExcelDtoForSystem } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
import {
  component_already_exists_inside_a_system,
  component_already_exists_inside_a_system_object,
  default_error,
  there_are_no_system_or_component_or_type_for_excel,
} from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { NewSystem } from 'src/systems/dto/new.system.dto';
import { createKafkaTopicArray, updateKafkaTopicArray, virtualProps } from 'src/common/const/virtual.node.properties';
import { SystemGetDto } from '../dto/get-multiple-system.dto';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SearchSystemsByIdDto } from '../dto/searchById.systems.dto';
import { FileObjectNode } from 'src/common/baseobject/file.object.node';
const exceljs = require('exceljs');
const axios = require('axios');

const FormData = require('form-data');

@Injectable()
export class SystemsRepository implements SystemsInterface<System> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly neo4jExcelService: Neo4jExcelService,
    private readonly searchStringRepository: SearchStringRepository,
  ) {}
  async findWithSearchStringByColumnLimitedById(
    searchDto: SearchSystemsByIdDto,
    header: any,
    neo4jQuery: any,
    searchColumn: any,
    searchString: any,
    searchType: any,
  ) {
    try {
      const { realm } = header;
      const { systemIdObjectArray } = searchDto;
      const systemsNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEMS], {
        realm,
        isDeleted: false,
      });
      if (!systemsNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      let systemIdArray = systemIdObjectArray.map((systemIdObject) => {
        return systemIdObject.id;
      });
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnLimitedByChildrenIds(
        systemsNode[0].get('n').identity.low,
        systemsNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
        systemIdArray,
      );

      // const totalCount =
      //   await this.searchStringRepository.searchByStringBySpecificColumnWithLimitedByChildrenIdsTotalCount(
      //     systemsNode[0].get('n').identity.low,
      //     systemsNode[0].get('n').labels,
      //     { isDeleted: false },
      //     [Neo4jLabelEnum.SYSTEM],
      //     { isDeleted: false },
      //     [],
      //     'PARENT_OF',
      //     { isDeleted: false },
      //     '',
      //     searchColumn,
      //     searchString,
      //     searchType,
      //     systemIdArray,
      //   );,
      let totalCount = matchedNodes?.length || 0;
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...systemsNode[0].get('n').properties, totalCount, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithLimitedIdSearchString(
    header: any,
    searchIdDto: SearchSystemsByIdDto,
    neo4jQuery: any,
    searchString: any,
  ) {
    try {
      const { realm, language } = header;
      const { systemIdObjectArray } = searchIdDto;

      const systemsNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEMS], {
        realm,
        isDeleted: false,
      });
      if (!systemsNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      let systemIdArray = systemIdObjectArray.map((systemIdObject) => {
        return systemIdObject.id;
      });

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.searchStringRepository.searchByStringWithLimitedByChildrenIds(
        systemsNode[0].get('n').identity.low,
        systemsNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
        systemIdArray,
      );
      // const totalCount = await this.searchStringRepository.searchByStringWithLimitedByChildrenIdsTotalCount(
      //   systemsNode[0].get('n').identity.low,
      //   systemsNode[0].get('n').labels,
      //   { isDeleted: false },
      //   [Neo4jLabelEnum.SYSTEM],
      //   { isDeleted: false },
      //   [],
      //   'PARENT_OF',
      //   { isDeleted: false },
      //   '',
      //   searchString,
      //   systemIdArray,
      // );
      let totalCount = children?.length || 0;
      children = children.map(async (item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...systemsNode[0].get('n').properties, totalCount, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  //NEO4J REVISED
  async findByKey(key: string, header) {
    const { language } = header;
    try {
      const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEM], { key, isDeleted: false });
      if (!nodes.length) {
        throw new AssetNotFoundException(key);
      }

      // const createdByNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SYSTEM],
      //   { key: nodes[0].get('n').properties.key },
      //   ['Virtual'],
      //   { isDeleted: false },
      //   RelationName.CREATED_BY,
      // );

      const createdByNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SYSTEM],
        { key: nodes[0].get('n').properties.key },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );

      if (createdByNode.length > 0) {
        nodes[0].get('n').properties['createdBy'] = createdByNode[0].get('children').properties.referenceKey;
      }

      // const categoryNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.SYSTEM],
      //   { key: nodes[0].get('n').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.CLASSIFIED_BY
      // );

      const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SYSTEM],
        { key: nodes[0].get('n').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );
      if (categoryNode.length > 0) {
        nodes[0].get('n').properties['category'] = categoryNode[0].get('children').properties.code;
      }
      return nodes[0]['_fields'][0];
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED
  async findOneNodeById(id: string, header) {
    const { language } = header;
    try {
      //  const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEM], { key, isDeleted: false });
      const nodes = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.SYSTEM], { isDeleted: false }, []);
      if (!nodes) {
        throw new AssetNotFoundException(id);
      }

      //  const createdByNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      //    [Neo4jLabelEnum.SYSTEM],
      //    { key: nodes[0].get('n').properties.key },
      //    [Neo4jLabelEnum.VIRTUAL],
      //    { isDeleted: false },
      //    RelationName.CREATED_BY,
      //    { isDeleted: false },
      //    1
      //  )

      const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes.identity.low,
        nodes.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );

      if (createdByNode.length > 0) {
        nodes.properties['createdBy'] = createdByNode[0].get('children').properties.referenceId;
      }

      //  const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      //    [Neo4jLabelEnum.SYSTEM],
      //    { key: nodes[0].get('n').properties.key },
      //    [],
      //    { isDeleted: false, language: language },
      //    RelationName.CLASSIFIED_BY,
      //    { isDeleted: false },
      //    1
      //  )

      const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes.identity.low,
        nodes.labels,
        { isDeleted: false },
        ['OmniClass21'],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (categoryNode.length > 0) {
        nodes.properties['category'] = categoryNode[0].get('children').properties.code;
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

  async findRootByRealm(header) {
    try {
      let { realm } = header;

      let node = await this.neo4jService.findByLabelAndNotLabelAndFiltersWithTreeStructure(
        [Neo4jLabelEnum.SYSTEMS],
        [],
        { isDeleted: false, realm },
        [],
        ['Virtual'],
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
  async create(systemsDto: SystemsDto, header) {
    try {
      const { realm, authorization, language } = header;
      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEMS], {
        isDeleted: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      // const uniqnessCheck = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
      //   [Neo4jLabelEnum.SYSTEMS],
      //   { isDeleted: false, realm },
      //   [Neo4jLabelEnum.SYSTEM],
      //   { isDeleted: false, name: systemsDto.name },
      //   RelationName.PARENT_OF,
      //   RelationDirection.RIGHT,
      // );

      const uniqnessCheck = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SYSTEMS],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false, name: systemsDto.name },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (uniqnessCheck.length) {
        throw new HttpException('name must be uniq', 400);
      }

      const virtualNodeCreator = new VirtualNodeCreator(this.neo4jService);
      const system = new System();
      const systemObject = assignDtoPropToEntity(system, systemsDto);
      delete systemObject['createdBy'];
      delete systemObject['category'];
      const systemNode = await this.neo4jService.createNode(systemObject, [Neo4jLabelEnum.SYSTEM]);

      systemNode['properties']['id'] = systemNode['identity'].low;
      const result = {
        id: systemNode['identity'].low,
        labels: systemNode['labels'],
        properties: systemNode['properties'],
      };
      const systemUrl = `${process.env.SYSTEM_URL}/${systemNode.properties.key}`;

      // await this.neo4jService.addParentRelationByIdAndFilters(result['id'], {}, rootNode[0].get('n').identity.low, {});
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootNode[0].get('n').identity.low,
        [Neo4jLabelEnum.SYSTEMS],
        { isDeleted: false },
        result['id'],
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      //CREATED BY relation with CONTACT module / CREATED_BY relation from contact to system relation
      const finalObjectArray = avaiableCreateVirtualPropsGetter(systemsDto, createKafkaTopicArray, virtualProps);
      for (let index = 0; index < finalObjectArray.length; index++) {
        const url =
          (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceKey;
        const contact = await this.httpService.get(url, { authorization });
      }
      await this.virtualNodeHandler.createVirtualNode(
        { id: systemNode.identity.low.toString(), label: systemNode.labels, trId: systemsDto.trId },
        systemUrl,
        finalObjectArray,
        header,
      );

      // CLASSIFIED_BY relation creation
      let newCategoriesArr = [];
      let relationArr = [];
      let _root_idArr = [];
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, systemsDto['category']);

      newCategoriesArr.push(newCategories);
      relationArr.push(RelationName.CLASSIFIED_BY);
      _root_idArr.push({ identifier: systemNode.identity.low, label: systemNode.labels });
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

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
          throw new HttpException(error.response.message, error.response.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  //NEO4J REVISED
  async update(_id: string, systemsDto: any, header, files?: any) {
    const { realm, authorization, language } = header;

    const node = await this.neo4jService.getParentByIdAndFilters(
      +_id,
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false, isActive: true },
      [],
      { isDeleted: false },
      RelationName.PARENT_OF,
      { isDeleted: false },
      1,
    );

    if (!node.length) {
      throw new HttpException(node_not_found({}), 400);
    }

    // if (node['_fields'][0].properties.realm !== realm) {
    //   throw new HttpException({ message: 'You dont have permission' }, 403);
    // }
    ///////////// update classified_by relations for category //////////////////
    const category = systemsDto['category'];
    delete systemsDto['category'];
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
    _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels });

    await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    const systemUrl = `${process.env.SYSTEM_URL}/${node.get('children').properties.key}`;
    const finalObjectArray = await avaiableUpdateVirtualPropsGetter(systemsDto, updateKafkaTopicArray, virtualProps);
    for (let index = 0; index < finalObjectArray.length; index++) {
      const url =
        (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceId;

      await this.httpService.get(url, { authorization });
    }
    await this.virtualNodeHandler.updateVirtualNode(
      { id: _id, label: [Neo4jLabelEnum.SYSTEM], trId: systemsDto.trId },
      systemUrl,
      finalObjectArray,
      header,
    );
    delete systemsDto['createdBy'];

    // delete or update files
    // delete
    if (systemsDto['deleteFiles'] && systemsDto['deleteFiles'].length > 0) {
      for (let deleteFile of systemsDto['deleteFiles']) {
        // await this.deleteFile(deleteFile.url, realm.toLowerCase(), authorization);

        await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
          isDeleted: true,
        });
      }
    }

    // update
    let oldImages = systemsDto['images']
      ? systemsDto['images'].filter((item) => {
          let i = 0;
          systemsDto['deleteFiles'].forEach((element) => {
            if (item.id == element.id) {
              i = 1;
            }
          });
          return i === 1 ? false : true;
        })
      : [];

    let oldDocuments = systemsDto['documents']
      ? systemsDto['documents'].filter((item) => {
          let i = 0;
          systemsDto['deleteFiles'].forEach((element) => {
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
        imageObject['main'] = systemsDto['newImages'][i]['main'];
        imageObject['systemKey'] = node.get('children').properties['key'];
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
        documentObject['type'] = systemsDto['newDocuments'][i]['type'];
        documentObject['systemKey'] = node.get('children').properties['key'];
        let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
        documents.push(createdDocumentNode);
      }
    }

    //upload files ------ end

    delete systemsDto['images'];
    delete systemsDto['documents'];
    delete systemsDto['newImages'];
    delete systemsDto['newDocuments'];
    delete systemsDto['deleteFiles'];

    const updatedNode = await this.neo4jService.updateByIdAndFilter(
      +_id,
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false, isActive: true },
      [],
      systemsDto,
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
  }

  //NEO4j REVISED
  async delete(_id: string, header) {
    try {
      const { realm } = header;

      const node = await this.neo4jService.findByIdAndFilters(+_id, [Neo4jLabelEnum.SYSTEM], { isDeleted: false }, []);

      const parentNode = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false, isActive: true },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (!parentNode || parentNode.length == 0) {
        // hata fırlatılacak (??)
      }

      let deletedNode;
      let deletedVirtualNode;

      const hasChildren = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        1,
      );

      if (hasChildren['length'] == 0) {
        //delete classified_by relations in this database
        let categoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];

        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          node.properties.key,
          node.labels,
          RelationName.CLASSIFIED_BY,
        );

        categoriesArr.push(oldCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push({ identifier: node.identity.low, label: node.labels });
        await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        //////////////////////////////////////////////

        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          [Neo4jLabelEnum.SYSTEM],
          { isDeleted: false },
          [],
          { isDeleted: true, isActive: false },
        );

        const virtualNode = await this.neo4jService.findChildrensByIdAndFilters(
          node.identity.low,
          [Neo4jLabelEnum.SYSTEM],
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.CREATED_BY,
          { isDeleted: false },
          1,
        );

        if (virtualNode && virtualNode.length > 0) {
          deletedVirtualNode = await this.neo4jService.updateByIdAndFilter(
            +virtualNode[0].get('children').identity.low,
            [Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        }

        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: node.identity.low }),
        );
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      return deletedNode;
    } catch (error) {
      const { code, message } = error.response;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_id);
      } else {
        throw new HttpException(message, code);
      }
    }
  }
  //NEO4j REVISED
  async findTypesIncludedBySystem(key: string, header, neo4jQuery: PaginationParams) {
    const systemNode = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false, key: key },
      [Neo4jLabelEnum.VIRTUAL],
    );
    if (!systemNode['length']) {
      throw new HttpException(node_not_found({}), 400);
    }

    // const types = await this.neo4jService.findChildrensAndParentOfChildrenByIdAndFilter(systemNode[0].get('n').identity.low,
    //  {"isDeleted": false}, ['Component'], {"isDeleted": false}, 'SYSTEM_OF', ['Type'], {"isDeleted": false}, 'PARENT_OF',neo4jQuery);

    const types = await this.neo4jService.findChildrensAndParentOfChildrenByIdAndFilter(
      systemNode[0].get('n').identity.low,
      [Neo4jLabelEnum.SYSTEM],
      { isDeleted: false },
      [Neo4jLabelEnum.COMPONENT],
      { isDeleted: false },
      RelationName.SYSTEM_OF,
      [Neo4jLabelEnum.TYPE],
      { isDeleted: false },
      RelationName.PARENT_OF,
      neo4jQuery,
    );

    let id = -1;
    let uniqueTypes = [];
    let totalComponent = +0;
    types.forEach((element) => {
      totalComponent = totalComponent + +element.get('total');
      if (element.get('parentofchildren').identity.low != id) {
        element.get('parentofchildren').properties['leaf'] = false;
        uniqueTypes.push(element.get('parentofchildren').properties);
        id = element.get('parentofchildren').identity.low;
      }
    });
    let resultObject = { totalCount: totalComponent, properties: uniqueTypes };

    return resultObject;
  }

  //Berkay
  async getSystemsExcel(res, body: ExportExcelDtoForSystem, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getSystemsExcel(res, body, header);
    } catch (error) {
      if (error.response?.code == CustomClassificationError.THERE_ARE_NO_SYSTEM_OR_COMPONENT_OR_TYPE_FOR_EXCEL) {
        there_are_no_system_or_component_or_type_for_excel();
      } else {
        default_error();
      }
    }
  }
  //Berkay
  async addSystemWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    const { realm, authorization } = header;
    const trId = this.neo4jExcelService.keyGenerate();

    try {
      let data = [];
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(9);
        firstSheet.eachRow({ includeEmpty: false }, function (row) {
          data.push(row.values);
        });
      });

      for (let i = 1; i < data.length; i++) {
        let cypher = `MATCH (sys:Systems {realm:"${realm}"})-[:PARENT_OF {isDeleted:false}]->(s:System {name:"${data[i][1]}",isDeleted:false})-[:SYSTEM_OF {isDeleted:false}]->(c:Component {name:"${data[i][7]}",isDeleted:false}) return COUNT(c)`;
        let countComponent = await this.neo4jService.read(cypher);

        if (countComponent.records[0]['_fields'][0] == 0) {
          let [code, ...rest] = data[i][6].split(new RegExp(/:\s{1}/g));

          let { createdCypher, createdRelationCypher } = await this.neo4jExcelService.createCypherForClassification(
            realm,
            'OmniClass21',
            code,
            's',
            'cc',
            'c',
            'CLASSIFIED_BY',
          );

          let email = await this.neo4jExcelService.getValueFromRichText([data[i][4]]);

          let config = {
            headers: {
              'content-type': 'application/json',
              Authorization: authorization,
              realm,
            },
          };

          let retrieveAllProps = await Promise.all(
            [`${process.env.CONTACT_URL_FOR_DATA}/${email[0]}`].map((endpoint) => axios.get(endpoint, config)),
          ).then(axios.spread((...allData) => allData.map((v) => v.data)));

          let emailData = await this.neo4jExcelService.getSystemRelationFromDb(
            realm,
            data[i],
            retrieveAllProps,
            process.env.CONTACT_URL,
          );
          await this.neo4jExcelService.createSystem(
            realm,
            data[i],
            createdCypher,
            createdRelationCypher,
            emailData,
            trId,
          );

          if (emailData.length != 0) {
            let readCypher2 = `MATCH (sys: Systems {realm:"${realm}"})-[:PARENT_OF* {isDeleted:false}]->(s: System {name:"${data[i][1]}",isDeleted:false}) return s`;
            let returnData2 = await this.neo4jService.read(readCypher2);
            let systemId = returnData2.records[0]['_fields'][0].identity.low;
            let systemLabel = returnData2.records[0]['_fields'][0].labels;

            const systemUrl = `${process.env.SYSTEM_URL}/${systemId}`;

            const systemKafkaObject: CreateKafkaObject = {
              parentId: retrieveAllProps[0].id,
              parentLabel: [Neo4jLabelEnum.CONTACT],
              referenceId: systemId,
              referenceLabel: systemLabel,
              url: systemUrl,
              relationName: RelationName.CREATED_BY,
              virtualNodeLabels: [Neo4jLabelEnum.SYSTEM, Neo4jLabelEnum.VIRTUAL],
              virtualPropertyFieldForTargetDatabase: '',
              name: '',
              trId,
            };
            await this.kafkaService.producerSendMessage('createContactRelation', JSON.stringify(systemKafkaObject));
          }
        } else {
          throw new HttpException(component_already_exists_inside_a_system_object(data[i][7]), 404);
        }
      }
    } catch (error) {
      await this.kafkaService.producerSendMessage(
        'deleteNodesWithTransactionId',
        JSON.stringify({ transactionId: trId }),
      );

      if (error.response?.code == CustomClassificationError.COMPONENT_ALREADY_EXIST_INSIDE_A_SYSTEM) {
        component_already_exists_inside_a_system(error.response.name);
      } else {
        console.log(error);
      }
    }
  }

  async createNew(data: NewSystem, header: MainHeaderInterfaceWithToken, files?: any) {
    const { parentId, systemsDto } = data;
    const { realm, authorization } = header;

    try {
      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SYSTEMS], {
        isDeleted: false,
        realm,
      });

      const recievedNode = await this.neo4jService.findByIdAndFilters(+parentId, [], { isDeleted: false }, []);

      const uniqnessCheck = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SYSTEMS],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false, name: systemsDto.name },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (uniqnessCheck.length) {
        throw new HttpException('name must be uniq', 400);
      }

      if (rootNode[0].get('n').identity.low !== recievedNode.identity.low) {
        const virtualNodeCreator = new VirtualNodeCreator(this.neo4jService);
        const system = new System();
        const systemObject = assignDtoPropToEntity(system, systemsDto);
        delete systemObject['createdBy'];
        delete systemObject['category'];

        delete systemObject['images'];
        delete systemObject['documents'];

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
          imagesFormdata.append('folderName', systemObject['key'] + '/images');

          const resImages = await this.uploadFiles(imagesFormdata, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new FileObjectNode('Image');
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = data['images'][i]['main'];
            imageObject['systemKey'] = systemObject['key'];
            let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
            images.push(createdImageNode);
          }

          // documents
          documentsFormdata.append('realmName', realm.toLowerCase());
          documentsFormdata.append('folderName', systemObject['key'] + '/documents');

          const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

          for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
            let documentObject = new FileObjectNode('Document');
            documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
            documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
            documentObject['type'] = data['documents'][i]['type'];
            documentObject['systemKey'] = systemObject['key'];
            let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
            documents.push(createdDocumentNode);
          }
        }

        //upload files ------ end

        const systemNode = await this.neo4jService.createNode(systemObject, [Neo4jLabelEnum.SYSTEM]);

        systemNode['properties']['id'] = systemNode['identity'].low;
        const result = {
          id: systemNode['identity'].low,
          labels: systemNode['labels'],
          properties: systemNode['properties'],
        };
        const systemUrl = `${process.env.SYSTEM_URL}/${systemNode.properties.key}`;

        // await this.neo4jService.addParentRelationByIdAndFilters(result['id'], {}, rootNode[0].get('n').identity.low, {});
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          recievedNode.identity.low,
          [Neo4jLabelEnum.SYSTEM],
          { isDeleted: false },
          result['id'],
          [Neo4jLabelEnum.SYSTEM],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        const finalObjectArray = avaiableCreateVirtualPropsGetter(systemsDto, createKafkaTopicArray, virtualProps);
        for (let index = 0; index < finalObjectArray.length; index++) {
          const url =
            (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceId;
          const contact = await this.httpService.get(url, { authorization });
        }
        await this.virtualNodeHandler.createVirtualNode(
          { id: systemNode.identity.low.toString(), label: systemNode.labels, trId: data.trId },
          systemUrl,
          finalObjectArray,
          header,
        );

        ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
        if (files && files.length > 0) {
          // images
          for (let image of images) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              systemNode.identity.low,
              systemNode.labels,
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
              systemNode.identity.low,
              systemNode.labels,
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

        // CLASSIFIED_BY relation creation
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, systemsDto['category']);

        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push({ identifier: systemNode.identity.low, label: systemNode.labels });
        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

        return result;
      } else {
        const virtualNodeCreator = new VirtualNodeCreator(this.neo4jService);
        const system = new System();
        const systemObject = assignDtoPropToEntity(system, systemsDto);

        delete systemObject['createdBy'];
        delete systemObject['category'];

        delete systemObject['images'];
        delete systemObject['documents'];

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
          imagesFormdata.append('folderName', systemObject['key'] + '/images');

          const resImages = await this.uploadFiles(imagesFormdata, authorization);

          for (let i = 0; i < resImages.uploadedFiles.length; i++) {
            let imageObject = new FileObjectNode('Image');
            imageObject['name'] = resImages.uploadedFiles[i]['name'];
            imageObject['url'] = resImages.uploadedFiles[i]['url'];
            imageObject['main'] = data['images'][i]['main'];
            imageObject['systemKey'] = systemObject['key'];
            let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
            images.push(createdImageNode);
          }

          // documents
          documentsFormdata.append('realmName', realm.toLowerCase());
          documentsFormdata.append('folderName', systemObject['key'] + '/documents');

          const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

          for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
            let documentObject = new FileObjectNode('Document');
            documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
            documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
            documentObject['type'] = data['documents'][i]['type'];
            documentObject['systemKey'] = systemObject['key'];
            let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
            documents.push(createdDocumentNode);
          }
        }

        //upload files ------ end

        const systemNode = await this.neo4jService.createNode(systemObject, [Neo4jLabelEnum.SYSTEM]);

        systemNode['properties']['id'] = systemNode['identity'].low;
        const result = {
          id: systemNode['identity'].low,
          labels: systemNode['labels'],
          properties: systemNode['properties'],
        };
        const systemUrl = `${process.env.SYSTEM_URL}/${systemNode.properties.key}`;

        // await this.neo4jService.addParentRelationByIdAndFilters(result['id'], {}, rootNode[0].get('n').identity.low, {});
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          rootNode[0].get('n').identity.low,
          [Neo4jLabelEnum.SYSTEMS],
          { isDeleted: false },
          result['id'],
          [Neo4jLabelEnum.SYSTEM],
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
              systemNode.identity.low,
              systemNode.labels,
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
              systemNode.identity.low,
              systemNode.labels,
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

        //CREATED BY relation with CONTACT module / CREATED_BY relation from contact to system relation
        const finalObjectArray = avaiableCreateVirtualPropsGetter(systemsDto, createKafkaTopicArray, virtualProps);
        for (let index = 0; index < finalObjectArray.length; index++) {
          const url =
            (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceId;
          const contact = await this.httpService.get(url, { authorization });
        }
        await this.virtualNodeHandler.createVirtualNode(
          { id: systemNode.identity.low.toString(), label: systemNode.labels, trId: data.trId },
          systemUrl,
          finalObjectArray,
          header,
        );

        // CLASSIFIED_BY relation creation
        let newCategoriesArr = [];
        let relationArr = [];
        let _root_idArr = [];
        const newCategories = await this.nodeRelationHandler.getNewCategories(realm, systemsDto['category']);

        newCategoriesArr.push(newCategories);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push({ identifier: systemNode.identity.low, label: systemNode.labels });
        await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

        return result;
      }
    } catch (error) {
      console.log(error);
    }
  }

  async multipleGet(data: SystemGetDto, header) {
    try {
      const { systemGetArray } = data;
      const { language, realm } = header;
      const systemArray = [];
      for (let index = 0; index < systemGetArray.length; index++) {
        const structure = await this.findOneNodeById(systemGetArray[index].id, header);

        systemArray.push(structure);
      }
      return systemArray;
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
