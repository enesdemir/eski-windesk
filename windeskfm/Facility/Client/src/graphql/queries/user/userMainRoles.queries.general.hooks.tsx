import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MainRolesNodesDocument = gql`
    query MainRolesNodes($where: MainRoleWhere) @api(name: generalUser) {
  mainRolesNodes {
    name
    childrenOfMainNode(where: $where) {
      name
      uid
      referenceId
    }
  }
}
    `;

/**
 * __useMainRolesNodesQuery__
 *
 * To run a query within a React component, call `useMainRolesNodesQuery` and pass it any options that fit your needs.
 * When your component renders, `useMainRolesNodesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMainRolesNodesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMainRolesNodesQuery(baseOptions?: Apollo.QueryHookOptions<Types.MainRolesNodesQuery, Types.MainRolesNodesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MainRolesNodesQuery, Types.MainRolesNodesQueryVariables>(MainRolesNodesDocument, options);
      }
export function useMainRolesNodesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MainRolesNodesQuery, Types.MainRolesNodesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MainRolesNodesQuery, Types.MainRolesNodesQueryVariables>(MainRolesNodesDocument, options);
        }
export type MainRolesNodesQueryHookResult = ReturnType<typeof useMainRolesNodesQuery>;
export type MainRolesNodesLazyQueryHookResult = ReturnType<typeof useMainRolesNodesLazyQuery>;
export type MainRolesNodesQueryResult = Apollo.QueryResult<Types.MainRolesNodesQuery, Types.MainRolesNodesQueryVariables>;