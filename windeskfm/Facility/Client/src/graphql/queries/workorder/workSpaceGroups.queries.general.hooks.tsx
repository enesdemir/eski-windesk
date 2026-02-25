import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WorkSpaceGroupsDocument = gql`
    query WorkSpaceGroups($where: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $options: UserGroupVirtualWorkSpaceOptions, $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    name
    usingWorkspaceAsUserGroupUserGroups(
      where: $usingWorkspaceAsUserGroupUserGroupsWhere2
      options: $options
    ) {
      id
      name
      referenceId
      isDefault
      email
    }
    usingWorkspaceAsUserGroupUserGroupsAggregate(
      where: $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2
    ) {
      count
    }
  }
}
    `;

/**
 * __useWorkSpaceGroupsQuery__
 *
 * To run a query within a React component, call `useWorkSpaceGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceGroupsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingWorkspaceAsUserGroupUserGroupsWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsWhere2'
 *      options: // value for 'options'
 *      usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsAggregateWhere2'
 *   },
 * });
 */
export function useWorkSpaceGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceGroupsQuery, Types.WorkSpaceGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceGroupsQuery, Types.WorkSpaceGroupsQueryVariables>(WorkSpaceGroupsDocument, options);
      }
export function useWorkSpaceGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceGroupsQuery, Types.WorkSpaceGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceGroupsQuery, Types.WorkSpaceGroupsQueryVariables>(WorkSpaceGroupsDocument, options);
        }
export type WorkSpaceGroupsQueryHookResult = ReturnType<typeof useWorkSpaceGroupsQuery>;
export type WorkSpaceGroupsLazyQueryHookResult = ReturnType<typeof useWorkSpaceGroupsLazyQuery>;
export type WorkSpaceGroupsQueryResult = Apollo.QueryResult<Types.WorkSpaceGroupsQuery, Types.WorkSpaceGroupsQueryVariables>;
export const WorkSpacesGroupsWithRelationsDocument = gql`
    query WorkSpacesGroupsWithRelations($where: WorkSpaceUsingWorkspaceAsUserGroupUserGroupsConnectionWhere, $issueRequestTypeConnectionWhere2: UserGroupVirtualWorkSpaceIssueRequestTypeConnectionWhere, $workSpacesWhere2: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere, $first: Int, $after: String, $sort: [WorkSpaceUsingWorkspaceAsUserGroupUserGroupsConnectionSort!]) @api(name: generalWorkspace) {
  workSpaces(where: $workSpacesWhere2) {
    id
    name
    usingWorkspaceAsUserGroupUserGroupsConnection(
      where: $where
      first: $first
      after: $after
      sort: $sort
    ) {
      edges {
        node {
          id
          name
          referenceId
          isDefault
          email
          issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
            edges {
              node {
                code
                id
                name
                language
              }
            }
          }
        }
      }
    }
    usingWorkspaceAsUserGroupUserGroupsAggregate(
      where: $usingWorkspaceAsUserGroupUserGroupsAggregateWhere2
    ) {
      count
    }
  }
}
    `;

/**
 * __useWorkSpacesGroupsWithRelationsQuery__
 *
 * To run a query within a React component, call `useWorkSpacesGroupsWithRelationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesGroupsWithRelationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesGroupsWithRelationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      issueRequestTypeConnectionWhere2: // value for 'issueRequestTypeConnectionWhere2'
 *      workSpacesWhere2: // value for 'workSpacesWhere2'
 *      usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsAggregateWhere2'
 *      first: // value for 'first'
 *      after: // value for 'after'
 *      sort: // value for 'sort'
 *   },
 * });
 */
export function useWorkSpacesGroupsWithRelationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesGroupsWithRelationsQuery, Types.WorkSpacesGroupsWithRelationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesGroupsWithRelationsQuery, Types.WorkSpacesGroupsWithRelationsQueryVariables>(WorkSpacesGroupsWithRelationsDocument, options);
      }
export function useWorkSpacesGroupsWithRelationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesGroupsWithRelationsQuery, Types.WorkSpacesGroupsWithRelationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesGroupsWithRelationsQuery, Types.WorkSpacesGroupsWithRelationsQueryVariables>(WorkSpacesGroupsWithRelationsDocument, options);
        }
export type WorkSpacesGroupsWithRelationsQueryHookResult = ReturnType<typeof useWorkSpacesGroupsWithRelationsQuery>;
export type WorkSpacesGroupsWithRelationsLazyQueryHookResult = ReturnType<typeof useWorkSpacesGroupsWithRelationsLazyQuery>;
export type WorkSpacesGroupsWithRelationsQueryResult = Apollo.QueryResult<Types.WorkSpacesGroupsWithRelationsQuery, Types.WorkSpacesGroupsWithRelationsQueryVariables>;
export const ProjectGroupsDocument = gql`
    query ProjectGroups($options: UserGroupVirtualWorkSpaceOptions, $where: ProjectWhere, $usingProjectAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $usingProjectAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere) @api(name: generalWorkspace) {
  projects(where: $where) {
    id
    name
    usingProjectAsUserGroupUserGroups(
      options: $options
      where: $usingProjectAsUserGroupUserGroupsWhere2
    ) {
      id
      name
      referenceId
    }
    usingProjectAsUserGroupUserGroupsAggregate(
      where: $usingProjectAsUserGroupUserGroupsAggregateWhere2
    ) {
      count
    }
  }
}
    `;

/**
 * __useProjectGroupsQuery__
 *
 * To run a query within a React component, call `useProjectGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useProjectGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useProjectGroupsQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      usingProjectAsUserGroupUserGroupsWhere2: // value for 'usingProjectAsUserGroupUserGroupsWhere2'
 *      usingProjectAsUserGroupUserGroupsAggregateWhere2: // value for 'usingProjectAsUserGroupUserGroupsAggregateWhere2'
 *   },
 * });
 */
export function useProjectGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ProjectGroupsQuery, Types.ProjectGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ProjectGroupsQuery, Types.ProjectGroupsQueryVariables>(ProjectGroupsDocument, options);
      }
export function useProjectGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ProjectGroupsQuery, Types.ProjectGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ProjectGroupsQuery, Types.ProjectGroupsQueryVariables>(ProjectGroupsDocument, options);
        }
export type ProjectGroupsQueryHookResult = ReturnType<typeof useProjectGroupsQuery>;
export type ProjectGroupsLazyQueryHookResult = ReturnType<typeof useProjectGroupsLazyQuery>;
export type ProjectGroupsQueryResult = Apollo.QueryResult<Types.ProjectGroupsQuery, Types.ProjectGroupsQueryVariables>;
export const FolderGroupsDocument = gql`
    query FolderGroups($usingFolderAsUserGroupUserGroupsAggregateWhere2: UserGroupVirtualWorkSpaceWhere, $options: UserGroupVirtualWorkSpaceOptions, $where: FolderWhere, $usingFolderAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere) @api(name: generalWorkspace) {
  folders(where: $where) {
    id
    name
    usingFolderAsUserGroupUserGroups(
      options: $options
      where: $usingFolderAsUserGroupUserGroupsWhere2
    ) {
      id
      name
      referenceId
    }
    usingFolderAsUserGroupUserGroupsAggregate(
      where: $usingFolderAsUserGroupUserGroupsAggregateWhere2
    ) {
      count
    }
  }
}
    `;

/**
 * __useFolderGroupsQuery__
 *
 * To run a query within a React component, call `useFolderGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFolderGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFolderGroupsQuery({
 *   variables: {
 *      usingFolderAsUserGroupUserGroupsAggregateWhere2: // value for 'usingFolderAsUserGroupUserGroupsAggregateWhere2'
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      usingFolderAsUserGroupUserGroupsWhere2: // value for 'usingFolderAsUserGroupUserGroupsWhere2'
 *   },
 * });
 */
export function useFolderGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FolderGroupsQuery, Types.FolderGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FolderGroupsQuery, Types.FolderGroupsQueryVariables>(FolderGroupsDocument, options);
      }
export function useFolderGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FolderGroupsQuery, Types.FolderGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FolderGroupsQuery, Types.FolderGroupsQueryVariables>(FolderGroupsDocument, options);
        }
export type FolderGroupsQueryHookResult = ReturnType<typeof useFolderGroupsQuery>;
export type FolderGroupsLazyQueryHookResult = ReturnType<typeof useFolderGroupsLazyQuery>;
export type FolderGroupsQueryResult = Apollo.QueryResult<Types.FolderGroupsQuery, Types.FolderGroupsQueryVariables>;
export const WorkSpaceGropUserReferenceIdsDocument = gql`
    query WorkSpaceGropUserReferenceIds($where: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $options: UserGroupVirtualWorkSpaceOptions, $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    name
    usingWorkspaceAsUserGroupUserGroups(
      where: $usingWorkspaceAsUserGroupUserGroupsWhere2
      options: $options
    ) {
      id
      name
      referenceId
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
          }
        }
      }
    }
  }
}
    `;

/**
 * __useWorkSpaceGropUserReferenceIdsQuery__
 *
 * To run a query within a React component, call `useWorkSpaceGropUserReferenceIdsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceGropUserReferenceIdsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceGropUserReferenceIdsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingWorkspaceAsUserGroupUserGroupsWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsWhere2'
 *      options: // value for 'options'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpaceGropUserReferenceIdsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceGropUserReferenceIdsQuery, Types.WorkSpaceGropUserReferenceIdsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceGropUserReferenceIdsQuery, Types.WorkSpaceGropUserReferenceIdsQueryVariables>(WorkSpaceGropUserReferenceIdsDocument, options);
      }
export function useWorkSpaceGropUserReferenceIdsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceGropUserReferenceIdsQuery, Types.WorkSpaceGropUserReferenceIdsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceGropUserReferenceIdsQuery, Types.WorkSpaceGropUserReferenceIdsQueryVariables>(WorkSpaceGropUserReferenceIdsDocument, options);
        }
export type WorkSpaceGropUserReferenceIdsQueryHookResult = ReturnType<typeof useWorkSpaceGropUserReferenceIdsQuery>;
export type WorkSpaceGropUserReferenceIdsLazyQueryHookResult = ReturnType<typeof useWorkSpaceGropUserReferenceIdsLazyQuery>;
export type WorkSpaceGropUserReferenceIdsQueryResult = Apollo.QueryResult<Types.WorkSpaceGropUserReferenceIdsQuery, Types.WorkSpaceGropUserReferenceIdsQueryVariables>;
export const WorkSpacesGroupsQueryDocument = gql`
    query WorkSpacesGroupsQuery($where: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    name
    owner
    id
    usingWorkspaceAsUserGroupUserGroups(
      where: $usingWorkspaceAsUserGroupUserGroupsWhere2
    ) {
      referenceId
      id
    }
  }
}
    `;

/**
 * __useWorkSpacesGroupsQueryQuery__
 *
 * To run a query within a React component, call `useWorkSpacesGroupsQueryQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesGroupsQueryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesGroupsQueryQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingWorkspaceAsUserGroupUserGroupsWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsWhere2'
 *   },
 * });
 */
export function useWorkSpacesGroupsQueryQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesGroupsQueryQuery, Types.WorkSpacesGroupsQueryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesGroupsQueryQuery, Types.WorkSpacesGroupsQueryQueryVariables>(WorkSpacesGroupsQueryDocument, options);
      }
export function useWorkSpacesGroupsQueryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesGroupsQueryQuery, Types.WorkSpacesGroupsQueryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesGroupsQueryQuery, Types.WorkSpacesGroupsQueryQueryVariables>(WorkSpacesGroupsQueryDocument, options);
        }
export type WorkSpacesGroupsQueryQueryHookResult = ReturnType<typeof useWorkSpacesGroupsQueryQuery>;
export type WorkSpacesGroupsQueryLazyQueryHookResult = ReturnType<typeof useWorkSpacesGroupsQueryLazyQuery>;
export type WorkSpacesGroupsQueryQueryResult = Apollo.QueryResult<Types.WorkSpacesGroupsQueryQuery, Types.WorkSpacesGroupsQueryQueryVariables>;
export const WorkSpacesGroupUsersDocument = gql`
    query WorkSpacesGroupUsers($where: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    id
    usingWorkspaceAsUserGroupUserGroups(
      where: $usingWorkspaceAsUserGroupUserGroupsWhere2
    ) {
      id
      hasMemberUsers {
        id
        referenceId
      }
      referenceId
    }
  }
}
    `;

/**
 * __useWorkSpacesGroupUsersQuery__
 *
 * To run a query within a React component, call `useWorkSpacesGroupUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesGroupUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesGroupUsersQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingWorkspaceAsUserGroupUserGroupsWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsWhere2'
 *   },
 * });
 */
export function useWorkSpacesGroupUsersQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesGroupUsersQuery, Types.WorkSpacesGroupUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesGroupUsersQuery, Types.WorkSpacesGroupUsersQueryVariables>(WorkSpacesGroupUsersDocument, options);
      }
export function useWorkSpacesGroupUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesGroupUsersQuery, Types.WorkSpacesGroupUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesGroupUsersQuery, Types.WorkSpacesGroupUsersQueryVariables>(WorkSpacesGroupUsersDocument, options);
        }
export type WorkSpacesGroupUsersQueryHookResult = ReturnType<typeof useWorkSpacesGroupUsersQuery>;
export type WorkSpacesGroupUsersLazyQueryHookResult = ReturnType<typeof useWorkSpacesGroupUsersLazyQuery>;
export type WorkSpacesGroupUsersQueryResult = Apollo.QueryResult<Types.WorkSpacesGroupUsersQuery, Types.WorkSpacesGroupUsersQueryVariables>;
export const WorkSpacesGroupUsersWithFilterDocument = gql`
    query WorkSpacesGroupUsersWithFilter($where: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    usingWorkspaceAsUserGroupUserGroups(
      where: $usingWorkspaceAsUserGroupUserGroupsWhere2
    ) {
      id
      referenceId
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        edges {
          node {
            name
            userOriginal
          }
        }
        totalCount
      }
    }
  }
}
    `;

/**
 * __useWorkSpacesGroupUsersWithFilterQuery__
 *
 * To run a query within a React component, call `useWorkSpacesGroupUsersWithFilterQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesGroupUsersWithFilterQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesGroupUsersWithFilterQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingWorkspaceAsUserGroupUserGroupsWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsWhere2'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpacesGroupUsersWithFilterQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesGroupUsersWithFilterQuery, Types.WorkSpacesGroupUsersWithFilterQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesGroupUsersWithFilterQuery, Types.WorkSpacesGroupUsersWithFilterQueryVariables>(WorkSpacesGroupUsersWithFilterDocument, options);
      }
export function useWorkSpacesGroupUsersWithFilterLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesGroupUsersWithFilterQuery, Types.WorkSpacesGroupUsersWithFilterQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesGroupUsersWithFilterQuery, Types.WorkSpacesGroupUsersWithFilterQueryVariables>(WorkSpacesGroupUsersWithFilterDocument, options);
        }
export type WorkSpacesGroupUsersWithFilterQueryHookResult = ReturnType<typeof useWorkSpacesGroupUsersWithFilterQuery>;
export type WorkSpacesGroupUsersWithFilterLazyQueryHookResult = ReturnType<typeof useWorkSpacesGroupUsersWithFilterLazyQuery>;
export type WorkSpacesGroupUsersWithFilterQueryResult = Apollo.QueryResult<Types.WorkSpacesGroupUsersWithFilterQuery, Types.WorkSpacesGroupUsersWithFilterQueryVariables>;
export const GroupsRelatedUserDocument = gql`
    query GroupsRelatedUser($where: UserMainWhere, $userGroupsHasMemberConnectionWhere2: UserVirtualWorkSpaceForQueryUserGroupsHasMemberConnectionWhere, $parentOfUsersWhere2: UserVirtualWorkSpaceForQueryWhere) @api(name: generalWorkspace) {
  userMains(where: $where) {
    id
    name
    parentOfUsers(where: $parentOfUsersWhere2) {
      id
      name
      userGroupsHasMemberConnection(where: $userGroupsHasMemberConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
          }
        }
      }
    }
  }
}
    `;

/**
 * __useGroupsRelatedUserQuery__
 *
 * To run a query within a React component, call `useGroupsRelatedUserQuery` and pass it any options that fit your needs.
 * When your component renders, `useGroupsRelatedUserQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGroupsRelatedUserQuery({
 *   variables: {
 *      where: // value for 'where'
 *      userGroupsHasMemberConnectionWhere2: // value for 'userGroupsHasMemberConnectionWhere2'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *   },
 * });
 */
export function useGroupsRelatedUserQuery(baseOptions?: Apollo.QueryHookOptions<Types.GroupsRelatedUserQuery, Types.GroupsRelatedUserQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GroupsRelatedUserQuery, Types.GroupsRelatedUserQueryVariables>(GroupsRelatedUserDocument, options);
      }
export function useGroupsRelatedUserLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GroupsRelatedUserQuery, Types.GroupsRelatedUserQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GroupsRelatedUserQuery, Types.GroupsRelatedUserQueryVariables>(GroupsRelatedUserDocument, options);
        }
export type GroupsRelatedUserQueryHookResult = ReturnType<typeof useGroupsRelatedUserQuery>;
export type GroupsRelatedUserLazyQueryHookResult = ReturnType<typeof useGroupsRelatedUserLazyQuery>;
export type GroupsRelatedUserQueryResult = Apollo.QueryResult<Types.GroupsRelatedUserQuery, Types.GroupsRelatedUserQueryVariables>;
export const UsersRelatedGroupsDocument = gql`
    query UsersRelatedGroups($where: UserGroupVirtualWorkSpaceWhere, $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  userGroupVirtualWorkSpaces(where: $where) {
    id
    name
    referenceId
    hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
      edges {
        node {
          id
          name
          referenceId
        }
      }
    }
  }
}
    `;

/**
 * __useUsersRelatedGroupsQuery__
 *
 * To run a query within a React component, call `useUsersRelatedGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUsersRelatedGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUsersRelatedGroupsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useUsersRelatedGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.UsersRelatedGroupsQuery, Types.UsersRelatedGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UsersRelatedGroupsQuery, Types.UsersRelatedGroupsQueryVariables>(UsersRelatedGroupsDocument, options);
      }
export function useUsersRelatedGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UsersRelatedGroupsQuery, Types.UsersRelatedGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UsersRelatedGroupsQuery, Types.UsersRelatedGroupsQueryVariables>(UsersRelatedGroupsDocument, options);
        }
export type UsersRelatedGroupsQueryHookResult = ReturnType<typeof useUsersRelatedGroupsQuery>;
export type UsersRelatedGroupsLazyQueryHookResult = ReturnType<typeof useUsersRelatedGroupsLazyQuery>;
export type UsersRelatedGroupsQueryResult = Apollo.QueryResult<Types.UsersRelatedGroupsQuery, Types.UsersRelatedGroupsQueryVariables>;
export const WsUserGroupsDocument = gql`
    query WSUserGroups($where: WorkSpaceWhere, $usingWorkspaceAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere, $usingWorkspaceAsUserGroupUserGroupsConnectionWhere2: WorkSpaceUsingWorkspaceAsUserGroupUserGroupsConnectionWhere, $options: UserGroupVirtualWorkSpaceOptions) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    name
    usingWorkspaceAsUserGroupUserGroups(
      where: $usingWorkspaceAsUserGroupUserGroupsWhere2
      options: $options
    ) {
      id
      name
      referenceId
      hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
          }
        }
      }
    }
    usingWorkspaceAsUserGroupUserGroupsConnection(
      where: $usingWorkspaceAsUserGroupUserGroupsConnectionWhere2
    ) {
      totalCount
    }
  }
}
    `;

/**
 * __useWsUserGroupsQuery__
 *
 * To run a query within a React component, call `useWsUserGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWsUserGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWsUserGroupsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingWorkspaceAsUserGroupUserGroupsWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsWhere2'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *      usingWorkspaceAsUserGroupUserGroupsConnectionWhere2: // value for 'usingWorkspaceAsUserGroupUserGroupsConnectionWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useWsUserGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WsUserGroupsQuery, Types.WsUserGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WsUserGroupsQuery, Types.WsUserGroupsQueryVariables>(WsUserGroupsDocument, options);
      }
export function useWsUserGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WsUserGroupsQuery, Types.WsUserGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WsUserGroupsQuery, Types.WsUserGroupsQueryVariables>(WsUserGroupsDocument, options);
        }
export type WsUserGroupsQueryHookResult = ReturnType<typeof useWsUserGroupsQuery>;
export type WsUserGroupsLazyQueryHookResult = ReturnType<typeof useWsUserGroupsLazyQuery>;
export type WsUserGroupsQueryResult = Apollo.QueryResult<Types.WsUserGroupsQuery, Types.WsUserGroupsQueryVariables>;
export const UsersRelatedGroupsInfoDocument = gql`
    query UsersRelatedGroupsInfo($where: UserGroupVirtualWorkSpaceWhere, $hasGroupAdminUsersConnectionWhere: UserGroupVirtualWorkSpaceHasGroupAdminUsersConnectionWhere) @api(name: generalWorkspace) {
  userGroupVirtualWorkSpaces(where: $where) {
    id
    name
    referenceId
    hasGroupAdminUsersConnection(where: $hasGroupAdminUsersConnectionWhere) {
      edges {
        node {
          id
          name
          referenceId
        }
      }
    }
  }
}
    `;

/**
 * __useUsersRelatedGroupsInfoQuery__
 *
 * To run a query within a React component, call `useUsersRelatedGroupsInfoQuery` and pass it any options that fit your needs.
 * When your component renders, `useUsersRelatedGroupsInfoQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUsersRelatedGroupsInfoQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasGroupAdminUsersConnectionWhere: // value for 'hasGroupAdminUsersConnectionWhere'
 *   },
 * });
 */
export function useUsersRelatedGroupsInfoQuery(baseOptions?: Apollo.QueryHookOptions<Types.UsersRelatedGroupsInfoQuery, Types.UsersRelatedGroupsInfoQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UsersRelatedGroupsInfoQuery, Types.UsersRelatedGroupsInfoQueryVariables>(UsersRelatedGroupsInfoDocument, options);
      }
export function useUsersRelatedGroupsInfoLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UsersRelatedGroupsInfoQuery, Types.UsersRelatedGroupsInfoQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UsersRelatedGroupsInfoQuery, Types.UsersRelatedGroupsInfoQueryVariables>(UsersRelatedGroupsInfoDocument, options);
        }
export type UsersRelatedGroupsInfoQueryHookResult = ReturnType<typeof useUsersRelatedGroupsInfoQuery>;
export type UsersRelatedGroupsInfoLazyQueryHookResult = ReturnType<typeof useUsersRelatedGroupsInfoLazyQuery>;
export type UsersRelatedGroupsInfoQueryResult = Apollo.QueryResult<Types.UsersRelatedGroupsInfoQuery, Types.UsersRelatedGroupsInfoQueryVariables>;