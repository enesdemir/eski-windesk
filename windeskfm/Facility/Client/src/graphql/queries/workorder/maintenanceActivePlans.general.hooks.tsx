import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ParentOfWorkingStatesDocument = gql`
    query parentOfWorkingStates($where: WorkSpaceMainWhere, $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere, $checkListValueAggregateWhere2: CheckListValueWhere, $maintenanceCurrentStateConnectionWhere2: WorkSpaceWorkFlowStateMaintenanceCurrentStateConnectionWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces {
      workflows {
        parentOfWorkFlows {
          taskType(where: $workflowTaskTypeTaskTypesWhere2) {
            workFlowsWorkflowTaskType {
              parentOfWorkingStates {
                parentOfStates {
                  maintenanceCurrentStateConnection(
                    where: $maintenanceCurrentStateConnectionWhere2
                  ) {
                    edges {
                      isDeleted
                      node {
                        CheckListValueAggregate(where: $checkListValueAggregateWhere2) {
                          count
                        }
                        WorkSpaceMaintenanceMain {
                          previewScheduler {
                            CheckList {
                              name
                            }
                          }
                          maintenanceMains {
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
 * __useParentOfWorkingStatesQuery__
 *
 * To run a query within a React component, call `useParentOfWorkingStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useParentOfWorkingStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useParentOfWorkingStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workflowTaskTypeTaskTypesWhere2: // value for 'workflowTaskTypeTaskTypesWhere2'
 *      checkListValueAggregateWhere2: // value for 'checkListValueAggregateWhere2'
 *      maintenanceCurrentStateConnectionWhere2: // value for 'maintenanceCurrentStateConnectionWhere2'
 *   },
 * });
 */
export function useParentOfWorkingStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.ParentOfWorkingStatesQuery, Types.ParentOfWorkingStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ParentOfWorkingStatesQuery, Types.ParentOfWorkingStatesQueryVariables>(ParentOfWorkingStatesDocument, options);
      }
export function useParentOfWorkingStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ParentOfWorkingStatesQuery, Types.ParentOfWorkingStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ParentOfWorkingStatesQuery, Types.ParentOfWorkingStatesQueryVariables>(ParentOfWorkingStatesDocument, options);
        }
export type ParentOfWorkingStatesQueryHookResult = ReturnType<typeof useParentOfWorkingStatesQuery>;
export type ParentOfWorkingStatesLazyQueryHookResult = ReturnType<typeof useParentOfWorkingStatesLazyQuery>;
export type ParentOfWorkingStatesQueryResult = Apollo.QueryResult<Types.ParentOfWorkingStatesQuery, Types.ParentOfWorkingStatesQueryVariables>;