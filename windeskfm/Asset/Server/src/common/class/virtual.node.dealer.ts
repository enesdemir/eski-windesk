import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import * as moment from 'moment';
import { CreateKafka, CreateKafkaObject, CreateKafkaObjectAmount, UpdateKafka } from '../const/kafka.object.type';
import { RelationName } from '../const/relation.name.enum';
import { VirtualNode } from '../baseobject/virtual.node';
import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { VirtualRelationInfoDto, VirtualRelationInfoDtoAmount } from '../commonDto/identifier.label.dto';
import { HttpRequestHandler } from './http.request.helper.class';

@Injectable()
export class VirtualNodeHandler {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
  ) {}

  async createVirtualNodeWithAmountProp(
    idLabel: VirtualRelationInfoDtoAmount,
    parentUrl: string,
    virtualNodeObjectArray: CreateKafka[],
    header,
  ) {
    try {
      const { id, label, trId, amount } = idLabel;

      const { realm, authorization } = header;
      // const parentNode = await this.neo4jService.findByIdAndFilters(id, {});
      const parentNode = await this.neo4jService.findByIdAndFilters(+id, label, { isDeleted: false }, []);

      virtualNodeObjectArray.forEach(async (item) => {
        const virtualNode = new VirtualNode();

        let url = (await this.configService.get(item.url)) + '/' + item.referenceId;
        console.log(url);

        if (item['urlType'] == 'POST') {
          url = await this.configService.get(item.url);
        }
        let node;

        if (item.urlType == 'GET') {
          node = await this.httpService.get(url, { authorization });
        } else {
          node = await this.httpService.post(
            url,
            {
              identifier: item.referenceId.toString(),
              label: item.referenceLabel,
            },
            { authorization },
          );
        }
        const virtualNodelabels = item.labels.map((item) => {
          return item;
        });
        virtualNodelabels.push('Virtual');
        virtualNode['url'] = url;
        virtualNode['urlType'] = item['urlType'];
        virtualNode['referenceId'] = item.referenceId;
        virtualNode['referenceLabel'] = item.referenceLabel;
        virtualNode['class'] = item.referenceLabel[0];
        virtualNode['type'] = item.type;
        virtualNode['virtualPropertyField'] = item.virtualPropertyField;
        virtualNode['name'] = node.properties[item.virtualPropertyField];
        virtualNode['trId'] = trId;
        virtualNode['amount'] = amount;

        const createdVirtualNode = await this.neo4jService.createNode(virtualNode, virtualNodelabels);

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
          { isDeleted: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false },
          item.relationNameForThisDatabase,
          { isDeleted: false, trId },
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
          { isDeleted: false, trId },
          RelationDirection.RIGHT,
        );

        //const parentLabels = parentNode.labels;
        //parentLabels.push(Neo4jLabelEnum.VIRTUAL);
        const itemKafkaObject: CreateKafkaObjectAmount = {
          parentId: item.referenceId,
          parentLabel: item.referenceLabel,
          referenceId: parentNode.identity.low,
          referenceLabel: parentNode.labels,
          url: parentUrl,
          relationName: item.relationNameForTargetDatabase,
          virtualNodeLabels: parentNode.labels,
          virtualPropertyFieldForTargetDatabase: item.virtualPropertyFieldForTargetDatabase,
          name: parentNode.properties[item.virtualPropertyFieldForTargetDatabase],
          trId: trId,
          amount: amount,
          reserved: 0,
        };

        await this.kafkaService.producerSendMessage(item.kafkaTopic, JSON.stringify(itemKafkaObject));
      });
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createVirtualNode(
    idLabel: VirtualRelationInfoDto,
    parentUrl: string,
    virtualNodeObjectArray: CreateKafka[],
    header,
  ) {
    try {
      const { id, label, trId } = idLabel;

      const { realm, authorization } = header;
      // const parentNode = await this.neo4jService.findByIdAndFilters(id, {});
      const parentNode = await this.neo4jService.findByIdAndFilters(+id, label, { isDeleted: false }, []);

      virtualNodeObjectArray.forEach(async (item) => {
        const virtualNode = new VirtualNode();

        let url = (await this.configService.get(item.url)) + '/' + item.referenceId;
        console.log(url);

        if (item['urlType'] == 'POST') {
          url = await this.configService.get(item.url);
        }
        let node;

        if (item.urlType == 'GET') {
          node = await this.httpService.get(url, { authorization });
        } else {
          node = await this.httpService.post(
            url,
            {
              identifier: item.referenceId.toString(),
              label: item.referenceLabel,
            },
            { authorization },
          );
        }
        const virtualNodelabels = item.labels.map((item) => {
          return item;
        });
        virtualNodelabels.push('Virtual');
        virtualNode['url'] = url;
        virtualNode['urlType'] = item['urlType'];
        virtualNode['referenceId'] = item.referenceId;
        virtualNode['referenceLabel'] = item.referenceLabel;
        virtualNode['class'] = item.referenceLabel[0];
        virtualNode['type'] = item.type;
        virtualNode['virtualPropertyField'] = item.virtualPropertyField;
        virtualNode['name'] = node.properties[item.virtualPropertyField];
        virtualNode['trId'] = trId;
        
        // add code for structure
        if(item.code){
          virtualNode['code'] = item.code;
        }
 
  

        const createdVirtualNode = await this.neo4jService.createNode(virtualNode, virtualNodelabels);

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
          { isDeleted: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false },
          item.relationNameForThisDatabase,
          { isDeleted: false, trId },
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
          { isDeleted: false, trId },
          RelationDirection.RIGHT,
        );

        //const parentLabels = parentNode.labels;
        //parentLabels.push(Neo4jLabelEnum.VIRTUAL);
        const itemKafkaObject: CreateKafkaObjectAmount = {
          parentId: item.referenceId,
          parentLabel: item.referenceLabel,
          referenceId: parentNode.identity.low,
          referenceLabel: parentNode.labels,
          url: parentUrl,
          relationName: item.relationNameForTargetDatabase,
          virtualNodeLabels: parentNode.labels,
          virtualPropertyFieldForTargetDatabase: item.virtualPropertyFieldForTargetDatabase,
          name: parentNode.properties[item.virtualPropertyFieldForTargetDatabase],
          trId: trId,
        };

        await this.kafkaService.producerSendMessage(item.kafkaTopic, JSON.stringify(itemKafkaObject));
      });
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async updateVirtualNode(idLabel: VirtualRelationInfoDto, parentUrl, props: CreateKafka[], header) {
    try {
      const { authorization } = header;
      const { id, label, trId } = idLabel;
      
      await Promise.all(props.map(async (item) => {
        const virtualNode = await this.neo4jService.findChildrensByIdAndFilters(
          +id,
          label,
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          item.relationNameForThisDatabase,
          { isDeleted: false },
          1,
        );

        let node;

        if (virtualNode[0].get('children').properties.referenceId !== item.referenceId) {
          let url;
          if (item['urlType'] == 'POST') {
            url = await this.configService.get(item.url);
          } else {
            url = (await this.configService.get(item.url)) + '/' + item.referenceId;
          }

          if (item.urlType == 'GET') {
            node = await this.httpService.get(url, { authorization });
          } else {
            node = await this.httpService.post(
              url,
              {
                identifier: item.referenceId.toString(),
                label: item.referenceLabel,
              },
              { authorization },
            );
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
            trId: trId,
          };
          await this.kafkaService.producerSendMessage(item.kafkaTopic, JSON.stringify(updatedByKafkaObject));

          await this.neo4jService.updateByIdAndFilter(
            virtualNode[0].get('children').identity.low,
            virtualNode[0].get('children').labels,
            { isDeleted: false },
            [],
            {
              name: node.properties[virtualNode[0].get('children').properties.virtualPropertyField],
              url,
              referenceId: item.referenceId,
              referenceLabel: item.referenceLabel,
              updatedAt: moment().toISOString(true),
              trId,
              code: item.code,
            },
          );
        }
      }));
      
      return true;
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
