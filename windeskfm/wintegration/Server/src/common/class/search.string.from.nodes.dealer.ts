import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { PaginationParams } from '../commonDto/pagination.dto';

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
}
