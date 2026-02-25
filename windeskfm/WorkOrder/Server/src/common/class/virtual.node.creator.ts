import { HttpException, Injectable } from '@nestjs/common';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { BaseVirtualNodeEntityOgm, VirtualNode } from '../baseobject/virtual.node';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { RelationName } from '../const/relation.name.enum';

@Injectable()
export class VirtualNodeCreator {
  constructor(private readonly neo4jService: Neo4jService) {}

  async createVirtualNode(
    idLabel: IdentifierLabelDto,
    virtualNodeLabels: string[],
    virtualNodeObject: any,
    relationName: string,
    relationFilters?: object,
  ) {
    try {
      const { identifier: id, label } = idLabel;
      const foundVirtualNodesRecords = await this.neo4jService.findByLabelAndFilters(virtualNodeLabels, {
        referenceId: virtualNodeObject?.referenceId,
        isDeleted: false,
        isCanceled: false,
      });
      const virtualNode = new BaseVirtualNodeEntityOgm();
      virtualNodeObject = assignDtoPropToEntity(virtualNode, virtualNodeObject);
      // check if the virtual node exists

      let createdVirtualNode;
      if (!foundVirtualNodesRecords.length)
        createdVirtualNode = await this.neo4jService.createNode(virtualNodeObject, virtualNodeLabels);
      else createdVirtualNode = foundVirtualNodesRecords[0].get('n');
      // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
      //   id,
      //   {},
      //   createdVirtualNode.identity.low,
      //   {},
      //   relationName,
      // );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +id,
        label,
        { isDeleted: false, isCanceled: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false, isCanceled: false },
        relationName,
        { isDeleted: false, isCanceled: false, ...relationFilters },
        RelationDirection.RIGHT,
      );
      // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
      //   id,
      //   {},
      //   createdVirtualNode.identity.low,
      //   {},
      //   RelationName.HAS_VIRTUAL_RELATION,
      // );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +id,
        label,
        { isDeleted: false, isCanceled: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      return createdVirtualNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
