import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const QueryDocument = gql`
    query Query($where: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      workflows {
        parentOfWorkFlows {
          code
          referenceId
          taskType(where: $workflowTaskTypeTaskTypesWhere2) {
            name
            code
          }
        }
      }
    }
  }
}
    `;

/**
 * __useQueryQuery__
 *
 * To run a query within a React component, call `useQueryQuery` and pass it any options that fit your needs.
 * When your component renders, `useQueryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useQueryQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      workflowTaskTypeTaskTypesWhere2: // value for 'workflowTaskTypeTaskTypesWhere2'
 *   },
 * });
 */
export function useQueryQuery(baseOptions?: Apollo.QueryHookOptions<Types.QueryQuery, Types.QueryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.QueryQuery, Types.QueryQueryVariables>(QueryDocument, options);
      }
export function useQueryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.QueryQuery, Types.QueryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.QueryQuery, Types.QueryQueryVariables>(QueryDocument, options);
        }
export type QueryQueryHookResult = ReturnType<typeof useQueryQuery>;
export type QueryLazyQueryHookResult = ReturnType<typeof useQueryLazyQuery>;
export type QueryQueryResult = Apollo.QueryResult<Types.QueryQuery, Types.QueryQueryVariables>;
export const WorkFlowsInRootDocument = gql`
    query WorkFlowsInRoot($where: WorkFlowMainWhere, $parentOfWorkFlowsConnectionWhere2: WorkFlowMainParentOfWorkFlowsConnectionWhere) @api(name: generalWorkspace) {
  workFlowMains(where: $where) {
    parentOfWorkFlowsConnection(where: $parentOfWorkFlowsConnectionWhere2) {
      edges {
        node {
          name
          code
          referenceId
          id
        }
      }
    }
  }
}
    `;

/**
 * __useWorkFlowsInRootQuery__
 *
 * To run a query within a React component, call `useWorkFlowsInRootQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkFlowsInRootQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkFlowsInRootQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkFlowsConnectionWhere2: // value for 'parentOfWorkFlowsConnectionWhere2'
 *   },
 * });
 */
export function useWorkFlowsInRootQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkFlowsInRootQuery, Types.WorkFlowsInRootQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkFlowsInRootQuery, Types.WorkFlowsInRootQueryVariables>(WorkFlowsInRootDocument, options);
      }
export function useWorkFlowsInRootLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkFlowsInRootQuery, Types.WorkFlowsInRootQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkFlowsInRootQuery, Types.WorkFlowsInRootQueryVariables>(WorkFlowsInRootDocument, options);
        }
export type WorkFlowsInRootQueryHookResult = ReturnType<typeof useWorkFlowsInRootQuery>;
export type WorkFlowsInRootLazyQueryHookResult = ReturnType<typeof useWorkFlowsInRootLazyQuery>;
export type WorkFlowsInRootQueryResult = Apollo.QueryResult<Types.WorkFlowsInRootQuery, Types.WorkFlowsInRootQueryVariables>;
export const TaskTypesDocument = gql`
    query TaskTypes($where: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $taskTypesConnectionWhere2: WorkSpaceTaskTypesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      taskTypesConnection(where: $taskTypesConnectionWhere2) {
        edges {
          node {
            code
            name
          }
        }
      }
    }
  }
}
    `;

/**
 * __useTaskTypesQuery__
 *
 * To run a query within a React component, call `useTaskTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useTaskTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTaskTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      taskTypesConnectionWhere2: // value for 'taskTypesConnectionWhere2'
 *   },
 * });
 */
export function useTaskTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.TaskTypesQuery, Types.TaskTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TaskTypesQuery, Types.TaskTypesQueryVariables>(TaskTypesDocument, options);
      }
export function useTaskTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TaskTypesQuery, Types.TaskTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TaskTypesQuery, Types.TaskTypesQueryVariables>(TaskTypesDocument, options);
        }
export type TaskTypesQueryHookResult = ReturnType<typeof useTaskTypesQuery>;
export type TaskTypesLazyQueryHookResult = ReturnType<typeof useTaskTypesLazyQuery>;
export type TaskTypesQueryResult = Apollo.QueryResult<Types.TaskTypesQuery, Types.TaskTypesQueryVariables>;
export const WorkSpaceMainsDocument = gql`
    query WorkSpaceMains($where: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $parentOfWorkFlowsWhere2: WorkSpaceWorkFlowWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      workflows {
        parentOfWorkFlows(where: $parentOfWorkFlowsWhere2) {
          id
          name
        }
      }
    }
  }
}
    `;

/**
 * __useWorkSpaceMainsQuery__
 *
 * To run a query within a React component, call `useWorkSpaceMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      parentOfWorkFlowsWhere2: // value for 'parentOfWorkFlowsWhere2'
 *   },
 * });
 */
export function useWorkSpaceMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceMainsQuery, Types.WorkSpaceMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceMainsQuery, Types.WorkSpaceMainsQueryVariables>(WorkSpaceMainsDocument, options);
      }
export function useWorkSpaceMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceMainsQuery, Types.WorkSpaceMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceMainsQuery, Types.WorkSpaceMainsQueryVariables>(WorkSpaceMainsDocument, options);
        }
export type WorkSpaceMainsQueryHookResult = ReturnType<typeof useWorkSpaceMainsQuery>;
export type WorkSpaceMainsLazyQueryHookResult = ReturnType<typeof useWorkSpaceMainsLazyQuery>;
export type WorkSpaceMainsQueryResult = Apollo.QueryResult<Types.WorkSpaceMainsQuery, Types.WorkSpaceMainsQueryVariables>;
export const WorkSpaceWorkFlowsDocument = gql`
    query WorkSpaceWorkFlows($where: WorkSpaceWorkFlowWhere, $parentOfStatesWhere2: WorkSpaceWorkFlowStateWhere, $parentOfStatesWhere3: WorkSpaceWorkFlowStateWhere, $parentOfStatesWhere4: WorkSpaceWorkFlowStateWhere, $parentOfStatesWhere5: WorkSpaceWorkFlowStateWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfWorkingStates {
      name
      parentOfStates(where: $parentOfStatesWhere2) {
        id
        name
      }
    }
    parentOfDoneStates {
      name
      parentOfStates(where: $parentOfStatesWhere3) {
        id
        name
      }
    }
    parentOfCancelledStates {
      name
      parentOfStates(where: $parentOfStatesWhere5) {
        id
        name
      }
    }
    parentOfDeferredStates {
      name
      parentOfStates(where: $parentOfStatesWhere4) {
        id
        name
      }
    }
  }
}
    `;

/**
 * __useWorkSpaceWorkFlowsQuery__
 *
 * To run a query within a React component, call `useWorkSpaceWorkFlowsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceWorkFlowsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceWorkFlowsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfStatesWhere2: // value for 'parentOfStatesWhere2'
 *      parentOfStatesWhere3: // value for 'parentOfStatesWhere3'
 *      parentOfStatesWhere4: // value for 'parentOfStatesWhere4'
 *      parentOfStatesWhere5: // value for 'parentOfStatesWhere5'
 *   },
 * });
 */
export function useWorkSpaceWorkFlowsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceWorkFlowsQuery, Types.WorkSpaceWorkFlowsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceWorkFlowsQuery, Types.WorkSpaceWorkFlowsQueryVariables>(WorkSpaceWorkFlowsDocument, options);
      }
export function useWorkSpaceWorkFlowsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceWorkFlowsQuery, Types.WorkSpaceWorkFlowsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceWorkFlowsQuery, Types.WorkSpaceWorkFlowsQueryVariables>(WorkSpaceWorkFlowsDocument, options);
        }
export type WorkSpaceWorkFlowsQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowsQuery>;
export type WorkSpaceWorkFlowsLazyQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowsLazyQuery>;
export type WorkSpaceWorkFlowsQueryResult = Apollo.QueryResult<Types.WorkSpaceWorkFlowsQuery, Types.WorkSpaceWorkFlowsQueryVariables>;
export const DefaultWorkspaceWorkflowStatesDocument = gql`
    query DefaultWorkspaceWorkflowStates($where: WorkSpaceWhere, $workflowsConnectionWhere2: WorkSpaceWorkflowsConnectionWhere, $parentOfWorkFlowsConnectionWhere2: WorkSpaceWorkFlowMainParentOfWorkFlowsConnectionWhere, $parentOfWorkingStatesConnectionWhere2: WorkSpaceWorkFlowParentOfWorkingStatesConnectionWhere, $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowWorkingStatesParentOfStatesConnectionWhere, $parentOfDoneStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDoneStatesConnectionWhere, $parentOfStatesConnectionWhere3: WorkSpaceWorkFlowDoneStatesParentOfStatesConnectionWhere, $parentOfDeferredStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDeferredStatesConnectionWhere, $parentOfStatesConnectionWhere4: WorkSpaceWorkFlowDeferredStatesParentOfStatesConnectionWhere, $parentOfCancelledStatesConnectionWhere2: WorkSpaceWorkFlowParentOfCancelledStatesConnectionWhere, $parentOfStatesConnectionWhere5: WorkSpaceWorkFlowCancelledStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    name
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
                parentOfWorkingStatesConnection(where: $parentOfWorkingStatesConnectionWhere2) {
                  edges {
                    node {
                      key
                      name
                      parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
                        edges {
                          node {
                            id
                            key
                            name
                            referenceId
                          }
                        }
                      }
                    }
                  }
                }
                parentOfDoneStatesConnection(where: $parentOfDoneStatesConnectionWhere2) {
                  edges {
                    node {
                      key
                      name
                      parentOfStatesConnection(where: $parentOfStatesConnectionWhere3) {
                        edges {
                          node {
                            id
                            key
                            name
                          }
                        }
                      }
                    }
                  }
                }
                parentOfDeferredStatesConnection(where: $parentOfDeferredStatesConnectionWhere2) {
                  edges {
                    node {
                      key
                      name
                      parentOfStatesConnection(where: $parentOfStatesConnectionWhere4) {
                        edges {
                          node {
                            id
                            key
                            name
                          }
                        }
                      }
                    }
                  }
                }
                parentOfCancelledStatesConnection(
                  where: $parentOfCancelledStatesConnectionWhere2
                ) {
                  edges {
                    node {
                      key
                      name
                      parentOfStatesConnection(where: $parentOfStatesConnectionWhere5) {
                        edges {
                          node {
                            id
                            key
                            name
                          }
                        }
                      }
                    }
                  }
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
 * __useDefaultWorkspaceWorkflowStatesQuery__
 *
 * To run a query within a React component, call `useDefaultWorkspaceWorkflowStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useDefaultWorkspaceWorkflowStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDefaultWorkspaceWorkflowStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workflowsConnectionWhere2: // value for 'workflowsConnectionWhere2'
 *      parentOfWorkFlowsConnectionWhere2: // value for 'parentOfWorkFlowsConnectionWhere2'
 *      parentOfWorkingStatesConnectionWhere2: // value for 'parentOfWorkingStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere2: // value for 'parentOfStatesConnectionWhere2'
 *      parentOfDoneStatesConnectionWhere2: // value for 'parentOfDoneStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere3: // value for 'parentOfStatesConnectionWhere3'
 *      parentOfDeferredStatesConnectionWhere2: // value for 'parentOfDeferredStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere4: // value for 'parentOfStatesConnectionWhere4'
 *      parentOfCancelledStatesConnectionWhere2: // value for 'parentOfCancelledStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere5: // value for 'parentOfStatesConnectionWhere5'
 *   },
 * });
 */
export function useDefaultWorkspaceWorkflowStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.DefaultWorkspaceWorkflowStatesQuery, Types.DefaultWorkspaceWorkflowStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.DefaultWorkspaceWorkflowStatesQuery, Types.DefaultWorkspaceWorkflowStatesQueryVariables>(DefaultWorkspaceWorkflowStatesDocument, options);
      }
export function useDefaultWorkspaceWorkflowStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.DefaultWorkspaceWorkflowStatesQuery, Types.DefaultWorkspaceWorkflowStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.DefaultWorkspaceWorkflowStatesQuery, Types.DefaultWorkspaceWorkflowStatesQueryVariables>(DefaultWorkspaceWorkflowStatesDocument, options);
        }
export type DefaultWorkspaceWorkflowStatesQueryHookResult = ReturnType<typeof useDefaultWorkspaceWorkflowStatesQuery>;
export type DefaultWorkspaceWorkflowStatesLazyQueryHookResult = ReturnType<typeof useDefaultWorkspaceWorkflowStatesLazyQuery>;
export type DefaultWorkspaceWorkflowStatesQueryResult = Apollo.QueryResult<Types.DefaultWorkspaceWorkflowStatesQuery, Types.DefaultWorkspaceWorkflowStatesQueryVariables>;
export const AllWorkFlowStatesDocument = gql`
    query AllWorkFlowStates($where: WorkSpaceWorkFlowStateWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlowStates(where: $where) {
    id
    name
  }
}
    `;

/**
 * __useAllWorkFlowStatesQuery__
 *
 * To run a query within a React component, call `useAllWorkFlowStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useAllWorkFlowStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAllWorkFlowStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAllWorkFlowStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.AllWorkFlowStatesQuery, Types.AllWorkFlowStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AllWorkFlowStatesQuery, Types.AllWorkFlowStatesQueryVariables>(AllWorkFlowStatesDocument, options);
      }
export function useAllWorkFlowStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AllWorkFlowStatesQuery, Types.AllWorkFlowStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AllWorkFlowStatesQuery, Types.AllWorkFlowStatesQueryVariables>(AllWorkFlowStatesDocument, options);
        }
export type AllWorkFlowStatesQueryHookResult = ReturnType<typeof useAllWorkFlowStatesQuery>;
export type AllWorkFlowStatesLazyQueryHookResult = ReturnType<typeof useAllWorkFlowStatesLazyQuery>;
export type AllWorkFlowStatesQueryResult = Apollo.QueryResult<Types.AllWorkFlowStatesQuery, Types.AllWorkFlowStatesQueryVariables>;
export const GetReferenceIdOfWorkFlowDocument = gql`
    query GetReferenceIdOfWorkFlow($where: WorkSpaceWorkFlowWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    name
    referenceId
  }
}
    `;

/**
 * __useGetReferenceIdOfWorkFlowQuery__
 *
 * To run a query within a React component, call `useGetReferenceIdOfWorkFlowQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetReferenceIdOfWorkFlowQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetReferenceIdOfWorkFlowQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useGetReferenceIdOfWorkFlowQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetReferenceIdOfWorkFlowQuery, Types.GetReferenceIdOfWorkFlowQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetReferenceIdOfWorkFlowQuery, Types.GetReferenceIdOfWorkFlowQueryVariables>(GetReferenceIdOfWorkFlowDocument, options);
      }
export function useGetReferenceIdOfWorkFlowLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetReferenceIdOfWorkFlowQuery, Types.GetReferenceIdOfWorkFlowQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetReferenceIdOfWorkFlowQuery, Types.GetReferenceIdOfWorkFlowQueryVariables>(GetReferenceIdOfWorkFlowDocument, options);
        }
export type GetReferenceIdOfWorkFlowQueryHookResult = ReturnType<typeof useGetReferenceIdOfWorkFlowQuery>;
export type GetReferenceIdOfWorkFlowLazyQueryHookResult = ReturnType<typeof useGetReferenceIdOfWorkFlowLazyQuery>;
export type GetReferenceIdOfWorkFlowQueryResult = Apollo.QueryResult<Types.GetReferenceIdOfWorkFlowQuery, Types.GetReferenceIdOfWorkFlowQueryVariables>;
export const GetMainStatesOfWorkFlowWorkingDocument = gql`
    query GetMainStatesOfWorkFlowWorking($where: WorkSpaceWorkFlowWhere, $parentOfWorkingStatesConnectionWhere2: WorkSpaceWorkFlowParentOfWorkingStatesConnectionWhere, $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowWorkingStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfWorkingStatesConnection(where: $parentOfWorkingStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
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
 * __useGetMainStatesOfWorkFlowWorkingQuery__
 *
 * To run a query within a React component, call `useGetMainStatesOfWorkFlowWorkingQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMainStatesOfWorkFlowWorkingQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMainStatesOfWorkFlowWorkingQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkingStatesConnectionWhere2: // value for 'parentOfWorkingStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere2: // value for 'parentOfStatesConnectionWhere2'
 *   },
 * });
 */
export function useGetMainStatesOfWorkFlowWorkingQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetMainStatesOfWorkFlowWorkingQuery, Types.GetMainStatesOfWorkFlowWorkingQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetMainStatesOfWorkFlowWorkingQuery, Types.GetMainStatesOfWorkFlowWorkingQueryVariables>(GetMainStatesOfWorkFlowWorkingDocument, options);
      }
export function useGetMainStatesOfWorkFlowWorkingLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetMainStatesOfWorkFlowWorkingQuery, Types.GetMainStatesOfWorkFlowWorkingQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetMainStatesOfWorkFlowWorkingQuery, Types.GetMainStatesOfWorkFlowWorkingQueryVariables>(GetMainStatesOfWorkFlowWorkingDocument, options);
        }
export type GetMainStatesOfWorkFlowWorkingQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowWorkingQuery>;
export type GetMainStatesOfWorkFlowWorkingLazyQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowWorkingLazyQuery>;
export type GetMainStatesOfWorkFlowWorkingQueryResult = Apollo.QueryResult<Types.GetMainStatesOfWorkFlowWorkingQuery, Types.GetMainStatesOfWorkFlowWorkingQueryVariables>;
export const GetMainStatesOfWorkFlowDoneDocument = gql`
    query GetMainStatesOfWorkFlowDone($where: WorkSpaceWorkFlowWhere, $parentOfDoneStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDoneStatesConnectionWhere, $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowDoneStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfDoneStatesConnection(where: $parentOfDoneStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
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
 * __useGetMainStatesOfWorkFlowDoneQuery__
 *
 * To run a query within a React component, call `useGetMainStatesOfWorkFlowDoneQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMainStatesOfWorkFlowDoneQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMainStatesOfWorkFlowDoneQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfDoneStatesConnectionWhere2: // value for 'parentOfDoneStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere2: // value for 'parentOfStatesConnectionWhere2'
 *   },
 * });
 */
export function useGetMainStatesOfWorkFlowDoneQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetMainStatesOfWorkFlowDoneQuery, Types.GetMainStatesOfWorkFlowDoneQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetMainStatesOfWorkFlowDoneQuery, Types.GetMainStatesOfWorkFlowDoneQueryVariables>(GetMainStatesOfWorkFlowDoneDocument, options);
      }
export function useGetMainStatesOfWorkFlowDoneLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetMainStatesOfWorkFlowDoneQuery, Types.GetMainStatesOfWorkFlowDoneQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetMainStatesOfWorkFlowDoneQuery, Types.GetMainStatesOfWorkFlowDoneQueryVariables>(GetMainStatesOfWorkFlowDoneDocument, options);
        }
export type GetMainStatesOfWorkFlowDoneQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowDoneQuery>;
export type GetMainStatesOfWorkFlowDoneLazyQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowDoneLazyQuery>;
export type GetMainStatesOfWorkFlowDoneQueryResult = Apollo.QueryResult<Types.GetMainStatesOfWorkFlowDoneQuery, Types.GetMainStatesOfWorkFlowDoneQueryVariables>;
export const GetMainStatesOfWorkFlowCancelledDocument = gql`
    query GetMainStatesOfWorkFlowCancelled($where: WorkSpaceWorkFlowWhere, $parentOfCancelledStatesConnectionWhere2: WorkSpaceWorkFlowParentOfCancelledStatesConnectionWhere, $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowCancelledStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfCancelledStatesConnection(
      where: $parentOfCancelledStatesConnectionWhere2
    ) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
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
 * __useGetMainStatesOfWorkFlowCancelledQuery__
 *
 * To run a query within a React component, call `useGetMainStatesOfWorkFlowCancelledQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMainStatesOfWorkFlowCancelledQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMainStatesOfWorkFlowCancelledQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfCancelledStatesConnectionWhere2: // value for 'parentOfCancelledStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere2: // value for 'parentOfStatesConnectionWhere2'
 *   },
 * });
 */
export function useGetMainStatesOfWorkFlowCancelledQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetMainStatesOfWorkFlowCancelledQuery, Types.GetMainStatesOfWorkFlowCancelledQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetMainStatesOfWorkFlowCancelledQuery, Types.GetMainStatesOfWorkFlowCancelledQueryVariables>(GetMainStatesOfWorkFlowCancelledDocument, options);
      }
export function useGetMainStatesOfWorkFlowCancelledLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetMainStatesOfWorkFlowCancelledQuery, Types.GetMainStatesOfWorkFlowCancelledQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetMainStatesOfWorkFlowCancelledQuery, Types.GetMainStatesOfWorkFlowCancelledQueryVariables>(GetMainStatesOfWorkFlowCancelledDocument, options);
        }
export type GetMainStatesOfWorkFlowCancelledQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowCancelledQuery>;
export type GetMainStatesOfWorkFlowCancelledLazyQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowCancelledLazyQuery>;
export type GetMainStatesOfWorkFlowCancelledQueryResult = Apollo.QueryResult<Types.GetMainStatesOfWorkFlowCancelledQuery, Types.GetMainStatesOfWorkFlowCancelledQueryVariables>;
export const GetMainStatesOfWorkFlowDeferredDocument = gql`
    query GetMainStatesOfWorkFlowDeferred($where: WorkSpaceWorkFlowWhere, $parentOfDeferredStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDeferredStatesConnectionWhere, $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowDeferredStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfDeferredStatesConnection(where: $parentOfDeferredStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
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
 * __useGetMainStatesOfWorkFlowDeferredQuery__
 *
 * To run a query within a React component, call `useGetMainStatesOfWorkFlowDeferredQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMainStatesOfWorkFlowDeferredQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMainStatesOfWorkFlowDeferredQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfDeferredStatesConnectionWhere2: // value for 'parentOfDeferredStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere2: // value for 'parentOfStatesConnectionWhere2'
 *   },
 * });
 */
export function useGetMainStatesOfWorkFlowDeferredQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetMainStatesOfWorkFlowDeferredQuery, Types.GetMainStatesOfWorkFlowDeferredQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetMainStatesOfWorkFlowDeferredQuery, Types.GetMainStatesOfWorkFlowDeferredQueryVariables>(GetMainStatesOfWorkFlowDeferredDocument, options);
      }
export function useGetMainStatesOfWorkFlowDeferredLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetMainStatesOfWorkFlowDeferredQuery, Types.GetMainStatesOfWorkFlowDeferredQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetMainStatesOfWorkFlowDeferredQuery, Types.GetMainStatesOfWorkFlowDeferredQueryVariables>(GetMainStatesOfWorkFlowDeferredDocument, options);
        }
export type GetMainStatesOfWorkFlowDeferredQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowDeferredQuery>;
export type GetMainStatesOfWorkFlowDeferredLazyQueryHookResult = ReturnType<typeof useGetMainStatesOfWorkFlowDeferredLazyQuery>;
export type GetMainStatesOfWorkFlowDeferredQueryResult = Apollo.QueryResult<Types.GetMainStatesOfWorkFlowDeferredQuery, Types.GetMainStatesOfWorkFlowDeferredQueryVariables>;
export const WorkSpaceWorkFlowMainStatesDocument = gql`
    query WorkSpaceWorkFlowMainStates($where: WorkSpaceWorkFlowMainStatesWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlowMainStates(where: $where) {
    referenceId
    name
    id
    labels
  }
}
    `;

/**
 * __useWorkSpaceWorkFlowMainStatesQuery__
 *
 * To run a query within a React component, call `useWorkSpaceWorkFlowMainStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceWorkFlowMainStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceWorkFlowMainStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useWorkSpaceWorkFlowMainStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceWorkFlowMainStatesQuery, Types.WorkSpaceWorkFlowMainStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceWorkFlowMainStatesQuery, Types.WorkSpaceWorkFlowMainStatesQueryVariables>(WorkSpaceWorkFlowMainStatesDocument, options);
      }
export function useWorkSpaceWorkFlowMainStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceWorkFlowMainStatesQuery, Types.WorkSpaceWorkFlowMainStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceWorkFlowMainStatesQuery, Types.WorkSpaceWorkFlowMainStatesQueryVariables>(WorkSpaceWorkFlowMainStatesDocument, options);
        }
export type WorkSpaceWorkFlowMainStatesQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowMainStatesQuery>;
export type WorkSpaceWorkFlowMainStatesLazyQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowMainStatesLazyQuery>;
export type WorkSpaceWorkFlowMainStatesQueryResult = Apollo.QueryResult<Types.WorkSpaceWorkFlowMainStatesQuery, Types.WorkSpaceWorkFlowMainStatesQueryVariables>;
export const GetWorkSpaceWorkFlowStatesDocument = gql`
    query GetWorkSpaceWorkFlowStates($where: WorkSpaceWorkFlowWhere, $parentOfMainStatesConnectionWhere2: WorkSpaceWorkFlowParentOfMainStatesConnectionWhere, $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowMainStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfMainStatesConnection(where: $parentOfMainStatesConnectionWhere2) {
      edges {
        node {
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                referenceId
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
 * __useGetWorkSpaceWorkFlowStatesQuery__
 *
 * To run a query within a React component, call `useGetWorkSpaceWorkFlowStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetWorkSpaceWorkFlowStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetWorkSpaceWorkFlowStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfMainStatesConnectionWhere2: // value for 'parentOfMainStatesConnectionWhere2'
 *      parentOfStatesConnectionWhere2: // value for 'parentOfStatesConnectionWhere2'
 *   },
 * });
 */
export function useGetWorkSpaceWorkFlowStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetWorkSpaceWorkFlowStatesQuery, Types.GetWorkSpaceWorkFlowStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetWorkSpaceWorkFlowStatesQuery, Types.GetWorkSpaceWorkFlowStatesQueryVariables>(GetWorkSpaceWorkFlowStatesDocument, options);
      }
export function useGetWorkSpaceWorkFlowStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetWorkSpaceWorkFlowStatesQuery, Types.GetWorkSpaceWorkFlowStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetWorkSpaceWorkFlowStatesQuery, Types.GetWorkSpaceWorkFlowStatesQueryVariables>(GetWorkSpaceWorkFlowStatesDocument, options);
        }
export type GetWorkSpaceWorkFlowStatesQueryHookResult = ReturnType<typeof useGetWorkSpaceWorkFlowStatesQuery>;
export type GetWorkSpaceWorkFlowStatesLazyQueryHookResult = ReturnType<typeof useGetWorkSpaceWorkFlowStatesLazyQuery>;
export type GetWorkSpaceWorkFlowStatesQueryResult = Apollo.QueryResult<Types.GetWorkSpaceWorkFlowStatesQuery, Types.GetWorkSpaceWorkFlowStatesQueryVariables>;
export const WorkSpaceWorkFlowRejectStatesDocument = gql`
    query WorkSpaceWorkFlowRejectStates($where: WorkSpaceWorkFlowStateWhere, $willAllowedRejectStateStatesConnectionWhere2: WorkSpaceWorkFlowStateWillAllowedRejectStateStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlowStates(where: $where) {
    willAllowedRejectStateStatesConnection(
      where: $willAllowedRejectStateStatesConnectionWhere2
    ) {
      edges {
        node {
          id
        }
      }
    }
  }
}
    `;

/**
 * __useWorkSpaceWorkFlowRejectStatesQuery__
 *
 * To run a query within a React component, call `useWorkSpaceWorkFlowRejectStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceWorkFlowRejectStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceWorkFlowRejectStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      willAllowedRejectStateStatesConnectionWhere2: // value for 'willAllowedRejectStateStatesConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpaceWorkFlowRejectStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceWorkFlowRejectStatesQuery, Types.WorkSpaceWorkFlowRejectStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceWorkFlowRejectStatesQuery, Types.WorkSpaceWorkFlowRejectStatesQueryVariables>(WorkSpaceWorkFlowRejectStatesDocument, options);
      }
export function useWorkSpaceWorkFlowRejectStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceWorkFlowRejectStatesQuery, Types.WorkSpaceWorkFlowRejectStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceWorkFlowRejectStatesQuery, Types.WorkSpaceWorkFlowRejectStatesQueryVariables>(WorkSpaceWorkFlowRejectStatesDocument, options);
        }
export type WorkSpaceWorkFlowRejectStatesQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowRejectStatesQuery>;
export type WorkSpaceWorkFlowRejectStatesLazyQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowRejectStatesLazyQuery>;
export type WorkSpaceWorkFlowRejectStatesQueryResult = Apollo.QueryResult<Types.WorkSpaceWorkFlowRejectStatesQuery, Types.WorkSpaceWorkFlowRejectStatesQueryVariables>;
export const GetTaskStateGroupsDocument = gql`
    query GetTaskStateGroups($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $willAssignToUserGroupsConnectionWhere2: WorkSpaceWorkFlowStateWillAssignToUserGroupsConnectionWhere, $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere, $issueRequestTypeConnectionWhere3: UserGroupVirtualWorkSpaceIssueRequestTypeConnectionWhere) @api(name: generalWorkspace) {
  taskGenerals(where: $where) {
    workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2) {
      edges {
        node {
          willAssignToUserGroupsConnection(where: $willAssignToUserGroupsConnectionWhere2) {
            edges {
              node {
                id
                name
                issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere3) {
                  edges {
                    node {
                      code
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
      edges {
        node {
          code
          rootParentsOfIssueRequestType {
            code
          }
        }
      }
    }
  }
}
    `;

/**
 * __useGetTaskStateGroupsQuery__
 *
 * To run a query within a React component, call `useGetTaskStateGroupsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTaskStateGroupsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTaskStateGroupsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *      willAssignToUserGroupsConnectionWhere2: // value for 'willAssignToUserGroupsConnectionWhere2'
 *      issueRequestTypeConnectionWhere2: // value for 'issueRequestTypeConnectionWhere2'
 *      issueRequestTypeConnectionWhere3: // value for 'issueRequestTypeConnectionWhere3'
 *   },
 * });
 */
export function useGetTaskStateGroupsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetTaskStateGroupsQuery, Types.GetTaskStateGroupsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetTaskStateGroupsQuery, Types.GetTaskStateGroupsQueryVariables>(GetTaskStateGroupsDocument, options);
      }
export function useGetTaskStateGroupsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetTaskStateGroupsQuery, Types.GetTaskStateGroupsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetTaskStateGroupsQuery, Types.GetTaskStateGroupsQueryVariables>(GetTaskStateGroupsDocument, options);
        }
export type GetTaskStateGroupsQueryHookResult = ReturnType<typeof useGetTaskStateGroupsQuery>;
export type GetTaskStateGroupsLazyQueryHookResult = ReturnType<typeof useGetTaskStateGroupsLazyQuery>;
export type GetTaskStateGroupsQueryResult = Apollo.QueryResult<Types.GetTaskStateGroupsQuery, Types.GetTaskStateGroupsQueryVariables>;