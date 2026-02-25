import { HttpException, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import { RelationName } from '../const/relation.name.enum';
import { getCurrentTimeForTimeZone } from '../func/common.func';

@Injectable()
export class NodeRelationHandler {
  constructor(private readonly neo4jService: Neo4jService) {}
  async getOldCategoriesById(id: string, label: string[], relation: string) {
    const oldCategories = await this.neo4jService.findChildrensByIdAndFilters(
      +id,
      label,
      { isDeleted: false, isCanceled: false },
      [],
      { isDeleted: false, isCanceled: false },
      relation,
      { isDeleted: false, isCanceled: false },
      1,
    );

    if (oldCategories.length > 0) {
      return oldCategories;
    }
    return [];
  }
  async getOldCategories(key: string, label: string[], relation: string) {
    const oldCategories = await this.neo4jService.findChildrensByLabelsAndFilters(
      label,
      { isDeleted: false, isCanceled: false, key: key },
      [],
      { isDeleted: false, isCanceled: false },
      relation,
      { isDeleted: false, isCanceled: false },
      1,
    );
    if (oldCategories.length > 0) {
      return oldCategories;
    }
    return [];
  }

  async getNewCategories(realm: string, code: string, rootLabel: string) {
    if (code == undefined || realm == undefined) {
      return [];
    }
    const newCategories = await this.neo4jService.findChildrensByLabelsAndFilters(
      [rootLabel],
      { isDeleted: false, isCanceled: false, realm: realm },
      [],
      { isDeleted: false, isCanceled: false, code: code },
      RelationName.PARENT_OF,
      { isDeleted: false, isCanceled: false },
      '',
    );

    if (newCategories.length > 0) {
      return newCategories;
    }
    return [];
  }

  async manageNodesRelations(
    categoriesArr: object[],
    newCategoriesArr: object[],
    relationArr: string[],
    _root_idArr: IdentifierLabelDto[],
  ) {
     let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    if (categoriesArr && categoriesArr.length > 0) {
      for (let j = 0; j < categoriesArr.length; j++) {
        let categories = categoriesArr[j];
        let newCategories = newCategoriesArr[j];
        let relation = relationArr[j];
        let _root_id = _root_idArr[j].identifier;
        let _label = _root_idArr[j].label;
        if (
          (categories['length'] == 0 && newCategories['length'] > 0) ||
          (categories['length'] > 0 &&
            newCategories['length'] > 0 &&
            categories[0]['_fields'][1]['properties'].code != newCategories[0]['_fields'][1]['properties'].code)
        ) {
          for (let i = 0; i < categories['length']; i++) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +_root_id,
              _label,
              { isDeleted: false, isCanceled: false },
              categories[i]['_fields'][1].identity.low,
              categories[i]['_fields'][1].labels,
              { isDeleted: false, isCanceled: false },
              relation,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false,  updatedAt: currentDateTimeAsUTC },
              RelationDirection.RIGHT,
            );
          }

          for (let i = 0; i < newCategories['length']; i++) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              +_root_id,
              _label,
              { isDeleted: false, isCanceled: false },
              newCategories[i]['_fields'][1].identity.low,
              newCategories[i]['_fields'][1].labels,
              { isDeleted: false, isCanceled: false },
              relation,
              { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC },
              RelationDirection.RIGHT,
            );
          }
        }
      }
    } else {
      for (let j = 0; j < newCategoriesArr.length; j++) {
        let newCategories = newCategoriesArr[j];
        let relation = relationArr[j];
        let _root_id = _root_idArr[j].identifier;
        let _label = _root_idArr[j].label;
        for (let i = 0; i < newCategories['length']; i++) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +_root_id,
            _label,
            { isDeleted: false, isCanceled: false },
            newCategories[i]['_fields'][1].identity.low,
            newCategories[i]['_fields'][1].labels,
            { isDeleted: false, isCanceled: false },
            relation,
            { isDeleted: false, isCanceled: false, createdAt: currentDateTimeAsUTC, updatedAt: currentDateTimeAsUTC },
            RelationDirection.RIGHT,
          );
        }
      }
    }
  }
  async deleteNodesRelations(categoriesArr: object[], relationArr: string[], _root_idArr: IdentifierLabelDto[]) {
    for (let j = 0; j < categoriesArr.length; j++) {
      let categories = categoriesArr[j];
      let relation = relationArr[j];
      let _root_id = _root_idArr[j].identifier;
      let _label = _root_idArr[j].label;

      if (categories && categories['length'] > 0) {
        for (let i = 0; i < categories['length']; i++) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +_root_id,
            _label,
            { isDeleted: false, isCanceled: false },
            categories[i]['_fields'][1].identity.low,
            categories[i]['_fields'][1].labels,
            { isDeleted: false, isCanceled: false },
            relation,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }
      }
    }
  }
}
