import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { I18NEnums } from '../const/i18n.enum';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { LazyLoadingInterface } from 'src/common/interface/lazyLoading.interface';
import { RelationName } from '../const/relation.name.enum';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';

@Injectable()
export class LazyLoadingRepository implements LazyLoadingInterface {
  constructor(private readonly neo4jService: Neo4jService) {}

  //NEO4J REVISED
  async loadByLabel(
    label: string[],
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      // const firstLevelChildren = await this.neo4jService.findChildrensByLabelsAndFiltersWithNotLabelsOneLevel(
      //   [label],
      //   rootFilters,
      //   [''],
      //   [],
      //   childerenFilters,
      //   excluted_labels_for_children,
      // );

      const firstLevelChildren = await this.neo4jService.findChildrensByLabelAndNotLabels(
        label,
        rootFilters,
        [],
        [],
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          // const firstLevelChildrensChildren = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
          //   [],
          //   { key: item.get('children').properties.key },
          //   [],
          //   childrensChildFilter,
          //   'PARENT_OF',
          // );

          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByLabelsAndFilters(
            [item.get('children').labels],
            { key: item.get('children').properties.key },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
        }),
      );

      return {
        ...node[0].get('n').properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByKey(
    key: string,
    leafType = '',
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_children: string[] = [''],
  ) {
    //   try {
    //     const node = await this.neo4jService.findByLabelAndFilters([], { key, ...rootFilters });
    //     if (!node.length) {
    //       throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key } }, HttpStatus.NOT_FOUND);
    //     }
    //     const firstLevelChildren = await this.neo4jService.findChildrensByLabelsAndFiltersWithNotLabelsOneLevel(
    //       [],
    //       { key, ...rootFilters },
    //       [''],
    //       [],
    //       childerenFilters,
    //       excluded_labels_for_children,
    //     );
    //     if (!firstLevelChildren.length) {
    //       return { ...node[0].get('n').properties };
    //     }
    //     const root_id = node[0].get('n').identity.low;
    //     const children = await Promise.all(
    //       firstLevelChildren.map(async (item) => {
    //         const firstLevelChildrensChildren = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
    //           [],
    //           { key: item.get('children').properties.key },
    //           [],
    //           childrensChildFilter,
    //           'PARENT_OF',
    //         );
    //         return {
    //           labels: item.get('children').labels,
    //           ...item.get('children').properties,
    //           id: item.get('children').identity.low,
    //           leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
    //         };
    //       }),
    //     );
    //     return {
    //       ...node[0].get('n').properties,
    //       id: root_id,
    //       leaf: children.length <= 0,
    //       children,
    //     };
    //   } catch (error) {
    //     throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    //   }
  }
  async loadByPath(
    path: string[],
    label: string[],
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
  ) {
    // try {
    //   const rootWithChildren: any = await this.loadByLabel(
    //     label,
    //     leafType,
    //     rootFilters,
    //     childerenFilters,
    //     childrensChildFilter,
    //     excluded_labels_for_parent,
    //     {},
    //   );
    //   // referans tutucu
    //   const temp: any = new Map();
    //   for (const item of rootWithChildren.children) {
    //     temp[item.key] = item;
    //   }
    //   delete rootFilters['realm'];
    //   for (const item of path) {
    //     let loadedChildren = await this.loadByKey(
    //       item,
    //       leafType,
    //       rootFilters,
    //       childerenFilters,
    //       childrensChildFilter,
    //       excluded_labels_for_children,
    //     );
    //     if (loadedChildren.children) {
    //       temp[item].children = loadedChildren.children.map((child: any) => ({
    //         ...child,
    //         id: child.id,
    //         leaf: child.leaf,
    //       }));
    //       for (const it of temp[item].children) {
    //         temp[it.key] = it;
    //       }
    //     }
    //   }
    //   return rootWithChildren;
    // } catch (error) {
    //   throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    // }
  }

  //NEO4J REVISED
  async loadClassificationWithPath(path: IdentifierLabelDto[], realm: string, language: string) {
    try {
      const rootWithChildren: any = await this.getClassificationRootAndChildrenByLanguageAndRealm(realm, language);

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      for (const item of path) {
        const loadedChildren = await this.loadClassification(item, null);
        temp[item['identifier']].children = loadedChildren.children.map((child: any) => ({
          ...child.properties,
          id: child.identity.low,
          leaf: child.leaf,
        }));
        for (const it of temp[item['identifier']].children) {
          temp[it.key] = it;
        }
      }
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED..
  async getClassificationRootAndChildrenByLanguageAndRealm(realm: string, language: string) {
    try {
      const root_node = await this.neo4jService.findByLabelAndFilters(
        ['Classification'],
        { isDeleted: false, realm: realm },
        [],
      );
      root_node[0]['_fields'][0]['properties']['label'] = root_node[0]['_fields'][0]['labels'];
      const root_id = root_node[0]['_fields'][0]['identity'].low;
      // const firstNodes = await this.neo4jService.findChildrensByIdOneLevel(
      //   root_id,
      //   { isDeleted: false },
      //   [],
      //   { isDeleted: false },
      //   'PARENT_OF',
      // );

      const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
        root_id,
        ['Classification'],
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      let childrenByLanguage = [];
      firstNodes.forEach((element) => {
        element['_fields'][1]['labels'].forEach((label) => {
          if (label.endsWith('_' + language)) {
            element['_fields'][1].properties.label = [label];
            childrenByLanguage.push({
              id: element['_fields'][1].identity.low,
              label: label,
              properties: element['_fields'][1].properties,
            });
          }
        });
      });

      //const childrenByLanguage = firstNodes.filter((item) => item['_fields'][1]['labels'][0].endsWith('_' + language));

      const children = await Promise.all(
        childrenByLanguage.map(async (item) => {
          // const temp = await this.neo4jService.findChildrensByIdOneLevel(
          //   item['_fields'][1]['identity'].low,
          //   { isDeleted: false },
          //   [],
          //   { isDeleted: false },
          //   'PARENT_OF',
          // );
          const temp = await this.neo4jService.findChildrensByIdAndFilters(
            item['id'],
            [item['label']],
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );
          return {
            ...item.properties,
            id: item.id,
            leaf: temp.length <= 0,
          };
        }),
      );
      console.log({
        ...root_node[0]['_fields'][0].properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      });
      return {
        ...root_node[0]['_fields'][0].properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  //NEO4J REVISED..
  async loadClassification(keylabel: IdentifierLabelDto, header) {
    const { identifier: key, label } = keylabel;
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, { key, isDeleted: false }, []);

      node[0].get('n').properties['label'] = node[0].get('n').labels;

      if (!node) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: key } }, HttpStatus.NOT_FOUND);
      }
      // const temp2 = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
      //   [],
      //   { isDeleted: false, key },
      //   [],
      //   { canDisplay: true, isDeleted: false },
      //   'PARENT_OF',
      // );

      const temp2 = await this.neo4jService.findChildrensByLabelsAndFilters(
        label,
        { isDeleted: false, key },
        [],
        { canDisplay: true, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const children = temp2.map((item) => item.get('children'));
      for (const item of children) {
        // const childrenOfItem = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
        //   [],
        //   { isDeleted: false, key: item.properties.key },
        //   [],
        //   { canDisplay: true, isDeleted: false },
        //   'PARENT_OF',
        // );
        item.properties.label = item.labels;
        const childrenOfItem = await this.neo4jService.findChildrensByLabelsAndFilters(
          item.labels,
          { isDeleted: false, key: item.properties.key },
          [],
          { canDisplay: true, isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        item.leaf = childrenOfItem.map((item) => item.get('children')).length <= 0;
      }
      console.log({ ...node[0].get('n'), ...children });
      return { ...node[0].get('n'), children };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  //NEO4J REVISED..
  async getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
    realm: string,
    language: string,
    isActive: boolean,
  ) {
    try {
      const root_node = await this.neo4jService.findByLabelAndFilters(
        ['Classification'],
        { isDeleted: false, realm: realm, isActive },
        [],
      );
      root_node[0]['_fields'][0]['properties']['label'] = root_node[0]['_fields'][0]['labels'];
      const root_id = root_node[0]['_fields'][0]['identity'].low;
      // const firstNodes = await this.neo4jService.findChildrensByIdOneLevel(
      //   root_id,
      //   { isDeleted: false, isActive },
      //   [],
      //   { isDeleted: false, isActive },
      //   'PARENT_OF',
      // );

      const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
        root_id,
        root_node[0]['_fields'][0]['labels'],
        { isDeleted: false, isActive },
        [],
        { isDeleted: false, isActive },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      // const childrenByLanguage = firstNodes.filter((item) => item['_fields'][1]['labels'][0].endsWith('_' + language));
      let childrenByLanguage = [];
      firstNodes.forEach((element) => {
        element['_fields'][1]['labels'].forEach((label) => {
          if (label.endsWith('_' + language)) {
            element['_fields'][1].properties.label = [label];
            childrenByLanguage.push({
              id: element['_fields'][1].identity.low,
              label: label,
              properties: element['_fields'][1].properties,
            });
          }
        });
      });

      const children = await Promise.all(
        childrenByLanguage.map(async (item) => {
          // const temp = await this.neo4jService.findChildrensByIdOneLevel(
          //   item['_fields'][1]['identity'].low,
          //   { isDeleted: false, isActive },
          //   [],
          //   { isDeleted: false, isActive },
          //   'PARENT_OF',
          // );

          const temp = await this.neo4jService.findChildrensByIdAndFilters(
            item.id,
            [item.label],
            // item['_fields'][1]['labels'],
            { isDeleted: false, isActive },
            [],
            { isDeleted: false, isActive },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          return {
            ...item.properties,
            id: item.id,
            leaf: temp.length <= 0,
          };
        }),
      );

      return {
        ...root_node[0]['_fields'][0].properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  //NEO4J REVISED..
  async loadClassificationByIsActive(keylabel: IdentifierLabelDto, header, isActive: boolean) {
    const { identifier: key, label } = keylabel;
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, { key, isActive });
      node[0].get('n').properties['label'] = node[0].get('n').labels;

      if (!node) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: key } }, HttpStatus.NOT_FOUND);
      }
      // const temp2 = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
      //   [],
      //   { isDeleted: false, key, isActive },
      //   [],
      //   { canDisplay: true, isDeleted: false, isActive },
      //   'PARENT_OF',
      // );
      const temp2 = await this.neo4jService.findChildrensByLabelsAndFilters(
        label,
        { isDeleted: false, key, isActive },
        [],
        { canDisplay: true, isDeleted: false, isActive },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const children = temp2.map((item) => item.get('children'));
      for (const item of children) {
        // const childrenOfItem = await this.neo4jService.findChildrensByLabelsAndRelationNameOneLevel(
        //   [],
        //   { isDeleted: false, key: item.properties.key, isActive },
        //   [],
        //   { canDisplay: true, isDeleted: false, isActive },
        //   'PARENT_OF',
        // );
        item.properties.label = item.labels;
        const childrenOfItem = await this.neo4jService.findChildrensByLabelsAndFilters(
          item.properties.labels,
          { isDeleted: false, key: item.properties.key, isActive },
          [],
          { canDisplay: true, isDeleted: false, isActive },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        item.leaf = childrenOfItem.map((item) => item.get('children')).length <= 0;
      }
      return { ...node[0].get('n'), children };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  //NEO4J REVISED
  async loadClassificationWithPathByIsActive(
    path: IdentifierLabelDto[],
    realm: string,
    language: string,
    isActive: boolean,
  ) {
    try {
      const rootWithChildren: any = await this.getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
        realm,
        language,
        isActive,
      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      for (const item of path) {
        const loadedChildren = await this.loadClassificationByIsActive(item, null, isActive);
        temp[item['key']].children = loadedChildren.children.map((child: any) => ({
          ...child.properties,
          id: child.identity.low,
          leaf: child.leaf,
        }));
        for (const it of temp[item['key']].children) {
          temp[it.key] = it;
        }
      }
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
