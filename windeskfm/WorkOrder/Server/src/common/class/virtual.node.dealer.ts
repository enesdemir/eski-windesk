import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import * as moment from 'moment';
import { CreateKafka, CreateKafkaObject, UpdateKafka } from '../const/kafka.object.type';
import { RelationName } from '../const/relation.name.enum';
import { BaseVirtualNodeEntityOgm, VirtualNode } from '../baseobject/virtual.node';
import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { ids } from 'webpack';
import { getCurrentTimeForTimeZone } from '../func/common.func';

@Injectable()
export class VirtualNodeHandler {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly configService: ConfigService,
  ) {}

  async createVirtualNode(idLabel: IdentifierLabelDto, parentUrl: string, virtualNodeObjectArray: CreateKafka[]) {
    try {
      const { identifier: id, label } = idLabel;
      // const parentNode = await this.neo4jService.findByIdAndFilters(id, {});
      const parentNode = await this.neo4jService.findByIdAndFilters(
        +id,
        label,
        { isDeleted: false, isCanceled: false },
        [],
      );

      virtualNodeObjectArray.forEach(async (item) => {
        const virtualNode = new BaseVirtualNodeEntityOgm();

        let url = (await this.configService.get(item.url)) + '/' + item.referenceId;
        if (item['urlType'] == 'POST') {
          url = await this.configService.get(item.url);
        }
        virtualNode['url'] = url;
        virtualNode['urlType'] = item['urlType'];
        virtualNode['referenceId'] = item.referenceId;
        virtualNode['referenceLabel'] = item.referenceLabel;
        virtualNode['type'] = item.type;

        const createdVirtualNode = await this.neo4jService.createNode(virtualNode, item.labels);

        // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
        //   id,
        //   {},
        //   createdVirtualNode.identity.low,
        //   {},
        //   item.relationNameForThisDatabase,
        // );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +id,
          label,
          { isDeleted: false, isCanceled: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false, isCanceled: false },
          item.relationNameForThisDatabase,
          { isDeleted: false, isCanceled: false },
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

        //const parentLabels = parentNode.labels;
        //parentLabels.push(Neo4jLabelEnum.VIRTUAL);
        const itemKafkaObject: CreateKafkaObject = {
          parentId: item.referenceId,
          parentLabel: item.referenceLabel,
          referenceId: parentNode.identity.low,
          referenceLabel: parentNode.labels,
          url: parentUrl,
          relationName: item.relationNameForTargetDatabase,
          virtualNodeLabels: parentNode.labels,
        };

        await this.kafkaService.producerSendMessage(item.kafkaTopic, JSON.stringify(itemKafkaObject));
        return createdVirtualNode;
      });
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async updateVirtualNode(idLabel: IdentifierLabelDto, parentUrl, props: CreateKafka[]) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { identifier: id, label } = idLabel;
      props.map(async (item) => {
        const virtualNode = await this.neo4jService.findChildrensByIdAndFilters(
          +id,
          label,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          item.relationNameForThisDatabase,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (virtualNode[0].get('children').properties.referenceId !== item.referenceId) {
          let url = this.configService.get(item.url);
          if (item.urlType == 'GET') {
            url = url + '/' + item.referenceId;
          }
          const virtualNodeLabels = virtualNode[0].get('parent').labels;
          virtualNodeLabels.push('Virtual');
          const updatedByKafkaObject = {
            exParentId: virtualNode[0].get('children').properties.referenceId,
            exParentLabel: virtualNode[0].get('children').properties.referenceLabel,
            newParentId: item.referenceId,
            newParentLabel: item.referenceLabel,
            referenceId: virtualNode[0].get('parent').identity.low,
            url: parentUrl,
            relationName: item.relationNameForTargetDatabase,
            virtualNodeLabels,
          };
          await this.kafkaService.producerSendMessage(item.kafkaTopic, JSON.stringify(updatedByKafkaObject));

          await this.neo4jService.updateByIdAndFilter(
            virtualNode[0].get('children').identity.low,
            virtualNode[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [],
            {
              url,
              referenceId: item.referenceId,
              updatedAt: currentDateTimeAsUTC,
            },
          );
        }
      });
    } catch (error) {
      console.log(error);
      const code = error.response?.code;
      if (code) {
        throw new HttpException(error.response, error.status);
      }
      throw new HttpException(error.response, error.status);
    }
  }
}
