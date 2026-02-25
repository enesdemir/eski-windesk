import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WorkSpacesDocument = gql`
    query WorkSpaces($where: WorkSpaceMainWhere, $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere, $parentOfDoneStatesWhere2: WorkSpaceWorkFlowDoneStatesWhere, $checkListValueAggregateWhere2: CheckListValueWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces {
      workflows {
        parentOfWorkFlows {
          taskType(where: $workflowTaskTypeTaskTypesWhere2) {
            workFlowsWorkflowTaskType {
              parentOfDoneStates(where: $parentOfDoneStatesWhere2) {
                parentOfStates {
                  id
                  name
                  maintenanceCurrentState {
                    id
                    taskCode
                    taskNo
                    key
                    labels
                    createdAt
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
 * __useWorkSpacesQuery__
 *
 * To run a query within a React component, call `useWorkSpacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workflowTaskTypeTaskTypesWhere2: // value for 'workflowTaskTypeTaskTypesWhere2'
 *      parentOfDoneStatesWhere2: // value for 'parentOfDoneStatesWhere2'
 *      checkListValueAggregateWhere2: // value for 'checkListValueAggregateWhere2'
 *   },
 * });
 */
export function useWorkSpacesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesQuery, Types.WorkSpacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesQuery, Types.WorkSpacesQueryVariables>(WorkSpacesDocument, options);
      }
export function useWorkSpacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesQuery, Types.WorkSpacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesQuery, Types.WorkSpacesQueryVariables>(WorkSpacesDocument, options);
        }
export type WorkSpacesQueryHookResult = ReturnType<typeof useWorkSpacesQuery>;
export type WorkSpacesLazyQueryHookResult = ReturnType<typeof useWorkSpacesLazyQuery>;
export type WorkSpacesQueryResult = Apollo.QueryResult<Types.WorkSpacesQuery, Types.WorkSpacesQueryVariables>;