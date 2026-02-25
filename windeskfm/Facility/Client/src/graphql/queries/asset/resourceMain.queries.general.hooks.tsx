import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetResourcesDocument = gql`
    query GetResources($where: ResourceWhere, $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere) @api(name: generalAsset) {
  resources(where: $where) {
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
 * __useGetResourcesQuery__
 *
 * To run a query within a React component, call `useGetResourcesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetResourcesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetResourcesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      measurementUnitByMeasurementUnitsConnectionWhere2: // value for 'measurementUnitByMeasurementUnitsConnectionWhere2'
 *   },
 * });
 */
export function useGetResourcesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetResourcesQuery, Types.GetResourcesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetResourcesQuery, Types.GetResourcesQueryVariables>(GetResourcesDocument, options);
      }
export function useGetResourcesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetResourcesQuery, Types.GetResourcesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetResourcesQuery, Types.GetResourcesQueryVariables>(GetResourcesDocument, options);
        }
export type GetResourcesQueryHookResult = ReturnType<typeof useGetResourcesQuery>;
export type GetResourcesLazyQueryHookResult = ReturnType<typeof useGetResourcesLazyQuery>;
export type GetResourcesQueryResult = Apollo.QueryResult<Types.GetResourcesQuery, Types.GetResourcesQueryVariables>;
export const GetResourcesWithWarehousesDocument = gql`
    query GetResourcesWithWarehouses($where: ResourceWhere, $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere, $storedInFacilityStructuresConnectionWhere2: ResourceStoredInFacilityStructuresConnectionWhere) @api(name: generalAsset) {
  resources(where: $where) {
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
 * __useGetResourcesWithWarehousesQuery__
 *
 * To run a query within a React component, call `useGetResourcesWithWarehousesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetResourcesWithWarehousesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetResourcesWithWarehousesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      measurementUnitByMeasurementUnitsConnectionWhere2: // value for 'measurementUnitByMeasurementUnitsConnectionWhere2'
 *      storedInFacilityStructuresConnectionWhere2: // value for 'storedInFacilityStructuresConnectionWhere2'
 *   },
 * });
 */
export function useGetResourcesWithWarehousesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetResourcesWithWarehousesQuery, Types.GetResourcesWithWarehousesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetResourcesWithWarehousesQuery, Types.GetResourcesWithWarehousesQueryVariables>(GetResourcesWithWarehousesDocument, options);
      }
export function useGetResourcesWithWarehousesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetResourcesWithWarehousesQuery, Types.GetResourcesWithWarehousesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetResourcesWithWarehousesQuery, Types.GetResourcesWithWarehousesQueryVariables>(GetResourcesWithWarehousesDocument, options);
        }
export type GetResourcesWithWarehousesQueryHookResult = ReturnType<typeof useGetResourcesWithWarehousesQuery>;
export type GetResourcesWithWarehousesLazyQueryHookResult = ReturnType<typeof useGetResourcesWithWarehousesLazyQuery>;
export type GetResourcesWithWarehousesQueryResult = Apollo.QueryResult<Types.GetResourcesWithWarehousesQuery, Types.GetResourcesWithWarehousesQueryVariables>;