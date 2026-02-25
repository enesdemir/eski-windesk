import { HttpException, Injectable } from '@nestjs/common';
import {
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import { RelationName } from '../const/relation.name.enum';

@Injectable()
export class NodeRelationHandler {
  constructor(private readonly neo4jService: Neo4jService) {}

  async getOldCategories(key: string, label: string[], relation: string): Promise<any> {
    // const oldCategories = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
    //   [],
    //   { isDeleted: false, key: key },
    //   [],
    //   { isDeleted: false },
    //   relation,
    //   RelationDirection.RIGHT,
    // );
    const oldCategories = await this.neo4jService.findChildrensByLabelsAndFilters(
      label,
      { isDeleted: false, key: key },
      [],
      { isDeleted: false },
      relation,
      { isDeleted: false },
      1,
    );
    if (oldCategories.length > 0) {
      return oldCategories;
    }
    return [];
  }

  async getNewCategories(realm: string, code: string): Promise<any> {
    if (code == undefined || realm == undefined) {
      return [];
    }
    // const newCategories = await this.neo4jService.findChildrensByLabelsAndFilters(
    //   ['Classification'],
    //   { isDeleted: false, realm: realm },
    //   [],
    //   { isDeleted: false, code: code},
    // );

    const newCategories = await this.neo4jService.findChildrensByLabelsAndFilters(
      [Neo4jLabelEnum.CLASSIFICATION],
      { isDeleted: false, realm: realm },
      [],
      { isDeleted: false, code: code },
      RelationName.PARENT_OF,
      { isDeleted: false },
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
            // await this.neo4jService.deleteRelationByIdAndRelationNameWithoutFilters(
            //   +_root_id,
            //   categories[i]['_fields'][1].identity.low,
            //   relation,
            //   RelationDirection.RIGHT
            // );

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +_root_id,
              _label,
              { isDeleted: false },
              categories[i]['_fields'][1].identity.low,
              categories[i]['_fields'][1].labels,
              { isDeleted: false },
              relation,
              { isDeleted: false },
              { isDeleted: true },
              RelationDirection.RIGHT,
            );
          }

          for (let i = 0; i < newCategories['length']; i++) {
            // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
            //   +_root_id,
            //   { isDeleted: false },
            //   newCategories[i]['_fields'][1].identity.low,
            //   { isDeleted: false },
            //   relation,
            //   RelationDirection.RIGHT
            // );

            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              +_root_id,
              _label,
              { isDeleted: false },
              newCategories[i]['_fields'][1].identity.low,
              newCategories[i]['_fields'][1].labels,
              { isDeleted: false },
              relation,
              { isDeleted: false },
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
          // await this.neo4jService.addRelationByIdAndRelationNameWithFilters(
          //   +_root_id,
          //   { isDeleted: false },
          //   newCategories[i]['_fields'][1].identity.low,
          //   { isDeleted: false },
          //   relation,
          //   RelationDirection.RIGHT
          // );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +_root_id,
            _label,
            { isDeleted: false },
            newCategories[i]['_fields'][1].identity.low,
            newCategories[i]['_fields'][1].labels,
            { isDeleted: false },
            relation,
            { isDeleted: false },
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
          // await this.neo4jService.deleteRelationByIdAndRelationNameWithoutFilters(
          //   +_root_id,
          //   categories[i]['_fields'][1].identity.low,
          //   relation,
          //   RelationDirection.RIGHT
          // );

          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +_root_id,
            _label,
            { isDeleted: false },
            categories[i]['_fields'][1].identity.low,
            categories[i]['_fields'][1].labels,
            { isDeleted: false },
            relation,
            { isDeleted: false },
            { isDeleted: true },
            RelationDirection.RIGHT,
          );
        }
      }
    }
  }
}
