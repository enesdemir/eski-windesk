import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenanceMainsDocument = gql`
    query MaintenanceMains($where: MaintenanceMainWhere) @api(name: generalWorkspace) {
  maintenanceMains(where: $where) {
    id
    Tasks {
      id
    }
  }
}
    `;

/**
 * __useMaintenanceMainsQuery__
 *
 * To run a query within a React component, call `useMaintenanceMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMaintenanceMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceMainsQuery, Types.MaintenanceMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceMainsQuery, Types.MaintenanceMainsQueryVariables>(MaintenanceMainsDocument, options);
      }
export function useMaintenanceMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceMainsQuery, Types.MaintenanceMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceMainsQuery, Types.MaintenanceMainsQueryVariables>(MaintenanceMainsDocument, options);
        }
export type MaintenanceMainsQueryHookResult = ReturnType<typeof useMaintenanceMainsQuery>;
export type MaintenanceMainsLazyQueryHookResult = ReturnType<typeof useMaintenanceMainsLazyQuery>;
export type MaintenanceMainsQueryResult = Apollo.QueryResult<Types.MaintenanceMainsQuery, Types.MaintenanceMainsQueryVariables>;