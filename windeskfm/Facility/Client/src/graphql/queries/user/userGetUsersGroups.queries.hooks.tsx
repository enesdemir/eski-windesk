import * as Types from '../../types/user.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetUserContainerGroupsDocument = gql`
    query GetUserContainerGroups($userContainerGroupsInput: UserContainerGroupsInput) @api(name: user) {
  GetUserContainerGroups(userContainerGroupsInput: $userContainerGroupsInput) {
    name
    path
    id
  }
}
    `;

/**
 * __useGetUserContainerGroupsQuery__
 *
 * To run a query within a React component, call `useGetUserContainerGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserContainerGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserContainerGroupsQuery({
 *   variables: {
 *      userContainerGroupsInput: // value for 'userContainerGroupsInput'
 *   },
 * });
 */
export function useGetUserContainerGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUserContainerGroupsQuery, Types.GetUserContainerGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUserContainerGroupsQuery, Types.GetUserContainerGroupsQueryVariables>(GetUserContainerGroupsDocument, options);
      }
export function useGetUserContainerGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUserContainerGroupsQuery, Types.GetUserContainerGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUserContainerGroupsQuery, Types.GetUserContainerGroupsQueryVariables>(GetUserContainerGroupsDocument, options);
        }
export type GetUserContainerGroupsQueryHookResult = ReturnType<typeof useGetUserContainerGroupsQuery>;
export type GetUserContainerGroupsLazyQueryHookResult = ReturnType<typeof useGetUserContainerGroupsLazyQuery>;
export type GetUserContainerGroupsQueryResult = Apollo.QueryResult<Types.GetUserContainerGroupsQuery, Types.GetUserContainerGroupsQueryVariables>;