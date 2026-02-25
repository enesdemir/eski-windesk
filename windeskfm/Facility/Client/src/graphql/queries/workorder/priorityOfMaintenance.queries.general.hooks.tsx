import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenancePrioritiysDocument = gql`
    query MaintenancePrioritiys($options: MaintenancePrioritiyOptions, $where: MaintenancePrioritiyWhere) @api(name: generalWorkspace) {
  maintenancePrioritiys(options: $options, where: $where) {
    isDeleted
    realm
    name
    language
    id
    labels
    code
  }
}
    `;

/**
 * __useMaintenancePrioritiysQuery__
 *
 * To run a query within a React component, call `useMaintenancePrioritiysQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenancePrioritiysQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenancePrioritiysQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMaintenancePrioritiysQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenancePrioritiysQuery, Types.MaintenancePrioritiysQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenancePrioritiysQuery, Types.MaintenancePrioritiysQueryVariables>(MaintenancePrioritiysDocument, options);
      }
export function useMaintenancePrioritiysLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenancePrioritiysQuery, Types.MaintenancePrioritiysQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenancePrioritiysQuery, Types.MaintenancePrioritiysQueryVariables>(MaintenancePrioritiysDocument, options);
        }
export type MaintenancePrioritiysQueryHookResult = ReturnType<typeof useMaintenancePrioritiysQuery>;
export type MaintenancePrioritiysLazyQueryHookResult = ReturnType<typeof useMaintenancePrioritiysLazyQuery>;
export type MaintenancePrioritiysQueryResult = Apollo.QueryResult<Types.MaintenancePrioritiysQuery, Types.MaintenancePrioritiysQueryVariables>;