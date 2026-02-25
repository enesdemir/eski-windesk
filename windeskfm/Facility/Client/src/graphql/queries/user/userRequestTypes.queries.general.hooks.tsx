import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetUsersRequestTypeDocument = gql`
    query GetUsersRequestType($where: UsersWhere, $parentOfUsersWhere2: UserWhere, $workSpacesConnectionWhere: UserWorkSpacesConnectionWhere, $requestTypesConnectionWhere: VirtualWorkSpaceRequestTypesConnectionWhere) @api(name: generalUser) {
  users(where: $where) {
    name
    parentOfUsers(where: $parentOfUsersWhere2) {
      username
      referenceId
      workSpacesConnection(where: $workSpacesConnectionWhere) {
        edges {
          node {
            key
            uid
            referenceId
            requestTypesConnection(where: $requestTypesConnectionWhere) {
              edges {
                node {
                  key
                  uid
                  referenceId
                  referenceCode
                  language
                }
              }
            }
          }
        }
      }
    }
  }
}
    `;

/**
 * __useGetUsersRequestTypeQuery__
 *
 * To run a query within a React component, call `useGetUsersRequestTypeQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersRequestTypeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersRequestTypeQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *      workSpacesConnectionWhere: // value for 'workSpacesConnectionWhere'
 *      requestTypesConnectionWhere: // value for 'requestTypesConnectionWhere'
 *   },
 * });
 */
export function useGetUsersRequestTypeQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUsersRequestTypeQuery, Types.GetUsersRequestTypeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUsersRequestTypeQuery, Types.GetUsersRequestTypeQueryVariables>(GetUsersRequestTypeDocument, options);
      }
export function useGetUsersRequestTypeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUsersRequestTypeQuery, Types.GetUsersRequestTypeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUsersRequestTypeQuery, Types.GetUsersRequestTypeQueryVariables>(GetUsersRequestTypeDocument, options);
        }
export type GetUsersRequestTypeQueryHookResult = ReturnType<typeof useGetUsersRequestTypeQuery>;
export type GetUsersRequestTypeLazyQueryHookResult = ReturnType<typeof useGetUsersRequestTypeLazyQuery>;
export type GetUsersRequestTypeQueryResult = Apollo.QueryResult<Types.GetUsersRequestTypeQuery, Types.GetUsersRequestTypeQueryVariables>;