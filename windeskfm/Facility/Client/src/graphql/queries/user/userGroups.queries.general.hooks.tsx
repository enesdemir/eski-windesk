import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ParentOfApplicationGroupsDocument = gql`
    query ParentOfApplicationGroups @api(name: generalUser) {
  groups {
    parentOfApplicationGroups {
      parentOfApplicationGroupsAggregate {
        count
      }
    }
  }
}
    `;

/**
 * __useParentOfApplicationGroupsQuery__
 *
 * To run a query within a React component, call `useParentOfApplicationGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useParentOfApplicationGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useParentOfApplicationGroupsQuery({
 *   variables: {
 *   },
 * });
 */
export function useParentOfApplicationGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ParentOfApplicationGroupsQuery, Types.ParentOfApplicationGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ParentOfApplicationGroupsQuery, Types.ParentOfApplicationGroupsQueryVariables>(ParentOfApplicationGroupsDocument, options);
      }
export function useParentOfApplicationGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ParentOfApplicationGroupsQuery, Types.ParentOfApplicationGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ParentOfApplicationGroupsQuery, Types.ParentOfApplicationGroupsQueryVariables>(ParentOfApplicationGroupsDocument, options);
        }
export type ParentOfApplicationGroupsQueryHookResult = ReturnType<typeof useParentOfApplicationGroupsQuery>;
export type ParentOfApplicationGroupsLazyQueryHookResult = ReturnType<typeof useParentOfApplicationGroupsLazyQuery>;
export type ParentOfApplicationGroupsQueryResult = Apollo.QueryResult<Types.ParentOfApplicationGroupsQuery, Types.ParentOfApplicationGroupsQueryVariables>;
export const GetUserWorkSpaceRequestTypesDocument = gql`
    query GetUserWorkSpaceRequestTypes($where: UsersWhere, $parentOfUsersConnectionWhere2: UsersParentOfUsersConnectionWhere, $workSpaceId: String, $referenceId: String) @api(name: generalUser) {
  users(where: $where) {
    realm
    parentOfUsersConnection(where: $parentOfUsersConnectionWhere2) {
      edges {
        node {
          username
          referenceId
          requestTypeCodesByWorkSpace(
            workSpaceId: $workSpaceId
            referenceId: $referenceId
          )
        }
      }
    }
  }
}
    `;

/**
 * __useGetUserWorkSpaceRequestTypesQuery__
 *
 * To run a query within a React component, call `useGetUserWorkSpaceRequestTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserWorkSpaceRequestTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserWorkSpaceRequestTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersConnectionWhere2: // value for 'parentOfUsersConnectionWhere2'
 *      workSpaceId: // value for 'workSpaceId'
 *      referenceId: // value for 'referenceId'
 *   },
 * });
 */
export function useGetUserWorkSpaceRequestTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUserWorkSpaceRequestTypesQuery, Types.GetUserWorkSpaceRequestTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUserWorkSpaceRequestTypesQuery, Types.GetUserWorkSpaceRequestTypesQueryVariables>(GetUserWorkSpaceRequestTypesDocument, options);
      }
export function useGetUserWorkSpaceRequestTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUserWorkSpaceRequestTypesQuery, Types.GetUserWorkSpaceRequestTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUserWorkSpaceRequestTypesQuery, Types.GetUserWorkSpaceRequestTypesQueryVariables>(GetUserWorkSpaceRequestTypesDocument, options);
        }
export type GetUserWorkSpaceRequestTypesQueryHookResult = ReturnType<typeof useGetUserWorkSpaceRequestTypesQuery>;
export type GetUserWorkSpaceRequestTypesLazyQueryHookResult = ReturnType<typeof useGetUserWorkSpaceRequestTypesLazyQuery>;
export type GetUserWorkSpaceRequestTypesQueryResult = Apollo.QueryResult<Types.GetUserWorkSpaceRequestTypesQuery, Types.GetUserWorkSpaceRequestTypesQueryVariables>;