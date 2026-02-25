import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetComponentsByKeysDocument = gql`
    query GetComponentsByKeys($options: ComponentOptions, $where: ComponentWhere, $componentsConnectionWhere2: ComponentWhere, $warrantyDurationUnitByDurationUnitsWhere2: DurationUnitWhere, $componentTypeWhere2: TypeWhere, $measurementUnitByMeasurementUnitsWhere2: MeasurementUnitWhere) @api(name: generalAsset) {
  components(options: $options, where: $where) {
    key
    name
    description
    tagNumber
    id
    barCode
    assetIdentifier
    installationDate
    warrantyDurationLabor
    warrantyDurationParts
    warrantyStartDate
    serialNo
    tag
    isDesigoComponent
    createdAt
    entegrasyonID
    ComponentType(where: $componentTypeWhere2) {
      id
      name
      isDeleted
      measurementUnitByMeasurementUnits(
        where: $measurementUnitByMeasurementUnitsWhere2
      ) {
        name
        language
      }
    }
    LocatedInFacilityStructures {
      name
      key
      id
      referenceId
    }
    warrantyDurationUnitByDurationUnits(
      where: $warrantyDurationUnitByDurationUnitsWhere2
    ) {
      name
      language
      id
      isDeleted
    }
    createdByContacts {
      id
      name
      referenceId
      isDeleted
    }
  }
  componentsConnection(where: $componentsConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useGetComponentsByKeysQuery__
 *
 * To run a query within a React component, call `useGetComponentsByKeysQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetComponentsByKeysQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetComponentsByKeysQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      componentsConnectionWhere2: // value for 'componentsConnectionWhere2'
 *      warrantyDurationUnitByDurationUnitsWhere2: // value for 'warrantyDurationUnitByDurationUnitsWhere2'
 *      componentTypeWhere2: // value for 'componentTypeWhere2'
 *      measurementUnitByMeasurementUnitsWhere2: // value for 'measurementUnitByMeasurementUnitsWhere2'
 *   },
 * });
 */
export function useGetComponentsByKeysQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetComponentsByKeysQuery, Types.GetComponentsByKeysQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetComponentsByKeysQuery, Types.GetComponentsByKeysQueryVariables>(GetComponentsByKeysDocument, options);
      }
export function useGetComponentsByKeysLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetComponentsByKeysQuery, Types.GetComponentsByKeysQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetComponentsByKeysQuery, Types.GetComponentsByKeysQueryVariables>(GetComponentsByKeysDocument, options);
        }
export type GetComponentsByKeysQueryHookResult = ReturnType<typeof useGetComponentsByKeysQuery>;
export type GetComponentsByKeysLazyQueryHookResult = ReturnType<typeof useGetComponentsByKeysLazyQuery>;
export type GetComponentsByKeysQueryResult = Apollo.QueryResult<Types.GetComponentsByKeysQuery, Types.GetComponentsByKeysQueryVariables>;