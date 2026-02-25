import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';

import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject, UpdateKafkaObject } from 'src/common/const/kafka.object.type';
import * as moment from 'moment';
import { has_not_reference_key } from 'src/common/const/custom.error.object';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { InjectModel } from '@nestjs/mongoose';
import { LogDocument } from './schemas/log.schema';
import { Model } from 'mongoose';
import { MongoSchemaEnum } from './dto/sap.response.dto';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';
import { SapService } from './sap.service';
import { ConfigService } from '@nestjs/config';
import { VirtualEntity } from './entities/header.entity';

@Controller('sapListener')
@Unprotected()
export class SapListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @InjectModel(MongoSchemaEnum.LOG) private readonly logModel: Model<LogDocument>,
    private readonly sapService: SapService,
  ) {}

  @EventPattern('changedTypeOfSpare')
  async updateSpareTypeListener(@Payload() message) {
    try {
      const virtualObject = message;

      const targetTypeNode = await this.neo4jService.findByIdAndFilters(
        message.targetTypeId,
        ['Type', 'Virtual'],
        { isDeleted: false },
        [],
      );

      const virtualSpareNode = await this.neo4jService.findByLabelAndFilters(['Spare', 'Virtual'], {
        referenceId: message.id,
      });

      const parentType = await this.neo4jService.getParentByIdAndFilters(
        virtualSpareNode[0].get('n').identity.low,
        virtualSpareNode[0].get('n').labels,
        { isDeleted: false },
        ['Type', 'Virtual'],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        parentType[0].get('parent').identity.low,
        parentType[0].get('parent').labels,
        { isDeleted: false },
        virtualSpareNode[0].get('n').identity.low,
        virtualSpareNode[0].get('n').labels,
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        { isDeleted: true },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        targetTypeNode.identity.low,
        ['Type', 'Virtual'],
        { isDeleted: false },
        virtualSpareNode[0].get('n').identity.low,
        virtualSpareNode[0].get('n').labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
      );
    } catch (error) {}
  }

  @EventPattern('changedTypeOfComponent')
  async updateComponentTypeListener(@Payload() message) {
    try {
      const virtualObject = message;

      const targetTypeNode = await this.neo4jService.findByIdAndFilters(
        message.targetTypeId,
        ['Type', 'Virtual'],
        { isDeleted: false },
        [],
      );

      const virtualSpareNode = await this.neo4jService.findByLabelAndFilters(['Component', 'Virtual'], {
        referenceId: message.id,
      });

      const parentType = await this.neo4jService.getParentByIdAndFilters(
        virtualSpareNode[0].get('n').identity.low,
        virtualSpareNode[0].get('n').labels,
        { isDeleted: false },
        ['Type', 'Virtual'],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        parentType[0].get('parent').identity.low,
        parentType[0].get('parent').labels,
        { isDeleted: false },
        virtualSpareNode[0].get('n').identity.low,
        virtualSpareNode[0].get('n').labels,
        { isDeleted: false },
        'PARENT_OF',
        { isDeleted: false },
        { isDeleted: true },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        targetTypeNode.identity.low,
        ['Type', 'Virtual'],
        { isDeleted: false },
        virtualSpareNode[0].get('n').identity.low,
        virtualSpareNode[0].get('n').labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
      );
    } catch (error) {}
  }

  @EventPattern('updateVirtualNode')
  async updateVirtualNodesListener(@Payload() message) {
    try {
      if (!message?.referenceId) {
        throw new HttpException('id is not provided by service', 400);
      }
      const virtualObject: UpdateKafkaObject = message;
      message?.node?.labels.push('Virtual');
      const virtualNodes = await this.neo4jService.findByLabelAndFilters(
        message?.node.labels,
        { isDeleted: false, referenceId: message?.referenceId },
        [],
      );

      let virtualNode;
      virtualNodes.forEach((item) => {
        if (item.get('n').properties.referenceId == virtualObject.referenceId) {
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
    } catch (error) {}
  }

  @EventPattern('deleteVirtualNodeRelations')
  async deleteRelationListener(@Payload() message) {
    console.log(message);
    try {
      if (!message?.referenceId) {
        throw new HttpException(has_not_reference_key(), 400);
      }
      const willDeleteVirtualNodes = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.VIRTUAL],
        {
          referenceId: message?.referenceId,
          isDeleted: false,
        },
        [],
      );

      willDeleteVirtualNodes.forEach(async (node) => {
        const updatedNode = await this.neo4jService.updateByIdAndFilter(
          node.get('n').identity.low,
          node.get('n').labels,
          { isDeleted: false },
          [],
          {
            isDeleted: true,
            updatedAt: moment().toISOString(true),
          },
        );
      });
    } catch (error) {
      const code = error.response?.code;

      if (code) {
        if (code === CustomTreeError.HAS_NOT_REFERENCE_KEY) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      }
      throw new HttpException(error, 500);
    }
  }

  @EventPattern('materialConsumption')
  async materialConsumption(@Payload() message) {
    try {
      const { data, header } = message;
      this.sapService.materialConsumption(data, header);
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }


  @EventPattern('createMahalVirtualNode')
  async createMahalVirtualNode(@Payload() message) {
    try {
      if (!message?.referenceId) {
        throw new HttpException('id is not provided by service', 400);
      }
      const { transactionId, transactionType, ...data } = message;
      const createObject =  assignDtoPropToEntity(new VirtualEntity(), data);
      const createdVirtualNode = await this.neo4jService.createNode(createObject, ["Virtual", Neo4jLabelEnum.SPACE]);

      const mahalNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.MAHAL],
        { isDeleted: false},
        ['Transaction'],
        { isDeleted: false, TRANSACTION_ID: transactionId, TRANSACTION_TYPE: transactionType },
        'TRANSACTIONRELATION',
        { isDeleted: false },
        1
      )
      if (mahalNode?.length > 0) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          mahalNode[0].get('parent').identity.low,
          mahalNode[0].get('parent').labels,
          { isDeleted: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false },
          'MAHALRELATION',
          { isDeleted: false },
        );
      }

      
      
    } catch (error) {}
  }
}
