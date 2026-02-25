import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportWorkSpacesDocument = gql`
    query SupportWorkSpaces($where: WorkSpaceMainWhere, $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere, $parentOfDoneStatesWhere2: WorkSpaceWorkFlowDoneStatesWhere, $checkListValueAggregateWhere2: CheckListValueWhere) @api(name: generalWorkspace) {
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
                  supportCurrentState {
                    id
                    taskCode
                    taskNo
                    key
                    labels
                    createdAt
                    CheckListValueAggregate(where: $checkListValueAggregateWhere2) {
                      count
                    }
                    SupportPlan {
                      WorkSpaceSupportMains {
                        previewScheduler {
                          CheckList {
                            name
                          }
                        }
                      }
                      FacilityStructures {
                        willBeAppliedToFacilityStructures {
                          id
                          name
                        }
                        willBeAppliedToFacilityStructuresAggregate {
                          count
                        }
                      }
                      Systems {
                        willBeAppliedToSystem {
                          id
                          name
                        }
                        willBeAppliedToSystemAggregate {
                          count
                        }
                      }
                      Components {
                        willBeAppliedToComponents {
                          id
                          name
                        }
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
    `;

/**
 * __useSupportWorkSpacesQuery__
 *
 * To run a query within a React component, call `useSupportWorkSpacesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportWorkSpacesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportWorkSpacesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workflowTaskTypeTaskTypesWhere2: // value for 'workflowTaskTypeTaskTypesWhere2'
 *      parentOfDoneStatesWhere2: // value for 'parentOfDoneStatesWhere2'
 *      checkListValueAggregateWhere2: // value for 'checkListValueAggregateWhere2'
 *   },
 * });
 */
export function useSupportWorkSpacesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportWorkSpacesQuery, Types.SupportWorkSpacesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportWorkSpacesQuery, Types.SupportWorkSpacesQueryVariables>(SupportWorkSpacesDocument, options);
      }
export function useSupportWorkSpacesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportWorkSpacesQuery, Types.SupportWorkSpacesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportWorkSpacesQuery, Types.SupportWorkSpacesQueryVariables>(SupportWorkSpacesDocument, options);
        }
export type SupportWorkSpacesQueryHookResult = ReturnType<typeof useSupportWorkSpacesQuery>;
export type SupportWorkSpacesLazyQueryHookResult = ReturnType<typeof useSupportWorkSpacesLazyQuery>;
export type SupportWorkSpacesQueryResult = Apollo.QueryResult<Types.SupportWorkSpacesQuery, Types.SupportWorkSpacesQueryVariables>;