import { HttpException, Inject, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j';

import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';

import { DecisionModelNotation } from '../entities/dmn.entity';

import { DmnInterface } from 'src/common/interface/dmn.interface';
import { CreateDmnDto } from '../dto/create-dmn.dto';
import { RelationName } from 'src/common/const/relation.name.enum';
import { there_is_no_dmn, there_is_no_dmn_object } from 'src/common/const/custom.task.error';
import { CustomTaskError } from 'src/common/const/custom.task.enum';
import { BaseDmnObjectOgm } from 'src/common/baseobject/base.dmn.object';

import emptyDmnObject from '../objects/empty.dmn.object';
import emptyDmnObjectWorkflow from '../objects/empty.dmn.object-workflow';
import emptyDmnObjectSla from '../objects/empty.dmn.object-sla';
import emptyDmnObjectGroup from '../objects/empty.dmn.object-group';
import emptyDmnObjectNotification from '../objects/empty.dmn.object-notification';
import { DMN2ModelClass } from '../model/dmn.model';
import { OgmService } from 'src/ogm/ogm.service';

const DOMParser = require('dom-parser');

/**
 * Dmn Repository For Database Reactions
 */

@Injectable()
export class DmnRepository extends DMN2ModelClass {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,

    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly configService: ConfigService,
    private readonly neo4jService: Neo4jService,
  ) {
    super(ogmService);
  }

  async create(data: CreateDmnDto, header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObject('empty_dmn').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: data.name },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: data.name,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createGenericDmn(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObject('DMN_WO_Generic').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'DMN_WO_Generic' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'DMN_WO_Generic',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async createMobileDmn(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObject('DMN_WO_Mobile').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'DMN_WO_Mobile' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'DMN_WO_Mobile',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findAll(header) {
    try {
      const { realm } = header;

      const dnmNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      // let dnmNode= await this.neo4jService.findByLabelAndFilters(['DecisionModelNotation'],{isDeleted:false, isCanceled:false,dmnId});

      return dnmNodes.map((dnmNode) => {
        return {
          id: dnmNode.get('children').identity.low,
          labels: dnmNode.get('children').labels,
          name: dnmNode.get('children').properties.name,
          dmnId: dnmNode.get('children').properties.dmnId,
          dmnValue: dnmNode.get('children').properties.dmnValue,
        };
      });
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findAllWithPagination(neo4jQuery, header) {
    try {
      const { realm } = header;
      const dmnRootNode = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (dmnRootNode.length === 0) {
        throw new HttpException('dmn root node not found', 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        dmnRootNode[0].get('n').identity.low,
        dmnRootNode[0].get('n').labels,
        {},
        [],
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
      );

      const dmnList = children.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        item.get('children').properties['labels'] = item.get('children').labels;
        return item.get('children').properties;
      });

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        dmnRootNode[0].get('n').identity.low,
        dmnRootNode[0].get('n').labels,
        {},
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      totalCount = totalCount[0].get('count').low;

      const finalResponse = { dmnList, totalCount };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findById(dmnId: string, header) {
    try {
      const { realm } = header;

      const root = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (root.length == 0) {
        throw new HttpException('dmn root not found', 404);
      }

      const dmnNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        root[0].get('n').identity.low,
        root[0].get('n').labels,
        { isDeleted: false, isCanceled: false, realm },
        Number(dmnId),
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length == 0) {
        throw new HttpException('dmn not found', 404);
      }

      return {
        id: dmnNode[0].get('children').identity.low,
        labels: dmnNode[0].get('children').labels,
        name: dmnNode[0].get('children').properties.name,
        dmnId: dmnNode[0].get('children').properties.dmnId,
        dmnValue: dmnNode[0].get('children').properties.dmnValue,
      };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findOneByName(name: string, header: any) {
    try {
      const { realm } = header;
      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (dmnNode.length == 0) {
        throw new HttpException('dmn not found', 404);
      }
      return {
        id: dmnNode[0].get('children').identity.low,
        labels: dmnNode[0].get('children').labels,
        name: dmnNode[0].get('children').properties.name,
        dmnId: dmnNode[0].get('children').properties.dmnId,
        dmnValue: dmnNode[0].get('children').properties.dmnValue,
      };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async remove(id: string, header) {
    try {
      const { realm } = header;
      const root = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (root.length == 0) {
        throw new HttpException('dmn root not found', 404);
      }

      const dmnNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        root[0].get('n').identity.low,
        root[0].get('n').labels,
        { isDeleted: false, isCanceled: false, realm },
        Number(id),
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length == 0) {
        throw new HttpException('dmn not found', 404);
      }

      // if (dmnNode[0].get('children').properties.canDelete === false) {
      //   throw new HttpException(dmnNode[0].get('children').properties.name + ' can not be deleted', 400);
      // }

      await this.neo4jService.updateByIdAndFilter(
        dmnNode[0].get('children').identity.low,
        dmnNode[0].get('children').labels,
        {},
        [],
        { isDeleted: true, isCanceled: false },
      );

      return { success: true, message: 'dmn deleted successfully' };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async update(id, data, header) {
    try {
      const { realm } = header;
      const root = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (root.length == 0) {
        throw new HttpException('dmn root not found', 404);
      }

      const dmnNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        root[0].get('n').identity.low,
        root[0].get('n').labels,
        { isDeleted: false, isCanceled: false, realm },
        Number(id),
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!dmnNode) {
        throw new HttpException(there_is_no_dmn_object(), 404);
      }

      const parser = new DOMParser();
      const doc = parser.parseFromString(data.dmnValue);

      const dmnId =
        doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2].attributes[0].value;

      await this.neo4jService.updateByIdAndFilter(
        dmnNode[0].get('children').identity.low,
        dmnNode[0].get('children').labels,
        {},
        [],
        { dmnValue: data.dmnValue, dmnId },
      );

      return { success: true, message: 'dmn updated successfully' };
    } catch (error) {
      if (error?.response?.code) {
        switch (error?.response?.code) {
          case CustomTaskError.DMN_NOT_FOUND:
            there_is_no_dmn();
            break;

          default:
            break;
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async createGenericDmnV2(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObject('DMN_WO_GenericV2').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'Work Space' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'Work Space',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createGenericDmnForWorkFlow(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObjectWorkflow('DMN_WO_GenericV3').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'Work Flow' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'Work Flow',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createGenericDmnForSLA(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObjectSla('DMN_WO_GenericV4').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'SLA' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'SLA',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createGenericDmnForGroup(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObjectGroup('DMN_WO_GenericV5').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'Group' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'Group',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createGenericDmnForNotification(header) {
    try {
      const { realm } = header;
      const parser = new DOMParser();
      const dmnValue = emptyDmnObjectNotification('DMN_WO_GenericV6').dmn;
      const doc = parser.parseFromString(dmnValue);

      const dmnId = await doc.getElementsByTagName('decision')[doc.getElementsByTagName('decision').length - 2]
        .attributes[0].value;

      const dmnNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['DecisionModelNotations'],
        { realm, isDeleted: false, isCanceled: false },
        ['DecisionModelNotation'],
        { isDeleted: false, isCanceled: false, name: 'Notification' },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (dmnNode.length > 0) {
        throw new HttpException('dmn node zaten var', 404);
      } else {
        const dmnObject = new BaseDmnObjectOgm();

        const finalDecisionModelNotationsObject = assignDtoPropToEntity(dmnObject, {
          dmnValue,
          dmnId,
          name: 'Notification',
          canDelete: false,
        });
        const dmnNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
          'DecisionModelNotation',
        ]);
        const dmnParent = await this.neo4jService.findByLabelAndFilters(['DecisionModelNotations'], {
          realm,
          isDeleted: false,
          isCanceled: false,
        });
        await this.neo4jService.addRelations(dmnNode.identity.low, dmnParent[0].get('n').identity.low);

        return {
          success: true,
          message: 'dmn added',
        };
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
