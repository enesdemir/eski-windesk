import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateClassificationDto } from '../dto/create-classification.dto';
import { UpdateClassificationDto } from '../dto/update-classification.dto';
import { Classification } from '../entities/classification.entity';
import { FacilityStructureNotFountException } from 'src/common/notFoundExceptions/not.found.exception';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { Neo4jService, CustomNeo4jError } from '@signumtte/sgnm-neo4j/dist';
import { classificationInterface } from 'src/common/interface/classification.interface';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { WrongClassificationParentExceptions } from 'src/common/badRequestExceptions/bad.request.exception';
import { CustomIfmCommonError } from 'src/common/const/custom-ifmcommon.error.enum';
import { has_children_error, not_unique, wrong_parent_error } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import {
  classification_already_exist,
  classification_already_exist_object,
  classification_import_error,
  classification_import_error_object,
} from 'src/common/const/custom.classification.error';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
const exceljs = require('exceljs');
const { v4: uuidv4 } = require('uuid');

@Injectable()
export class ClassificationRepository implements classificationInterface<Classification> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly lazyLoadingDealer: LazyLoadingRepository,
    private readonly httpService: HttpRequestHandler,
  ) {}

  async findOneByRealm(realm: string, language: string) {
    // //let node = await this.neo4jService.findByRealmWithTreeStructure(label, realm);
    // let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
    //   ['FacilityStructure'],{"realm":realm, "isDeleted":false},[],{"isDeleted":false, "canDisplay":true}
    // )
    // if (!node) {
    //   throw new ClassificationNotFountException(realm);
    // }
    // node = await this.neo4jService.changeObjectChildOfPropToChildren(node);
    // return node;
  }

  //REVISED FOR NEW NEO4J
  async create(createClassificationDto: CreateClassificationDto, realm: string, language: string) {
    try {
      function assignDtoPropToEntity(entity, dto) {
        Object.keys(dto).forEach((element) => {
          if (element != 'parentId' && element != 'parentKey') {
            entity[element] = dto[element];
          }
        });
        entity['language'] = language;
        return entity;
      }
      const classification = new Classification();
      const root = await this.neo4jService.findByIdAndFilters(Number(createClassificationDto['parentId']),
        [],
        {
          isDeleted: false
        },)

      const newSortID = await this.newOrderNumber(root, realm, language);
      createClassificationDto.sortID = newSortID;
      const classificationObject = assignDtoPropToEntity(classification, createClassificationDto);
      let value;

      if (root['labels'][0] === Neo4jLabelEnum.CLASSIFICATION && root['properties'].realm == realm) {
        const mainNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, realm },
          [],
          { isDeleted: false, language },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        //Uniqness control between  main nodes name
        mainNodes.forEach((item) => {
          if (item.get('children').properties.name == classificationObject.name) {
            throw new HttpException(not_unique({ val: classificationObject.name }), 400);
          }
        });

        const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, realm },
          [],
          { isDeleted: false, code: classificationObject.code, language },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );

        //Code uniqness control
        if (sameCode[0] && sameCode[0].get('children').properties.code == classificationObject.code) {
          throw new HttpException(not_unique({ val: classificationObject.code }), 400);
        }

        value = await this.neo4jService.createNode(classificationObject, classificationObject['labels']);
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          Number(createClassificationDto['parentId']),
          [],
          { isDeleted: false },
          value['identity'].low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      } else {
        const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CLASSIFICATION],
          { isDeleted: false, realm },
          [],
          { isDeleted: false, code: classificationObject.code, language },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );

        //Code uniqness control
        if (sameCode[0] && sameCode[0].get('children').properties.code == classificationObject.code) {
          throw new HttpException(not_unique({ val: classificationObject.code }), 400);
        }

        const label = classificationObject['labels'][0].split('_')[0];

        value = await this.neo4jService.createNode(classificationObject, [label]);
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          Number(createClassificationDto['parentId']),
          [],
          { isDeleted: false },
          value['identity'].low,
          [],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }

      value['properties']['id'] = value['identity'].low;
      const result = { id: value['identity'].low, labels: value['labels'], properties: value['properties'] };

      return result;
    } catch (error) {
      if (error.response?.code == CustomTreeError.HAS_CHILDREN) {
        throw new HttpException({ key: I18NEnums.NODE_HAS_CHILD, args: { name: realm } }, HttpStatus.BAD_REQUEST);
      } else if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
        throw new HttpException(
          { key: I18NEnums.NOT_UNIQUE, args: { val: error.response?.params.val } },
          HttpStatus.BAD_REQUEST,
        );
      } else {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: realm } }, HttpStatus.BAD_REQUEST);
      }
    }
  }

  //REVISED FOR NEW NEO4J
  async update(
    _id: string,
    label: string[],
    updateClassificationto: UpdateClassificationDto,
    realm: string,
    language: string,
  ) {
    try {
      const updateClassificationDtoWithoutLabelsAndParentId = {};

      Object.keys(updateClassificationto).forEach((element) => {
        if (element != 'labels' && element != 'parentId') {
          updateClassificationDtoWithoutLabelsAndParentId[element] = updateClassificationto[element];
        }
      });
      // eğer label lar güncellenecekse

      // let labelsWithoutSpace = [];
      // updateClassificationto.labels.forEach((label)=> {
      //    let lbs = label.split(' ');
      //    let finalLabel = "";
      //    lbs.forEach((lb)=> {
      //       finalLabel = finalLabel + lb;
      //    });
      //    labelsWithoutSpace.push(finalLabel);
      // });
      // updateClassificationto.labels = labelsWithoutSpace;

      const parentNode = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (parentNode) {
        if (
          parentNode.get('parent').labels.includes(Neo4jLabelEnum.CLASSIFICATION) &&
          parentNode.get('parent')['properties'].realm == realm
        ) {
          const mainNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, realm },
            [],
            { isDeleted: false, language },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );
          //Uniqness control between  main nodes name
          mainNodes.forEach((item) => {
            if (
              item.get('children').properties.name == updateClassificationDtoWithoutLabelsAndParentId['name'] &&
              item.get('children').properties.code != updateClassificationDtoWithoutLabelsAndParentId['code']
            ) {
              throw new HttpException(
                not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['name'] }),
                400,
              );
            }
          });

          const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, realm },
            [],
            { isDeleted: false, code: updateClassificationDtoWithoutLabelsAndParentId['code'], language },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          //Code uniqness control
          if (sameCode.length) {
            sameCode.forEach((item) => {
              if (
                item.get('children').identity.low != +_id &&
                item.get('children').properties.code == updateClassificationDtoWithoutLabelsAndParentId['code']
              ) {
                throw new HttpException(
                  not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['code'] }),
                  400,
                );
              }
            });
          }
        } else {
          const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, realm },
            [],
            { isDeleted: false, code: updateClassificationDtoWithoutLabelsAndParentId['code'], language },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          //Code uniqness control
          if (sameCode.length) {
            sameCode.forEach((item) => {
              if (
                item.get('children').identity.low != +_id &&
                item.get('children').properties.code == updateClassificationDtoWithoutLabelsAndParentId['code']
              ) {
                throw new HttpException(
                  not_unique({ val: updateClassificationDtoWithoutLabelsAndParentId['code'] }),
                  400,
                );
              }
            });
          }
        }
      } else {
      }

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        Number(_id),
        label,
        { isDeleted: false },
        //updateClassificationto.labels,
        [],
        updateClassificationDtoWithoutLabelsAndParentId,
      );
      const result = {
        id: updatedNode['identity'].low,
        labels: updatedNode['labels'],
        properties: updatedNode['properties'],
      };

      return result;
    } catch (error) {
      if (error.response?.code == CustomTreeError.HAS_CHILDREN) {
        throw new HttpException({ key: I18NEnums.NODE_HAS_CHILD, args: { name: realm } }, HttpStatus.BAD_REQUEST);
      } else if (error.response?.code == CustomTreeError.NOT_UNIQUE) {
        throw new HttpException(
          { key: I18NEnums.NOT_UNIQUE, args: { val: error.response?.params.val } },
          HttpStatus.BAD_REQUEST,
        );
      } else {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: realm } }, HttpStatus.BAD_REQUEST);
      }
    }
  }

  //REVISED FOR NEW NEO4J
  async delete(_id: string, label: string[], realm: string, language: string) {
    try {
      const children = await this.neo4jService.findChildrensByIdAndFilters(
        Number(_id),
        Array.isArray(label) ? label : [label],
        {},
        [],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        1,
      );

      if (children && children.length == 0) {
        let deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          Array.isArray(label) ? label : [label],
          { isDeleted: false, canDelete: true },
          [],
          {
            isDeleted: true,
          },
        );
      } else {
        throw new HttpException(has_children_error(_id), 400);
      }
    } catch (error) {
      if (error.response?.code == CustomTreeError.HAS_CHILDREN) {
        throw new HttpException({ key: I18NEnums.NODE_HAS_CHILD, args: { name: _id } }, HttpStatus.BAD_REQUEST);
      } else {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: _id } }, HttpStatus.BAD_REQUEST);
      }
    }
  }
  //REVISED FOR NEW NEO4J
  async changeNodeBranch(
    _id: string,
    target_parent_id: string,
    label: string[],
    labelTarget: string[],
    realm: string,
    language: string,
  ) {
    try {
      const new_parent = await this.neo4jService.findByIdAndFilters(
        +target_parent_id,
        labelTarget,
        { isDeleted: false },
        [],
      );
      const node = await this.neo4jService.findByIdAndFilters(+_id, label, { isDeleted: false }, []);
      if (new_parent['labels'] && new_parent['labels'].includes('Classification')) {
        throw new HttpException(
          wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
          400,
        );
      }
      const nodeChilds = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        label,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      const parent_of_new_parent = await this.neo4jService.getParentByIdAndFilters(
        new_parent['identity'].low,
        labelTarget,
        { isDeleted: false },
        [],
        {},
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (parent_of_new_parent && parent_of_new_parent['_fields'][0]['identity'].low == _id) {
        throw new HttpException(
          wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
          400,
        );
      }
      for (let i = 0; i < nodeChilds['length']; i++) {
        if (
          parent_of_new_parent &&
          parent_of_new_parent['_fields'][0]['identity'].low == nodeChilds[i]['_fields'][1]['identity'].low
        ) {
          throw new HttpException(
            wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
            400,
          );
        }
      }

      if (new_parent['labels'] && new_parent['labels'][0] == 'Classification') {
        if (node['labels'] && node['labels'].length == 0) {
          throw new HttpException(
            wrong_parent_error({ node1: node['properties'].name, node2: new_parent['properties'].name }),
            400,
          );
        }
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
      if (old_parent != undefined) {
        await this.neo4jService.deleteRelationByIdAndRelationNameWithFilters(
          old_parent['_fields'][0]['identity'].low,
          [],
          {},
          +_id,
          [],
          {},
          'PARENT_OF',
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
        'PARENT_OF',
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
      //   +target_parent_id,
      //   { isDeleted: false, isActive: true },
      //   +_id,
      //   { isDeleted: false },
      //   'PARENT_OF',
      //   RelationDirection.RIGHT,
      // );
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
  async findOneNodeByKey(key: string, label: string[], realm: string, language: string) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, { isDeleted: false, key: key }, ['Virtual']);

      const result = {
        id: node[0]['_fields'][0]['identity'].low,
        labels: node[0]['_fields'][0]['labels'],
        properties: node[0]['_fields'][0]['properties'],
      };
      return result;
    } catch (error) {
      if (error.response?.code == 5001) {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: key } }, HttpStatus.NOT_FOUND);
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async findOneNodeById(id: string, label: string[], realm: string, language: string) {
    try {
      const node = await this.neo4jService.findByIdAndFilters(+id, label, { isDeleted: false }, [
        Neo4jLabelEnum.VIRTUAL,
      ]);
      const result = {
        id: node['identity'].low,
        labels: node['labels'],
        properties: node['properties'],
      };
      return result;
    } catch (error) {
      if (error.response?.code == 5001) {
        throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: { name: id } }, HttpStatus.NOT_FOUND);
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  //REVISED FOR NEW NEO4J
  async getClassificationByIsActiveStatus(realm: string, language: string) {
    const root_node = await this.neo4jService.findByLabelAndFilters(
      ['Classification'],
      { isDeleted: false, realm: realm },
      [],
    );
    const root_id = root_node[0]['_fields'][0]['identity'].low;
    const _id = root_node[0]['_fields'][0]['identity'];
    const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      root_id,
      [],
      { isDeleted: false },
      [],
      { isDeleted: false, isActive: true },
      'PARENT_OF',
      { isDeleted: false },
      1,
    );
    // const firstNodes = await this.neo4jService.findChildrensByIdOneLevel(
    //   root_id,
    //   { isDeleted: false },
    //   [],
    //   { isDeleted: false, isActive: true },
    //   'PARENT_OF',
    // );

    let lbls = firstNodes.map((item) => {
      if (item['_fields'][1]['labels'][0] && item['_fields'][1]['labels'][0].endsWith('_' + language)) {
        return item['_fields'][1]['labels'][0];
      }
    });
    lbls = lbls.filter((item) => {
      if (item != undefined) {
        return item;
      }
    });
    let labels = [...new Set(lbls)];
    let root = { root: { parent_of: [], root_id, _id, ...root_node[0]['_fields'][0].properties } };
    for (let i = 0; i < labels.length; i++) {
      let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
        [labels[i].toString()],
        { realm: realm, isDeleted: false },
        [],
        { isDeleted: false, isActive: true },
      );
      if (node['root']['properties'] != null) {
        node['root']['properties']['_id'] = node['root']['identity'];
        root.root.parent_of.push(node['root']['properties']);
      } else {
        root.root.parent_of.push(node['root']);
      }
    }
    root = await this.neo4jService.changeObjectChildOfPropToChildren(root);
    return root;
  }
  //REVISED FOR NEW NEO4J
  async setIsActiveTrueOfClassificationAndItsChild(id: string, realm: string, language: string) {
    await this.neo4jService.updateByIdAndFilter(Number(id), [], { isDeleted: false }, [], { isActive: true });

    const children = await this.neo4jService.findChildrensByIdAndFilters(
      Number(id),
      [],
      { isDeleted: false },
      [],
      { isDeleted: false },
      'PARENT_OF',
      { isDeleted: false },
      1,
    );
    // const children = await this.neo4jService.findChildrensByIdOneLevel(
    //   Number(id),
    //   { isDeleted: false },
    //   [],
    //   { isDeleted: false },
    //   'PARENT_OF',
    // );
    if (children && children.length > 0) {
      await this.neo4jService.updateNodeChildrensByIdAndFilter(
        Number(id),
        [],
        { isDeleted: false },
        [],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        '',
        [],
        { isActive: true },
      );
      // await this.neo4jService.updateNodeChildrensByIdAndFilter(
      //   Number(id),
      //   { isDeleted: false },
      //   [],
      //   { isDeleted: false },
      //   'PARENT_OF',
      //   [],
      //   { isActive: true },
      // );
    }
  }

  //REVISED FOR NEW NEO4J
  async setIsActiveFalseOfClassificationAndItsChild(id: string, realm: string, language: string) {
    await this.neo4jService.updateByIdAndFilter(Number(id), [''], { isDeleted: false }, [], { isActive: false });

    const children = await this.neo4jService.findChildrensByIdAndFilters(
      Number(id),
      [],
      { isDeleted: false },
      [],
      { isDeleted: false },
      'PARENT_OF',
      { isDeleted: false },
      1,
    );

    // const children = await this.neo4jService.findChildrensByIdOneLevel(
    //   Number(id),
    //   { isDeleted: false },
    //   [],
    //   { isDeleted: false },
    //   'PARENT_OF',
    // );
    if (children && children.length > 0) {
      await this.neo4jService.updateNodeChildrensByIdAndFilter(
        Number(id),
        [],
        { isDeleted: false },
        [],
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        '',
        [],
        { isActive: false },
      );
    }
  }

  //REVISED FOR NEW NEO4J
  async getClassificationsByLanguage(realm: string, language: string) {
    const root_node = await this.neo4jService.findByLabelAndFilters(
      ['Classification'],
      { isDeleted: false, realm: realm },
      [],
    );
    const root_id = root_node[0]['_fields'][0]['identity'].low;
    const _id = root_node[0]['_fields'][0]['identity'];

    const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      root_id,
      [],
      { isDeleted: false },
      [],
      { isDeleted: false },
      'PARENT_OF',
      { isDeleted: false },
      1,
    );

    // const firstNodes = await this.neo4jService.findChildrensByIdOneLevel(
    //   root_id,
    //   { isDeleted: false },
    //   [],
    //   { isDeleted: false },
    //   'PARENT_OF',
    // );

    let lbls = firstNodes.map((item) => {
      if (item['_fields'][1]['labels'][0] && item['_fields'][1]['labels'][0].endsWith('_' + language)) {
        return item['_fields'][1]['labels'][0];
      }
    });
    lbls = lbls.filter((item) => {
      if (item != undefined) {
        return item;
      }
    });
    let labels = [...new Set(lbls)];
    let root = { root: { parent_of: [], root_id, _id, ...root_node[0]['_fields'][0].properties } };
    for (let i = 0; i < labels.length; i++) {
      let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
        [labels[i].toString()],
        { realm: realm, isDeleted: false },
        [],
        { isDeleted: false },
      );
      if (node['root']['properties'] != null) {
        node['root']['properties']['_id'] = node['root']['identity'];
        root.root.parent_of.push(node['root']['properties']);
      } else {
        root.root.parent_of.push(node['root']);
      }
    }
    root = await this.neo4jService.changeObjectChildOfPropToChildren(root);
    return root;
  }

  async findChildrenByFacilityTypeNode(language: string, realm: string, typename: string) {
    return null;
  }

  //REVISED FOR NEW NEO4J
  async getAClassificationByRealmAndLabelNameAndLanguage(realm: string, label: string[], language: string) {
    const root_node = await this.neo4jService.findByLabelAndFilters(
      ['Classification'],
      { isDeleted: false, realm: realm },
      [],
    );
    let root = { root: { parent_of: [], ...root_node[0]['_fields'][0].properties } };
    let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
      [label[0] + '_' + language],
      { realm: realm, isDeleted: false, isActive: true },
      [],
      { isDeleted: false, isActive: true },
    );
    root.root.parent_of.push(node['root']);
    root = await this.neo4jService.changeObjectChildOfPropToChildren(root);
    return root;
  }

  //REVISED FOR NEW NEO4J
  async addAClassificationFromExcel(file: Express.Multer.File, realm: string, language: string) {
    try {
      let data;

      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet.getColumn(1).values.filter((e) => e != null);
      });
      let label = await data[0].replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });
      if (checkClassification.length == 0) {
        let params = {
          isRoot: true,
          isActive: true,
          name: label,
          isDeleted: false,
          key: generateUuid(),
          canDelete: true,
          realm: realm,
          canDisplay: true,
          language: language,
        };
        let labels = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, labels);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );
        // let parent = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
        //   ['Root'],
        //   { isDeleted: false, realm: realm },
        //   ['Classification'],
        //   { isDeleted: false, realm: realm },
        //   'PARENT_OF',
        //   RelationDirection.RIGHT,
        // );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
        // await this.neo4jService.addRelationByIdAndRelationNameWithoutFilters(
        //   parent[0]['_fields'][1]['identity'].low,
        //   node['identity'].low,
        //   'PARENT_OF',
        //   RelationDirection.RIGHT,
        // );

        for (let i = 1; i < data.length; i++) {
          let params = {
            name: data[i],
            key: generateUuid(),
            isActive: true,
            isDeleted: false,
            canDelete: true,
            canDisplay: true,
            language: language,
            code: data[0] + i,
          };
          let labels = [data[0]];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [data[0] + '_' + language],
            { isDeleted: false },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            {},
            node['identity'].low,
            [''],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          // await this.neo4jService.addRelationByIdAndRelationNameWithoutFilters(
          //   parent[0]['_fields'][0]['identity'].low,
          //   node['identity'].low,
          //   'PARENT_OF',
          //   RelationDirection.RIGHT,
          // );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }

  //REVISED FOR NEW NEO4J
  async addAClassificationWithCodeFromExcel(file: Express.Multer.File, realm: string, language: string) {
    try {
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      let label = await columnName.replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });

      if (checkClassification.length == 0) {
        let classificationArray = [];

        for (let i = 0; i < data.length; i++) {
          const [first, ...rest] = data[i].split(new RegExp(/:/g));
          let arr = [first, rest.join(': ')];

          classificationArray.push(arr);
        }

        for (let i = 0; i < classificationArray.length; i++) {
          classificationArray[i][0] = classificationArray[i][0].replace(/ /g, '-');
        }
        let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

        classificationArray.sort(collator.compare[0]);
        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < classificationArray.length; q++) {
          let parentcode = '';
          var z = 0;
          codearray = await classificationArray[q][0].split('-');
          for (let j = 0; j < codearray.length; j++) {
            if (codearray[j] == '00') {
              z = z + 1;
            }
          }
          if (z == 0) {
            for (let i = 0; i < codearray.length - 1; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (codearray.length == 4) {
              parentcode = parentcode + '-' + '00';
            }
          } else {
            if (z == 1) {
              for (let i = 0; i < codearray.length - 2; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              parentcode = parentcode + '-' + '00-00';
            } else if (z == 2) {
              for (let i = 0; i < codearray.length - 3; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              parentcode = parentcode + '-' + '00-00-00';
            } else if (z == 3) {
              for (let i = 0; i < codearray.length - 4; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00';
              }
            } else if (z == 4) {
              for (let i = 0; i < codearray.length - 5; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00-00';
              }
            } else if (z == 5) {
              for (let i = 0; i < codearray.length - 6; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00-00-00';
              }
            } else if (z == 6) {
              for (let i = 0; i < codearray.length - 7; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '00-00-00-00-00-00-00';
              } else {
                parentcode = parentcode + '-' + '00-00-00-00-00-00-00';
              }
            }
          }
          var codestr = '';
          for (let t = 0; t < codearray.length; t++) {
            if (codestr == '') {
              codestr = codearray[t];
            } else {
              codestr = codestr + '-' + codearray[t];
            }
          }
          let dto = {
            code: codestr,
            parentCode: parentcode.length < codestr.length ? parentcode + '-00' : parentcode,
            name: classificationArray[q][1],
            key: generateUuid(),
            isDeleted: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }
        ///// the process start here

        let params = {
          code: newClassification[0].parentCode,
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );
        // let parent = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
        //   ['Root'],
        //   { isDeleted: false, realm: realm },
        //   ['Classification'],
        //   { isDeleted: false, realm: realm },
        //   'PARENT_OF',
        //   RelationDirection.RIGHT,
        // );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
        // await this.neo4jService.addRelationByIdAndRelationNameWithoutFilters(
        //   parent[0]['_fields'][1]['identity'].low,
        //   node['identity'].low,
        //   'PARENT_OF',
        //   RelationDirection.RIGHT,
        // );
        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            parentCode: newClassification[i].parentCode,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            key: generateUuid(),
            canDisplay: newClassification[i].canDisplay,
            language: language,
          };

          const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, realm },
            [],
            { isDeleted: false, code: newClassification[i].code, language },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          //Code uniqness control
          if (sameCode[0] && sameCode[0].get('children').properties.code == newClassification[i].code) {
            throw new HttpException(not_unique({ val: newClassification[i].code }), 400);
          }

          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: newClassification[i].parentCode, language: language },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            {},
            node['identity'].low,
            [''],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          // await this.neo4jService.addRelationByIdAndRelationNameWithoutFilters(
          //   parent[0]['_fields'][0]['identity'].low,
          //   node['identity'].low,
          //   'PARENT_OF',
          //   RelationDirection.RIGHT,
          // );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }

  async addAClassificationWithThreeDigitCodeFromExcel(file: Express.Multer.File, header: any) {
    try {
      const { realm, language } = header;
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      let label = await columnName.replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });

      if (checkClassification.length == 0) {
        let classificationArray = [];

        for (let i = 0; i < data.length; i++) {
          const [first, ...rest] = data[i].split(new RegExp(/:/g));
          let arr = [first, rest.join(': ')];

          classificationArray.push(arr);
        }

        for (let i = 0; i < classificationArray.length; i++) {
          classificationArray[i][0] = classificationArray[i][0].replace(/ /g, '-');
        }
        let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

        classificationArray.sort(collator.compare[0]);
        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < classificationArray.length; q++) {
          let parentcode = '';
          var z = 0;
          codearray = await classificationArray[q][0].split('-');
          for (let j = 0; j < codearray.length; j++) {
            if (codearray[j] == '000') {
              z = z + 1;
            }
          }
          if (z == 0) {
            for (let i = 0; i < codearray.length - 1; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (codearray.length == 4) {
              parentcode = parentcode + '-' + '000';
            }
          } else {
            if (z == 1) {
              for (let i = 0; i < codearray.length - 2; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              parentcode = parentcode + '-' + '000-000';
            } else if (z == 2) {
              for (let i = 0; i < codearray.length - 3; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              parentcode = parentcode + '-' + '000-000-000';
            } else if (z == 3) {
              for (let i = 0; i < codearray.length - 4; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000';
              }
            } else if (z == 4) {
              for (let i = 0; i < codearray.length - 5; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000';
              }
            } else if (z == 5) {
              for (let i = 0; i < codearray.length - 6; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000-000';
              }
            } else if (z == 6) {
              for (let i = 0; i < codearray.length - 7; i++) {
                if (parentcode == '') {
                  parentcode = codearray[i];
                } else {
                  parentcode = parentcode + '-' + codearray[i];
                }
              }
              if (parentcode == '') {
                parentcode = '000-000-000-000-000-000-000';
              } else {
                parentcode = parentcode + '-' + '000-000-000-000-000-000-000';
              }
            }
          }
          var codestr = '';
          for (let t = 0; t < codearray.length; t++) {
            if (codestr == '') {
              codestr = codearray[t];
            } else {
              codestr = codestr + '-' + codearray[t];
            }
          }
          let dto = {
            code: codestr,
            parentCode: parentcode.length < codestr.length ? parentcode + '-000' : parentcode,
            name: classificationArray[q][1],
            key: generateUuid(),
            isDeleted: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }
        ///// the process start here

        let params = {
          code: newClassification[0].parentCode,
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [],
          {},
          node['identity'].low,
          [],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            parentCode: newClassification[i].parentCode,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            key: generateUuid(),
            canDisplay: newClassification[i].canDisplay,
            language: language,
          };

          const sameCode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CLASSIFICATION],
            { isDeleted: false, realm },
            [],
            { isDeleted: false, code: newClassification[i].code, language },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          //Code uniqness control
          if (sameCode[0] && sameCode[0].get('children').properties.code == newClassification[i].code) {
            throw new HttpException(not_unique({ val: newClassification[i].code }), 400);
          }

          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: newClassification[i].parentCode, language: language },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            {},
            node['identity'].low,
            [''],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }

  async getNodeByClassificationLanguageRealmAndCode(
    classificationName: string,
    language: string,
    realm: string,
    code: string,
  ) {
    // const cypher = `match (n:${classificationName}_${language} {realm:"${realm}"})-[:PARENT_OF*]->(m {code:"${code}"}) return m`;
    // let data = await this.neo4jService.read(cypher);
    // return data.records[0]['_fields'][0].properties;
    const parentLabel = classificationName + '_' + language;
    const data = await this.neo4jService.findChildrensByLabelsAndFilters(
      [parentLabel],
      { isDeleted: false, realm },
      [],
      { isDeleted: false, language, code },
      RelationName.PARENT_OF,
      { isDeleted: false },
      '',
    );
    return data?.[0]?.get('children')?.properties;
  }

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  async getNodeByLanguageRealmAndCode(language: string, realm: string, code: string): any {
    let node = await this.neo4jService.findByLabelAndFilters([], {
      isDeleted: false,
      code,
      language,
    });
    if (node.length && node.length > 1) {
      node = [node[1]];
    }
    return node;
  }

  async checkExcelFile(file: Express.Multer.File) {
    try {
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();
      for (let i = 1; i < data.length; i++) {
        if (!data[i].match(/([0-9-]{1,})([:])([a-zA-Z\s\(\)İĞÜŞÖÇığüşöç:]*)/)) {
          throw new HttpException(classification_import_error_object(), 400);
        }
      }

      return { statusCode: 200 };
    } catch (error) {
      if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }
  //REVISED FOR NEW NEO4J
  async findOneFirstLevelByRealm(label: string[], realm: string, language: string) {
    let node = await this.neo4jService.findByLabelAndNotLabelAndFiltersWithTreeStructureOneLevel(
      [label[0] + '_' + language],
      ['Virtual'],
      { isDeleted: false, realm: realm },
      [],
      ['Virtual'],
      { isDeleted: false, canDisplay: true }, //parent ve child filter objelerde aynı
      //properti ler kullanılırsa değerleri aynı
      // olmalıdır.
    );
    if (!node) {
      throw new FacilityStructureNotFountException(realm);
    }
    node = await this.neo4jService.changeObjectChildOfPropToChildren(node);
    return node['root']['children'];
  }

  async addAClassificationWithCodeFromExcelForSAP(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();

      let label = await columnName.replaceAll(' ', '_');

      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });

      if (checkClassification.length == 0) {
        let classificationArray = [];

        for (let i = 0; i < data.length; i++) {
          const [first, ...rest] = data[i].split(new RegExp(/:/g));
          let arr = [first, rest.join(': ')];

          classificationArray.push(arr);
        }

        let newClassification = [];
        let codearray = [];

        for (let q = 0; q < classificationArray.length; q++) {
          let dto = {
            code: classificationArray[q][0],
            name: classificationArray[q][1],
            key: generateUuid(),
            isDeleted: false,
            isActive: true,
            canDelete: true,
            canDisplay: true,
          };
          newClassification.push(dto);
        }
        ///// the process start here

        let params = {
          code: '',
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
        };
        let lbls = [label + '_' + language];
        let mainNode = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );
        // let spaNode = await this.neo4jService.findChildrensByIdAndFilters(
        //   parent[0]['_fields'][1]['identity'].low,
        //   ['Classification'],
        //   { isDeleted: false, realm: realm },
        //   [`Sap_${language}`],
        //   {isDeleted: false, realm: realm},
        //   RelationName.PARENT_OF,
        //   { isDeleted: false},
        //   1
        //   )

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [],
          {},
          mainNode['identity'].low,
          [],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );

        for (let i = 0; i < newClassification.length; i++) {
          let params = {
            code: newClassification[i].code,
            name: newClassification[i].name,
            isDeleted: newClassification[i].isDeleted,
            isActive: newClassification[i].isActive,
            canDelete: newClassification[i].canDelete,
            key: newClassification[i].key,
            canDisplay: newClassification[i].canDisplay,
            language: language,
          };

          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent2 = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, key: mainNode['properties'].key, language: language },
            [],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent2[0]['_fields'][0]['identity'].low,
            [],
            {},
            node['identity'].low,
            [],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      } else {
        throw new HttpException(classification_already_exist_object(), 400);
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }

  async addOrUpdateClassificationWithCodeFromExcel(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;

      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();
      let label = await columnName.replaceAll(' ', '_');
      let classificationArray = [];
      for (let i = 0; i < data.length; i++) {
        const [first, ...rest] = data[i].split(new RegExp(/:/g));
        let arr = [first, rest.join(': ')];
        classificationArray.push(arr);
      }
      for (let i = 0; i < classificationArray.length; i++) {
        classificationArray[i][0] = classificationArray[i][0].replace(/ /g, '-');
      }
      let collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
      classificationArray.sort(collator.compare[0]);
      let newClassification = [];
      let codearray = [];
      for (let q = 0; q < classificationArray.length; q++) {
        let parentcode = '';
        var z = 0;
        codearray = await classificationArray[q][0].split('-');
        for (let j = 0; j < codearray.length; j++) {
          if (codearray[j] == '00') {
            z = z + 1;
          }
        }
        if (z == 0) {
          for (let i = 0; i < codearray.length - 1; i++) {
            if (parentcode == '') {
              parentcode = codearray[i];
            } else {
              parentcode = parentcode + '-' + codearray[i];
            }
          }
          if (codearray.length == 4) {
            parentcode = parentcode + '-' + '00';
          }
        } else {
          if (z == 1) {
            for (let i = 0; i < codearray.length - 2; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            parentcode = parentcode + '-' + '00-00';
          } else if (z == 2) {
            for (let i = 0; i < codearray.length - 3; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            parentcode = parentcode + '-' + '00-00-00';
          } else if (z == 3) {
            for (let i = 0; i < codearray.length - 4; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00';
            }
          } else if (z == 4) {
            for (let i = 0; i < codearray.length - 5; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00';
            }
          } else if (z == 5) {
            for (let i = 0; i < codearray.length - 6; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00-00';
            }
          } else if (z == 6) {
            for (let i = 0; i < codearray.length - 7; i++) {
              if (parentcode == '') {
                parentcode = codearray[i];
              } else {
                parentcode = parentcode + '-' + codearray[i];
              }
            }
            if (parentcode == '') {
              parentcode = '00-00-00-00-00-00-00';
            } else {
              parentcode = parentcode + '-' + '00-00-00-00-00-00-00';
            }
          }
        }
        var codestr = '';
        for (let t = 0; t < codearray.length; t++) {
          if (codestr == '') {
            codestr = codearray[t];
          } else {
            codestr = codestr + '-' + codearray[t];
          }
        }
        let dto = {
          code: codestr,
          parentCode: parentcode.length < codestr.length ? parentcode + '-00' : parentcode,
          name: classificationArray[q][1],
          key: generateUuid(),
          isDeleted: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
          isCanceled: false,
        };
        newClassification.push(dto);
      }
      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });
      if (checkClassification.length === 0) {
        let params = {
          code: newClassification[0].parentCode,
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
          isCanceled: false,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);

        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
      }
      for (let i = 0; i < newClassification.length; i++) {
        let params = {
          code: newClassification[i].code,
          parentCode: newClassification[i].parentCode,
          name: newClassification[i].name,
          isDeleted: newClassification[i].isDeleted,
          isActive: newClassification[i].isActive,
          canDelete: newClassification[i].canDelete,
          key: generateUuid(),
          canDisplay: newClassification[i].canDisplay,
          language: language,
          isCanceled: false,
        };
        const existingNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [],
          { isDeleted: false, code: newClassification[i].parentCode, language },
          [],
          { isDeleted: false, code: newClassification[i].code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (existingNode[0]) {
          // Update existing node
          await this.neo4jService.updateByIdAndFilter(
            existingNode[0]['_fields'][1]['identity'].low,
            existingNode[0]['_fields'][1]['labels'],
            {},
            [],
            params,
          );
        } else {
          // Create new node
          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          let parent = await this.neo4jService.findByLabelAndFilters(
            [],
            { isDeleted: false, code: newClassification[i].parentCode, language: language, isCanceled: false },
            [],
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            parent[0]['_fields'][0]['identity'].low,
            [''],
            {},
            node['identity'].low,
            [''],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }

  async addOrUpdateHierarchicalClassification(file: Express.Multer.File, header) {
    try {
      const { realm, language } = header;
      let data = [];
      let columnName;
      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      // Read Excel file
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(1);
        data = firstSheet?.getColumn(1).values.filter((e) => e != null);
      });
      columnName = data.shift();
      let label = await columnName.replaceAll(' ', '_');
      let classificationArray = [];
      // Parse data into hierarchical structure
      for (let i = 0; i < data.length; i++) {
        const [code, ...nameParts] = data[i].split(/:/g);
        const name = nameParts.join(':').trim();
        classificationArray.push([code.trim(), name]);
      }
      // Sort by code for hierarchical order
      classificationArray.sort((a, b) => a[0].localeCompare(b[0]));
      // Process into hierarchical structure
      let newClassification = [];
      for (const [code, name] of classificationArray) {
        const [parentCode, childCode] = code.split('_');
        const parentCodeStr = childCode ? `${parentCode}_0` : code;

        let dto = {
          code: code,
          parentCode: childCode ? parentCodeStr : '', // Parent nodes will have empty parentCode
          name: name,
          key: generateUuid(),
          isDeleted: false,
          isActive: true,
          canDelete: true,
          canDisplay: true,
          isCanceled: false,
          level: childCode ? 2 : 1,
        };
        newClassification.push(dto);
      }
      // Check if classification exists
      let checkClassification = await this.neo4jService.findByLabelAndFilters([`${label}_${language}`], {
        realm,
        isDeleted: false,
      });
      // Create root node if doesn't exist
      if (checkClassification.length === 0) {
        let params = {
          code: '',
          name: columnName,
          isDeleted: false,
          canCopied: true,
          canDelete: false,
          realm: realm,
          isRoot: true,
          canDisplay: true,
          key: generateUuid(),
          isActive: true,
          language: language,
          isCanceled: false,
        };
        let lbls = [label + '_' + language];
        let node = await this.neo4jService.createNode(params, lbls);
        let parent = await this.neo4jService.findChildrensByLabelsOneLevel(
          ['Root'],
          { isDeleted: false, realm: realm },
          ['Classification'],
          { isDeleted: false, realm: realm },
        );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          parent[0]['_fields'][1]['identity'].low,
          [''],
          {},
          node['identity'].low,
          [''],
          {},
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
      }
      // Create or update nodes
      for (const item of newClassification) {
        let params = {
          code: item.code,
          parentCode: item.parentCode,
          name: item.name,
          isDeleted: false,
          isActive: true,
          canDelete: true,
          key: generateUuid(),
          canDisplay: true,
          language: language,
          isCanceled: false,
        };
        // Check if node exists
        const existingNode = await this.neo4jService.findChildrensByLabelsAndFilters(
          [],
          { isDeleted: false, realm },
          [],
          { isDeleted: false, code: item.code, language },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (existingNode[0]) {
          // Update existing node
          await this.neo4jService.updateByIdAndFilter(
            existingNode[0]['_fields'][1]['identity'].low,
            existingNode[0]['_fields'][1]['labels'],
            {},
            [],
            params,
          );
        } else {
          // Create new node
          let labels = [label];
          let node = await this.neo4jService.createNode(params, labels);
          // Check if this is a parent node (ends with _0)
          if (item.code.endsWith('_0')) {
            // Find the root classification node
            const rootClassification = await this.neo4jService.findByLabelAndFilters(
              [`${label}_${language}`],
              { realm, isDeleted: false },
              [],
            );
            if (rootClassification && rootClassification[0]) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                rootClassification[0]['_fields'][0]['identity'].low,
                [''],
                {},
                node['identity'].low,
                [''],
                {},
                RelationName.PARENT_OF,
                { isDeleted: false, isCanceled: false },
                RelationDirection.RIGHT,
              );
            }
          } else {
            // Find parent node for child nodes
            let parent = await this.neo4jService.findByLabelAndFilters(
              [],
              { isDeleted: false, code: item.parentCode, language, isCanceled: false },
              [],
            );
            if (parent && parent[0]) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                parent[0]['_fields'][0]['identity'].low,
                [''],
                {},
                node['identity'].low,
                [''],
                {},
                RelationName.PARENT_OF,
                { isDeleted: false, isCanceled: false },
                RelationDirection.RIGHT,
              );
            }
          }
        }
      }
    } catch (error) {
      if (error?.response?.code === 10001) {
        throw new classification_already_exist();
      } else if (error?.response?.code === 10002) {
        throw new classification_import_error();
      } else {
        throw error;
      }
    }
  }


  async orderUpdate(checkItemsData, header) {
    try {

      if (!checkItemsData || checkItemsData.length === 0) {
        return "No data to update.";
      }

      for (const item of checkItemsData) {

        if (item.sortID == null) {
         continue;
        }
        let updateNode = await this.neo4jService.updateByIdAndFilter(
          item.id,
          Array.isArray(item.labels) ? item.labels : [item.labels],
          { isDeleted: false },
          [],
          {
            sortID: item.sortID
          },
        );

      }
      return "Update reorder successful!";
    } catch (error) {
      console.error("Error during orderUpdate:", error);
      return `Error: ${error.message}`;
    }
  }
  async newOrderNumber(root: any, realm: any, language: string) {
    try {
      const children = await this.neo4jService.findChildrensByIdAndFilters(
        +root.elementId,
        root.labels,
        { isDeleted: false, realm },
        [],
        {
          isDeleted: false,
          language: language
        },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1
      );

      const mappedChildren = children.map(child => child.get("children"))
      const sortIDs = mappedChildren
        .map(child => Number(child.properties.sortID))
        .filter(id => !isNaN(id));
      const maxSortID = sortIDs.length > 0 ? Math.max(...sortIDs) : 0;
      const newSortID = maxSortID + 1;
      return newSortID;
    }
    catch (error) {
      throw new HttpException('Error during newOrderNumber', error);
    }

  }
}
