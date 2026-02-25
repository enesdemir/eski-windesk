import { Injectable, HttpException } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { BaseFormdataObject } from 'src/common/baseobject/base.formdata.object';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';

import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { node_not_found } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
const DOMParser = require('dom-parser');
import eval from '../dmn-evulator/dmn-eval';

@Injectable()
export class DMNRepository {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
  ) {}
  async createTaskByDecisionV2(dmnObject: { dmnId: string; dmnValue: string }, createData: any, header) {
    try {
      const { dmnId, dmnValue } = dmnObject;

      const result = await eval(dmnId, dmnValue, createData.params);

      return result[0];
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createDecisionForNeo4j(data, header) {
    try {
      const { realm } = header;
      let parser = new DOMParser();
      const doc = parser.parseFromString(data.taskDmn);

      let dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      let dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false },
        ['DecisionModelNotation'],
        { isDeleted: false, dmnId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        let dmnObject = new BaseFormdataObject();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, { dmnValue: data.taskDmn, dmnId });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return 'dmn added';
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async updateTaskDecision(data, header) {
    try {
      let parser = new DOMParser();
      const doc = parser.parseFromString(data.taskDmn);

      let dmnNode = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotation'], {
        isDeleted: false,
        dmnId:
          doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2].attributes[0].value,
      });

      if (!dmnNode) {
        throw new HttpException(node_not_found({}), 404);
      } else {
        await this.neo4jService.updateByIdAndFilter(
          dmnNode[0].get('n').identity.low,
          dmnNode[0].get('n').labels,
          {},
          [],
          { dmnValue: data.taskDmn },
        );

        return 'dmn updated successfully';
      }
    } catch (error) {
      if (error?.response?.code) {
        switch (error?.response?.code) {
          case CustomTreeError.NODE_NOT_FOUND:
            // there_is_no_dmn();
            break;

          default:
            break;
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findOneDmnByDmnId(dmnId: string, header) {
    try {
      const { realm } = header;

      let dnmNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false },
        ['DecisionModelNotation'],
        { isDeleted: false, dmnId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      // let dnmNode= await this.neo4jService.findByLabelAndFilters(['DecisionModelNotation'],{isDeleted:false,dmnId});

      return {
        dmnId: dnmNode[0].get('children').properties.dmnId,
        dmnValue: dnmNode[0].get('children').properties.dmnValue,
      };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
