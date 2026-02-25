import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetAllUsersDocument = gql`
    query GetAllUsers($options: UserOptions, $parentOfUsersAggregateWhere2: UserWhere, $where: UserWhere) @api(name: generalUser) {
  usersMains {
    parentOfUsers(options: $options, where: $where) {
      uid
      firstName
      lastName
      referenceId
      username
    }
    parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useGetAllUsersQuery__
 *
 * To run a query within a React component, call `useGetAllUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetAllUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetAllUsersQuery({
 *   variables: {
 *      options: // value for 'options'
 *      parentOfUsersAggregateWhere2: // value for 'parentOfUsersAggregateWhere2'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useGetAllUsersQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetAllUsersQuery, Types.GetAllUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetAllUsersQuery, Types.GetAllUsersQueryVariables>(GetAllUsersDocument, options);
      }
export function useGetAllUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetAllUsersQuery, Types.GetAllUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetAllUsersQuery, Types.GetAllUsersQueryVariables>(GetAllUsersDocument, options);
        }
export type GetAllUsersQueryHookResult = ReturnType<typeof useGetAllUsersQuery>;
export type GetAllUsersLazyQueryHookResult = ReturnType<typeof useGetAllUsersLazyQuery>;
export type GetAllUsersQueryResult = Apollo.QueryResult<Types.GetAllUsersQuery, Types.GetAllUsersQueryVariables>;
export const GetUsersByIdDocument = gql`
    query GetUsersById($where: UsersWhere, $parentOfUsersWhere2: UserWhere, $parentOfUsersAggregateWhere2: UserWhere, $options: UserOptions, $imageWhere2: ImageWhere, $workSpacesConnectionWhere: UserWorkSpacesConnectionWhere, $requestTypesConnectionWhere: VirtualWorkSpaceRequestTypesConnectionWhere) @api(name: generalUser) {
  users(where: $where) {
    uid
    name
    parentOfUsers(where: $parentOfUsersWhere2, options: $options) {
      isSystemUser
      uid
      firstName
      lastName
      username
      referenceId
      email
      company
      phone
      department
      jobTitle
      tag
      isActive
      isGroupAdmin
      pid
      image(where: $imageWhere2) {
        url
      }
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
    parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useGetUsersByIdQuery__
 *
 * To run a query within a React component, call `useGetUsersByIdQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersByIdQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersByIdQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *      parentOfUsersAggregateWhere2: // value for 'parentOfUsersAggregateWhere2'
 *      options: // value for 'options'
 *      imageWhere2: // value for 'imageWhere2'
 *      workSpacesConnectionWhere: // value for 'workSpacesConnectionWhere'
 *      requestTypesConnectionWhere: // value for 'requestTypesConnectionWhere'
 *   },
 * });
 */
export function useGetUsersByIdQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUsersByIdQuery, Types.GetUsersByIdQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUsersByIdQuery, Types.GetUsersByIdQueryVariables>(GetUsersByIdDocument, options);
      }
export function useGetUsersByIdLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUsersByIdQuery, Types.GetUsersByIdQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUsersByIdQuery, Types.GetUsersByIdQueryVariables>(GetUsersByIdDocument, options);
        }
export type GetUsersByIdQueryHookResult = ReturnType<typeof useGetUsersByIdQuery>;
export type GetUsersByIdLazyQueryHookResult = ReturnType<typeof useGetUsersByIdLazyQuery>;
export type GetUsersByIdQueryResult = Apollo.QueryResult<Types.GetUsersByIdQuery, Types.GetUsersByIdQueryVariables>;
export const GetMaintenancePlanningResponsibleUsersDocument = gql`
    query GetMaintenancePlanningResponsibleUsers($where: UsersWhere, $parentOfUsersWhere2: UserWhere, $parentOfUsersAggregateWhere2: UserWhere, $options: UserOptions) @api(name: generalUser) {
  users(where: $where) {
    parentOfUsers(where: $parentOfUsersWhere2, options: $options) {
      firstName
      lastName
      username
      referenceId
    }
    parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useGetMaintenancePlanningResponsibleUsersQuery__
 *
 * To run a query within a React component, call `useGetMaintenancePlanningResponsibleUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMaintenancePlanningResponsibleUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMaintenancePlanningResponsibleUsersQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *      parentOfUsersAggregateWhere2: // value for 'parentOfUsersAggregateWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useGetMaintenancePlanningResponsibleUsersQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetMaintenancePlanningResponsibleUsersQuery, Types.GetMaintenancePlanningResponsibleUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetMaintenancePlanningResponsibleUsersQuery, Types.GetMaintenancePlanningResponsibleUsersQueryVariables>(GetMaintenancePlanningResponsibleUsersDocument, options);
      }
export function useGetMaintenancePlanningResponsibleUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetMaintenancePlanningResponsibleUsersQuery, Types.GetMaintenancePlanningResponsibleUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetMaintenancePlanningResponsibleUsersQuery, Types.GetMaintenancePlanningResponsibleUsersQueryVariables>(GetMaintenancePlanningResponsibleUsersDocument, options);
        }
export type GetMaintenancePlanningResponsibleUsersQueryHookResult = ReturnType<typeof useGetMaintenancePlanningResponsibleUsersQuery>;
export type GetMaintenancePlanningResponsibleUsersLazyQueryHookResult = ReturnType<typeof useGetMaintenancePlanningResponsibleUsersLazyQuery>;
export type GetMaintenancePlanningResponsibleUsersQueryResult = Apollo.QueryResult<Types.GetMaintenancePlanningResponsibleUsersQuery, Types.GetMaintenancePlanningResponsibleUsersQueryVariables>;