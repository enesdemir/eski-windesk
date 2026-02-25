import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CompositeRolesNodesDocument = gql`
    query CompositeRolesNodes($where: CompositeRolesNodeWhere, $childrenOfCompositeNodeWhere2: CompositeRoleWhere) @api(name: generalUser) {
  compositeRolesNodes(where: $where) {
    name
    realm
    childrenOfCompositeNode(where: $childrenOfCompositeNodeWhere2) {
      name
      displayName
      description
      isDeleted
      realm
      referenceId
      subs
    }
  }
}
    `;

/**
 * __useCompositeRolesNodesQuery__
 *
 * To run a query within a React component, call `useCompositeRolesNodesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCompositeRolesNodesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCompositeRolesNodesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      childrenOfCompositeNodeWhere2: // value for 'childrenOfCompositeNodeWhere2'
 *   },
 * });
 */
export function useCompositeRolesNodesQuery(baseOptions?: Apollo.QueryHookOptions<Types.CompositeRolesNodesQuery, Types.CompositeRolesNodesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CompositeRolesNodesQuery, Types.CompositeRolesNodesQueryVariables>(CompositeRolesNodesDocument, options);
      }
export function useCompositeRolesNodesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CompositeRolesNodesQuery, Types.CompositeRolesNodesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CompositeRolesNodesQuery, Types.CompositeRolesNodesQueryVariables>(CompositeRolesNodesDocument, options);
        }
export type CompositeRolesNodesQueryHookResult = ReturnType<typeof useCompositeRolesNodesQuery>;
export type CompositeRolesNodesLazyQueryHookResult = ReturnType<typeof useCompositeRolesNodesLazyQuery>;
export type CompositeRolesNodesQueryResult = Apollo.QueryResult<Types.CompositeRolesNodesQuery, Types.CompositeRolesNodesQueryVariables>;