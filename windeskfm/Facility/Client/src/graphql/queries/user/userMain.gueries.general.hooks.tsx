import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetUserDocument = gql`
    query GetUser($where: UsersWhere, $parentOfUsersWhere2: UserWhere) @api(name: generalUser) {
  users(where: $where) {
    uid
    name
    labels
    isDeleted
    isActive
    realm
    parentOfUsers(where: $parentOfUsersWhere2) {
      uid
      firstName
      lastName
      username
      referenceId
    }
  }
}
    `;

/**
 * __useGetUserQuery__
 *
 * To run a query within a React component, call `useGetUserQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *   },
 * });
 */
export function useGetUserQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUserQuery, Types.GetUserQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUserQuery, Types.GetUserQueryVariables>(GetUserDocument, options);
      }
export function useGetUserLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUserQuery, Types.GetUserQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUserQuery, Types.GetUserQueryVariables>(GetUserDocument, options);
        }
export type GetUserQueryHookResult = ReturnType<typeof useGetUserQuery>;
export type GetUserLazyQueryHookResult = ReturnType<typeof useGetUserLazyQuery>;
export type GetUserQueryResult = Apollo.QueryResult<Types.GetUserQuery, Types.GetUserQueryVariables>;
export const GetUsersDocument = gql`
    query GetUsers($where: UsersWhere, $parentOfUsersWhere2: UserWhere) @api(name: generalUser) {
  users(where: $where) {
    uid
    name
    labels
    isDeleted
    isActive
    realm
    parentOfUsers(where: $parentOfUsersWhere2) {
      uid
      firstName
      lastName
      username
      referenceId
    }
  }
}
    `;

/**
 * __useGetUsersQuery__
 *
 * To run a query within a React component, call `useGetUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *   },
 * });
 */
export function useGetUsersQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUsersQuery, Types.GetUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUsersQuery, Types.GetUsersQueryVariables>(GetUsersDocument, options);
      }
export function useGetUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUsersQuery, Types.GetUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUsersQuery, Types.GetUsersQueryVariables>(GetUsersDocument, options);
        }
export type GetUsersQueryHookResult = ReturnType<typeof useGetUsersQuery>;
export type GetUsersLazyQueryHookResult = ReturnType<typeof useGetUsersLazyQuery>;
export type GetUsersQueryResult = Apollo.QueryResult<Types.GetUsersQuery, Types.GetUsersQueryVariables>;
export const GetUsersWithPaginationDocument = gql`
    query GetUsersWithPagination($where: UsersWhere, $parentOfUsersWhere2: UserWhere, $options: UserOptions, $usersConnectionWhere2: UsersWhere, $parentOfUsersConnectionWhere2: UsersParentOfUsersConnectionWhere) @api(name: generalUser) {
  users(where: $where) {
    uid
    name
    labels
    isDeleted
    isActive
    realm
    parentOfUsers(where: $parentOfUsersWhere2, options: $options) {
      uid
      firstName
      lastName
      username
      referenceId
      __typename
    }
    __typename
  }
  usersConnection(where: $usersConnectionWhere2) {
    edges {
      node {
        parentOfUsersConnection(where: $parentOfUsersConnectionWhere2) {
          totalCount
        }
      }
    }
  }
}
    `;

/**
 * __useGetUsersWithPaginationQuery__
 *
 * To run a query within a React component, call `useGetUsersWithPaginationQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersWithPaginationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersWithPaginationQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *      options: // value for 'options'
 *      usersConnectionWhere2: // value for 'usersConnectionWhere2'
 *      parentOfUsersConnectionWhere2: // value for 'parentOfUsersConnectionWhere2'
 *   },
 * });
 */
export function useGetUsersWithPaginationQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUsersWithPaginationQuery, Types.GetUsersWithPaginationQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUsersWithPaginationQuery, Types.GetUsersWithPaginationQueryVariables>(GetUsersWithPaginationDocument, options);
      }
export function useGetUsersWithPaginationLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUsersWithPaginationQuery, Types.GetUsersWithPaginationQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUsersWithPaginationQuery, Types.GetUsersWithPaginationQueryVariables>(GetUsersWithPaginationDocument, options);
        }
export type GetUsersWithPaginationQueryHookResult = ReturnType<typeof useGetUsersWithPaginationQuery>;
export type GetUsersWithPaginationLazyQueryHookResult = ReturnType<typeof useGetUsersWithPaginationLazyQuery>;
export type GetUsersWithPaginationQueryResult = Apollo.QueryResult<Types.GetUsersWithPaginationQuery, Types.GetUsersWithPaginationQueryVariables>;