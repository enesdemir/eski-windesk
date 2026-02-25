import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { I18NEnums } from '../const/i18n.enum';
import {
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
  required_fields_must_entered,
} from '@signumtte/sgnm-neo4j/dist';
import { LazyLoadingInterface } from 'src/common/interface/lazyLoading.interface';
import { RelationName } from '../const/relation.name.enum';
import { Neo4jLabelEnum } from '../const/neo4j.label.enum';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';

@Injectable()
export class LazyLoadingRepository implements LazyLoadingInterface {
  constructor(private readonly neo4jService: Neo4jService) {}

  async loadByLabel1(
    label: string,
    rootFilters: object,
    leafType: string,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters([label], rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('n').identity.low,
        node[0].get('n').labels,
        rootFilters,
        [],
        [],
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          // const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
          //   item.get('children').identity.low,
          //   item.get('children').labels,
          //   { key: item.get('children').properties.key },
          //   [],
          //   childrensChildFilter,
          //   RelationName.PARENT_OF,
          //   { isDeleted:false, isCanceled:false },
          //   1,
          // );
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            [],
            childrensChildFilter,
            excluted_labels_for_children,
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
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

  async loadByLabel(
    label: string,
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters([label], rootFilters);

      if (!node) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('n').identity.low,
        [label],
        rootFilters,
        [],
        [],
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            {},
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

  async loadByIdAndLabel(
    id: string,
    label: string,
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[] = [''],
    header: any,
  ) {
    try {
      const node = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        [label],
        { isDeleted: false, isCanceled: false },
        [],
        rootFilters,
        ['Root'],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      //const node = await this.neo4jService.findByLabelAndFilters([label], rootFilters);

      if (node.length == 0) {
        throw new HttpException(
          { key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: label } },
          HttpStatus.NOT_FOUND,
        );
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('children').identity.low,
        [label],
        { isDeleted: false, isCanceled: false },
        [],
        [],
        childerenFilters,
        excluted_labels_for_children,
        RelationName.PARENT_OF,
        {},
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('children').properties };
      }

      const root_id = node[0].get('children').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false, isCanceled: false },
            [],
            childrensChildFilter,
            RelationName.PARENT_OF,
            {},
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
        labels: node[0].get('children').labels,
        ...node[0].get('children').properties,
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
    rootLabels = [''],
    rootFilters: object,
    childrenLabels = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(rootLabels, { key, ...rootFilters });

      if (!node.length) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key } }, HttpStatus.NOT_FOUND);
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node[0].get('n').identity.low,
        rootLabels,
        { key, ...rootFilters },
        [],
        childrenLabels,
        childerenFilters,
        excluded_labels_for_children,
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!firstLevelChildren.length) {
        return { ...node[0].get('n').properties };
      }

      const root_id = node[0].get('n').identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
            item.get('children').identity.low,
            item.get('children').labels,
            { key: item.get('children').properties.key },
            [],
            [],
            childrensChildFilter,
            [],
            'PARENT_OF',
            { isDeleted: false, isCanceled: false },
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

  async loadByIdAndOrChildrenLabels(
    id: string,
    leafType = '',
    rootLabels = [''],
    rootFilters: object,
    childrenLabels = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      if (!rootLabels.includes(Neo4jLabelEnum.WORK_SPACES)) {
        const realmRootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +id,
          [],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACES],
          rootFilters,
          [Neo4jLabelEnum.ROOT],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (realmRootNode.length == 0) {
          throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
        }
      }

      delete rootFilters['realm'];
      const node = await this.neo4jService.findByIdAndFilters(+id, rootLabels, { ...rootFilters }, []);
      if (!node) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { id } }, HttpStatus.NOT_FOUND);
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabelsAndOrChildrenLabels(
        node.identity.low,
        rootLabels,
        { ...rootFilters },
        [],
        childrenLabels,
        childerenFilters,
        excluded_labels_for_children,
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!firstLevelChildren.length) {
        return { labels: node.labels, ...node.properties };
      }

      const root_id = node.identity.low;

      const children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false, isCanceled: false },
            [],
            [],
            childrensChildFilter,
            excluded_labels_for_children,
            'PARENT_OF',
            { isDeleted: false, isCanceled: false },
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
        labels: node.labels,
        ...node.properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadById(
    id: string,
    leafType = '',
    rootLabels = [''],
    rootFilters: object,
    childrenLabels = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      if (!rootLabels.includes(Neo4jLabelEnum.WORK_SPACES)) {
        const realmRootNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +id,
          [],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACES],
          rootFilters,
          [Neo4jLabelEnum.ROOT],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        if (realmRootNode.length == 0) {
          throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
        }
      }

      delete rootFilters['realm'];
      const node = await this.neo4jService.findByIdAndFilters(+id, rootLabels, { ...rootFilters }, []);
      if (!node) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { id } }, HttpStatus.NOT_FOUND);
      }

      const firstLevelChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
        node.identity.low,
        rootLabels,
        { ...rootFilters },
        [],
        childrenLabels,
        childerenFilters,
        excluded_labels_for_children,
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!firstLevelChildren.length) {
        node.properties.id = node.identity.low;
        return { labels: node.labels, ...node.properties };
      }

      const root_id = node.identity.low;

      let children = await Promise.all(
        firstLevelChildren.map(async (item) => {
          const firstLevelChildrensChildren = await this.neo4jService.findChildrensByIdAndNotLabels(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false, isCanceled: false },
            [],
            [],
            childrensChildFilter,
            excluded_labels_for_children,
            'PARENT_OF',
            { isDeleted: false, isCanceled: false },
            1,
          );

          let openTask;
          let unApprovedTask;
          if (item.get('children')?.labels?.includes(Neo4jLabelEnum.TASK)) {
            openTask = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').identity.low,
              item.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.CURRENT_STATE,
              { isDeleted: false, isCanceled: false, hasDone: false },
              1,
            );
            unApprovedTask = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').identity.low,
              item.get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.STATE],
              { isDeleted: false, isCanceled: false },
              RelationName.CURRENT_STATE,
              { isDeleted: false, isCanceled: false, hasApproved: false },
              1,
            );
            if (openTask && openTask?.length == 0 && unApprovedTask && unApprovedTask?.length == 0) {
              return null;
            }
          }

          return {
            labels: item.get('children').labels,
            ...item.get('children').properties,
            id: item.get('children').identity.low,
            leaf: firstLevelChildrensChildren.length <= 0 || item.get('children').labels.includes(leafType),
          };
        }),
      );

      children = children.filter((item) => item != null);

      return {
        labels: node.labels,
        ...node.properties,
        id: root_id,
        leaf: children.length <= 0,
        children,
      };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByPath(
    path: string[],
    label: string,
    leafType: string,
    rootLabels = [''],
    rootFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const rootWithChildren: any = await this.loadByLabel(
        label,
        leafType,
        rootFilters,
        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {},
      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      delete rootFilters['realm'];
      for (const item of path) {
        const loadedChildren = await this.loadByKey(
          item,
          leafType,
          rootLabels,
          rootFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
        );

        if (loadedChildren.children) {
          temp[item].children = loadedChildren.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          for (const it of temp[item].children) {
            temp[it.key] = it;
          }
        }
      }

      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByIdPath(
    path: string[],
    label: string,
    leafType: string,
    rootLabels = [''],
    rootFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const rootWithChildren: any = await this.loadByLabel(
        label,
        leafType,
        rootFilters,
        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {},
      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp['id_' + item.id] = item;
      }
      delete rootFilters['realm'];
      for (const item of path) {
        const loadedChildren = await this.loadById(
          item,
          leafType,
          rootLabels,
          rootFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
        );

        if (loadedChildren.children) {
          temp['id_' + item].children = loadedChildren.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          for (const it of temp['id_' + item].children) {
            temp['id_' + it.id] = it;
          }
        }
      }

      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadByIdPathAndNotRealmRootLabel(
    path: string[],
    id: string,
    label: string,
    leafType: string,
    rootLabels = [''],
    rootFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const rootWithChildren: any = await this.loadByIdAndLabel(
        id,
        label,
        leafType,
        rootFilters,
        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {},
      );

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp['id_' + item.id] = item;
      }
      temp['id_' + id] = {}; ///////////////// deneme için eklendi başarılı oldu, ama teslerden sonra kesinleştirilmeli
      delete rootFilters['realm'];
      for (const item of path) {
        const loadedChildren = await this.loadById(
          item,
          leafType,
          rootLabels,
          rootFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
        );

        if (loadedChildren.children) {
          try {
            temp['id_' + item].children = loadedChildren.children.map((child: any) => ({
              ...child,
              id: child.id,
              leaf: child.leaf,
            }));
          } catch {
            console.log(temp['id_' + item]);
          }

          for (const it of temp['id_' + item].children) {
            temp['id_' + it.id] = it;
          }
        }
      }

      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async loadClassificationWithPath(path: string[], realm: string, language: string) {
    try {
      const rootWithChildren: any = await this.getClassificationRootAndChildrenByLanguageAndRealm(realm, language);

      // referans tutucu
      const temp: any = new Map();

      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }
      for (const item of path) {
        const loadedChildren = await this.loadClassification(item, [temp[item].labels[0]], null);
        temp[item].children = loadedChildren.children.map((child: any) => ({
          ...child.properties,
          id: child.identity.low,
          leaf: child.leaf,
        }));
        for (const it of temp[item].children) {
          temp[it.key] = it;
        }
      }
      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getClassificationRootAndChildrenByLanguageAndRealm(realm: string, language: string) {
    try {
      const root_node = await this.neo4jService.findByLabelAndFilters(
        ['Classification'],
        { isDeleted: false, isCanceled: false, realm: realm },
        [],
      );
      const root_id = root_node[0]['_fields'][0]['identity'].low;
      // const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      //   root_id,
      //   root_node[0]['_fields'][0].labels,
      //   { isDeleted:false, isCanceled:false },
      //   [],
      //   { isDeleted:false, isCanceled:false },
      //   'PARENT_OF',
      //   {},
      //   1
      // );
      const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
        root_id,
        ['Classification'],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      const childrenByLanguage = firstNodes.filter((item) => item['_fields'][1]['labels'][0].endsWith('_' + language));

      const children = await Promise.all(
        childrenByLanguage.map(async (item) => {
          // const temp = await this.neo4jService.findChildrensByIdAndFilters(
          //   item['_fields'][1]['identity'].low,
          //   item['_fields'][1].labels,
          //   { isDeleted:false, isCanceled:false },
          //   [],
          //   { isDeleted:false, isCanceled:false },
          //   'PARENT_OF',
          //   {},
          // );
          const temp = await this.neo4jService.findChildrensByIdAndFilters(
            item['_fields'][1]['identity'].low,
            [item['_fields'][1]['labels'][0]],
            { isDeleted: false, isCanceled: false },
            [],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          return {
            ...item['_fields'][1].properties,
            labels: item['_fields'][1]['labels'],
            id: item['_fields'][1]['identity'].low,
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

  async loadClassification(key: string, label: string[], header) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(
        label,
        { key, isDeleted: false, isCanceled: false },
        [],
      );

      if (!node.length) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: key } }, HttpStatus.NOT_FOUND);
      }
      // const temp2 = await this.neo4jService.findChildrensByLabelAndNotLabels(
      //   [],
      //   { isDeleted:false, isCanceled:false, key },
      //   [],
      //   [],
      //   { canDisplay: true, isDeleted:false, isCanceled:false },
      //   [],
      //   'PARENT_OF',
      //   {},
      //   1
      // );
      const temp2 = await this.neo4jService.findChildrensByIdAndFilters(
        node[0].get('n').identity.low,
        label,
        { isDeleted: false, isCanceled: false, key },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const children = temp2.map((item) => item.get('children'));

      for (const item of children) {
        // const childrenOfItem = await this.neo4jService.findChildrensByLabelAndNotLabels(
        //   item.labels,
        //   { isDeleted:false, isCanceled:false, key: item.properties.key },
        //   [],
        //   [],
        //   { canDisplay: true, isDeleted:false, isCanceled:false },
        //   [],
        //   'PARENT_OF',
        //   {},
        //   1
        // );
        const childrenOfItem = await this.neo4jService.findChildrensByIdAndFilters(
          item.identity.low,
          item.labels,
          { isDeleted: false, isCanceled: false, key: item.properties.key },
          [],
          { canDisplay: true, isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        item.leaf = childrenOfItem.map((item) => item.get('children')).length <= 0;
        item.properties['labels'] = item.labels;
        item.properties['id'] = item.identity.low;
      }
      return { ...node[0].get('n'), children };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
    realm: string,
    language: string,
    isActive: boolean,
  ) {
    try {
      const root_node = await this.neo4jService.findByLabelAndFilters(
        ['Classification'],
        { isDeleted: false, isCanceled: false, realm: realm, isActive },
        [],
      );
      const root_id = root_node[0]['_fields'][0]['identity'].low;
      // const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
      //   root_id,
      //   root_node[0]['_fields'][0].labels,
      //   { isDeleted:false, isCanceled:false, isActive },
      //   [],
      //   { isDeleted:false, isCanceled:false, isActive },
      //   'PARENT_OF',
      //   {},
      //   1
      // );
      const firstNodes = await this.neo4jService.findChildrensByIdAndFilters(
        root_id,
        [root_node[0]['_fields'][0]['labels'][0]],
        { isDeleted: false, isCanceled: false, isActive },
        [],
        { isDeleted: false, isCanceled: false, isActive },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const childrenByLanguage = firstNodes.filter((item) => item['_fields'][1]['labels'][0].endsWith('_' + language));

      const children = await Promise.all(
        childrenByLanguage.map(async (item) => {
          // const temp = await this.neo4jService.findChildrensByIdAndFilters(
          //   item['_fields'][1]['identity'].low,
          //   item['_fields'][1].labels,
          //   { isDeleted:false, isCanceled:false, isActive },
          //   [],
          //   { isDeleted:false, isCanceled:false, isActive },
          //   'PARENT_OF',
          //   {},
          //   1
          // );
          const temp = await this.neo4jService.findChildrensByIdAndFilters(
            item['_fields'][1]['identity'].low,
            [item['_fields'][1]['labels'][0]],
            { isDeleted: false, isCanceled: false, isActive },
            [],
            { isDeleted: false, isCanceled: false, isActive },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          return {
            ...item['_fields'][1].properties,
            id: item['_fields'][1]['identity'].low,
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

  async loadClassificationByIsActive(key: string, label: string[], header, isActive: boolean) {
    try {
      const node = await this.neo4jService.findByLabelAndFilters(label, { key, isActive });

      if (!node) {
        throw new HttpException({ key: I18NEnums.CLASSIFICATION_NOT_FOUND, args: { key: key } }, HttpStatus.NOT_FOUND);
      }
      const temp2 = await this.neo4jService.findChildrensByLabelsAndFilters(
        label,
        { isDeleted: false, isCanceled: false, key, isActive },
        [],
        { canDisplay: true, isDeleted: false, isCanceled: false, isActive },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      const children = temp2.map((item) => item.get('children'));
      for (const item of children) {
        // const childrenOfItem = await this.neo4jService.findChildrensByLabelAndNotLabels(
        //   item.labels,
        //   { isDeleted:false, isCanceled:false, key: item.properties.key, isActive },
        //   [],
        //   [],
        //   { canDisplay: true, isDeleted:false, isCanceled:false, isActive },
        //   [],
        //   'PARENT_OF',
        //   {},
        //   1
        // );
        const childrenOfItem = await this.neo4jService.findChildrensByLabelsAndFilters(
          [item.properties.labels[0]],
          { isDeleted: false, isCanceled: false, key: item.properties.key, isActive },
          [],
          { canDisplay: true, isDeleted: false, isCanceled: false, isActive },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        item.leaf = childrenOfItem.map((item) => item.get('children')).length <= 0;
      }
      return { ...node[0].get('n'), children };
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async loadClassificationWithPathByIsActive(path: string[], realm: string, language: string, isActive: boolean) {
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
        const loadedChildren = await this.loadClassificationByIsActive(item['key'], item['label'], null, isActive);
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
  async loadByPathById(
    labelOfRealmNode: string,
    labelOfRealmNodeFilters: object,
    leafType: string,
    pathOfNodes: object[],
    nodeFilters: object,
    childerenLabel = [''],
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[] = [''],
    excluded_labels_for_children: string[] = [''],
  ) {
    try {
      const rootWithChildren: any = await this.loadByLabel1(
        labelOfRealmNode,
        labelOfRealmNodeFilters,
        leafType,
        childerenFilters,
        childrensChildFilter,
        excluded_labels_for_parent,
        {},
      );

      // referans tutucu
      const temp: any = new Map();
      //temp[rootWithChildren.key] = rootWithChildren;
      for (const item of rootWithChildren.children) {
        temp[item.key] = item;
      }

      for (const item of pathOfNodes) {
        //console.log(item)
        const loadedChildren = await this.loadById(
          item['identity'].low,
          leafType,
          item['labels'],
          nodeFilters,
          childerenLabel,
          childerenFilters,
          childrensChildFilter,
          excluded_labels_for_children,
        );
        console.log(loadedChildren);

        if (loadedChildren.children) {
          temp[item['properties'].key].children = loadedChildren.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
          }));
          for (const it of temp[item['properties'].key].children) {
            temp[it.key] = it;
          }
        }
      }

      return rootWithChildren;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
