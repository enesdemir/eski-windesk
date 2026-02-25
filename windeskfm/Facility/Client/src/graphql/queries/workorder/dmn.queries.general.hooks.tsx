import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetDmnWorkflowDocument = gql`
    query getDmnWorkflow($where: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $parentOfWorkFlowsWhere2: WorkSpaceWorkFlowWhere, $woCategoriesWhere2: WoCategoryWhere, $prioritiesWhere2: PriorityWhere, $taskTypesWhere2: TaskTypeWhere, $componentsWhere2: ComponentsWhere, $requestTypesWhere2: IssueRequestTypeWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      id
      key
      name
      workflows {
        parentOfWorkFlows(where: $parentOfWorkFlowsWhere2) {
          id
          name
          key
        }
      }
    }
  }
  woCategories(where: $woCategoriesWhere2) {
    name
    id
    key
  }
  priorities(where: $prioritiesWhere2) {
    name
    key
    code
  }
  taskTypes(where: $taskTypesWhere2) {
    name
    key
    code
  }
  components(where: $componentsWhere2) {
    key
    name
    id
  }
  issueRequestTypes(where: $requestTypesWhere2) {
    id
    code
    key
    name
  }
}
    `;

/**
 * __useGetDmnWorkflowQuery__
 *
 * To run a query within a React component, call `useGetDmnWorkflowQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDmnWorkflowQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDmnWorkflowQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      parentOfWorkFlowsWhere2: // value for 'parentOfWorkFlowsWhere2'
 *      woCategoriesWhere2: // value for 'woCategoriesWhere2'
 *      prioritiesWhere2: // value for 'prioritiesWhere2'
 *      taskTypesWhere2: // value for 'taskTypesWhere2'
 *      componentsWhere2: // value for 'componentsWhere2'
 *      requestTypesWhere2: // value for 'requestTypesWhere2'
 *   },
 * });
 */
export function useGetDmnWorkflowQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetDmnWorkflowQuery, Types.GetDmnWorkflowQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetDmnWorkflowQuery, Types.GetDmnWorkflowQueryVariables>(GetDmnWorkflowDocument, options);
      }
export function useGetDmnWorkflowLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetDmnWorkflowQuery, Types.GetDmnWorkflowQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetDmnWorkflowQuery, Types.GetDmnWorkflowQueryVariables>(GetDmnWorkflowDocument, options);
        }
export type GetDmnWorkflowQueryHookResult = ReturnType<typeof useGetDmnWorkflowQuery>;
export type GetDmnWorkflowLazyQueryHookResult = ReturnType<typeof useGetDmnWorkflowLazyQuery>;
export type GetDmnWorkflowQueryResult = Apollo.QueryResult<Types.GetDmnWorkflowQuery, Types.GetDmnWorkflowQueryVariables>;
export const DecisionModelNotationMainsDocument = gql`
    query DecisionModelNotationMains($where: DecisionModelNotationWhere) @api(name: generalWorkspace) {
  decisionModelNotations(where: $where) {
    dmnId
    dmnValue
  }
}
    `;

/**
 * __useDecisionModelNotationMainsQuery__
 *
 * To run a query within a React component, call `useDecisionModelNotationMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useDecisionModelNotationMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDecisionModelNotationMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useDecisionModelNotationMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.DecisionModelNotationMainsQuery, Types.DecisionModelNotationMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.DecisionModelNotationMainsQuery, Types.DecisionModelNotationMainsQueryVariables>(DecisionModelNotationMainsDocument, options);
      }
export function useDecisionModelNotationMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.DecisionModelNotationMainsQuery, Types.DecisionModelNotationMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.DecisionModelNotationMainsQuery, Types.DecisionModelNotationMainsQueryVariables>(DecisionModelNotationMainsDocument, options);
        }
export type DecisionModelNotationMainsQueryHookResult = ReturnType<typeof useDecisionModelNotationMainsQuery>;
export type DecisionModelNotationMainsLazyQueryHookResult = ReturnType<typeof useDecisionModelNotationMainsLazyQuery>;
export type DecisionModelNotationMainsQueryResult = Apollo.QueryResult<Types.DecisionModelNotationMainsQuery, Types.DecisionModelNotationMainsQueryVariables>;
export const GetDmnSlaDocument = gql`
    query getDmnSla($requestTypesWhere2: RequestTypeWhere, $prioritiesWhere2: PriorityWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $slaMainsWhere2: SlaMainWhere, $additionalSupportRequestTypeWhere2: AdditionalSupportRequestTypeWhere, $slaWhere: SlaWhere, $taskTypeWhere2: TaskTypeWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $workSpaceMainsWhere2) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      name
      workflows {
        parentOfWorkFlows {
          id
          name
          taskType(where: $taskTypeWhere2) {
            code
          }
        }
      }
    }
  }
  requestTypes(where: $requestTypesWhere2) {
    code
    name
    id
  }
  priorities(where: $prioritiesWhere2) {
    code
    id
    name
  }
  slaMains(where: $slaMainsWhere2) {
    realm
    parentOfSlas(where: $slaWhere) {
      id
      name
    }
  }
  additionalSupportRequestTypes(where: $additionalSupportRequestTypeWhere2) {
    code
    name
    id
  }
}
    `;

/**
 * __useGetDmnSlaQuery__
 *
 * To run a query within a React component, call `useGetDmnSlaQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDmnSlaQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDmnSlaQuery({
 *   variables: {
 *      requestTypesWhere2: // value for 'requestTypesWhere2'
 *      prioritiesWhere2: // value for 'prioritiesWhere2'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      workSpaceMainsWhere2: // value for 'workSpaceMainsWhere2'
 *      slaMainsWhere2: // value for 'slaMainsWhere2'
 *      additionalSupportRequestTypeWhere2: // value for 'additionalSupportRequestTypeWhere2'
 *      slaWhere: // value for 'slaWhere'
 *      taskTypeWhere2: // value for 'taskTypeWhere2'
 *   },
 * });
 */
export function useGetDmnSlaQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetDmnSlaQuery, Types.GetDmnSlaQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetDmnSlaQuery, Types.GetDmnSlaQueryVariables>(GetDmnSlaDocument, options);
      }
export function useGetDmnSlaLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetDmnSlaQuery, Types.GetDmnSlaQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetDmnSlaQuery, Types.GetDmnSlaQueryVariables>(GetDmnSlaDocument, options);
        }
export type GetDmnSlaQueryHookResult = ReturnType<typeof useGetDmnSlaQuery>;
export type GetDmnSlaLazyQueryHookResult = ReturnType<typeof useGetDmnSlaLazyQuery>;
export type GetDmnSlaQueryResult = Apollo.QueryResult<Types.GetDmnSlaQuery, Types.GetDmnSlaQueryVariables>;
export const GetDmnWorkspaceDocument = gql`
    query getDmnWorkspace($where: WoCategoryWhere, $requestTypesWhere2: RequestTypeWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $taskTypesWhere2: TaskTypeWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere) @api(name: generalWorkspace) {
  taskTypes(where: $taskTypesWhere2) {
    code
    id
    name
  }
  woCategories(where: $where) {
    code
    id
    name
  }
  requestTypes(where: $requestTypesWhere2) {
    code
    id
    name
  }
  workSpaceMains(where: $workSpaceMainsWhere2) {
    realm
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      id
      name
    }
  }
}
    `;

/**
 * __useGetDmnWorkspaceQuery__
 *
 * To run a query within a React component, call `useGetDmnWorkspaceQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDmnWorkspaceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDmnWorkspaceQuery({
 *   variables: {
 *      where: // value for 'where'
 *      requestTypesWhere2: // value for 'requestTypesWhere2'
 *      workSpaceMainsWhere2: // value for 'workSpaceMainsWhere2'
 *      taskTypesWhere2: // value for 'taskTypesWhere2'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *   },
 * });
 */
export function useGetDmnWorkspaceQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetDmnWorkspaceQuery, Types.GetDmnWorkspaceQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetDmnWorkspaceQuery, Types.GetDmnWorkspaceQueryVariables>(GetDmnWorkspaceDocument, options);
      }
export function useGetDmnWorkspaceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetDmnWorkspaceQuery, Types.GetDmnWorkspaceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetDmnWorkspaceQuery, Types.GetDmnWorkspaceQueryVariables>(GetDmnWorkspaceDocument, options);
        }
export type GetDmnWorkspaceQueryHookResult = ReturnType<typeof useGetDmnWorkspaceQuery>;
export type GetDmnWorkspaceLazyQueryHookResult = ReturnType<typeof useGetDmnWorkspaceLazyQuery>;
export type GetDmnWorkspaceQueryResult = Apollo.QueryResult<Types.GetDmnWorkspaceQuery, Types.GetDmnWorkspaceQueryVariables>;
export const GetdmnSlaAllDocument = gql`
    query getdmnSlaAll($where: WorkSpaceWorkFlowWhere, $requestTypesWhere2: RequestTypeWhere, $prioritiesWhere2: PriorityWhere, $slaMainsWhere2: SlaMainWhere, $additionalSupportRequestTypesWhere2: AdditionalSupportRequestTypeWhere, $parentOfSlasWhere2: SlaWhere, $woCategoriesWhere2: WoCategoryWhere, $issueRequestTypesWhere2: IssueRequestTypeWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    id
    name
  }
  requestTypes(where: $requestTypesWhere2) {
    code
    name
    id
  }
  priorities(where: $prioritiesWhere2) {
    code
    id
    name
  }
  slaMains(where: $slaMainsWhere2) {
    realm
    parentOfSlas(where: $parentOfSlasWhere2) {
      id
      name
    }
  }
  additionalSupportRequestTypes(where: $additionalSupportRequestTypesWhere2) {
    code
    id
    name
  }
  woCategories(where: $woCategoriesWhere2) {
    code
    id
    name
  }
  issueRequestTypes(where: $issueRequestTypesWhere2) {
    id
    code
    name
  }
}
    `;

/**
 * __useGetdmnSlaAllQuery__
 *
 * To run a query within a React component, call `useGetdmnSlaAllQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetdmnSlaAllQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetdmnSlaAllQuery({
 *   variables: {
 *      where: // value for 'where'
 *      requestTypesWhere2: // value for 'requestTypesWhere2'
 *      prioritiesWhere2: // value for 'prioritiesWhere2'
 *      slaMainsWhere2: // value for 'slaMainsWhere2'
 *      additionalSupportRequestTypesWhere2: // value for 'additionalSupportRequestTypesWhere2'
 *      parentOfSlasWhere2: // value for 'parentOfSlasWhere2'
 *      woCategoriesWhere2: // value for 'woCategoriesWhere2'
 *      issueRequestTypesWhere2: // value for 'issueRequestTypesWhere2'
 *   },
 * });
 */
export function useGetdmnSlaAllQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetdmnSlaAllQuery, Types.GetdmnSlaAllQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetdmnSlaAllQuery, Types.GetdmnSlaAllQueryVariables>(GetdmnSlaAllDocument, options);
      }
export function useGetdmnSlaAllLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetdmnSlaAllQuery, Types.GetdmnSlaAllQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetdmnSlaAllQuery, Types.GetdmnSlaAllQueryVariables>(GetdmnSlaAllDocument, options);
        }
export type GetdmnSlaAllQueryHookResult = ReturnType<typeof useGetdmnSlaAllQuery>;
export type GetdmnSlaAllLazyQueryHookResult = ReturnType<typeof useGetdmnSlaAllLazyQuery>;
export type GetdmnSlaAllQueryResult = Apollo.QueryResult<Types.GetdmnSlaAllQuery, Types.GetdmnSlaAllQueryVariables>;
export const GetDmnWorkflowAllDocument = gql`
    query getDmnWorkflowAll($woCategoriesWhere2: WoCategoryWhere, $prioritiesWhere2: PriorityWhere, $taskTypesWhere2: TaskTypeWhere, $componentsWhere2: ComponentsWhere, $requestTypesWhere2: RequestTypeWhere, $where: WorkSpaceMainWhere, $workSpaceWorkFlowsWhere2: WorkSpaceWorkFlowWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $workSpaceWorkFlowsWhere2) {
    id
    name
  }
  woCategories(where: $woCategoriesWhere2) {
    name
    id
    key
    code
  }
  priorities(where: $prioritiesWhere2) {
    name
    key
    code
  }
  taskTypes(where: $taskTypesWhere2) {
    name
    key
    code
  }
  components(where: $componentsWhere2) {
    key
    name
    id
  }
  requestTypes(where: $requestTypesWhere2) {
    id
    code
    key
    name
  }
  workSpaceMains(where: $where) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      id
      name
    }
  }
}
    `;

/**
 * __useGetDmnWorkflowAllQuery__
 *
 * To run a query within a React component, call `useGetDmnWorkflowAllQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDmnWorkflowAllQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDmnWorkflowAllQuery({
 *   variables: {
 *      woCategoriesWhere2: // value for 'woCategoriesWhere2'
 *      prioritiesWhere2: // value for 'prioritiesWhere2'
 *      taskTypesWhere2: // value for 'taskTypesWhere2'
 *      componentsWhere2: // value for 'componentsWhere2'
 *      requestTypesWhere2: // value for 'requestTypesWhere2'
 *      where: // value for 'where'
 *      workSpaceWorkFlowsWhere2: // value for 'workSpaceWorkFlowsWhere2'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *   },
 * });
 */
export function useGetDmnWorkflowAllQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetDmnWorkflowAllQuery, Types.GetDmnWorkflowAllQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetDmnWorkflowAllQuery, Types.GetDmnWorkflowAllQueryVariables>(GetDmnWorkflowAllDocument, options);
      }
export function useGetDmnWorkflowAllLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetDmnWorkflowAllQuery, Types.GetDmnWorkflowAllQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetDmnWorkflowAllQuery, Types.GetDmnWorkflowAllQueryVariables>(GetDmnWorkflowAllDocument, options);
        }
export type GetDmnWorkflowAllQueryHookResult = ReturnType<typeof useGetDmnWorkflowAllQuery>;
export type GetDmnWorkflowAllLazyQueryHookResult = ReturnType<typeof useGetDmnWorkflowAllLazyQuery>;
export type GetDmnWorkflowAllQueryResult = Apollo.QueryResult<Types.GetDmnWorkflowAllQuery, Types.GetDmnWorkflowAllQueryVariables>;
export const GetDmnWorkspaceAllDocument = gql`
    query getDmnWorkspaceAll($where: WoCategoryWhere, $requestTypesWhere2: RequestTypeWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $taskTypesWhere2: TaskTypeWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $workSpaceMainsWhere2) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      id
      name
    }
  }
  woCategories(where: $where) {
    code
    id
    name
  }
  requestTypes(where: $requestTypesWhere2) {
    code
    id
    name
  }
  taskTypes(where: $taskTypesWhere2) {
    id
    code
    name
  }
}
    `;

/**
 * __useGetDmnWorkspaceAllQuery__
 *
 * To run a query within a React component, call `useGetDmnWorkspaceAllQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDmnWorkspaceAllQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDmnWorkspaceAllQuery({
 *   variables: {
 *      where: // value for 'where'
 *      requestTypesWhere2: // value for 'requestTypesWhere2'
 *      workSpaceMainsWhere2: // value for 'workSpaceMainsWhere2'
 *      taskTypesWhere2: // value for 'taskTypesWhere2'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *   },
 * });
 */
export function useGetDmnWorkspaceAllQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetDmnWorkspaceAllQuery, Types.GetDmnWorkspaceAllQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetDmnWorkspaceAllQuery, Types.GetDmnWorkspaceAllQueryVariables>(GetDmnWorkspaceAllDocument, options);
      }
export function useGetDmnWorkspaceAllLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetDmnWorkspaceAllQuery, Types.GetDmnWorkspaceAllQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetDmnWorkspaceAllQuery, Types.GetDmnWorkspaceAllQueryVariables>(GetDmnWorkspaceAllDocument, options);
        }
export type GetDmnWorkspaceAllQueryHookResult = ReturnType<typeof useGetDmnWorkspaceAllQuery>;
export type GetDmnWorkspaceAllLazyQueryHookResult = ReturnType<typeof useGetDmnWorkspaceAllLazyQuery>;
export type GetDmnWorkspaceAllQueryResult = Apollo.QueryResult<Types.GetDmnWorkspaceAllQuery, Types.GetDmnWorkspaceAllQueryVariables>;
export const GetdmnGroupDocument = gql`
    query getdmnGroup($parentOfWorkSpacesWhere2: WorkSpaceWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $parentOfStatesWhere2: WorkSpaceWorkFlowStateWhere, $where: WorkSpaceWorkFlowStateWillAssignToUserGroupsConnectionWhere, $taskTypeWhere2: TaskTypeWhere, $parentOfWorkFlowsWhere2: WorkSpaceWorkFlowWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $workSpaceMainsWhere2) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      workflows {
        parentOfWorkFlows(where: $parentOfWorkFlowsWhere2) {
          id
          name
          parentOfWorkingStates {
            parentOfStates(where: $parentOfStatesWhere2) {
              id
              name
              willAssignToUserGroupsConnection(where: $where) {
                edges {
                  node {
                    id
                    name
                  }
                }
              }
            }
          }
          taskType(where: $taskTypeWhere2) {
            code
          }
        }
      }
    }
  }
}
    `;

/**
 * __useGetdmnGroupQuery__
 *
 * To run a query within a React component, call `useGetdmnGroupQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetdmnGroupQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetdmnGroupQuery({
 *   variables: {
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      workSpaceMainsWhere2: // value for 'workSpaceMainsWhere2'
 *      parentOfStatesWhere2: // value for 'parentOfStatesWhere2'
 *      where: // value for 'where'
 *      taskTypeWhere2: // value for 'taskTypeWhere2'
 *      parentOfWorkFlowsWhere2: // value for 'parentOfWorkFlowsWhere2'
 *   },
 * });
 */
export function useGetdmnGroupQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetdmnGroupQuery, Types.GetdmnGroupQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetdmnGroupQuery, Types.GetdmnGroupQueryVariables>(GetdmnGroupDocument, options);
      }
export function useGetdmnGroupLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetdmnGroupQuery, Types.GetdmnGroupQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetdmnGroupQuery, Types.GetdmnGroupQueryVariables>(GetdmnGroupDocument, options);
        }
export type GetdmnGroupQueryHookResult = ReturnType<typeof useGetdmnGroupQuery>;
export type GetdmnGroupLazyQueryHookResult = ReturnType<typeof useGetdmnGroupLazyQuery>;
export type GetdmnGroupQueryResult = Apollo.QueryResult<Types.GetdmnGroupQuery, Types.GetdmnGroupQueryVariables>;
export const GetdmnGroupAllDocument = gql`
    query getdmnGroupAll($where: WoCategoryWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $issueRequestTypesWhere2: IssueRequestTypeWhere, $additionalSupportRequestTypesWhere2: AdditionalSupportRequestTypeWhere, $workSpaceWorkFlowStatesWhere2: WorkSpaceWorkFlowStateWhere) @api(name: generalWorkspace) {
  woCategories(where: $where) {
    code
    id
    name
  }
  workSpaceMains(where: $workSpaceMainsWhere2) {
    id
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      workflows {
        parentOfWorkFlows {
          name
          id
        }
      }
      usingWorkspaceAsUserGroupUserGroups {
        name
        id
      }
    }
  }
  issueRequestTypes(where: $issueRequestTypesWhere2) {
    id
    code
    name
  }
  additionalSupportRequestTypes(where: $additionalSupportRequestTypesWhere2) {
    id
    code
    name
  }
  workSpaceWorkFlowStates(where: $workSpaceWorkFlowStatesWhere2) {
    id
    name
  }
}
    `;

/**
 * __useGetdmnGroupAllQuery__
 *
 * To run a query within a React component, call `useGetdmnGroupAllQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetdmnGroupAllQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetdmnGroupAllQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceMainsWhere2: // value for 'workSpaceMainsWhere2'
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      issueRequestTypesWhere2: // value for 'issueRequestTypesWhere2'
 *      additionalSupportRequestTypesWhere2: // value for 'additionalSupportRequestTypesWhere2'
 *      workSpaceWorkFlowStatesWhere2: // value for 'workSpaceWorkFlowStatesWhere2'
 *   },
 * });
 */
export function useGetdmnGroupAllQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetdmnGroupAllQuery, Types.GetdmnGroupAllQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetdmnGroupAllQuery, Types.GetdmnGroupAllQueryVariables>(GetdmnGroupAllDocument, options);
      }
export function useGetdmnGroupAllLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetdmnGroupAllQuery, Types.GetdmnGroupAllQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetdmnGroupAllQuery, Types.GetdmnGroupAllQueryVariables>(GetdmnGroupAllDocument, options);
        }
export type GetdmnGroupAllQueryHookResult = ReturnType<typeof useGetdmnGroupAllQuery>;
export type GetdmnGroupAllLazyQueryHookResult = ReturnType<typeof useGetdmnGroupAllLazyQuery>;
export type GetdmnGroupAllQueryResult = Apollo.QueryResult<Types.GetdmnGroupAllQuery, Types.GetdmnGroupAllQueryVariables>;
export const GetWorkflowsOfWorkspaceDocument = gql`
    query getWorkflowsOfWorkspace($parentOfWorkSpacesWhere2: WorkSpaceWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $workSpaceMainsWhere2) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      workflows {
        parentOfWorkFlows {
          id
          name
        }
      }
    }
  }
}
    `;

/**
 * __useGetWorkflowsOfWorkspaceQuery__
 *
 * To run a query within a React component, call `useGetWorkflowsOfWorkspaceQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetWorkflowsOfWorkspaceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetWorkflowsOfWorkspaceQuery({
 *   variables: {
 *      parentOfWorkSpacesWhere2: // value for 'parentOfWorkSpacesWhere2'
 *      workSpaceMainsWhere2: // value for 'workSpaceMainsWhere2'
 *   },
 * });
 */
export function useGetWorkflowsOfWorkspaceQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetWorkflowsOfWorkspaceQuery, Types.GetWorkflowsOfWorkspaceQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetWorkflowsOfWorkspaceQuery, Types.GetWorkflowsOfWorkspaceQueryVariables>(GetWorkflowsOfWorkspaceDocument, options);
      }
export function useGetWorkflowsOfWorkspaceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetWorkflowsOfWorkspaceQuery, Types.GetWorkflowsOfWorkspaceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetWorkflowsOfWorkspaceQuery, Types.GetWorkflowsOfWorkspaceQueryVariables>(GetWorkflowsOfWorkspaceDocument, options);
        }
export type GetWorkflowsOfWorkspaceQueryHookResult = ReturnType<typeof useGetWorkflowsOfWorkspaceQuery>;
export type GetWorkflowsOfWorkspaceLazyQueryHookResult = ReturnType<typeof useGetWorkflowsOfWorkspaceLazyQuery>;
export type GetWorkflowsOfWorkspaceQueryResult = Apollo.QueryResult<Types.GetWorkflowsOfWorkspaceQuery, Types.GetWorkflowsOfWorkspaceQueryVariables>;