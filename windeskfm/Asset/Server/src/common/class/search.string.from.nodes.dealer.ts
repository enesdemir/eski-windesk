import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import {
  Neo4jService,
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  filterArrayForEmptyString,
} from '@signumtte/sgnm-neo4j/dist';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { PaginationParams } from '../commonDto/pagination.dto';
import { queryObjectType } from '../const/dtos';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';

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
  async searchByStringAndRelationArray(
    rootId: number,
    root_labels,
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationNames: string[],
    relationFilters: object = {},
    relationDepth: number | '' = '',
    neo4jQuery: PaginationParams,
    searchString = '',
  ) {
    try {
      const children = await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearcStringAndRelationArray(
        rootId,
        root_labels,
        rootFilters,
        childrenLabels,
        childerenFilters,
        exclutedLabelsForChildren,
        relationNames,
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
  async searchByStringBySpecificColumnAndRelationArray(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationNames: string[],
    relationFilters: object = {},
    relationDepth: number | '' = '',
    neo4jQuery: PaginationParams,
    searchColumn = '',
    searchString = '',
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const children =
        await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayWithPaginationAndSearcStringBySpecificColumn(
          rootId,
          rootLabels,
          rootFilters,
          childrenLabels,
          childerenFilters,
          exclutedLabelsForChildren,
          relationNames,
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

  async searchByStringAndRelationArrayTotalCount(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationNames: string[],
    relationFilters: object = {},
    relationDepth: number | '' = '',
    searchString = '',
  ) {
    try {
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersAndSearchStringsAndRelationArrayTotalCount(
        rootId,
        rootLabels,
        rootFilters,
        childrenLabels,
        childerenFilters,
        exclutedLabelsForChildren,
        relationNames,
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
  async searchByStringBySpecificColumnAndRelationArrayTotalCount(
    rootId: number,
    rootLabels: string[] = [''],
    rootFilters: object = {},
    childrenLabels: string[] = [''],
    childerenFilters: object = {},
    exclutedLabelsForChildren: string[] = [''],
    relationNames: string[],
    relation_filters: object = {},
    relation_depth: number | '' = '',
    searchColumn = '',
    searchString = '',
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      let totalCount =
        await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayBySearcStringBySpecificColumnTotalCount(
          rootId,
          rootLabels,
          rootFilters,
          childrenLabels,
          childerenFilters,
          exclutedLabelsForChildren,
          relationNames,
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

  async searchByStringBySpecificColumnAndParentFilter(
    rootIds: number[],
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
      const children = await this.neo4jService.findChildrensByIdsAndFiltersWithPaginationAndSearcStringBySpecificColumn(
        rootIds,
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
      console.log(error);
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async searchByStringWithLimitedByChildrenIds(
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
    idArray: number[],
  ) {
    try {
      const children =
        await this.neo4jService.findChildrensByIdWithLimitedChilderenIdsAndFiltersWithPaginationAndSearcString(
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
          idArray,
        );

      return children;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async searchByStringWithLimitedByChildrenIdsTotalCount(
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
    idArray: number[],
  ) {
    try {
      let totalCount =
        await this.neo4jService.findChildrensByIdAndFiltersWithLimitedChilderenIdsAndSearchStringsTotalCount(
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
          idArray,
        );
      totalCount = totalCount[0].get('count').low;

      return totalCount;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async searchByStringBySpecificColumnLimitedByChildrenIds(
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
    idArray: number[],
  ) {
    try {
      const children =
        await this.neo4jService.findChildrensByIdWithLimitedChilderenIdsAndFiltersWithPaginationAndSearcStringBySpecificColumn(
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
          idArray,
        );

      return children;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async searchByStringBySpecificColumnWithLimitedByChildrenIdsTotalCount(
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
    idArray: number[],
  ) {
    try {
      let totalCount =
        await this.neo4jService.findChildrensByIdAndFiltersWithLimitedChilderenIdsBySearcStringBySpecificColumnTotalCount(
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
          idArray,
        );
      totalCount = totalCount[0].get('count').low;

      return totalCount;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  ////////////////////////////////////////////////////////////////
  async searchByStringBySpecificColumnWithoutRootId(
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
      const children = await this.findChildrensByIdAndFiltersWithPaginationAndSearcStringBySpecificColumnWithoutRootId(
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

  async findChildrensByIdAndFiltersWithPaginationAndSearcStringBySpecificColumnWithoutRootId(
    root_labels: string[] = [''],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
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

      let parameters = { ...root_filters, ...queryObject };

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
        `  WHERE `;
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
  ////////////////////////////////////////////////////////////////

  async searchByStringWithoutRootId(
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
      const children = await this.findChildrensByIdAndFiltersWithPaginationAndSearcStringWithoutRootId(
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

  async findChildrensByIdAndFiltersWithPaginationAndSearcStringWithoutRootId(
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
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { ...queryObject, ...root_filters };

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
        `  WHERE `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher =
          cypher +
          dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString) +
          ` and (any(prop in keys(m) where (m[prop]=~ $searchString and prop <> 'key'))) or ('${searchString}' IN m.tag)` +
          `RETURN n as parent,m as children,r as relation `;
      } else {
        cypher =
          cypher +
          `(any(prop in keys(m) where (m[prop]=~ $searchString and prop <> 'key'))) or ('${searchString}' IN m.tag) ` +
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

  ////////////////////////////////////////////////////////////////

  async searchByStringBySpecificColumnTotalCountWithoutRootId(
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
      let totalCount = await this.findChildrensByIdAndFiltersBySearcStringBySpecificColumnTotalCountWithoutRootId(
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

  async findChildrensByIdAndFiltersBySearcStringBySpecificColumnTotalCountWithoutRootId(
    root_labels: string[] = [''],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    search_column: string,
    search_string: string,
    search_type: SearchType = SearchType.CONTAINS,
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { ...root_filters };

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
        `  WHERE `;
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

  ////////////////////////////////////////////////////////////////

  async searchByStringTotalCountWithoutRootId(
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
      let totalCount = await this.findChildrensByIdAndFiltersAndSearchStringsTotalCountWithoutRootId(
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

  async findChildrensByIdAndFiltersAndSearchStringsTotalCountWithoutRootId(
    root_labels: string[],
    root_filters: object = {},
    children_labels: string[],
    children_filters: object = {},
    children_exculuded_labels: string[],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    search_string: string,
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);

      let parameters = { ...root_filters };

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
        `  WHERE `;
      if (childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher =
          cypher +
          dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString) +
          ` and (any(prop in keys(m) where (m[prop]=~ $searchString and prop <> 'key'))) or ('${search_string}' IN m.tag)` +
          `RETURN count(m) as count  `;
      } else {
        cypher =
          cypher +
          `(any(prop in keys(m) where (m[prop]=~ $searchString and prop <> 'key'))) or ('${search_string}' IN m.tag)` +
          `RETURN count(m) as count  `;
      }

      relation_filters = changeObjectKeyName(relation_filters);
      children_filters = changeObjectKeyName(children_filters, '2');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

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
  ////////////////////////////////////////////////////////////////
}
