import { HttpException, Injectable } from '@nestjs/common';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { VirtualNode } from '../baseobject/virtual.node';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { RelationName } from '../const/relation.name.enum';

@Injectable()
export class VirtualNodeCreator {
  constructor(private readonly neo4jService: Neo4jService) {}

  async createVirtualNode(
    idLabel: IdentifierLabelDto,
    virtualNodeLabels: string[],
    virtualNodeObject: object,
    relationName: string,
    relationFilters?: object,
  ) {
    try {
      const { identifier: id, label } = idLabel;
      const virtualNode = new VirtualNode();
      virtualNodeObject = assignDtoPropToEntity(virtualNode, virtualNodeObject);

      const createdVirtualNode = await this.neo4jService.createNode(virtualNodeObject, virtualNodeLabels);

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
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        relationName,
        { isDeleted: false, ...relationFilters },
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
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      return createdVirtualNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
