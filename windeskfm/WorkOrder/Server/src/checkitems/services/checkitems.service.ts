import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import {
  CheckItem,
  CreateCheckItemInput,
  CreateCheckItemValueInput,
  UpdateCheckItemInput,
} from 'src/graphql/gql-types';
import { CheckItemsInterface } from 'src/common/interface/checkitems.interface';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

import { CheckItemEntity, CheckItemValueEntity } from '../entities/types.entity';
import { RelationName } from 'src/common/const/relation.name.enum';
import { assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';

@Injectable()
export class CheckItemsService {
  constructor(
    @Inject(RepositoryEnums.CHECK_ITEMS)
    private readonly checkItemsRepository: CheckItemsInterface<CheckItem>,
    private readonly baseRepository: BaseRepository,
  ) {}

  
  async createCheckItem(createCheckItemDto: CreateCheckItemInput, header) {
    try {
      const { realm } = header;
      const { checkItems, checkListId } = createCheckItemDto;
      const checkList = await this.baseRepository.findParentsByRealm(NODE_NOTE_FOUND, {
        sourceNode: {
          sourceId: +checkListId,
          sourceLabels: [Neo4jLabelEnum.CHECKLIST],
          sourceProps: { isDeleted:false, isCanceled:false },
        },
        targetNode: {
          targetLabels: [Neo4jLabelEnum.CHECKLISTS],
          targetProps: { isDeleted:false, isCanceled:false },
        },
        relation: {
          relationName: RelationName.PARENT_OF,
          relationProperties: { isDeleted:false, isCanceled:false },
        },
      });

      const checkItemsNode = await this.baseRepository.getNode({
        node: { labels: [Neo4jLabelEnum.CHECKITEMS], props: { isDeleted:false, isCanceled:false, realm } },
      });

      checkItems.forEach(async (checkItem) => {
        const checkItemEntity = new CheckItemEntity();
        const checkItemFinalObject = assignDtoPropToEntity(checkItemEntity, checkItem);
        const checkItemNode = await this.baseRepository.createNode({
          labels: [Neo4jLabelEnum.CHECKITEM],
          properties: checkItemFinalObject,
        });
        await this.baseRepository.addRelationV2({
          sourceNode: {
            sourceId: +checkListId,
            sourceLabels: [Neo4jLabelEnum.CHECKLIST],
            sourceProps: { isDeleted:false, isCanceled:false },
          },
          targetNode: {
            targetId: checkItemNode.identity.low,
            targetLabels: checkItemNode.labels,
            targetProps: { isDeleted:false, isCanceled:false },
          },
          relation: { relationName: RelationName.INCLUDES, relationProperties: { isDeleted:false, isCanceled:false } },
        });

        await this.baseRepository.addRelationV2({
          sourceNode: {
            sourceId: checkItemsNode[0].get('n').identity.low,
            sourceLabels: checkItemsNode[0].get('n').labels,
            sourceProps: { isDeleted:false, isCanceled:false },
          },
          targetNode: {
            targetId: checkItemNode.identity.low,
            targetLabels: checkItemNode.labels,
            targetProps: { isDeleted:false, isCanceled:false },
          },
          relation: { relationName: RelationName.PARENT_OF },
        });
      });

      return checkList.get('children');
    } catch (error) {
      throw new Error(error);
    }
  }


  async updateCheckItem(updateCheckItemDto: UpdateCheckItemInput, header) {
    try {
      const { id, payload } = updateCheckItemDto;
      const checkItem = await this.baseRepository.findParentsByRealm(NODE_NOTE_FOUND, {
        sourceNode: {
          sourceId: +id,
          sourceLabels: [Neo4jLabelEnum.CHECKITEM],
          sourceProps: { isDeleted:false, isCanceled:false },
        },
        targetNode: {
          targetLabels: [Neo4jLabelEnum.CHECKITEMS],
          targetProps: { isDeleted:false, isCanceled:false },
        },
        relation: {
          relationName: RelationName.PARENT_OF,
          relationProperties: { isDeleted:false, isCanceled:false },
        },
      });

      return await this.checkItemsRepository.update(id, payload, header);
    } catch (err) {
      throw new Error(err);
    }
  }


  async deleteCheckItem(id, header) {
    try {
      const checkItem = await this.baseRepository.findParentsByRealm(NODE_NOTE_FOUND, {
        sourceNode: {
          sourceId: +id,
          sourceLabels: [Neo4jLabelEnum.CHECKITEM],
          sourceProps: { isDeleted:false, isCanceled:false },
        },
        targetNode: {
          targetLabels: [Neo4jLabelEnum.CHECKITEMS],
          targetProps: { isDeleted:false, isCanceled:false },
        },
        relation: {
          relationName: RelationName.PARENT_OF,
          relationProperties: { isDeleted:false, isCanceled:false },
        },
      });
      return await this.checkItemsRepository.delete(id, header);
    } catch (error) {
      throw new Error(error);
    }
  }


  async getCheckItem(id, header) {
    return await this.checkItemsRepository.find(id, header);
  }

  async createCheckValue(createCheckItemValueInput: CreateCheckItemValueInput, headers) {
    try {
      const { checkItemId, checkListValueId } = createCheckItemValueInput;
      const checkExistence = await this.checkItemsRepository.CheckItemValueModel.find({
        selectionSet: `
         {
            id
            key
          }
        `,
        where: {
          CheckListValue_SINGLE: {
            id: checkListValueId,
          },
          CheckItem_SINGLE: {
            id: checkItemId,
          },
        },
      });
      const isUpdate = checkExistence.length !== 0;
      const hasValue = !!createCheckItemValueInput?.inputValue;
      const checkValueEntity = new CheckItemValueEntity();
      if (hasValue) checkValueEntity.inputValue = JSON.stringify(createCheckItemValueInput?.inputValue);
      if (isUpdate) {
        const update = await this.checkItemsRepository.CheckItemValueModel.update({
          selectionSet: `
            {
                checkItemValues{
                    id
                    key
                    labels
              }
            }
          `,
          where: { id: +checkExistence[0].id },
          update: {
            ...checkValueEntity,
            key: checkExistence[0].key,
          },
        });

        console.log(JSON.stringify(update, null, 2));
        return update.checkItemValues[0];
      } else {
        const creation = await this.checkItemsRepository.CheckItemModel.update({
          selectionSet: `
            {
              checkItems {
                CheckItemValue {
                  id
                  key
                  labels
                }
              }
            }
          `,
          where: { id: +checkItemId },
          update: {
            CheckItemValue: [
              {
                create: [
                  {
                    edge: { isDeleted:false, isCanceled:false },
                    node: {
                      name: 'CheckItemValue',
                      ...checkValueEntity,
                      CheckListValue: {
                        connect: [{ edge: { isDeleted:false, isCanceled:false }, where: { node: { id: checkListValueId } } }],
                      },
                    },
                  },
                ],
              },
            ],
          },
        });

        console.log(JSON.stringify(creation, null, 2));
        return creation.checkItems[0].CheckItemValue[0];
      }
    } catch (e) {
      throw e;
    }
  }
}
