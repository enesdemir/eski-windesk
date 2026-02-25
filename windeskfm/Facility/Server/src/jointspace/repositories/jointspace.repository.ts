import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { FacilityStructureNotFountException } from '../../common/notFoundExceptions/not.found.exception';
import {
  Neo4jService,
  assignDtoPropToEntity,
  createDynamicCyperObject,
  node_not_found,
} from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { CreateJointSpaceDto } from '../dto/create.jointspace.dto';
import { JointSpace } from '../entities/jointspace.entity';
import * as moment from 'moment';
import { JointSpaceAndZoneInterface } from 'src/common/interface/joint.space.zone.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { BaseFacilityObject } from 'src/common/baseobject/base.facility.object ';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { FacilityNodeNotFoundException } from 'src/common/badRequestExceptions/bad.request.exception';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';

const FormData = require('form-data');

@Injectable()
export class JointSpaceRepository implements JointSpaceAndZoneInterface<any> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly searchStringRepository: SearchStringRepository,
  ) {}
  async findOneByRealm(key: string, realm: string, language: string) {
    const buildingNode = await this.neo4jService.findChildrensByLabelsOneLevel(
      ['FacilityStructure'],
      { isDeleted: false, realm },
      [],
      { isDeleted: false, isActive: true, key },
    );

    if (!buildingNode.length) {
      throw new FacilityStructureNotFountException(realm);
    }
    let tree = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
      ['Building'],
      { key, isDeleted: false },
      [],
      {
        isDeleted: false,
      },
    );

    if (!Object.keys(tree.root).length) {
      throw new FacilityStructureNotFountException(realm);
    }
    tree = await this.neo4jService.changeObjectChildOfPropToChildren(tree);

    tree.root.children = tree.root.children.filter(
      (item: any) =>
        item._type === 'JointSpaces' || item._type === 'Floor' || item._type === 'Block' || item._type === 'Space',
    );

    return tree;
  }

  async create(
    createJointSpaceDto: CreateJointSpaceDto,
    realm: string,
    language: string,
    authorization: any,
    files: any,
  ) {
    try {
      const { nodeKeys } = createJointSpaceDto;

      const spaceNodes = [];
      const jointSpaceNodes = [];
      const parentNodes = [];

      //get all nodes by key and their parent building node
      await Promise.all(
        nodeKeys.map(async (key) => {
          const node = await this.neo4jService.findByOrLabelsAndFilters(['Space', 'JointSpace'], {
            isDeleted: false,
            key,
            isActive: true,
          });
          if (!node.length) {
            throw new HttpException(node_not_found, HttpStatus.NOT_FOUND);
          }
          //checkt type and has active merged relationship
          if (node[0].get('n').labels[0] === 'Space') {
            if (node[0].get('n').properties.isBlocked === true) {
              throw new HttpException('Node is already in joint space', HttpStatus.BAD_REQUEST);
            } else {
              spaceNodes.push(node[0].get('n'));
            }
          }
          //check type and has active merged relationship and updateJointSpace property
          if (node[0].get('n').labels.includes('JointSpace')) {
            jointSpaceNodes.push(node[0].get('n'));

            const mergedNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
              ['JointSpace'],
              { key },
              ['Space'],
              { isActive: true, isDeleted: false },
              'MERGEDJS',
              { isDeleted: false },
              1,
            );
            mergedNodes.map((mergedNode) => {
              spaceNodes.push(mergedNode.get('children'));
            });
          }

          const parentStructure = await this.neo4jService.findChildrensByLabelsAndFilters(
            ['Building'],
            { isDeleted: false },
            [],
            { key: key },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          parentNodes.push(parentStructure[0].get('parent'));
        }),
      );
      //check every node's building parent is same
      parentNodes.map((element) => {
        if (parentNodes[0].properties.Name !== element.properties.Name) {
          throw new HttpException('Building must be same', HttpStatus.BAD_REQUEST);
        }
      });

      await Promise.all(
        jointSpaceNodes.map(async (element) => {
          await this.neo4jService.updateByIdAndFilter(element.identity.low, element.labels, {
            isActive: false,
            isDeleted: true,
            jointEndDate: moment().toISOString(true),
          });
        }),
      );

      const jointSpacesNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Building'],
        { key: parentNodes[0].properties.key, isDeleted: false },
        ['JointSpaces'],
        { isActive: true, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      let title = '';

      spaceNodes.forEach((element, index) => {
        if (index + 1 === spaceNodes.length) {
          title = title + element.properties.name;
        } else {
          title = title + element.properties.name + ',';
        }
      });

      //create new JointSpace node and add relations to relating JointSpaces node and space nodes
      const jointSpaceEntity = new JointSpace();
      jointSpaceEntity['jointSpaceTitle'] = title;
      const jointSpaceObject = assignDtoPropToEntity(jointSpaceEntity, createJointSpaceDto);
      const createdBy = jointSpaceObject['createdBy'];
      delete jointSpaceObject['nodeKeys'];
      delete jointSpaceObject['usage'];
      delete jointSpaceObject['category'];
      delete jointSpaceObject['createdBy'];
      delete jointSpaceObject['status'];
      delete jointSpaceObject['images'];
      if (!jointSpaceObject['architecturalCode'] || jointSpaceObject['architecturalCode'] == null) {
        jointSpaceObject['architecturalCode'] = jointSpaceObject['code'];
        jointSpaceObject['architecturalName'] = jointSpaceObject['name'];
      }
      if (!jointSpaceObject['architecturalName'] || jointSpaceObject['architecturalName'] == null) {
        jointSpaceObject['architecturalCode'] = jointSpaceObject['code'];
        jointSpaceObject['architecturalName'] = jointSpaceObject['name'];
      }

      //upload files ------ start
      let images = [];

      if (files && files.length > 0) {
        let formdata = new FormData();

        for (let file of files) {
          formdata.append('images', file.buffer, { filename: file.originalname } as any);
        }

        formdata.append('realmName', realm.toLowerCase());
        formdata.append('folderName', jointSpaceObject['key'] + '/images');

        const resImages = await this.uploadFiles(formdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new BaseFacilityObject();
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = createJointSpaceDto['images'][i]['main'];
          imageObject['structureKey'] = jointSpaceObject['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }
      }

      //upload files ------ end
      jointSpaceObject['blocked'] = false;
      const jointSpace = await this.neo4jService.createNode(jointSpaceObject, ['JointSpace','Space']);
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        jointSpacesNode[0]['_fields'][1].identity.low,
        jointSpacesNode[0]['_fields'][1].labels,
        {},
        jointSpace.identity.low,
        jointSpace.labels,
        {},
        RelationName.PARENT_OF,
        { isDeleted: false },
      );
      const blockedSpacesParentNode = await this.neo4jService.getParentByIdAndFilters(
        spaceNodes?.[0].identity.low,
        spaceNodes?.[0].labels,
        { isDeleted: false },
        ["Floor"],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        blockedSpacesParentNode.get('parent').identity.low,
        blockedSpacesParentNode.get('parent').labels,
        { isDeleted: false },
        jointSpace.identity.low,
        jointSpace.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
      );
      spaceNodes.map(async (element) => {
        await this.neo4jService.updateByIdAndFilter(element.identity.low, element.labels, { isDeleted: false }, [], {
          isBlocked: true, blocked:true
        });
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          element.identity.low,
          element.labels,
          {},
          jointSpace.identity.low,
          jointSpace.labels,
          {},
          RelationName.MERGEDJS,
          { isDeleted: false },
        );
      });

      ////////////////////////  IMAGE_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            jointSpace.identity.low,
            jointSpace.labels,
            { isDeleted: false },
            image.identity.low,
            image.labels,
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }

      //////////////////////////////////////////////  CREATED_BY,CLASSIFIED_BY , USAGE_BY, STATUS_BY relations  ///////////////////////////////////////

      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, createJointSpaceDto['category']);
      const newUsages = await this.nodeRelationHandler.getNewCategories(realm, createJointSpaceDto['usage']);
      const newStatus = await this.nodeRelationHandler.getNewCategories(realm, createJointSpaceDto['status']);
      const contactNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Contact'],
        { isDeleted: false, realm: realm },
        [],
        { isDeleted: false, email: createdBy },
        'PARENT_OF',
        { isDeleted: false },
        1,
      );

      newCategoriesArr.push(newCategories);
      relationArr.push(RelationName.CLASSIFIED_BY);
      _root_idArr.push(jointSpace.identity.low);

      newCategoriesArr.push(newUsages);
      relationArr.push(RelationName.USAGE_BY);
      _root_idArr.push(jointSpace.identity.low);

      newCategoriesArr.push(newStatus);
      relationArr.push(RelationName.STATUS_BY);
      _root_idArr.push(jointSpace.identity.low);

      newCategoriesArr.push(contactNode);
      relationArr.push(RelationName.CREATED_BY);
      _root_idArr.push(jointSpace.identity.low);

      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);

      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      return jointSpace;
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, HttpStatus.NOT_FOUND);
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async update(
    _id: string,
    updateFacilityStructureDto,
    realm: string,
    language: string,
    authorization: any,
    files: any,
  ) {
    const jointSpaceNode = await this.neo4jService.findByIdAndFilters(+_id, [Neo4jLabelEnum.JOINT_SPACE], {
      isDeleted: false,
    });
    if (!jointSpaceNode) {
      throw new FacilityStructureNotFountException(_id);
    }
    const updateFacilityStructureDtoWithoutLabelsAndParentId = {};
    Object.keys(updateFacilityStructureDto).forEach((element) => {
      if (
        element != 'labels' &&
        element != 'parentId' &&
        element != 'category' &&
        element != 'usage' &&
        element != 'createdBy' &&
        element != 'status'
      ) {
        updateFacilityStructureDtoWithoutLabelsAndParentId[element] = updateFacilityStructureDto[element];
      }
    });
    const dynamicObject = createDynamicCyperObject(updateFacilityStructureDtoWithoutLabelsAndParentId);
    delete dynamicObject['images'];
    delete dynamicObject['newImages'];
    delete dynamicObject['deleteFiles'];

    // delete or update files
    // delete
    if (updateFacilityStructureDto['deleteFiles'] && updateFacilityStructureDto['deleteFiles'].length > 0) {
      for (let deleteFile of updateFacilityStructureDto['deleteFiles']) {
        // await this.deleteFile(deleteFile.url, realm.toLowerCase(), authorization);

        await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
          isDeleted: true,
        });
      }
    }

    // update
    let oldImages = updateFacilityStructureDto['images']
      ? updateFacilityStructureDto['images'].filter((item) => {
          let i = 0;
          updateFacilityStructureDto['deleteFiles'].forEach((element) => {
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

    //upload files ----- start
    let images = [];

    if (files && files.length > 0) {
      let formData = new FormData();

      for (let file of files) {
        formData.append('images', file.buffer, { filename: file.originalname } as any);
      }

      // images
      formData.append('realmName', realm.toLowerCase());
      formData.append('folderName', jointSpaceNode.properties['key'] + '/images');

      const resImages = await this.uploadFiles(formData, authorization);

      for (let i = 0; i < resImages.uploadedFiles.length; i++) {
        let imageObject = new BaseFacilityObject();
        imageObject['name'] = resImages.uploadedFiles[i]['name'];
        imageObject['url'] = resImages.uploadedFiles[i]['url'];
        imageObject['main'] = updateFacilityStructureDto['newImages'][i]['main'];
        imageObject['structureKey'] = jointSpaceNode.properties['key'];
        let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
        images.push(createdImageNode);
      }
    }

    //upload files ----- end

    const updatedNode = await this.neo4jService.updateByIdAndFilter(
      +_id,
      [Neo4jLabelEnum.JOINT_SPACE],
      { isDeleted: false },
      [],
      dynamicObject,
    );
    if (!updatedNode) {
      throw new FacilityStructureNotFountException(_id);
    }

    ////////////////////////  IMAGE_OF relations  ///////////////////////////////////////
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
    }

    /////////////////////////////////// update CLASSIFIED_BY , USAGE_BY, STATUS_BY //////////////////
    const category = updateFacilityStructureDto['category'];
    const usage = updateFacilityStructureDto['usage'];
    const status = updateFacilityStructureDto['status'];

    const newCategories = await this.nodeRelationHandler.getNewCategories(realm, category);
    const newUsages = await this.nodeRelationHandler.getNewCategories(realm, usage);
    const newStatus = await this.nodeRelationHandler.getNewCategories(realm, status);

    const oldCategories = await this.nodeRelationHandler.getOldCategories(
      updatedNode.properties.key,
      RelationName.CLASSIFIED_BY,
    );
    const oldUsages = await this.nodeRelationHandler.getOldCategories(
      updatedNode.properties.key,
      RelationName.USAGE_BY,
    );
    const oldStatus = await this.nodeRelationHandler.getOldCategories(
      updatedNode.properties.key,
      RelationName.STATUS_BY,
    );

    const categoriesArr = [];
    const newCategoriesArr = [];
    const relationArr = [];
    const _root_idArr = [];

    categoriesArr.push(oldCategories);
    newCategoriesArr.push(newCategories);
    relationArr.push(RelationName.CLASSIFIED_BY);
    _root_idArr.push(updatedNode.identity.low);

    categoriesArr.push(oldUsages);
    newCategoriesArr.push(newUsages);
    relationArr.push(RelationName.USAGE_BY);
    _root_idArr.push(updatedNode.identity.low);

    categoriesArr.push(oldStatus);
    newCategoriesArr.push(newStatus);
    relationArr.push(RelationName.STATUS_BY);
    _root_idArr.push(updatedNode.identity.low);

    await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    const result = {
      id: updatedNode['identity'].low,
      labels: updatedNode['labels'],
      properties: updatedNode['properties'],
    };
    // if (updateFacilityStructureDto['labels'] && updateFacilityStructureDto['labels'].length > 0) {
    //   await this.neo4jService.removeLabel(_id, result['labels']);
    //   await this.neo4jService.updateLabel(_id, updateFacilityStructureDto['labels']);
    // }
    return result;
  }

  async delete(key: string, realm: string, language: string) {
    const node = await this.neo4jService.findByLabelAndFilters(['JointSpace'], {
      isDeleted: false,
      key,
      isActive: true,
    });
    if (!node.length) {
      throw new HttpException('Node not found', HttpStatus.NOT_FOUND);
    }

    const mergedNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
      ['Space'],
      { isActive: true, isDeleted: false },
      ['JointSpace'],
      { key, isDeleted: false },
      'MERGEDJS',
      { isDeleted: false },
      1,
    );

   Promise.all(mergedNodes.map(async (mergedNode) => {
      await this.neo4jService.updateByIdAndFilter(
        mergedNode.get('parent').identity.low,
        mergedNode.get('parent').labels,
        {},
        [],
        { isBlocked: false, blocked: false },
      );
    }));

    //check type and has active merged relationship and updateJointSpace property

    //delete CLASSIFIED_BY , USAGE_BY, STATUS_BY relations in this database /////////////////////////////////////////////////////
    // const categoriesArr = [];
    // const relationArr = [];
    // const _root_idArr = [];

    // const oldCategories = await this.nodeRelationHandler.getOldCategories(
    //   node[0].get('n').properties.key,
    //   RelationName.CLASSIFIED_BY,
    // );
    // const oldUsages = await this.nodeRelationHandler.getOldCategories(
    //   node[0].get('n').properties.key,
    //   RelationName.USAGE_BY,
    // );
    // const oldStatus = await this.nodeRelationHandler.getOldCategories(
    //   node[0].get('n').properties.key,
    //   RelationName.STATUS_BY,
    // );
    // const oldCreatedBy = await this.nodeRelationHandler.getOldCategories(
    //   node[0].get('n').properties.key,
    //   RelationName.CREATED_BY,
    // );

    // categoriesArr.push(oldCategories, oldUsages, oldStatus, oldCreatedBy);
    // relationArr.push(
    //   RelationName.CLASSIFIED_BY,
    //   RelationName.USAGE_BY,
    //   RelationName.STATUS_BY,
    //   RelationName.CREATED_BY,
    // );
    // _root_idArr.push(
    //   node[0].get('n').identity.low,
    //   node[0].get('n').identity.low,
    //   node[0].get('n').identity.low,
    //   node[0].get('n').identity.low,
    // );
    // await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    const deletedNode = await this.neo4jService.updateByIdAndFilter(
      node[0].get('n').identity.low,
      node[0].get('n').labels,
      {},
      [],
      {
        isActive: false,
        //isDeleted: true,
         blocked: true,
        jointEndDate: moment().toISOString(true),
      },
    );

    return deletedNode.properties;
  }

  async findOneNodeByKey(key: string, realm: string, language: string): Promise<any> {
    const node = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.JOINT_SPACE], { key }, ['Virtual']);
    if (!node.length) {
      throw new FacilityStructureNotFountException(key);
    }

    const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.JOINT_SPACE],
      { key: node[0].get('n').properties.key },
      [],
      { isDeleted: false, language: language },
      RelationName.CLASSIFIED_BY,
      { isDeleted: false },
      1,
    );
    if (categoryNode.length > 0) {
      node[0].get('n').properties['category'] = categoryNode[0].get('children').properties.code;
    }
    const usageNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.JOINT_SPACE],
      { key: node[0].get('n').properties.key },
      [],
      { isDeleted: false, language: language },
      RelationName.USAGE_BY,
      { isDeleted: false },
      1,
    );
    if (usageNode.length > 0) {
      node[0].get('n').properties['usage'] = usageNode[0].get('children').properties.code;
    }
    const statusNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.JOINT_SPACE],
      { key: node[0].get('n').properties.key },
      [],
      { isDeleted: false, language: language },
      RelationName.STATUS_BY,
      { isDeleted: false },
      1,
    );
    if (statusNode.length > 0) {
      node[0].get('n').properties['status'] = statusNode[0].get('children').properties.code;
    }
    const contactNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.CONTACT],
      { key: node[0].get('n').properties.key },
      [],
      { isDeleted: false },
      RelationName.CREATED_BY,
      { isDeleted: false },
      1,
    );
    if (contactNode.length > 0) {
      node[0].get('n').properties['createdBy'] = contactNode[0].get('children').properties.key;
    }

    // images
    const images = await this.neo4jService.findChildrensByIdAndFilters(
      node[0].get('n')['identity'].low,
      node[0].get('n')['labels'],
      { isDeleted: false },
      [],
      { isDeleted: false },
      RelationName.IMAGE_OF,
      { isDeleted: false },
      1,
    );

    if (images && images.length) {
      node[0].get('n')['properties']['images'] = images.map((image) => {
        image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
        return image['_fields'][1]['properties'];
      });
    }

    return node;
  }

  async findOneFirstLevelByRealm(label: string, realm: string, laanguage: string) {
    let node = await this.neo4jService.findChildrensByLabelAndNotLabels(
      [label],
      { realm },
      [],
      [],
      {},
      [],
      RelationName.PARENT_OF,
      { isDeleted: false },
      1,
    );
    if (!node) {
      throw new FacilityStructureNotFountException(realm);
    }
    node = await this.neo4jService.changeObjectChildOfPropToChildren(node);

    return node['root']['children'];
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
        rootFilters: { isDeleted: false },
        childrenLabels: [
          Neo4jLabelEnum.BUILDING,
          Neo4jLabelEnum.SPACE,
          Neo4jLabelEnum.FLOOR,
          Neo4jLabelEnum.BLOCK,
          Neo4jLabelEnum.WAREHOUSES,
          Neo4jLabelEnum.JOINT_SPACE,
          Neo4jLabelEnum.WAREHOUSE,
        ],
        childrenFilters: { isDeleted: false },
        childrenExcludedLabels: [''],
        relationName: RelationName.PARENT_OF,
        relationFilters: {},
        relationDepth: '',
        neo4jQuery,
        searchString,
        fields: ['architecturalName', 'architecturalCode', 'name', 'code'],
      });

      return tree;
    } catch (error) {
      throw new HttpException(error?.response || '', error?.status || HttpStatus.INTERNAL_SERVER_ERROR);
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
  //       { fileName, realmName: realm },
  //       {
  //         authorization,
  //       },
  //     );
  //     return res;
  //   } catch (error) {
  //     throw new HttpException(error, 500);
  //   }
  // }
}
