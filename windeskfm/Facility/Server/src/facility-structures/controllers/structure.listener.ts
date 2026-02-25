import { HttpService } from '@nestjs/axios';
import { Controller, HttpException } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { catchError, firstValueFrom, map } from 'rxjs';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject, UpdateKafkaObject } from 'src/common/const/kafka.object.type';
import { AssetNotFoundException } from 'src/common/notFoundExceptions/not.found.exception';
import * as moment from 'moment';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Headers } from '@nestjs/common';
import { FacilityNodeNotFoundException } from 'src/common/badRequestExceptions/bad.request.exception';
import { node_not_found } from 'src/common/const/custom.error.object';

import { UseFilters } from '@nestjs/common';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { StructureService } from '../services/structure.service';
import { CreateFacilityStructureDto } from '../dto/create-facility-structure.dto';
import { StructureType } from '../dto/asset.relation.dto';
import { FacilityStructureInput } from 'src/graphql/gql-types';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('structureListener')
export class StructureListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly structureService: StructureService,
  ) { }
  @EventPattern('createStructureRelation')
  async createAssetListener(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const parentNode = await this.neo4jService.findByIdAndFilters(
      message.parentId,
      message.parentLabel,
      { isDeleted: false },
      [],
    );

    if (!parentNode) {
      throw new HttpException('node_not_found()', 400);
    }

    const virtualObject: CreateKafkaObject = message;

    // const { parentKey } = virtualObject;
    const { parentId, parentLabel, referenceId, referenceLabel } = virtualObject;

    let virtualNodeObject = new VirtualNode();

    virtualNodeObject = assignDtoPropToEntity(virtualNodeObject, virtualObject);
    delete virtualNodeObject['relationName'];
    delete virtualNodeObject['virtualNodeLabels'];

    delete virtualNodeObject['parentId'];
    delete virtualNodeObject['parentLabel'];
    virtualNodeObject['urlType'] = 'GET';

    virtualObject.virtualNodeLabels.push('Virtual');
    const value = await this.neo4jService.createNode(virtualNodeObject, virtualObject.virtualNodeLabels);

    const relProp = { isDeleted: false, trId: virtualObject['trId'] };
    if (virtualObject['amount']) {
      relProp['amount'] = virtualObject['amount'];
    }
    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +parentId,
      parentLabel,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      virtualObject.relationName,
      relProp,
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +parentId,
      parentLabel,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false, trId: virtualObject['trId'] },
      RelationDirection.RIGHT,
    );
  }

  @EventPattern('updateStructureRelation')
  async updateStructureListener(@Payload() message) {
    if (!message?.referenceId) {
      throw new HttpException('id is not provided by service', 400);
    }
    const virtualObject: UpdateKafkaObject = message;

    const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
      +virtualObject.exParentId,
      virtualObject.exParentLabel,
      { isDeleted: false },
      virtualObject.virtualNodeLabels,
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      1,
    );
    let virtualNode;
    virtualNodes.forEach((item) => {
      if (item.get('children').properties.referenceId == virtualObject.referenceId) {
        virtualNode = item;
      }
    });

    await this.neo4jService.updateByIdAndFilter(
      virtualNode.get('children').identity.low,
      virtualNode.get('children').labels,
      {},
      [],
      {
        isDeleted: true,
        updatedAt: moment().toISOString(true),
      },
    );
    let lbls = [];
    virtualObject.virtualNodeLabels.forEach((item) => {
      if (item != 'Virtual') {
        lbls.push(item);
      }
    });
    let newVirtualNodeObject = new VirtualNode();
    newVirtualNodeObject['referenceId'] = virtualObject.referenceId;
    newVirtualNodeObject['url'] = virtualObject.url;
    newVirtualNodeObject['referenceLabel'] = lbls;
    newVirtualNodeObject['urlType'] = 'GET';

    const newVirtualNode = await this.neo4jService.createNode(newVirtualNodeObject, virtualObject.virtualNodeLabels);

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +virtualObject.newParentId,
      virtualObject.newParentLabel,
      { isDeleted: false },
      +newVirtualNode.identity.low,
      [Neo4jLabelEnum.VIRTUAL],
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false, trId: virtualObject['trId'] },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +virtualObject.newParentId,
      virtualObject.newParentLabel,
      { isDeleted: false },
      +newVirtualNode.identity.low,
      [Neo4jLabelEnum.VIRTUAL],
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false, trId: virtualObject['trId'] },
      RelationDirection.RIGHT,
    );
  }

  @EventPattern('createSpaceRelation')
  async createSpaceRelation(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']
    console.log(labels);
    console.log(message.parentId);

    const parentNode = await this.neo4jService.findByIdAndFilters(+message.parentId, labels, { isDeleted: false }, []);

    if (!parentNode) {
      throw new HttpException(node_not_found({}), 400);
    }

    const virtualObject: CreateKafkaObject = message;

    const { parentId, parentLabel, referenceId, referenceLabel } = virtualObject;

    let virtualNodeObject = new VirtualNode();

    virtualNodeObject = assignDtoPropToEntity(virtualNodeObject, virtualObject);
    delete virtualNodeObject['relationName'];
    delete virtualNodeObject['virtualNodeLabels'];

    delete virtualNodeObject['parentId'];
    delete virtualNodeObject['parentLabel'];
    virtualNodeObject['urlType'] = 'GET';
    virtualObject.virtualNodeLabels.push('Virtual');
    const value = await this.neo4jService.createNode(virtualNodeObject, virtualObject.virtualNodeLabels);

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +parentId,
      parentLabel,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +parentId,
      parentLabel,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
  }
  @EventPattern('deleteVirtualNodeOfSpace')
  async deleteVirtualNodeOfSpaceListener(@Payload() message, @Headers('realm') realm) {
    if (!message?.exParentId || !message?.referenceId) {
      throw new HttpException('Ex-compnent or reference id is not provided by service', 400);
    }
    let exRefLabels = '';
    message?.exParentLabel.forEach((item) => {
      exRefLabels += ':' + item;
    });
    await this.neo4jService.write(
      `match (n${exRefLabels}) where id(n) = $id match(m:Virtual {referenceId: $referenceId}) match(n)-[:HAS_VIRTUAL_RELATION]->(m) detach delete m`,
      {
        id: message.exParentId,
        referenceId: message?.referenceId,
      },
    );
  }

  @EventPattern('importCreateFacility')
  async importCreateFacilityListener(@Payload() message) {
    try {

      console.log('******************listener içi *******', message);
      const { realm, authorization, language } = message?.header;
      const facilityRoot = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.FACILITY_STRUCTURE], { isDeleted: false, realm }, []);
      if (!facilityRoot) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      const structure = message;

      let parentStructure;
      let checkCodeUniquniess;
      let createStructureBody;
      let createStructure;



      const {
        name,
        code,
        structureType,
        parentCode,
        parentType,
        description,
        architecturalCode,
        architecturalName,
        canRented,
        tenantName,
        status,
        netArea,
      } = structure;
      parentStructure = await this.neo4jService.findByLabelAndFilters([parentType], {
        isDeleted: false,
        code: parentCode,
      });

      checkCodeUniquniess = await this.neo4jService.findByOrLabelsAndFilters(
        [Neo4jLabelEnum.BUILDING, Neo4jLabelEnum.BLOCK, Neo4jLabelEnum.FLOOR, Neo4jLabelEnum.SPACE],
        { isDeleted: false, code },
      );

      if (checkCodeUniquniess?.length || !parentStructure?.length) {
        console.log('checkCodeUniquniess', checkCodeUniquniess);
        console.log('parentStructure', parentStructure);
      } else {
        switch (structureType) {
          case StructureType.Building:
            createStructureBody = {
              name,
              code,
              //architecturalCode: code,
              category: '11-12-00-00',
              areaMeasurement: null,
              address: '',
              images: [],
              status: 'FacilityStatus1',
              owner: '',
              operator: '',
              contractor: '',
              handoverDate: null,
              operationStartDate: null,
              warrantyExpireDate: null,
              documents: [],
              tag: [],
              description, //description: '',
              projectName: '',
              nodeType: 'Building',
              phase: '',
              projectDescription: '',
              siteDescription: '',
              siteName: 'IFM',
            };
            console.log(createStructureBody);
            console.log(
              '-----------------------------------------------------------beforeee creationnnnnnnnnnnn Block Building',
            );
            createStructure = await this.structureService.create(
              parentStructure[0].get('n').properties.key,
              createStructureBody,
              realm,
              language,
              authorization,
              null,
            );
            console.log(createStructure);

            break;
          case StructureType.Block:
            createStructureBody = {
              name,
              description, //description: '',
              nodeType: 'Block',
              code,
              status: 'FacilityStatus1',
              //architecturalCode: code
            };
            console.log(createStructureBody);
            console.log(
              '-----------------------------------------------------------beforeee creationnnnnnnnnnnn Block Block',
            );
            createStructure = await this.structureService.create(
              parentStructure[0].get('n').properties.key,

              createStructureBody,
              realm,
              language,
              authorization,
              null,
            );
            console.log(createStructure);

            break;
          case StructureType.Floor:
            createStructureBody = {
              name,
              code,
              //architecturalCode: code,
              tag: [],
              description, //description: '',
              nodeType: 'Floor',
              elevation: '',
              height: '',
              category: 'FacilityFloorType2',
              status: 'FacilityStatus1',
            };
            console.log(createStructureBody);
            console.log(
              '-----------------------------------------------------------beforeee creationnnnnnnnnnnn Florrrrrrrrrrrr',
            );
            createStructure = await this.structureService.create(
              parentStructure[0].get('n').properties.key,
              createStructureBody,
              realm,
              language,
              authorization,
              null,
            );
            console.log(createStructure);
            break;

          case StructureType.Space:
            console.log('******************space içi *******', message);
            createStructureBody = {
              code,
              name,
              ...(architecturalName ? { architecturalName: architecturalName } : { architecturalName: code }), //architecturalName: code,
              category: '13-15-21-11-21',
              usage: '70-03-01',
              tag: [],
              images: [],
              ...(status ? { status: status } : { status: 'FacilityStatus1' }), //status: 'FacilityStatus1',
              nodeType: 'Space',
              ...(architecturalCode ? { architecturalCode: architecturalCode } : { architecturalCode: code }), //architecturalName: code,
              ...(description ? { description: description } : { description: '' }), //description: '',
              usableHeight: null,
              grossArea: null,
              ...(netArea ? { netArea: netArea } : { netArea: null }), //netArea: null,
              roomTag: [],

              ...(tenantName ? { tenantName: tenantName } : { tenantName: null }),
              ...(canRented != undefined && { canRented: canRented }),
            };
            console.log('-----------------------------------------------------------beforeee creationnnnnnnnnnnn space');

            createStructure = await this.structureService.create(
              parentStructure[0].get('n').properties.key,
              createStructureBody,
              realm,
              language,
              authorization,
              null,
            );
            console.log('******************create *******', createStructure);
            break;

          default:
            break;
        }

      }
    }
    catch (error) {
      throw error;
    }

  }

  @EventPattern('updateFacilityStructure')
  async updateFacilityStructuresListener(@Payload() message) {
    const { structureType, code, header } = message;
    console.log('Searching for structure with type:', structureType, 'and code:', code);

    const structures = await this.neo4jService.findByLabelAndFilters([structureType], {
      isDeleted: false,
      code,
    });

    if (!structures.length) {
      console.log('No matching structure found');
      return;
    }

    const structure = structures[0].get('n');
    console.log('Structure found:', structure);

    const { identity, labels } = structure;

    //status can add for now.when business logic clear.It will be remove
    const updateFields = ['code', 'structureType', 'header', 'status'];
    updateFields.forEach((field) => delete message[field]);

    const updateResult = await this.neo4jService.updateByIdAndFilter(
      identity.low,
      labels,
      { isDeleted: false },
      [],
      message,
    );

    console.log('Update result:', updateResult);
  }




  @EventPattern('facilityStructureOtheSourceIntegration')
  async facilityStructureOtheSourceIntegrationListener(@Payload() message) {
    try {

      console.log('******************listener içi *******', message);
      const { realm, authorization, language } = message?.header;
      const facilityRoot = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.FACILITY_STRUCTURE], { isDeleted: false, realm }, []);
      if (!facilityRoot) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }
      const structure: FacilityStructureInput = message;
      structure.spaceInput.transactionInput = structure?.transactionInput;
      if (structure?.transactionInput?.transactionType == "1") {   //create

        const floor = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.FLOOR],
          {
            isDeleted: false, code:
              structure?.buildingInput?.projectName + '-' + structure?.buildingInput?.code + '-' +
              structure?.blockInput?.code + '-' +
              structure?.floorInput?.code
          },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false
        );
        if (floor?.length > 0) {
          await this.structureService.create(floor?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput, realm, authorization, language)
        }
        else {
          const block = await this.neo4jService.findChildrensByIdAndFilters(
            +facilityRoot[0].get('n').identity.low,
            [Neo4jLabelEnum.FACILITY_STRUCTURE],
            { isDeleted: false },
            [Neo4jLabelEnum.BLOCK],
            { isDeleted: false, code: structure?.blockInput?.code },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            false
          );
          if (block?.length > 0) {
            structure.floorInput.code = structure?.buildingInput?.projectName + '-' + structure?.buildingInput?.code + '-' +
              structure?.blockInput?.code + '-' + structure?.floorInput?.code;
            let createdFloorNode = await this.structureService.create(block?.[0]?.get('children')?.properties?.key,
              structure?.floorInput, realm, authorization, language);
            await this.structureService.create(createdFloorNode?.properties?.key,
              structure?.spaceInput, realm, authorization, language);
          }
          else {
            const blockGroup = await this.neo4jService.findChildrensByIdAndFilters(
              +facilityRoot[0].get('n').identity.low,
              [Neo4jLabelEnum.FACILITY_STRUCTURE],
              { isDeleted: false },
              [Neo4jLabelEnum.BUILDING],
              { isDeleted: false, code: structure?.buildingInput?.code },
              RelationName.PARENT_OF,
              { isDeleted: false },
              '',
              false
            );
            if (blockGroup?.length > 0) {
              let createdBlockNode = await this.structureService.create(blockGroup?.[0]?.get('children')?.properties?.key,
                structure?.blockInput, realm, authorization, language);

              structure.floorInput.code = structure?.buildingInput?.projectName + '-' + structure?.buildingInput?.code + '-' +
                structure?.blockInput?.code + '-' + structure?.floorInput?.code;
              let createdFloorNode = await this.structureService.create(createdBlockNode?.properties?.key,
                structure?.floorInput, realm, authorization, language);
              await this.structureService.create(createdFloorNode?.properties?.key,
                structure?.spaceInput, realm, authorization, language)
            }
            else {
              let createdBlockGroupNode = await this.structureService.create(facilityRoot?.[0]?.get('n')?.properties?.key,
                structure?.buildingInput, realm, authorization, language);
              let createdBlockNode = await this.structureService.create(createdBlockGroupNode?.properties?.key,
                structure?.blockInput, realm, authorization, language);
              structure.floorInput.code = structure?.buildingInput?.projectName + '-' + structure?.buildingInput?.code + '-' +
                structure?.blockInput?.code + '-' + structure?.floorInput?.code;
              let createdFloorNode = await this.structureService.create(createdBlockNode?.properties?.key,
                structure?.floorInput, realm, authorization, language);
              await this.structureService.create(createdFloorNode?.properties?.key,
                structure?.spaceInput, realm, authorization, language)

            }

          }
        }
      }
      else if (structure?.transactionInput?.transactionType == "2") {   //update

        const space = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPACE],
          { isDeleted: false, code: structure?.spaceInput?.code },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false
        );
        if (space?.length > 0) {
          await this.structureService.update(space?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput, realm, ["Space"], authorization, language)
        }
      }
      else if (structure?.transactionInput?.transactionType == "3") {   //block
        const space = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPACE],
          { isDeleted: false, code: structure?.spaceInput?.code },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false
        );
        if (space?.length > 0) {

          await this.structureService.update(space?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput, realm, ["Space"], authorization, language);
        }
      }
      else if (structure?.transactionInput?.transactionType == "4") {   //unblock
        const space = await this.neo4jService.findChildrensByIdAndFilters(
          +facilityRoot[0].get('n').identity.low,
          [Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPACE],
          { isDeleted: false, code: structure?.spaceInput?.code },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          false
        );
        if (space?.length > 0) {
          await this.structureService.update(space?.[0]?.get('children')?.properties?.key,
            structure?.spaceInput, realm, ["Space"], authorization, language);
        }
      }
    }
    catch (error) {
      //throw  error;
      console.log(error)
    }
  }
}
