import * as Types from '../../types/warehouse.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WarehouseOperationsDocument = gql`
    query WarehouseOperations($where: WarehouseOperationWhere, $options: WarehouseOperationOptions, $warehouseOperationsConnectionWhere2: WarehouseOperationWhere) @api(name: generalWarehouse) {
  warehouseOperations(where: $where, options: $options) {
    uid
    isDeleted
    createdAt
    updatedAt
    trId
    realm
    amount
    description
    name
    tagNumber
    isActive
    type
    barCode
    unit
    operationDate
    operationType
    warehouseUid
    deliveryReason
    documentNo
    deliveryNoteNo
    purchaseRequestNo
    inventoryCountSlipNo
    delivererReferenceId
    deliveredByReferenceId
    supplierCompanyUID
    scrapReason
    fromWarehouseUid
    toWarehouseUid
    spaceReferenceId
    assetReferenceId
    assetType
    assetLOT
    assetSerialNumber
    assetExpiredDate
    Users {
      uid
      referenceId
      createdAt
    }
  }
  warehouseOperationsConnection(where: $warehouseOperationsConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useWarehouseOperationsQuery__
 *
 * To run a query within a React component, call `useWarehouseOperationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWarehouseOperationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWarehouseOperationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      warehouseOperationsConnectionWhere2: // value for 'warehouseOperationsConnectionWhere2'
 *   },
 * });
 */
export function useWarehouseOperationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WarehouseOperationsQuery, Types.WarehouseOperationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WarehouseOperationsQuery, Types.WarehouseOperationsQueryVariables>(WarehouseOperationsDocument, options);
      }
export function useWarehouseOperationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WarehouseOperationsQuery, Types.WarehouseOperationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WarehouseOperationsQuery, Types.WarehouseOperationsQueryVariables>(WarehouseOperationsDocument, options);
        }
export type WarehouseOperationsQueryHookResult = ReturnType<typeof useWarehouseOperationsQuery>;
export type WarehouseOperationsLazyQueryHookResult = ReturnType<typeof useWarehouseOperationsLazyQuery>;
export type WarehouseOperationsQueryResult = Apollo.QueryResult<Types.WarehouseOperationsQuery, Types.WarehouseOperationsQueryVariables>;