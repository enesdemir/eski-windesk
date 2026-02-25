import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { CheckItemEntity } from '../entities/checklists.entity';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import * as moment from 'moment';
import { Node_Not_Found } from 'src/common/const/custom.classification.error';
import { CheckListsInterface } from 'src/common/interface/checklists.interface';
import { CheckList, CreateCheckListInput } from 'src/graphql/gql-types';
import { getCurrentTimeForTimeZone, getUniqObjectArrByKey } from 'src/common/func/common.func';
import { CheckListModelClass } from '../model/checkLists.model';
import { ConfigService } from '@nestjs/config';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class CheckListsRepository extends CheckListModelClass implements CheckListsInterface<CheckList> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    protected readonly configService: ConfigService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  //NEO4J REVISED
  async create(createCheckListDto: CreateCheckListInput, header) {
    try {
      console.log(createCheckListDto);
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { realm, authorization, language } = header;

      const checkListsMainNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CHECKLISTS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      //  TEST TEST TEST amaçlı yazılmıştır

      // const currentStateRel = await this.CheckListModel.find({
      //   selectionSet:`
      //   {
      //   updatedAt
      //   validityStatus

      //   }
      //   `,
      //   where: {id: 2764}
      //  });

      //  console.log( 'updatedAt ========', currentStateRel[0].updatedAt);
      //  console.log( 'validityStatus ========', currentStateRel[0].validityStatus);
      //  console.log( 'fark ========', currentStateRel[0].updatedAt - currentStateRel[0].validityStatus);
      //  let upd = await this.neo4jService.getLocalDateTime(currentStateRel[0].updatedAt);
      //  let validity = await this.neo4jService.getLocalDateTime(currentStateRel[0].validityStatus);

      //  console.log( 'fark2  ========', upd.second - validity.second);

      if (!checkListsMainNode.length) Node_Not_Found();

      const checkItemEntity = new CheckItemEntity();
      delete checkItemEntity['isActive'];
      const checkItemFinalObject = assignDtoPropToEntity(checkItemEntity, createCheckListDto);
      const checkList = await this.neo4jService.createNode(checkItemFinalObject, [Neo4jLabelEnum.CHECKLIST]);
      const createdAt = currentDateTimeAsUTC;

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        checkListsMainNode[0].get('n').identity.low,
        checkListsMainNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        checkList.identity.low,
        checkList.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false, createdAt },
      );
      const checkListTypesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CHECKLIST_TYPE], {
        realm,
        code: createCheckListDto.checkListType,
        isDeleted: false,
        isCanceled: false,
      });
      if (!checkListTypesNode.length) Node_Not_Found();

      for (let index = 0; index < checkListTypesNode.length; index++) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          checkList.identity.low,
          checkList.labels,
          { isDeleted: false, isCanceled: false },
          checkListTypesNode[index].get('n').identity.low,
          checkListTypesNode[index].get('n').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.CLASSIFICATION_OF,
          { isDeleted: false, isCanceled: false, createdAt },
        );
      }

      const response = { id: checkList.identity.low, labels: checkList.labels, properties: checkList.properties };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async update(id, payload, header) {
    try {
      console.log('update Check listt');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { realm, authorization, language } = header;

      const checkListsMainNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CHECKLISTS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (!checkListsMainNode.length) Node_Not_Found();

      const checkListNode = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.CHECKLIST], {
        isDeleted: false,
        isCanceled: false,
      });

      //if (!checkListNode.length) Node_Not_Found()
      const updatedAt = currentDateTimeAsUTC;
      const createdAt = currentDateTimeAsUTC;
      payload['updatedAt'] = updatedAt;

      if (payload?.checkListType) {
        const checkListTypesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CHECKLIST_TYPE], {
          realm,
          code: payload.checkListType,
          isDeleted: false,
          isCanceled: false,
        });
        if (!checkListTypesNode.length) Node_Not_Found();

        const checkCheckListTypeExists = await this.neo4jService.findChildrensByIdAndFilters(
          +id,
          [Neo4jLabelEnum.CHECKLIST],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.CHECKLIST_TYPE],
          { realm, isDeleted: false, isCanceled: false },
          RelationName.CLASSIFICATION_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (!checkCheckListTypeExists.length) {
          for (let index = 0; index < checkListTypesNode.length; index++) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              +id,
              [Neo4jLabelEnum.CHECKLIST],
              { isDeleted: false, isCanceled: false },
              checkListTypesNode[index].get('n').identity.low,
              checkListTypesNode[index].get('n').labels,
              { isDeleted: false, isCanceled: false },
              RelationName.CLASSIFICATION_OF,
              { isDeleted: false, isCanceled: false, createdAt, updatedAt },
            );
          }
        } else {
          if (checkCheckListTypeExists[0].get('children').properties.code !== payload.checkListType) {
            for (let index = 0; index < checkCheckListTypeExists.length; index++) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                +id,
                [Neo4jLabelEnum.CHECKLIST],
                { isDeleted: false, isCanceled: false },
                checkCheckListTypeExists[index].get('children').identity.low,
                checkCheckListTypeExists[index].get('children').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CLASSIFICATION_OF,
                { isDeleted: false, isCanceled: false },
                { isDeleted: true, isCanceled: false, updatedAt },
              );
            }

            for (let index = 0; index < checkListTypesNode.length; index++) {
              await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                +id,
                [Neo4jLabelEnum.CHECKLIST],
                { isDeleted: false, isCanceled: false },
                checkListTypesNode[index].get('n').identity.low,
                checkListTypesNode[index].get('n').labels,
                { isDeleted: false, isCanceled: false },
                RelationName.CLASSIFICATION_OF,
                { isDeleted: false, isCanceled: false, createdAt, updatedAt },
              );
            }
          }
        }
      }

      const updatedListNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.CHECKLIST],
        { isDeleted: false, isCanceled: false },
        [],
        payload,
      );

      const response = {
        id: updatedListNode.identity.low,
        labels: updatedListNode.labels,
        properties: updatedListNode.properties,
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async delete(id, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { realm, authorization, language } = header;
      const checkListNode = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.CHECKLIST], {
        isDeleted: false,
        isCanceled: false,
      });
      const updatedAt = currentDateTimeAsUTC;
      const updatedListNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.CHECKLIST],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: true, isCanceled: false, icActive: false, updatedAt },
      );
      const response = {
        id: updatedListNode.identity.low,
        labels: updatedListNode.labels,
        properties: updatedListNode.properties,
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async addRelation(
    mainNodeInfo: { mainNodeId: string; mainNodeLabel: string[]; mainNodeProps },
    nodeArray: [{ id: string; labels: string[]; props: object[] }],
    nodeArrayProps,
    relationName: string,
    relationProperties,
  ) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { mainNodeId, mainNodeLabel, mainNodeProps } = mainNodeInfo;
      const createdAt = currentDateTimeAsUTC;
      relationProperties['createdAt'] = createdAt;
      relationProperties['updatedAt'] = createdAt;

      const checkListCheckİtems = await this.neo4jService.findChildrensByIdAndFilters(
        +mainNodeId,
        mainNodeLabel,
        mainNodeProps,
        nodeArray[0].labels,
        nodeArrayProps,
        relationName,
        relationProperties,
        1,
      );

      const checkItems = checkListCheckİtems.map((checkItem) => {
        return checkItem.get('children').identity.low;
      });

      const finalNodeArray = getUniqObjectArrByKey('id', nodeArray).filter((checkitem) => {
        if (!checkItems.includes(+checkitem['id'])) {
          return checkitem;
        }
      });

      const checkListNode = await this.neo4jService.findByIdAndFilters(+mainNodeId, mainNodeLabel, mainNodeProps);
      for (let index = 0; index < finalNodeArray.length; index++) {
        const relationPropertiesFinalObject = assignDtoPropToEntity(relationProperties, finalNodeArray[index]['props']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +mainNodeId,
          mainNodeLabel,
          mainNodeProps,
          +finalNodeArray[index]['id'],
          finalNodeArray[index]['labels'],
          nodeArrayProps,
          relationName,
          relationPropertiesFinalObject,
        );
      }
      const response = {
        id: checkListNode.identity.low,
        labels: checkListNode.labels,
        properties: checkListNode.properties,
      };

      return response;
    } catch (error) {
      throw error;
    }
  }

  async updateRelation(
    mainNodeInfo: { mainNodeId: string; mainNodeLabel: string[]; mainNodeProps },
    nodeArray,
    nodeArrayProps,
    relationName: string,
    relationProperties,
    updateRelationProperties,
    header,
  ) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { mainNodeId, mainNodeLabel, mainNodeProps } = mainNodeInfo;
      const updatedAt = currentDateTimeAsUTC;
      updateRelationProperties['updatedAt'] = updatedAt;
      const checkListNode = await this.neo4jService.findByIdAndFilters(+mainNodeId, mainNodeLabel, mainNodeProps);
      for (let index = 0; index < nodeArray.length; index++) {
        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +mainNodeId,
          mainNodeLabel,
          mainNodeProps,
          +nodeArray[index]['id'],
          nodeArray[index]['labels'],
          nodeArrayProps,
          relationName,
          relationProperties,
          updateRelationProperties,
        );
      }
      const response = {
        id: checkListNode.identity.low,
        labels: checkListNode.labels,
        properties: checkListNode.properties,
      };

      return response;
    } catch (error) {
      throw error;
    }
  }

  async getCheckItems(id: string, header) {
    try {
      return await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.CHECKLIST],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.CHECKITEM],
        { isDeleted: false, isCanceled: false },
        RelationName.INCLUDES,
        { isDeleted: false, isCanceled: false },
        '',
      );
    } catch (error) {
      throw error;
    }
  }
}
