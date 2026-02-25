import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SubSlaInTaskDocument = gql`
    query SubSlaInTask($where: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere, $startStateConnectionWhere2: SubSlaStartStateConnectionWhere, $endStateConnectionWhere2: SubSlaEndStateConnectionWhere, $taskGeneralsWhere2: TaskGeneralWhere, $currentStateConnectionWhere2: WorkSpaceWorkFlowStateCurrentStateConnectionWhere, $calendarOfSubSlaConnectionWhere2: SubSlaCalendarOfSubSlaConnectionWhere, $parentOfDayConnectionWhere2: SlaCalendarParentOfDayConnectionWhere, $parentOfWorkingHourConnectionWhere2: DayParentOfWorkingHourConnectionWhere, $subSlaExtendedTimeConnectionWhere2: SubSlaSubSlaExtendedTimeConnectionWhere, $slaConnectionWhere2: TaskGeneralSlaConnectionWhere, $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere) @api(name: generalWorkspace) {
  taskGenerals(where: $taskGeneralsWhere2) {
    id
    name
    timeZone
    canceledByRequester
    finished
    workSpaceCurrrentStateConnection(where: $where) {
      edges {
        node {
          id
          name
        }
        startDate
      }
    }
    subSlaConnection(where: $subSlaConnectionWhere2) {
      edges {
        subSlaStartDate
        subSlaEndDate
        blockStatesTime
        isDone
        isSucces
        realTime
        expectedEndTime
        delayPeriod
        node {
          id
          name
          time
          subSlaType
          startStateConnection(where: $startStateConnectionWhere2) {
            edges {
              node {
                id
                name
                currentStateConnection(where: $currentStateConnectionWhere2) {
                  edges {
                    startDate
                  }
                }
              }
            }
          }
          endStateConnection(where: $endStateConnectionWhere2) {
            edges {
              node {
                id
                name
              }
            }
          }
          calendarOfSubSlaConnection(where: $calendarOfSubSlaConnectionWhere2) {
            edges {
              node {
                name
                parentOfDayConnection(where: $parentOfDayConnectionWhere2) {
                  edges {
                    node {
                      code
                      parentOfWorkingHourConnection(where: $parentOfWorkingHourConnectionWhere2) {
                        edges {
                          node {
                            id
                            endTime
                            startTime
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          subSlaExtendedTimeConnection(where: $subSlaExtendedTimeConnectionWhere2) {
            edges {
              node {
                time
                deliveredTime
                id
                taskConnection {
                  edges {
                    node {
                      id
                      taskCode
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    slaConnection(where: $slaConnectionWhere2) {
      edges {
        node {
          name
          blockStatesConnection(where: $blockStatesConnectionWhere2) {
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
}
    `;

/**
 * __useSubSlaInTaskQuery__
 *
 * To run a query within a React component, call `useSubSlaInTaskQuery` and pass it any options that fit your needs.
 * When your component renders, `useSubSlaInTaskQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSubSlaInTaskQuery({
 *   variables: {
 *      where: // value for 'where'
 *      subSlaConnectionWhere2: // value for 'subSlaConnectionWhere2'
 *      startStateConnectionWhere2: // value for 'startStateConnectionWhere2'
 *      endStateConnectionWhere2: // value for 'endStateConnectionWhere2'
 *      taskGeneralsWhere2: // value for 'taskGeneralsWhere2'
 *      currentStateConnectionWhere2: // value for 'currentStateConnectionWhere2'
 *      calendarOfSubSlaConnectionWhere2: // value for 'calendarOfSubSlaConnectionWhere2'
 *      parentOfDayConnectionWhere2: // value for 'parentOfDayConnectionWhere2'
 *      parentOfWorkingHourConnectionWhere2: // value for 'parentOfWorkingHourConnectionWhere2'
 *      subSlaExtendedTimeConnectionWhere2: // value for 'subSlaExtendedTimeConnectionWhere2'
 *      slaConnectionWhere2: // value for 'slaConnectionWhere2'
 *      blockStatesConnectionWhere2: // value for 'blockStatesConnectionWhere2'
 *   },
 * });
 */
export function useSubSlaInTaskQuery(baseOptions?: Apollo.QueryHookOptions<Types.SubSlaInTaskQuery, Types.SubSlaInTaskQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SubSlaInTaskQuery, Types.SubSlaInTaskQueryVariables>(SubSlaInTaskDocument, options);
      }
export function useSubSlaInTaskLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SubSlaInTaskQuery, Types.SubSlaInTaskQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SubSlaInTaskQuery, Types.SubSlaInTaskQueryVariables>(SubSlaInTaskDocument, options);
        }
export type SubSlaInTaskQueryHookResult = ReturnType<typeof useSubSlaInTaskQuery>;
export type SubSlaInTaskLazyQueryHookResult = ReturnType<typeof useSubSlaInTaskLazyQuery>;
export type SubSlaInTaskQueryResult = Apollo.QueryResult<Types.SubSlaInTaskQuery, Types.SubSlaInTaskQueryVariables>;
export const CurrentStateDocument = gql`
    query CurrentState($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere) @api(name: generalWorkspace) {
  taskGenerals(where: $where) {
    id
    name
    workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2) {
      edges {
        node {
          id
          name
        }
      }
    }
  }
}
    `;

/**
 * __useCurrentStateQuery__
 *
 * To run a query within a React component, call `useCurrentStateQuery` and pass it any options that fit your needs.
 * When your component renders, `useCurrentStateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCurrentStateQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *   },
 * });
 */
export function useCurrentStateQuery(baseOptions?: Apollo.QueryHookOptions<Types.CurrentStateQuery, Types.CurrentStateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CurrentStateQuery, Types.CurrentStateQueryVariables>(CurrentStateDocument, options);
      }
export function useCurrentStateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CurrentStateQuery, Types.CurrentStateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CurrentStateQuery, Types.CurrentStateQueryVariables>(CurrentStateDocument, options);
        }
export type CurrentStateQueryHookResult = ReturnType<typeof useCurrentStateQuery>;
export type CurrentStateLazyQueryHookResult = ReturnType<typeof useCurrentStateLazyQuery>;
export type CurrentStateQueryResult = Apollo.QueryResult<Types.CurrentStateQuery, Types.CurrentStateQueryVariables>;