import * as Types from '../../types/warehouse.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WarehousesDocument = gql`
    query Warehouses($where: WarehouseWhere, $options: WarehouseOptions, $assetsWhere2: VirtualAssetWhere, $warehousesConnectionWhere2: WarehouseWhere, $assetsOptions2: VirtualAssetOptions, $assetsConnectionWhere2: WarehouseAssetsConnectionWhere) @api(name: generalWarehouse) {
  warehouses(where: $where, options: $options) {
    uid
    isDeleted
    createdAt
    updatedAt
    trId
    realm
    code
    name
    type
    status
    area
    volume
    openingTime
    closingTime
    description
    requestType
    Assets(where: $assetsWhere2, options: $assetsOptions2) {
      amount
      LOT
      serialNumber
      expireDate
      createdAt
      isDeleted
      referenceId
      uid
      type
      __typename
    }
    Users {
      uid
      referenceId
      createdAt
      __typename
    }
    __typename
    AssetsConnection(where: $assetsConnectionWhere2) {
      totalCount
    }
    Space {
      referenceId
    }
  }
  warehousesConnection(where: $warehousesConnectionWhere2) {
    totalCount
    __typename
  }
}
    `;

/**
 * __useWarehousesQuery__
 *
 * To run a query within a React component, call `useWarehousesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWarehousesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWarehousesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      assetsWhere2: // value for 'assetsWhere2'
 *      warehousesConnectionWhere2: // value for 'warehousesConnectionWhere2'
 *      assetsOptions2: // value for 'assetsOptions2'
 *      assetsConnectionWhere2: // value for 'assetsConnectionWhere2'
 *   },
 * });
 */
export function useWarehousesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WarehousesQuery, Types.WarehousesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WarehousesQuery, Types.WarehousesQueryVariables>(WarehousesDocument, options);
      }
export function useWarehousesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WarehousesQuery, Types.WarehousesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WarehousesQuery, Types.WarehousesQueryVariables>(WarehousesDocument, options);
        }
export type WarehousesQueryHookResult = ReturnType<typeof useWarehousesQuery>;
export type WarehousesLazyQueryHookResult = ReturnType<typeof useWarehousesLazyQuery>;
export type WarehousesQueryResult = Apollo.QueryResult<Types.WarehousesQuery, Types.WarehousesQueryVariables>;