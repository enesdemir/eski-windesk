import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const FolderUsersReferenceIDsDocument = gql`
    query FolderUsersReferenceIDs($where: FolderWhere, $hasMemberUsersConnectionWhere2: FolderHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  folders(where: $where) {
    id
    hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
      totalCount
      edges {
        node {
          name
          referenceId
        }
      }
    }
  }
}
    `;

/**
 * __useFolderUsersReferenceIDsQuery__
 *
 * To run a query within a React component, call `useFolderUsersReferenceIDsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFolderUsersReferenceIDsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFolderUsersReferenceIDsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useFolderUsersReferenceIDsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FolderUsersReferenceIDsQuery, Types.FolderUsersReferenceIDsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FolderUsersReferenceIDsQuery, Types.FolderUsersReferenceIDsQueryVariables>(FolderUsersReferenceIDsDocument, options);
      }
export function useFolderUsersReferenceIDsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FolderUsersReferenceIDsQuery, Types.FolderUsersReferenceIDsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FolderUsersReferenceIDsQuery, Types.FolderUsersReferenceIDsQueryVariables>(FolderUsersReferenceIDsDocument, options);
        }
export type FolderUsersReferenceIDsQueryHookResult = ReturnType<typeof useFolderUsersReferenceIDsQuery>;
export type FolderUsersReferenceIDsLazyQueryHookResult = ReturnType<typeof useFolderUsersReferenceIDsLazyQuery>;
export type FolderUsersReferenceIDsQueryResult = Apollo.QueryResult<Types.FolderUsersReferenceIDsQuery, Types.FolderUsersReferenceIDsQueryVariables>;
export const ProjectUsersReferenceIDsDocument = gql`
    query ProjectUsersReferenceIDs($where: ProjectWhere, $hasMemberUsersConnectionWhere2: ProjectHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  projects(where: $where) {
    id
    hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
      totalCount
      edges {
        node {
          name
          referenceId
        }
      }
    }
  }
}
    `;

/**
 * __useProjectUsersReferenceIDsQuery__
 *
 * To run a query within a React component, call `useProjectUsersReferenceIDsQuery` and pass it any options that fit your needs.
 * When your component renders, `useProjectUsersReferenceIDsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useProjectUsersReferenceIDsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useProjectUsersReferenceIDsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ProjectUsersReferenceIDsQuery, Types.ProjectUsersReferenceIDsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ProjectUsersReferenceIDsQuery, Types.ProjectUsersReferenceIDsQueryVariables>(ProjectUsersReferenceIDsDocument, options);
      }
export function useProjectUsersReferenceIDsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ProjectUsersReferenceIDsQuery, Types.ProjectUsersReferenceIDsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ProjectUsersReferenceIDsQuery, Types.ProjectUsersReferenceIDsQueryVariables>(ProjectUsersReferenceIDsDocument, options);
        }
export type ProjectUsersReferenceIDsQueryHookResult = ReturnType<typeof useProjectUsersReferenceIDsQuery>;
export type ProjectUsersReferenceIDsLazyQueryHookResult = ReturnType<typeof useProjectUsersReferenceIDsLazyQuery>;
export type ProjectUsersReferenceIDsQueryResult = Apollo.QueryResult<Types.ProjectUsersReferenceIDsQuery, Types.ProjectUsersReferenceIDsQueryVariables>;
export const FolderGroupUserReferenceIdsDocument = gql`
    query FolderGroupUserReferenceIds($where: FolderWhere, $usingFolderAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $options: UserGroupVirtualWorkSpaceOptions, $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  folders(where: $where) {
    id
    name
    usingFolderAsUserGroupUserGroups(
      where: $usingFolderAsUserGroupUserGroupsWhere2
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
 * __useFolderGroupUserReferenceIdsQuery__
 *
 * To run a query within a React component, call `useFolderGroupUserReferenceIdsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFolderGroupUserReferenceIdsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFolderGroupUserReferenceIdsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingFolderAsUserGroupUserGroupsWhere2: // value for 'usingFolderAsUserGroupUserGroupsWhere2'
 *      options: // value for 'options'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useFolderGroupUserReferenceIdsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FolderGroupUserReferenceIdsQuery, Types.FolderGroupUserReferenceIdsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FolderGroupUserReferenceIdsQuery, Types.FolderGroupUserReferenceIdsQueryVariables>(FolderGroupUserReferenceIdsDocument, options);
      }
export function useFolderGroupUserReferenceIdsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FolderGroupUserReferenceIdsQuery, Types.FolderGroupUserReferenceIdsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FolderGroupUserReferenceIdsQuery, Types.FolderGroupUserReferenceIdsQueryVariables>(FolderGroupUserReferenceIdsDocument, options);
        }
export type FolderGroupUserReferenceIdsQueryHookResult = ReturnType<typeof useFolderGroupUserReferenceIdsQuery>;
export type FolderGroupUserReferenceIdsLazyQueryHookResult = ReturnType<typeof useFolderGroupUserReferenceIdsLazyQuery>;
export type FolderGroupUserReferenceIdsQueryResult = Apollo.QueryResult<Types.FolderGroupUserReferenceIdsQuery, Types.FolderGroupUserReferenceIdsQueryVariables>;
export const ProjectGroupUserReferenceIdsDocument = gql`
    query ProjectGroupUserReferenceIds($where: ProjectWhere, $usingProjectAsUserGroupUserGroupsWhere2: UserGroupVirtualWorkSpaceWhere, $options: UserGroupVirtualWorkSpaceOptions, $hasMemberUsersConnectionWhere2: UserGroupVirtualWorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  projects(where: $where) {
    id
    name
    usingProjectAsUserGroupUserGroups(
      where: $usingProjectAsUserGroupUserGroupsWhere2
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
 * __useProjectGroupUserReferenceIdsQuery__
 *
 * To run a query within a React component, call `useProjectGroupUserReferenceIdsQuery` and pass it any options that fit your needs.
 * When your component renders, `useProjectGroupUserReferenceIdsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useProjectGroupUserReferenceIdsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      usingProjectAsUserGroupUserGroupsWhere2: // value for 'usingProjectAsUserGroupUserGroupsWhere2'
 *      options: // value for 'options'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useProjectGroupUserReferenceIdsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ProjectGroupUserReferenceIdsQuery, Types.ProjectGroupUserReferenceIdsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ProjectGroupUserReferenceIdsQuery, Types.ProjectGroupUserReferenceIdsQueryVariables>(ProjectGroupUserReferenceIdsDocument, options);
      }
export function useProjectGroupUserReferenceIdsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ProjectGroupUserReferenceIdsQuery, Types.ProjectGroupUserReferenceIdsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ProjectGroupUserReferenceIdsQuery, Types.ProjectGroupUserReferenceIdsQueryVariables>(ProjectGroupUserReferenceIdsDocument, options);
        }
export type ProjectGroupUserReferenceIdsQueryHookResult = ReturnType<typeof useProjectGroupUserReferenceIdsQuery>;
export type ProjectGroupUserReferenceIdsLazyQueryHookResult = ReturnType<typeof useProjectGroupUserReferenceIdsLazyQuery>;
export type ProjectGroupUserReferenceIdsQueryResult = Apollo.QueryResult<Types.ProjectGroupUserReferenceIdsQuery, Types.ProjectGroupUserReferenceIdsQueryVariables>;