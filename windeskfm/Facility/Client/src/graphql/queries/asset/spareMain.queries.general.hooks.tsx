import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetSparePartsDocument = gql`
    query GetSpareParts($where: AssetSpareWhere, $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere) @api(name: generalAsset) {
  assetSpares(where: $where) {
    id
    count
    labels
    description
    name
    isDeleted
    isActive
    key
    assetType {
      measurementUnitByMeasurementUnitsConnection(
        where: $measurementUnitByMeasurementUnitsConnectionWhere2
      ) {
        edges {
          node {
            name
            language
          }
        }
      }
    }
  }
}
    `;

/**
 * __useGetSparePartsQuery__
 *
 * To run a query within a React component, call `useGetSparePartsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSparePartsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSparePartsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      measurementUnitByMeasurementUnitsConnectionWhere2: // value for 'measurementUnitByMeasurementUnitsConnectionWhere2'
 *   },
 * });
 */
export function useGetSparePartsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetSparePartsQuery, Types.GetSparePartsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetSparePartsQuery, Types.GetSparePartsQueryVariables>(GetSparePartsDocument, options);
      }
export function useGetSparePartsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetSparePartsQuery, Types.GetSparePartsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetSparePartsQuery, Types.GetSparePartsQueryVariables>(GetSparePartsDocument, options);
        }
export type GetSparePartsQueryHookResult = ReturnType<typeof useGetSparePartsQuery>;
export type GetSparePartsLazyQueryHookResult = ReturnType<typeof useGetSparePartsLazyQuery>;
export type GetSparePartsQueryResult = Apollo.QueryResult<Types.GetSparePartsQuery, Types.GetSparePartsQueryVariables>;
export const GetSparePartsWithWarehousesDocument = gql`
    query GetSparePartsWithWarehouses($where: AssetSpareWhere, $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere, $storedInFacilityStructuresConnectionWhere2: AssetSpareStoredInFacilityStructuresConnectionWhere) @api(name: generalAsset) {
  assetSpares(where: $where) {
    id
    count
    labels
    description
    name
    isDeleted
    isActive
    key
    assetType {
      measurementUnitByMeasurementUnitsConnection(
        where: $measurementUnitByMeasurementUnitsConnectionWhere2
      ) {
        edges {
          node {
            name
            language
          }
        }
      }
    }
    storedInFacilityStructuresConnection(
      where: $storedInFacilityStructuresConnectionWhere2
    ) {
      edges {
        amount
        reserved
        isDeleted
        node {
          id
          key
          name
          referenceId
          referenceLabel
        }
      }
    }
  }
}
    `;

/**
 * __useGetSparePartsWithWarehousesQuery__
 *
 * To run a query within a React component, call `useGetSparePartsWithWarehousesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSparePartsWithWarehousesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSparePartsWithWarehousesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      measurementUnitByMeasurementUnitsConnectionWhere2: // value for 'measurementUnitByMeasurementUnitsConnectionWhere2'
 *      storedInFacilityStructuresConnectionWhere2: // value for 'storedInFacilityStructuresConnectionWhere2'
 *   },
 * });
 */
export function useGetSparePartsWithWarehousesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetSparePartsWithWarehousesQuery, Types.GetSparePartsWithWarehousesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetSparePartsWithWarehousesQuery, Types.GetSparePartsWithWarehousesQueryVariables>(GetSparePartsWithWarehousesDocument, options);
      }
export function useGetSparePartsWithWarehousesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetSparePartsWithWarehousesQuery, Types.GetSparePartsWithWarehousesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetSparePartsWithWarehousesQuery, Types.GetSparePartsWithWarehousesQueryVariables>(GetSparePartsWithWarehousesDocument, options);
        }
export type GetSparePartsWithWarehousesQueryHookResult = ReturnType<typeof useGetSparePartsWithWarehousesQuery>;
export type GetSparePartsWithWarehousesLazyQueryHookResult = ReturnType<typeof useGetSparePartsWithWarehousesLazyQuery>;
export type GetSparePartsWithWarehousesQueryResult = Apollo.QueryResult<Types.GetSparePartsWithWarehousesQuery, Types.GetSparePartsWithWarehousesQueryVariables>;