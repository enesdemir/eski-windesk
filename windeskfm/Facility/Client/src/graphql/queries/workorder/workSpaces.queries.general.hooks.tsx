import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AllWorkSpacesDocument = gql`
    query AllWorkSpaces($where: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    id
    name
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      id
      name
      labels
    }
  }
}
    `;

/**
 * __useAllWorkSpacesQuery__
 *
 * To run a query within a React component, call `useAllWorkSpacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useAllWorkSpacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAllWorkSpacesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *   },
 * });
 */
export function useAllWorkSpacesQuery(baseOptions?: Apollo.QueryHookOptions<Types.AllWorkSpacesQuery, Types.AllWorkSpacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AllWorkSpacesQuery, Types.AllWorkSpacesQueryVariables>(AllWorkSpacesDocument, options);
      }
export function useAllWorkSpacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AllWorkSpacesQuery, Types.AllWorkSpacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AllWorkSpacesQuery, Types.AllWorkSpacesQueryVariables>(AllWorkSpacesDocument, options);
        }
export type AllWorkSpacesQueryHookResult = ReturnType<typeof useAllWorkSpacesQuery>;
export type AllWorkSpacesLazyQueryHookResult = ReturnType<typeof useAllWorkSpacesLazyQuery>;
export type AllWorkSpacesQueryResult = Apollo.QueryResult<Types.AllWorkSpacesQuery, Types.AllWorkSpacesQueryVariables>;
export const WorkSpaceByIdDocument = gql`
    query WorkSpaceById($where: WorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    name
    id
    isDeleted
    labels
    key
  }
}
    `;

/**
 * __useWorkSpaceByIdQuery__
 *
 * To run a query within a React component, call `useWorkSpaceByIdQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceByIdQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceByIdQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useWorkSpaceByIdQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceByIdQuery, Types.WorkSpaceByIdQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceByIdQuery, Types.WorkSpaceByIdQueryVariables>(WorkSpaceByIdDocument, options);
      }
export function useWorkSpaceByIdLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceByIdQuery, Types.WorkSpaceByIdQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceByIdQuery, Types.WorkSpaceByIdQueryVariables>(WorkSpaceByIdDocument, options);
        }
export type WorkSpaceByIdQueryHookResult = ReturnType<typeof useWorkSpaceByIdQuery>;
export type WorkSpaceByIdLazyQueryHookResult = ReturnType<typeof useWorkSpaceByIdLazyQuery>;
export type WorkSpaceByIdQueryResult = Apollo.QueryResult<Types.WorkSpaceByIdQuery, Types.WorkSpaceByIdQueryVariables>;
export const WorkSpacesByUserIdDocument = gql`
    query WorkSpacesByUserId($workSpacesWhere2: WorkSpaceWhere, $options: WorkSpaceOptions, $where: WorkSpaceWhere, $workSpacesConnectionWhere2: WorkSpaceWhere, $workflowsConnectionWhere2: WorkSpaceWorkflowsConnectionWhere, $parentOfWorkFlowsConnectionWhere2: WorkSpaceWorkFlowMainParentOfWorkFlowsConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $workSpacesWhere2, options: $options) {
    name
    id
    key
    isDeleted
    category
    tag
    timezone
    workflowsConnection(where: $workflowsConnectionWhere2) {
      edges {
        node {
          id
          name
          parentOfWorkFlowsConnection(where: $parentOfWorkFlowsConnectionWhere2) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      }
    }
  }
  workSpacesAggregate(where: $where) {
    count
  }
  workSpacesConnection(where: $workSpacesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useWorkSpacesByUserIdQuery__
 *
 * To run a query within a React component, call `useWorkSpacesByUserIdQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesByUserIdQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesByUserIdQuery({
 *   variables: {
 *      workSpacesWhere2: // value for 'workSpacesWhere2'
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      workSpacesConnectionWhere2: // value for 'workSpacesConnectionWhere2'
 *      workflowsConnectionWhere2: // value for 'workflowsConnectionWhere2'
 *      parentOfWorkFlowsConnectionWhere2: // value for 'parentOfWorkFlowsConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpacesByUserIdQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesByUserIdQuery, Types.WorkSpacesByUserIdQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesByUserIdQuery, Types.WorkSpacesByUserIdQueryVariables>(WorkSpacesByUserIdDocument, options);
      }
export function useWorkSpacesByUserIdLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesByUserIdQuery, Types.WorkSpacesByUserIdQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesByUserIdQuery, Types.WorkSpacesByUserIdQueryVariables>(WorkSpacesByUserIdDocument, options);
        }
export type WorkSpacesByUserIdQueryHookResult = ReturnType<typeof useWorkSpacesByUserIdQuery>;
export type WorkSpacesByUserIdLazyQueryHookResult = ReturnType<typeof useWorkSpacesByUserIdLazyQuery>;
export type WorkSpacesByUserIdQueryResult = Apollo.QueryResult<Types.WorkSpacesByUserIdQuery, Types.WorkSpacesByUserIdQueryVariables>;
export const WorkSpacesDocumentsDocument = gql`
    query WorkSpacesDocuments($where: WorkSpaceWhere, $documentsWhere2: DocumentWhere, $options: DocumentOptions, $documentsAggregateWhere2: DocumentWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    documents(where: $documentsWhere2, options: $options) {
      name
      url
      createdAt
      canDisplay
      canDelete
      id
      description
      isActive
      isCanceled
      key
      isDeleted
      owner
      tag
      updatedAt
    }
    name
    id
    documentsAggregate(where: $documentsAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useWorkSpacesDocumentsQuery__
 *
 * To run a query within a React component, call `useWorkSpacesDocumentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesDocumentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesDocumentsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      options: // value for 'options'
 *      documentsAggregateWhere2: // value for 'documentsAggregateWhere2'
 *   },
 * });
 */
export function useWorkSpacesDocumentsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesDocumentsQuery, Types.WorkSpacesDocumentsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesDocumentsQuery, Types.WorkSpacesDocumentsQueryVariables>(WorkSpacesDocumentsDocument, options);
      }
export function useWorkSpacesDocumentsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesDocumentsQuery, Types.WorkSpacesDocumentsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesDocumentsQuery, Types.WorkSpacesDocumentsQueryVariables>(WorkSpacesDocumentsDocument, options);
        }
export type WorkSpacesDocumentsQueryHookResult = ReturnType<typeof useWorkSpacesDocumentsQuery>;
export type WorkSpacesDocumentsLazyQueryHookResult = ReturnType<typeof useWorkSpacesDocumentsLazyQuery>;
export type WorkSpacesDocumentsQueryResult = Apollo.QueryResult<Types.WorkSpacesDocumentsQuery, Types.WorkSpacesDocumentsQueryVariables>;
export const FolderDocumentsDocument = gql`
    query FolderDocuments($where: FolderWhere, $documentsConnectionWhere2: FolderDocumentsConnectionWhere, $documentsWhere2: DocumentWhere, $options: DocumentOptions) @api(name: generalWorkspace) {
  folders(where: $where) {
    id
    name
    documents(where: $documentsWhere2, options: $options) {
      name
      url
      createdAt
      canDisplay
      canDelete
      id
      description
      isActive
      isCanceled
      key
      isDeleted
      owner
      tag
      updatedAt
    }
    documentsConnection(where: $documentsConnectionWhere2) {
      totalCount
    }
  }
}
    `;

/**
 * __useFolderDocumentsQuery__
 *
 * To run a query within a React component, call `useFolderDocumentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFolderDocumentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFolderDocumentsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsConnectionWhere2: // value for 'documentsConnectionWhere2'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useFolderDocumentsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FolderDocumentsQuery, Types.FolderDocumentsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FolderDocumentsQuery, Types.FolderDocumentsQueryVariables>(FolderDocumentsDocument, options);
      }
export function useFolderDocumentsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FolderDocumentsQuery, Types.FolderDocumentsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FolderDocumentsQuery, Types.FolderDocumentsQueryVariables>(FolderDocumentsDocument, options);
        }
export type FolderDocumentsQueryHookResult = ReturnType<typeof useFolderDocumentsQuery>;
export type FolderDocumentsLazyQueryHookResult = ReturnType<typeof useFolderDocumentsLazyQuery>;
export type FolderDocumentsQueryResult = Apollo.QueryResult<Types.FolderDocumentsQuery, Types.FolderDocumentsQueryVariables>;
export const ProjectDocumentsDocument = gql`
    query ProjectDocuments($where: ProjectWhere, $documentsWhere2: DocumentWhere, $options: DocumentOptions, $documentsConnectionWhere2: ProjectDocumentsConnectionWhere) @api(name: generalWorkspace) {
  projects(where: $where) {
    id
    name
    documents(where: $documentsWhere2, options: $options) {
      name
      url
      createdAt
      canDisplay
      canDelete
      id
      description
      isActive
      isCanceled
      key
      isDeleted
      owner
      tag
      updatedAt
    }
    documentsConnection(where: $documentsConnectionWhere2) {
      totalCount
    }
  }
}
    `;

/**
 * __useProjectDocumentsQuery__
 *
 * To run a query within a React component, call `useProjectDocumentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useProjectDocumentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useProjectDocumentsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      options: // value for 'options'
 *      documentsConnectionWhere2: // value for 'documentsConnectionWhere2'
 *   },
 * });
 */
export function useProjectDocumentsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ProjectDocumentsQuery, Types.ProjectDocumentsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ProjectDocumentsQuery, Types.ProjectDocumentsQueryVariables>(ProjectDocumentsDocument, options);
      }
export function useProjectDocumentsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ProjectDocumentsQuery, Types.ProjectDocumentsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ProjectDocumentsQuery, Types.ProjectDocumentsQueryVariables>(ProjectDocumentsDocument, options);
        }
export type ProjectDocumentsQueryHookResult = ReturnType<typeof useProjectDocumentsQuery>;
export type ProjectDocumentsLazyQueryHookResult = ReturnType<typeof useProjectDocumentsLazyQuery>;
export type ProjectDocumentsQueryResult = Apollo.QueryResult<Types.ProjectDocumentsQuery, Types.ProjectDocumentsQueryVariables>;
export const WorkSpacesNewDocument = gql`
    query WorkSpacesNew($where: WorkSpaceWhere, $options: WorkSpaceOptions, $facilityStructureWhere2: FacilityStructureWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where, options: $options) {
    id
    key
    name
    workSpaceEnvironments {
      id
      FacilityStructure(where: $facilityStructureWhere2) {
        name
        key
        type
      }
    }
  }
}
    `;

/**
 * __useWorkSpacesNewQuery__
 *
 * To run a query within a React component, call `useWorkSpacesNewQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesNewQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesNewQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      facilityStructureWhere2: // value for 'facilityStructureWhere2'
 *   },
 * });
 */
export function useWorkSpacesNewQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesNewQuery, Types.WorkSpacesNewQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesNewQuery, Types.WorkSpacesNewQueryVariables>(WorkSpacesNewDocument, options);
      }
export function useWorkSpacesNewLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesNewQuery, Types.WorkSpacesNewQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesNewQuery, Types.WorkSpacesNewQueryVariables>(WorkSpacesNewDocument, options);
        }
export type WorkSpacesNewQueryHookResult = ReturnType<typeof useWorkSpacesNewQuery>;
export type WorkSpacesNewLazyQueryHookResult = ReturnType<typeof useWorkSpacesNewLazyQuery>;
export type WorkSpacesNewQueryResult = Apollo.QueryResult<Types.WorkSpacesNewQuery, Types.WorkSpacesNewQueryVariables>;