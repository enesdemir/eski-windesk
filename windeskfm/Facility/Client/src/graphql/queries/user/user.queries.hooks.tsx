import * as Types from '../../types/user.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UserInventoryForSparesDocument = gql`
    query UserInventoryForSpares @api(name: user) {
  userInventory {
    materials {
      type {
        properties {
          name
        }
        measurementUnit {
          properties {
            name
          }
        }
      }
      inventoryStoredInRelationShip {
        usable
      }
      properties {
        name
        count
        description
        createdAt
        updatedAt
        referenceId
      }
    }
  }
}
    `;

/**
 * __useUserInventoryForSparesQuery__
 *
 * To run a query within a React component, call `useUserInventoryForSparesQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserInventoryForSparesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserInventoryForSparesQuery({
 *   variables: {
 *   },
 * });
 */
export function useUserInventoryForSparesQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserInventoryForSparesQuery, Types.UserInventoryForSparesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserInventoryForSparesQuery, Types.UserInventoryForSparesQueryVariables>(UserInventoryForSparesDocument, options);
      }
export function useUserInventoryForSparesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserInventoryForSparesQuery, Types.UserInventoryForSparesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserInventoryForSparesQuery, Types.UserInventoryForSparesQueryVariables>(UserInventoryForSparesDocument, options);
        }
export type UserInventoryForSparesQueryHookResult = ReturnType<typeof useUserInventoryForSparesQuery>;
export type UserInventoryForSparesLazyQueryHookResult = ReturnType<typeof useUserInventoryForSparesLazyQuery>;
export type UserInventoryForSparesQueryResult = Apollo.QueryResult<Types.UserInventoryForSparesQuery, Types.UserInventoryForSparesQueryVariables>;
export const UserInventoryForResourcesDocument = gql`
    query UserInventoryForResources @api(name: user) {
  userInventoryForResource {
    materialsForResource {
      typeForResource {
        properties {
          name
        }
        measurementUnitForResource {
          properties {
            name
          }
        }
      }
      inventoryForResourceStoredInRelationShip {
        usable
      }
      properties {
        count
        createdAt
        description
        name
        referenceId
        updatedAt
      }
    }
  }
}
    `;

/**
 * __useUserInventoryForResourcesQuery__
 *
 * To run a query within a React component, call `useUserInventoryForResourcesQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserInventoryForResourcesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserInventoryForResourcesQuery({
 *   variables: {
 *   },
 * });
 */
export function useUserInventoryForResourcesQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserInventoryForResourcesQuery, Types.UserInventoryForResourcesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserInventoryForResourcesQuery, Types.UserInventoryForResourcesQueryVariables>(UserInventoryForResourcesDocument, options);
      }
export function useUserInventoryForResourcesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserInventoryForResourcesQuery, Types.UserInventoryForResourcesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserInventoryForResourcesQuery, Types.UserInventoryForResourcesQueryVariables>(UserInventoryForResourcesDocument, options);
        }
export type UserInventoryForResourcesQueryHookResult = ReturnType<typeof useUserInventoryForResourcesQuery>;
export type UserInventoryForResourcesLazyQueryHookResult = ReturnType<typeof useUserInventoryForResourcesLazyQuery>;
export type UserInventoryForResourcesQueryResult = Apollo.QueryResult<Types.UserInventoryForResourcesQuery, Types.UserInventoryForResourcesQueryVariables>;
export const GetPidNoDocument = gql`
    query getPidNo($employeeCategory: String) @api(name: user) {
  getPid(employeeCategory: $employeeCategory)
}
    `;

/**
 * __useGetPidNoQuery__
 *
 * To run a query within a React component, call `useGetPidNoQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetPidNoQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetPidNoQuery({
 *   variables: {
 *      employeeCategory: // value for 'employeeCategory'
 *   },
 * });
 */
export function useGetPidNoQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetPidNoQuery, Types.GetPidNoQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetPidNoQuery, Types.GetPidNoQueryVariables>(GetPidNoDocument, options);
      }
export function useGetPidNoLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetPidNoQuery, Types.GetPidNoQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetPidNoQuery, Types.GetPidNoQueryVariables>(GetPidNoDocument, options);
        }
export type GetPidNoQueryHookResult = ReturnType<typeof useGetPidNoQuery>;
export type GetPidNoLazyQueryHookResult = ReturnType<typeof useGetPidNoLazyQuery>;
export type GetPidNoQueryResult = Apollo.QueryResult<Types.GetPidNoQuery, Types.GetPidNoQueryVariables>;
export const UserSessionsDocument = gql`
    query UserSessions($uid: ID) @api(name: user) {
  UserSessions(uid: $uid) {
    id
    username
    start
    lastAccess
    ipAddress
    uid
    userId
    rememberMe
    clients
  }
}
    `;

/**
 * __useUserSessionsQuery__
 *
 * To run a query within a React component, call `useUserSessionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserSessionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserSessionsQuery({
 *   variables: {
 *      uid: // value for 'uid'
 *   },
 * });
 */
export function useUserSessionsQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserSessionsQuery, Types.UserSessionsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserSessionsQuery, Types.UserSessionsQueryVariables>(UserSessionsDocument, options);
      }
export function useUserSessionsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserSessionsQuery, Types.UserSessionsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserSessionsQuery, Types.UserSessionsQueryVariables>(UserSessionsDocument, options);
        }
export type UserSessionsQueryHookResult = ReturnType<typeof useUserSessionsQuery>;
export type UserSessionsLazyQueryHookResult = ReturnType<typeof useUserSessionsLazyQuery>;
export type UserSessionsQueryResult = Apollo.QueryResult<Types.UserSessionsQuery, Types.UserSessionsQueryVariables>;