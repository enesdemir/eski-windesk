import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { catchError, firstValueFrom, map } from 'rxjs';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject, UpdateKafkaObject } from 'src/common/const/kafka.object.type';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { ComponentService } from '../services/component.service';
import * as moment from 'moment';
import { UseFilters } from '@nestjs/common';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('componentListener')
@Unprotected()
export class ComponentListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly componentService: ComponentService,
  ) {}

  @EventPattern('createComponentRelation')
  async createComponentRelation(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']
    console.log(labels);
    console.log(message.parentId);

    const parentNode = await this.neo4jService.findByIdAndFilters(+message.parentId, labels, { isDeleted: false }, []);

    if (!parentNode) {
      throw new HttpException('node_not_found()', 400);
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

  @EventPattern('createStructureAssetRelation')
  async createAssetListener(@Payload() message, @Headers('realm') realm) {
    if (!message?.referenceKey || !message?.parentKey) {
      throw new HttpException('key is not available on kafka object', 400);
    }
    const component = await this.componentService.findOneNode(message?.parentKey, realm);
    //check if facilityStructure exist
    const structurePromise = await this.httpService
      .get(`${process.env.STRUCTURE_URL}/${message?.referenceKey}`)
      .pipe(
        catchError(() => {
          throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
        }),
      )
      .pipe(map((response) => response.data));
    const structure = await firstValueFrom(structurePromise);

    if (!structure) {
      return 'structure not found';
    }
    const virtualFacilityStructureObject = message;

    const { parentKey } = virtualFacilityStructureObject;

    let virtualNode = new VirtualNode();

    virtualNode = assignDtoPropToEntity(virtualNode, virtualFacilityStructureObject);

    const value = await this.neo4jService.createNode(virtualNode, ['Virtual', 'Structure']);

    // await this.neo4jService.addRelationWithRelationNameByKey(parentKey, value.properties.key, 'INSIDE_IN');
    await this.neo4jService.addRelationByLabelsAndFiltersAndRelationName(
      [Neo4jLabelEnum.COMPONENT],
      { key: parentKey, isDeleted: false },
      value.labels,
      { key: value.properties.key, isDeleted: false },
      RelationName.LOCATED_IN,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    // await this.neo4jService.addRelationWithRelationNameByKey(parentKey, value.properties.key, 'HAS_VIRTUAL_RELATION');

    await this.neo4jService.addRelationByLabelsAndFiltersAndRelationName(
      [Neo4jLabelEnum.COMPONENT],
      { key: parentKey, isDeleted: false },
      value.labels,
      { key: value.properties.key, isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
  }

  @EventPattern('deleteStructure')
  async deleteAssetListener(@Payload() message, @Headers('realm') realm) {
    if (!message.value?.referenceKey) {
      throw new HttpException('key is not provided by service', 400);
    }
    const component = await this.componentService.findOneNode(message?.key, realm);
    //check if asset exist
    const structurePromise = await this.httpService
      .get(`${process.env.STRUCTURE_URL}/${message?.referenceKey}`)
      .pipe(
        catchError(() => {
          throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
        }),
      )
      .pipe(map((response) => response.data));

    const structure = await firstValueFrom(structurePromise);

    if (!structure) {
      return 'structure not found';
    }

    await this.neo4jService.write(`match (n:Virtual ) where n.referenceKey=$key set n.isDeleted=true return n`, {
      key: message.value.referenceKey,
    });
  }

  @EventPattern('deleteAssetFromStructure')
  async deleteAssetFromStructureListener(@Payload() message, @Headers('realm') realm) {
    if (!message.value?.referenceKey || !message?.key) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const component = await this.componentService.findOneNode(message.value?.key, realm);

    //check if asset exist
    const structurePromise = await this.httpService
      .get(`${process.env.STRUCTURE_URL}/${message?.referenceKey}`)
      .pipe(
        catchError(() => {
          throw new HttpException('connection refused due to connection lost or wrong data provided', 502);
        }),
      )
      .pipe(map((response) => response.data));

    // const relationExistanceBetweenVirtualNodeAndNodeByKey = await this.neo4jService.findNodeByKeysAndRelationName(
    //   message.value.key,
    //   message.value.referenceKey,
    //   'INSIDE_IN',
    // );

    const relationExistanceBetweenVirtualNodeAndNodeByKey = await this.neo4jService.findChildrensByLabelsAndFilters(
      message.value.labels,
      { isDeleted: false, key: message.key },
      [Neo4jLabelEnum.VIRTUAL],
      { isDeleted: false, referencekey: message.referenceKey },
      RelationName.LOCATED_IN,
      { isDeleted: false },
      1,
    );

    const virtualNodeId = relationExistanceBetweenVirtualNodeAndNodeByKey[0]['_fields'][1].identity.low;
    console.log(relationExistanceBetweenVirtualNodeAndNodeByKey[0]['_fields'][1].identity.low);

    // await this.neo4jService.deleteVirtualNode(virtualNodeId);
    await this.neo4jService.updateByIdAndFilter(virtualNodeId, [Neo4jLabelEnum.VIRTUAL], { isDeleted: false }, [], {
      isDeleted: false,
    });
  }

  @EventPattern('updateComponentRelation')
  async updateComponentListener(@Payload() message) {
    if (!message.value?.referenceId) {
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
      [Neo4jLabelEnum.COMPONENT],
      { isDeleted: false },
      +newVirtualNode.identity.low,
      virtualObject.virtualNodeLabels,
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +virtualObject.newParentId,
      [Neo4jLabelEnum.COMPONENT],
      { isDeleted: false },
      +newVirtualNode.identity.low,
      virtualObject.virtualNodeLabels,
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
  }
  @EventPattern('deleteVirtualNodeOfComponent')
  async deleteVirtualNodeOfComponentListener(@Payload() message, @Headers('realm') realm) {
    if (!message.value?.exParentId || !message?.referenceId) {
      throw new HttpException('Ex-compnent or reference id is not provided by service', 400);
    }
    await this.neo4jService.write(
      `match (n:Component) where id(n) = $id match(m:Virtual {referenceId: $referenceId}) match(n)-[:HAS_VIRTUAL_RELATION]->(m) detach delete m`,
      {
        id: message.value.exParentId,
        referenceId: message.value?.referenceId,
      },
    );
  }
}
