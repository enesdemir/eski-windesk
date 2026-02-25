import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { FacilityStructureNotFountException } from '../../common/notFoundExceptions/not.found.exception';
import { Neo4jService, assignDtoPropToEntity, createDynamicCyperObject } from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { CreateZoneDto } from '../dto/create.zone.dto';
import { Zone } from '../entities/zone.entity';
const exceljs = require('exceljs');
import { JointSpaceAndZoneInterface } from 'src/common/interface/joint.space.zone.interface';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { BaseFacilityObject } from 'src/common/baseobject/base.facility.object ';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { FacilityNodeNotFoundException } from 'src/common/badRequestExceptions/bad.request.exception';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';

const FormData = require('form-data');

@Injectable()
export class ZoneRepository implements JointSpaceAndZoneInterface<any> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly searchStringRepository: SearchStringRepository,
  ) {}

  async create(createZoneDto: CreateZoneDto, realm: string, language: string, authorization, files) {
    const { nodeKeys } = createZoneDto;

    const spaceNodes = [];
    const parentNodes = [];

    //get all nodes by key and their parent building node
    await Promise.all(
      nodeKeys.map(async (key) => {
        const node = await this.neo4jService.findByLabelAndFilters(['Space'], {
          isDeleted: false,
          key,
          isActive: true,
        });
        if (!node[0].length) {
          throw new HttpException('Node not found', HttpStatus.NOT_FOUND);
        }
        //check type and has active merged relationship
        if (node[0].get('n').labels.includes('Space')) {
          spaceNodes.push(node[0].get('n'));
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
        } else {
          throw new HttpException('Zones cannot use for create zones', 400);
        }
      }),
    );

    //check every node's building parent is same
    parentNodes.map((element) => {
      if (parentNodes[0].properties.Name !== element.properties.Name) {
        throw new HttpException('Building must be same', HttpStatus.BAD_REQUEST);
      }
    });

    //get building node zones

    const zonesNode = await this.neo4jService.findChildrensByLabelsOneLevel(
      ['Building'],
      { key: parentNodes[0].properties.key, isDeleted: false },
      ['Zones'],
      { isActive: true, isDeleted: false },
    );

    //create new Zone node and add relations to relating Zones node and space nodes
    const zoneEntity = new Zone();
    const zoneObject = assignDtoPropToEntity(zoneEntity, createZoneDto);
    const createdBy = zoneObject['createdBy'];
    //const createdBy="";
    delete zoneObject['createdBy'];
    delete zoneObject['category'];
    delete zoneObject['nodeKeys'];
    delete zoneObject['images'];
    delete zoneObject['documents'];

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
      imagesFormdata.append('folderName', zoneObject['key'] + '/images');

      const resImages = await this.uploadFiles(imagesFormdata, authorization);

      for (let i = 0; i < resImages.uploadedFiles.length; i++) {
        let imageObject = new BaseFacilityObject();
        imageObject['name'] = resImages.uploadedFiles[i]['name'];
        imageObject['url'] = resImages.uploadedFiles[i]['url'];
        imageObject['main'] = createZoneDto['images'][i]['main'];
        imageObject['structureKey'] = zoneObject['key'];
        let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
        images.push(createdImageNode);
      }

      // documents
      documentsFormdata.append('realmName', realm.toLowerCase());
      documentsFormdata.append('folderName', zoneObject['key'] + '/documents');

      const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

      for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
        let documentObject = new BaseFacilityObject();
        documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
        documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
        documentObject['type'] = createZoneDto['documents'][i]['type'];
        documentObject['structureKey'] = zoneObject['key'];
        let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
        documents.push(createdDocumentNode);
      }
    }

    //upload files ------ end

    const zone = await this.neo4jService.createNode(zoneObject, ['Zone']);
    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      zonesNode[0].get('children').identity.low,
      zonesNode[0].get('children').labels,
      {},
      zone.identity.low,
      zone.labels,
      {},
      RelationName.PARENT_OF,
      { isDeleted: false },
    );

    spaceNodes.map(async (element) => {
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        element.identity.low,
        element.labels,
        {},
        zone.identity.low,
        zone.labels,
        {},
        RelationName.MERGEDZN,
        { isDeleted: false },
      );
    });

    ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
    if (files && files.length > 0) {
      // images
      for (let image of images) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          zone.identity.low,
          zone.labels,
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
          zone.identity.low,
          zone.labels,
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

    const newCategoriesArr = [];
    const relationArr = [];
    const _root_idArr = [];
    const newCategories = await this.nodeRelationHandler.getNewCategories(realm, createZoneDto['category']);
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
    newCategoriesArr.push(contactNode);
    relationArr.push(RelationName.CLASSIFIED_BY, RelationName.CREATED_BY);
    _root_idArr.push(zone.identity.low, zone.identity.low);
    await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    return { ...zone.properties, id: zone.identity.low };
  }
  ///////////////////////// Static DTO ////////////////////////////////////////////////////////////////////
  async update(_id: string, updateFacilityStructureDto, realm: string, language: string, authorization, files) {
    try {
      const zoneNode = await this.neo4jService.findByIdAndFilters(+_id, [Neo4jLabelEnum.ZONE], { isDeleted: false });
      if (!zoneNode) {
        throw new FacilityStructureNotFountException(_id);
      }
      const updateFacilityStructureDtoWithoutLabelsAndParentId = {};
      Object.keys(updateFacilityStructureDto).forEach((element) => {
        if (element != 'labels' && element != 'parentId' && element != 'category' && element != 'createdBy') {
          updateFacilityStructureDtoWithoutLabelsAndParentId[element] = updateFacilityStructureDto[element];
        }
      });
      const dynamicObject = createDynamicCyperObject(updateFacilityStructureDtoWithoutLabelsAndParentId);
      delete dynamicObject['images'];
      delete dynamicObject['documents'];
      delete dynamicObject['newImages'];
      delete dynamicObject['newDocuments'];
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

      let oldDocuments = updateFacilityStructureDto['documents']
        ? updateFacilityStructureDto['documents'].filter((item) => {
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
        imagesFormdata.append('folderName', zoneNode.properties['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new BaseFacilityObject();
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = updateFacilityStructureDto['newImages'][i]['main'];
          imageObject['structureKey'] = zoneNode.properties['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', zoneNode.properties['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new BaseFacilityObject();
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = updateFacilityStructureDto['newDocuments'][i]['type'];
          documentObject['structureKey'] = zoneNode.properties['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.ZONE],
        {
          isDeleted: false,
        },
        [],
        dynamicObject,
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

      /////////////////////////////////// update CLASSIFIED_BY  //////////////////
      const category = updateFacilityStructureDto['category'];
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, category);
      const oldCategories = await this.nodeRelationHandler.getOldCategories(
        updatedNode.properties.key,
        RelationName.CLASSIFIED_BY,
      );

      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      categoriesArr.push(oldCategories);
      newCategoriesArr.push(newCategories);
      relationArr.push(RelationName.CLASSIFIED_BY);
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
      // } else {
      // }

      return updatedNode;
    } catch (error) {
      console.log(error, 'ERROR--------------------');
      throw new HttpException(error, 500);
    }
  }

  async delete(key: string, realm: string, language: string) {
    const node = await this.neo4jService.read(
      `match(n{isDeleted:false,key:$key,isActive:true }) where n:Zone return n`,
      {
        key,
      },
    );
    if (!node.records.length) {
      throw new HttpException('Node not found', HttpStatus.NOT_FOUND);
    }

    //delete CLASSIFIED_BY, CREATED_BY relations in this database /////////////////////////////////////////////////////
    const categoriesArr = [];
    const relationArr = [];
    const _root_idArr = [];

    const oldCategories = await this.nodeRelationHandler.getOldCategories(
      node['records'][0].get('n').properties.key,
      RelationName.CLASSIFIED_BY,
    );
    const oldCreatedBy = await this.nodeRelationHandler.getOldCategories(
      node['records'][0].get('n').properties.key,
      RelationName.CREATED_BY,
    );

    categoriesArr.push(oldCategories, oldCreatedBy);
    relationArr.push(RelationName.CLASSIFIED_BY, RelationName.CREATED_BY);
    _root_idArr.push(node['records'][0].get('n').identity.low, node['records'][0].get('n').identity.low);
    await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    const deletedNode = await this.neo4jService.updateByIdAndFilter(
      node.records[0]['_fields'][0].identity.low,
      node.records[0]['_fields'][0].labels,
      { isDeleted: false },
      [],
      {
        isActive: false,
        isDeleted: true,
      },
    );

    return deletedNode.properties;
  }

  async findOneNodeByKey(key: string, realm: string, language: string): Promise<any> {
    const node = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.ZONE], { key, isDeleted: false });
    if (!node) {
      throw new FacilityStructureNotFountException(key);
    }
    const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.ZONE],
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

    // documents
    const documents = await this.neo4jService.findChildrensByIdAndFilters(
      node[0].get('n')['identity'].low,
      node[0].get('n')['labels'],
      { isDeleted: false },
      [],
      { isDeleted: false },
      RelationName.DOCUMENT_OF,
      { isDeleted: false },
      1,
    );

    if (documents && documents.length) {
      node[0].get('n')['properties']['documents'] = documents.map((document) => {
        document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
        return document['_fields'][1]['properties'];
      });
    }

    return node;
  }
  async findOneByRealm(key: string, realm: string, language: string) {
    let node = await this.neo4jService.findByLabelAndFiltersWithTreeStructure(
      ['Building'],
      { key, isDeleted: false },
      [],
      {
        isDeleted: false,
      },
    );
    if (!node) {
      throw new FacilityStructureNotFountException(realm);
    }
    node = await this.neo4jService.changeObjectChildOfPropToChildren(node);

    node.root.children = node.root.children.filter(
      (item: any) =>
        item._type === 'Zones' || item._type === 'Floor' || item._type === 'Block' || item._type === 'Space',
    );
    return node;
  }
  async findOneFirstLevelByRealm(label: string, realm: string, language: string) {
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
          Neo4jLabelEnum.ZONE,
          Neo4jLabelEnum.WAREHOUSE,
        ],
        childrenFilters: { isDeleted: false },
        childrenExcludedLabels: [''],
        relationName: RelationName.PARENT_OF,
        relationFilters: {},
        relationDepth: '',
        neo4jQuery: neo4jQuery,
        searchString,
      });

      return tree;
    } catch (error) {
      throw new HttpException(error?.response || '', error?.status || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getZonesWithBuilding() {
    try {
    const buildingZones = await this.neo4jService.read(
      `MATCH (b:Building)-[:PARENT_OF]->(z:Zones)
      MATCH (z)-[:PARENT_OF]->(zn:Zone)
      WITH b, z, collect(zn { .* }) AS zoneList
      RETURN collect(
        b { .*, 
            zones: z { .*, zones: zoneList }
        }
      ) AS buildings;`,
      );
      return buildingZones.records[0].get('buildings');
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

  //-------------------------------------------------------neo4j-------------------------------------------------------
}
