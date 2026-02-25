import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetUsersWithoutWorkspacesByIdDocument = gql`
    query GetUsersWithoutWorkspacesById($where: UsersWhere, $parentOfUsersWhere2: UserWhere, $parentOfUsersAggregateWhere2: UserWhere, $options: UserOptions, $imageWhere2: ImageWhere, $workSpacesConnectionWhere: UserWorkSpacesConnectionWhere, $requestTypesConnectionWhere: VirtualWorkSpaceRequestTypesConnectionWhere) @api(name: generalUser) {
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
      pid
      isGroupAdmin
      image(where: $imageWhere2) {
        url
      }
    }
    parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useGetUsersWithoutWorkspacesByIdQuery__
 *
 * To run a query within a React component, call `useGetUsersWithoutWorkspacesByIdQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersWithoutWorkspacesByIdQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersWithoutWorkspacesByIdQuery({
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
export function useGetUsersWithoutWorkspacesByIdQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUsersWithoutWorkspacesByIdQuery, Types.GetUsersWithoutWorkspacesByIdQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUsersWithoutWorkspacesByIdQuery, Types.GetUsersWithoutWorkspacesByIdQueryVariables>(GetUsersWithoutWorkspacesByIdDocument, options);
      }
export function useGetUsersWithoutWorkspacesByIdLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUsersWithoutWorkspacesByIdQuery, Types.GetUsersWithoutWorkspacesByIdQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUsersWithoutWorkspacesByIdQuery, Types.GetUsersWithoutWorkspacesByIdQueryVariables>(GetUsersWithoutWorkspacesByIdDocument, options);
        }
export type GetUsersWithoutWorkspacesByIdQueryHookResult = ReturnType<typeof useGetUsersWithoutWorkspacesByIdQuery>;
export type GetUsersWithoutWorkspacesByIdLazyQueryHookResult = ReturnType<typeof useGetUsersWithoutWorkspacesByIdLazyQuery>;
export type GetUsersWithoutWorkspacesByIdQueryResult = Apollo.QueryResult<Types.GetUsersWithoutWorkspacesByIdQuery, Types.GetUsersWithoutWorkspacesByIdQueryVariables>;
export const GetUsersFilteredByWorkSpaceAndRequestTypeDocument = gql`
    query GetUsersFilteredByWorkSpaceAndRequestType($workSpaceId: String, $referenceIds: [String], $requestType: String, $where: VirtualWorkSpaceWhere) @api(name: generalUser) {
  virtualWorkSpaces(where: $where) {
    referenceId
    filteredUsers(
      workSpaceId: $workSpaceId
      referenceIds: $referenceIds
      requestType: $requestType
    ) {
      referenceId
      firstName
      lastName
      username
    }
  }
}
    `;

/**
 * __useGetUsersFilteredByWorkSpaceAndRequestTypeQuery__
 *
 * To run a query within a React component, call `useGetUsersFilteredByWorkSpaceAndRequestTypeQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersFilteredByWorkSpaceAndRequestTypeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersFilteredByWorkSpaceAndRequestTypeQuery({
 *   variables: {
 *      workSpaceId: // value for 'workSpaceId'
 *      referenceIds: // value for 'referenceIds'
 *      requestType: // value for 'requestType'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useGetUsersFilteredByWorkSpaceAndRequestTypeQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUsersFilteredByWorkSpaceAndRequestTypeQuery, Types.GetUsersFilteredByWorkSpaceAndRequestTypeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUsersFilteredByWorkSpaceAndRequestTypeQuery, Types.GetUsersFilteredByWorkSpaceAndRequestTypeQueryVariables>(GetUsersFilteredByWorkSpaceAndRequestTypeDocument, options);
      }
export function useGetUsersFilteredByWorkSpaceAndRequestTypeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUsersFilteredByWorkSpaceAndRequestTypeQuery, Types.GetUsersFilteredByWorkSpaceAndRequestTypeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUsersFilteredByWorkSpaceAndRequestTypeQuery, Types.GetUsersFilteredByWorkSpaceAndRequestTypeQueryVariables>(GetUsersFilteredByWorkSpaceAndRequestTypeDocument, options);
        }
export type GetUsersFilteredByWorkSpaceAndRequestTypeQueryHookResult = ReturnType<typeof useGetUsersFilteredByWorkSpaceAndRequestTypeQuery>;
export type GetUsersFilteredByWorkSpaceAndRequestTypeLazyQueryHookResult = ReturnType<typeof useGetUsersFilteredByWorkSpaceAndRequestTypeLazyQuery>;
export type GetUsersFilteredByWorkSpaceAndRequestTypeQueryResult = Apollo.QueryResult<Types.GetUsersFilteredByWorkSpaceAndRequestTypeQuery, Types.GetUsersFilteredByWorkSpaceAndRequestTypeQueryVariables>;