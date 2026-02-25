import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ResourcesDocument = gql`
    query Resources($where: ResourceAssetTypeConnectionWhere, $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere, $resourcesWhere2: ResourceWhere, $resourcesConnectionWhere2: ResourceWhere, $measurementUnitByMeasurementUnitsWhere2: MeasurementUnitWhere) @api(name: generalAsset) {
  resources(where: $resourcesWhere2) {
    name
    id
    key
    labels
    setNumber
    partNumber
    description
    createdAt
    tag
    assetTypeConnection(where: $where) {
      edges {
        node {
          name
          measurementUnitByMeasurementUnitsConnection(
            where: $measurementUnitByMeasurementUnitsConnectionWhere2
          ) {
            edges {
              node {
                language
                name
              }
            }
          }
        }
      }
    }
    assetType {
      measurementUnitByMeasurementUnits(
        where: $measurementUnitByMeasurementUnitsWhere2
      ) {
        language
        name
      }
    }
  }
  resourcesConnection(where: $resourcesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useResourcesQuery__
 *
 * To run a query within a React component, call `useResourcesQuery` and pass it any options that fit your needs.
 * When your component renders, `useResourcesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useResourcesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      measurementUnitByMeasurementUnitsConnectionWhere2: // value for 'measurementUnitByMeasurementUnitsConnectionWhere2'
 *      resourcesWhere2: // value for 'resourcesWhere2'
 *      resourcesConnectionWhere2: // value for 'resourcesConnectionWhere2'
 *      measurementUnitByMeasurementUnitsWhere2: // value for 'measurementUnitByMeasurementUnitsWhere2'
 *   },
 * });
 */
export function useResourcesQuery(baseOptions?: Apollo.QueryHookOptions<Types.ResourcesQuery, Types.ResourcesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ResourcesQuery, Types.ResourcesQueryVariables>(ResourcesDocument, options);
      }
export function useResourcesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ResourcesQuery, Types.ResourcesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ResourcesQuery, Types.ResourcesQueryVariables>(ResourcesDocument, options);
        }
export type ResourcesQueryHookResult = ReturnType<typeof useResourcesQuery>;
export type ResourcesLazyQueryHookResult = ReturnType<typeof useResourcesLazyQuery>;
export type ResourcesQueryResult = Apollo.QueryResult<Types.ResourcesQuery, Types.ResourcesQueryVariables>;