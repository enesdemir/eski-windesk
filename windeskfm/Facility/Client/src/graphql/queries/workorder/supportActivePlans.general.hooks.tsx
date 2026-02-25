import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportParentOfWorkingStatesDocument = gql`
    query supportParentOfWorkingStates($where: WorkSpaceMainWhere, $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere, $checkListValueAggregateWhere2: CheckListValueWhere, $supportCurrentStateConnectionWhere2: WorkSpaceWorkFlowStateSupportCurrentStateConnectionWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces {
      workflows {
        parentOfWorkFlows {
          taskType(where: $workflowTaskTypeTaskTypesWhere2) {
            workFlowsWorkflowTaskType {
              parentOfWorkingStates {
                parentOfStates {
                  supportCurrentStateConnection(where: $supportCurrentStateConnectionWhere2) {
                    edges {
                      isDeleted
                      node {
                        CheckListValueAggregate(where: $checkListValueAggregateWhere2) {
                          count
                        }
                        WorkSpaceSupportMain {
                          previewScheduler {
                            CheckList {
                              name
                            }
                          }
                          supportMains {
                            FacilityStructures {
                              willBeAppliedToFacilityStructuresAggregate {
                                count
                              }
                            }
                            Systems {
                              willBeAppliedToSystemAggregate {
                                count
                              }
                            }
                            Components {
                              willBeAppliedToComponentsAggregate {
                                count
                              }
                            }
                            responsibleUser {
                              userOriginal
                              nameOriginal
                              key
                              referenceId
                              __typename
                            }
                          }
                        }
                        id
                        key
                        createdAt
                        taskCode
                        taskNo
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
 * __useSupportParentOfWorkingStatesQuery__
 *
 * To run a query within a React component, call `useSupportParentOfWorkingStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportParentOfWorkingStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportParentOfWorkingStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workflowTaskTypeTaskTypesWhere2: // value for 'workflowTaskTypeTaskTypesWhere2'
 *      checkListValueAggregateWhere2: // value for 'checkListValueAggregateWhere2'
 *      supportCurrentStateConnectionWhere2: // value for 'supportCurrentStateConnectionWhere2'
 *   },
 * });
 */
export function useSupportParentOfWorkingStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportParentOfWorkingStatesQuery, Types.SupportParentOfWorkingStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportParentOfWorkingStatesQuery, Types.SupportParentOfWorkingStatesQueryVariables>(SupportParentOfWorkingStatesDocument, options);
      }
export function useSupportParentOfWorkingStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportParentOfWorkingStatesQuery, Types.SupportParentOfWorkingStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportParentOfWorkingStatesQuery, Types.SupportParentOfWorkingStatesQueryVariables>(SupportParentOfWorkingStatesDocument, options);
        }
export type SupportParentOfWorkingStatesQueryHookResult = ReturnType<typeof useSupportParentOfWorkingStatesQuery>;
export type SupportParentOfWorkingStatesLazyQueryHookResult = ReturnType<typeof useSupportParentOfWorkingStatesLazyQuery>;
export type SupportParentOfWorkingStatesQueryResult = Apollo.QueryResult<Types.SupportParentOfWorkingStatesQuery, Types.SupportParentOfWorkingStatesQueryVariables>;
export const UserMainsDocument = gql`
    query UserMains($where: UserMainWhere, $childsConnectionWhere2: UserMainChildsConnectionWhere) @api(name: generalWorkspace) {
  userMains(where: $where) {
    childsConnection(where: $childsConnectionWhere2) {
      edges {
        node {
          id
          key
          referenceId
          nameOriginal
        }
      }
    }
  }
}
    `;

/**
 * __useUserMainsQuery__
 *
 * To run a query within a React component, call `useUserMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      childsConnectionWhere2: // value for 'childsConnectionWhere2'
 *   },
 * });
 */
export function useUserMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserMainsQuery, Types.UserMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserMainsQuery, Types.UserMainsQueryVariables>(UserMainsDocument, options);
      }
export function useUserMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserMainsQuery, Types.UserMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserMainsQuery, Types.UserMainsQueryVariables>(UserMainsDocument, options);
        }
export type UserMainsQueryHookResult = ReturnType<typeof useUserMainsQuery>;
export type UserMainsLazyQueryHookResult = ReturnType<typeof useUserMainsLazyQuery>;
export type UserMainsQueryResult = Apollo.QueryResult<Types.UserMainsQuery, Types.UserMainsQueryVariables>;