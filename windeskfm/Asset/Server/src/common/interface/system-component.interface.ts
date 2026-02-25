import { PaginationParams } from '../commonDto/pagination.dto';

export interface SystemComponentInterface<T> {
  create(data: T | any, header): any;
  delete(_parent_id: string, _children_ids: string[], header): any;
  findOneByRealmTotalCount(systemId: string, realm: string, language: string): any;
  findOneByRealmTotalCountByKey(systemKey: string, realm: string, language: string): any;
  findComponentsIncludedBySystem(key: string, header, params: PaginationParams): any;
  findComponentsAndTypesIncludedBySystem(key: string, header, neo4jQuery: PaginationParams): any;

  findWithSearchString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
  ): any;
  //findWithSearchStringByColumn(systemId: string, realm:string,language:string,neo4jQuery:PaginationParams, searchColumn:string,searchString:string, searchType: string):any;
  findWithSearchStringOrderSearchedString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ): any;
  //findWithSearchStringByColumnOrderSearchedString(systemId: string, realm:string,language:string,neo4jQuery:PaginationParams, searchColumn:string, searchString:string, searchType:string, searchedStringTotalCount: number):any;
  findWithSearchStringTotalCount(system_id: string, realm: string, language: string, searchString: string): any;
  //findWithSearchStringByColumnTotalCount(system_id:string, realm: string ,language:string, searchColumn:string, searchString:string, searchType:string):any;

  findWithSearchStringAndRelationArrayByColumn(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: string,
  );
  findWithSearchStringByColumnOrderSearchedStringAndRelationArray(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: string,
    searchedStringTotalCount: number,
  );

  findWithSearchStringByColumnAndRelationArrayTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchColumn: string,
    searchString: string,
    searchType: string,
  );

  findWithSearchStringAndRelationArrayTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchString: string,
  );

  findWithSearchStringByColumnTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchColumn: string,
    searchString: string,
    searchType: string,
  );

  findOneByRealmAndRelationArrayTotalCount(systemId: string, realm: string, language: string);
  findOneByRealmAndRelationArrayTotalCountByKey(systemKey: string, realm: string, language: string);
  findWithSearchStringAndRelationArray(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
  );
  findWithSearchStringOrderSearchedStringAndRelationArray(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  );
}
