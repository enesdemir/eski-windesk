import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import {
  changeObjectKeyName,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  dynamicOrLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
  required_fields_must_entered,
} from '@signumtte/sgnm-neo4j/dist';

import { int } from 'neo4j-driver-core';

import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';

import { PaginationParams } from '../dto/pagination.query';
import { RelationName } from '../const/relation.name.enum';
import { FacilityNodeNotFoundException } from '../badRequestExceptions/bad.request.exception';
import { searchStringInTreeParams } from './types/search.string.from.nodes.dealer';

@Injectable()
export class SearchStringRepository {
  constructor(private readonly neo4jService: Neo4jService) {}
  async searchByString(
    rootId: number,
    root_labels,
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationName: string,
    relationFilters: object = {},
    relationDepth: number | '' = '',
    neo4jQuery: PaginationParams,
    searchString = '',
  ) {
    try {
      const children = await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearcString(
        rootId,
        root_labels,
        rootFilters,
        childrenLabels,
        childerenFilters,
        exclutedLabelsForChildren,
        relationName,
        relationFilters,
        relationDepth,
        neo4jQuery,
        searchString,
      );

      return children;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async searchByStringBySpecificColumn(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationName: string,
    relationFilters: object = {},
    relationDepth: number | '' = '',
    neo4jQuery: PaginationParams,
    searchColumn = '',
    searchString = '',
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const children = await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearcStringBySpecificColumn(
        rootId,
        rootLabels,
        rootFilters,
        childrenLabels,
        childerenFilters,
        exclutedLabelsForChildren,
        relationName,
        relationFilters,
        relationDepth,
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );

      return children;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async searchByStringTotalCount(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationName: string,
    relationFilters: object = {},
    relationDepth: number | '' = '',
    searchString = '',
  ) {
    try {
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersAndSearchStringsTotalCount(
        rootId,
        rootLabels,
        rootFilters,
        childrenLabels,
        childerenFilters,
        exclutedLabelsForChildren,
        relationName,
        relationFilters,
        relationDepth,
        searchString,
      );
      totalCount = totalCount[0].get('count').low;

      return totalCount;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async searchByStringBySpecificColumnTotalCount(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationName: string,
    relation_filters: object = {},
    relation_depth: number | '' = '',
    searchColumn = '',
    searchString = '',
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersBySearcStringBySpecificColumnTotalCount(
        rootId,
        rootLabels,
        rootFilters,
        childrenLabels,
        childerenFilters,
        exclutedLabelsForChildren,
        relationName,
        relation_filters,
        relation_depth,
        searchColumn,
        searchString,
        searchType,
      );
      totalCount = totalCount[0].get('count').low;

      return totalCount;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findChildrensByIdAndFiltersBySearcStringBySpecificColumnTotalCount(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '' = '',
    search_column: string,
    search_string: string,
    search_type: SearchType = SearchType.CONTAINS,
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { root_id, ...root_filters };

      parameters['searchString'] = search_string;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION) +
        ` ]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '2') +
        `  WHERE  id(n) = $root_id and `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher =
          cypher +
          dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString) +
          ` and toLower(m.${search_column}) ${search_type}  toLower($searchString) ` +
          `RETURN count(m) as count `;
      } else {
        cypher =
          cypher + ` toLower(m.${search_column}) ${search_type}  toLower($searchString) ` + `RETURN count(m) as count `;
      }

      relation_filters = changeObjectKeyName(relation_filters);
      children_filters = changeObjectKeyName(children_filters, '2');
      parameters = { ...parameters, ...children_filters, ...relation_filters };
      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findChildrensByIdAndFiltersWithPaginationAndSearcString(
    root_id: number,
    root_labels: string[],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '' = '',
    queryObject: queryObjectType,
    searchString: string,
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { root_id, ...queryObject, ...root_filters };

      parameters['searchString'] = `(?i).*${searchString}.*`;
      parameters.skip = this.neo4jService.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.neo4jService.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION) +
        `]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '2') +
        `  WHERE  id(n) = $root_id and `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher =
          cypher +
          dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString) +
          ` and (any(prop in keys(m) where m[prop]=~ $searchString)) ` +
          `RETURN n as parent,m as children,r as relation `;
      } else {
        cypher =
          cypher +
          `(any(prop in keys(m) where m[prop]=~ $searchString)) ` +
          `RETURN n as parent,m as children,r as relation `;
      }
      if (queryObject.orderByColumn && queryObject.orderByColumn.length >= 1) {
        cypher =
          cypher +
          dynamicOrderByColumnAdder('m', queryObject.orderByColumn) +
          ` ${queryObject.orderBy} SKIP $skip LIMIT $limit  `;
      } else {
        cypher = cypher + `SKIP $skip LIMIT $limit `;
      }
      relation_filters = changeObjectKeyName(relation_filters);
      children_filters = changeObjectKeyName(children_filters, '2');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findChildrensByIdAndFiltersAndSearchStringsTotalCount(
    root_id: number,
    root_labels: string[],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '' = '',
    search_string: string,
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { root_id, ...root_filters };

      parameters['searchString'] = `(?i).*${search_string}.*`;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION) +
        `]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '2') +
        `  WHERE  id(n) = $root_id and `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher =
          cypher +
          dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString) +
          ` and (any(prop in keys(m) where m[prop]=~ $searchString)) ` +
          `RETURN count(m) as count  `;
      } else {
        cypher = cypher + `(any(prop in keys(m) where m[prop]=~ $searchString)) ` + `RETURN count(m) as count  `;
      }

      relation_filters = changeObjectKeyName(relation_filters);
      children_filters = changeObjectKeyName(children_filters, '2');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);
      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findByIdAndFilters(
    id: number,
    labels: string[],
    filter_properties: object = {},
    excluded_labels: Array<string> = [],
    databaseOrTransaction?: string,
  ) {
    const LabelsWithoutEmptyString = filterArrayForEmptyString(labels);
    const excludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(excluded_labels);
    let query =
      'match (n' +
      dynamicLabelAdder(LabelsWithoutEmptyString) +
      dynamicFilterPropertiesAdder(filter_properties) +
      ` where id(n)=${id} `;
    if (excludedLabelsLabelsWithoutEmptyString && excludedLabelsLabelsWithoutEmptyString.length > 0) {
      query = query + ' and ' + dynamicNotLabelAdder('n', excludedLabelsLabelsWithoutEmptyString) + ` return n`;
    } else {
      query = query + ` return n`;
    }

    filter_properties['id'] = id;
    const node = await this.neo4jService.read(query, filter_properties, databaseOrTransaction);

    delete filter_properties['id'];

    if (node.records.length === 0) {
      throw new HttpException('node_not_found', 404);
    } else {
      return node.records[0]['_fields'][0];
    }
  }
  async findChildrensByIdAndFiltersWithPaginationAndSearcStringBySpecificColumn(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '' = '',
    queryObject: queryObjectType,
    searchColumn: string,
    searchString: string,
    search_type: SearchType = SearchType.CONTAINS,
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { root_id, ...root_filters, ...queryObject };

      parameters['searchString'] = searchString;
      parameters.skip = this.neo4jService.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.neo4jService.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION) +
        ` ]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '2') +
        `  WHERE  id(n) = $root_id and `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher =
          cypher +
          dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString) +
          ` and toLower(m.${queryObject.orderByColumn}) ${search_type}  toLower($searchString) ` +
          `RETURN n as parent,m as children,r as relation `;
      } else {
        cypher =
          cypher +
          ` toLower(m.${searchColumn}) ${search_type}  toLower($searchString) ` +
          `RETURN n as parent,m as children,r as relation `;
      }
      if (queryObject.orderByColumn && queryObject.orderByColumn.length >= 1) {
        cypher =
          cypher +
          dynamicOrderByColumnAdder('m', queryObject.orderByColumn) +
          ` ${queryObject.orderBy} SKIP $skip LIMIT $limit  `;
      } else {
        cypher = cypher + `SKIP $skip LIMIT $limit `;
      }

      relation_filters = changeObjectKeyName(relation_filters);
      children_filters = changeObjectKeyName(children_filters, '2');
      parameters = { ...parameters, ...children_filters, ...relation_filters };
      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findChildrensByIdAndFiltersWithPagination(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    root_exculuded_labels: string[] = [''],
    children_labels: Array<string> = [],
    children_filters: object = {},
    children_exculuded_labels: string[] = [''],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '' = '',
    queryObject: queryObjectType,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException('required_fields_must_entered', 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const rootExcludedLabelsWithoutEmptyString = filterArrayForEmptyString(root_exculuded_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);
      let parameters = { root_id, ...queryObject };
      parameters.skip = this.neo4jService.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.neo4jService.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '3') +
        `  WHERE  id(n) = $root_id `;
      if (rootExcludedLabelsWithoutEmptyString && rootExcludedLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('n', rootExcludedLabelsWithoutEmptyString);
      }
      if (childrenExcludedLabelsLabelsWithoutEmptyString && childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString);
      }
      cypher = cypher + ` RETURN n as parent,m as children, r as relation`;
      if (queryObject.orderByColumn && queryObject.orderByColumn.length >= 1) {
        cypher =
          cypher +
          dynamicOrderByColumnAdder('m', queryObject.orderByColumn) +
          ` ${queryObject.orderBy} SKIP $skip LIMIT $limit  `;
      } else {
        cypher = cypher + ` SKIP $skip LIMIT $limit `;
      }

      relation_filters = changeObjectKeyName(relation_filters, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      parameters = { ...parameters, ...children_filters, ...relation_filters };
      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);
      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async searchByStringWithLimitedChildIdAndOrLabel(
    rootId: number,
    root_labels,
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    childrenOrLabel: string[] = [''],
    relationName: string,
    relationFilters: object = {},
    relationDepth: number | '' = '',
    neo4jQuery: PaginationParams,
    searchString = '',
    idArray: number[],
  ) {
    try {
      const children =
        await this.neo4jService.findChildrensByIdAndChildOrLabelWithLimitedChilderenIdsAndFiltersWithPaginationAndSearcString(
          rootId,
          root_labels,
          rootFilters,
          childrenLabels,
          childerenFilters,
          childrenOrLabel,
          relationName,
          relationFilters,
          relationDepth,
          neo4jQuery,
          searchString,
          idArray,
        );

      return children;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async searchByStringWithLimitedChildIdAndOrLabelTotalCount(
    rootId: number,
    root_labels,
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    childrenOrLabel: string[] = [''],
    relationName: string,
    relationFilters: object = {},
    relationDepth: number | '' = '',
    searchString = '',
    idArray: number[],
  ) {
    try {
      let totalCount =
        await this.neo4jService.findChildrensByIdAndChildOrLabelWithLimitedChilderenIdsAndFiltersWithPaginationAndSearcStringTotalCount(
          rootId,
          root_labels,
          rootFilters,
          childrenLabels,
          childerenFilters,
          childrenOrLabel,
          relationName,
          relationFilters,
          relationDepth,
          searchString,
          idArray,
        );

      totalCount = totalCount[0].get('count').low;

      return totalCount;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  int(value: number) {
    return int(value);
  }

  async searchStringInTree({
    rootNodeId,
    rootLabels,
    rootFilters,
    childrenLabels,
    childrenFilters,
    childrenExcludedLabels,
    relationName,
    relationFilters,
    relationDepth,
    neo4jQuery,
    searchString,
    fields,
  }: searchStringInTreeParams) {
    try {
      function converter(text: string) {
        const charMap = {
          Ç: 'Ç',
          Ö: 'Ö',
          Ş: 'Ş',
          İ: 'İ',
          I: 'I',
          Ü: 'Ü',
          Ğ: 'Ğ',
          ç: 'ç',
          ö: 'ö',
          ş: 'ş',
          ı: 'ı',
          ü: 'ü',
          ğ: 'ğ',
        };

        // ------------------------- Previous code part before change -------------------------
        // const str_array = text.split('');

        // for (let i = 0, len = str_array.length; i < len; i++) {
        //   str_array[i] = charMap[str_array[i]] || str_array[i];
        // }

        // const str = str_array.join('');

        // const clearStr = str.replace(/[İçöşüğı]/gi, '');

        // return clearStr;

        const pattern = /[İçöşüğıÇÖŞÜĞI]/gi;

        const normalizedText = text.replace(pattern, (match) => charMap[match] || match);

        return normalizedText;
      }
      const matchedNodes = await this.getTreeStructureOfChildrenWithOrFilterBySearchStringWithFields(
        rootNodeId,
        rootLabels,
        rootFilters,
        childrenLabels,
        childrenFilters,
        childrenExcludedLabels,
        relationName,
        relationFilters,
        relationDepth,
        neo4jQuery,
        converter(searchString),
        null,
        fields,
      );

      if (!matchedNodes || !Object.values(matchedNodes[0].get('value')).length) {
        throw new FacilityNodeNotFoundException();
      }

      // check if node has children
      const leafCheck = async (node: any) => {
        // //  use nodeType to determine the label of node
        const records = await this.neo4jService.findChildrensByIdAndChildrenOrLabels(
          node['_id'].low,
          [node['nodeType']],
          { isDeleted: false },
          [],
          { isDeleted: false },
          childrenLabels, // use the arguement of main function since we don't have access to children labels
          relationName, // use the same name of relation since the relation names are same in the tree structure
          {},
          1,
        );

        return !records.map((node) => node.get('children')).length;
      };

      // decorate response recursively to similar structure of trees
      const decorator = async (node, isRecord = true) => {
        try {
          let value;
          if (isRecord) value = node.get('value');
          //used for children
          else value = node;

          value.children = Array.isArray(value['parent_of'])
            ? await Promise.all(value['parent_of'].map(async (children) => await decorator(children, false)))
            : [];

          value.id = value['_id']['low'];
          value.labels = [value['nodeType']];
          value.leaf = !!value.children.length ? false : await leafCheck(value);

          delete value['_id'];
          delete value['_type'];
          delete value['parent_of'];
          return value;
        } catch (error) {
          throw error;
        }
      };

      return await decorator(matchedNodes[0]);
      //      uncomment of multiple root nodes exists
      //      return matchedNodes.map((val) => decorator(val));
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
  async getTreeStructureOfChildrenWithOrFilterBySearchStringWithFields(
    root_id: number,
    root_labels: string[],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    queryObject: queryObjectType,
    searchString: string,
    databaseOrTransaction?: string,
    fields: string[] = [],
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { root_id, ...queryObject, ...root_filters };

      parameters['searchString'] = `(?iu).*${searchString}.*`;
      parameters.skip = this.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION) +
        `]->(m${dynamicFilterPropertiesAdderAndAddParameterKey(
          children_filters,
          FilterPropertiesType.NODE,
          '2',
        )} WHERE ` +
        `(${dynamicOrLabelAdder('m', childrenLabelsWithoutEmptyString)}) AND id(n) = $root_id AND `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString);
        // +
        // `m.name =~ $searchString ` +
        // `WITH COLLECT(p) AS ps CALL apoc.convert.toTree(ps) yield value  RETURN value `;
      } else {
        // cypher =
        //   cypher +
        // `m.name =~ $searchString ` +
        // `WITH COLLECT(p) AS ps  CALL apoc.convert.toTree(ps) yield value  RETURN value `;
      }

      if (fields.length > 0) {
        for (let field of fields) {
          cypher = cypher + `m.${field} =~ $searchString OR `;
        }
        cypher = cypher.slice(0, -3);
        cypher = cypher + `WITH COLLECT(p) AS ps  CALL apoc.convert.toTree(ps) yield value  RETURN value `;
      } else {
        cypher =
          cypher +
          `m.name =~ $searchString ` +
          `WITH COLLECT(p) AS ps  CALL apoc.convert.toTree(ps) yield value  RETURN value `;
      }
      // cypher = cypher + `SKIP $skip LIMIT $limit `;
      relation_filters = changeObjectKeyName(relation_filters);
      children_filters = changeObjectKeyName(children_filters, '2');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}

export enum FilterPropertiesType {
  NODE = 'NODE',
  RELATION = 'RELATION',
}

export function dynamicFilterPropertiesAdder(
  filterProperties,
  filterPropertiesType: FilterPropertiesType = FilterPropertiesType.NODE,
) {
  if (
    (!filterProperties || Object.keys(filterProperties).length === 0) &&
    filterPropertiesType === FilterPropertiesType.NODE
  ) {
    return ')';
  }
  let dynamicQueryParameter = '';

  Object.entries(filterProperties).forEach((element, index) => {
    if (element[1] === null || element[1] === undefined) {
      throw new HttpException('undefined_value_recieved', 400);
    }
    if (index === 0) {
      dynamicQueryParameter += ` { ${element[0]}` + `: $` + `${element[0]}`;
    } else {
      dynamicQueryParameter += `,${element[0]}` + `: $` + `${element[0]}`;
    }
    if (Object.keys(filterProperties).length === index + 1) {
      if (filterPropertiesType === FilterPropertiesType.NODE) {
        dynamicQueryParameter += ` })`;
      } else {
        dynamicQueryParameter += ` }`;
      }
    }
  });
  return dynamicQueryParameter;
}

export function dynamicFilterPropertiesAdderAndAddParameterKey(
  filterProperties,
  filterPropertiesType: FilterPropertiesType = FilterPropertiesType.NODE,
  parameterKey = '1',
) {
  if (
    (!filterProperties || Object.keys(filterProperties).length === 0) &&
    filterPropertiesType === FilterPropertiesType.NODE
  ) {
    return ')';
  }
  let dynamicQueryParameter = '';

  Object.entries(filterProperties).forEach((element, index) => {
    if (element[1] === null || element[1] === undefined) {
      throw new HttpException('undefined_value_recieved', 400);
    }
    if (index === 0) {
      dynamicQueryParameter += ` { ${element[0]}` + `: $` + `${element[0]}` + parameterKey;
    } else {
      dynamicQueryParameter += `,${element[0]}` + `: $` + `${element[0]}` + parameterKey;
    }
    if (Object.keys(filterProperties).length === index + 1) {
      if (filterPropertiesType === FilterPropertiesType.NODE) {
        dynamicQueryParameter += ` })`;
      } else {
        dynamicQueryParameter += ` }`;
      }
    }
  });
  return dynamicQueryParameter;
}
