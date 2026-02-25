import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CallListDocument = gql`
    query CallList($where: CallWhere, $requestedByConnectionWhere2: CallRequestedByConnectionWhere, $issueRequestTypeConnectionWhere2: CallIssueRequestTypeConnectionWhere, $requestedSpaceFromConnectionWhere2: CallRequestedSpaceFromConnectionWhere, $createdByConnectionWhere2: CallCreatedByConnectionWhere, $callsConnectionWhere2: CallWhere, $assigneeConnectionWhere2: CallAssigneeConnectionWhere, $requestedComponentConnectionWhere2: CallRequestedComponentConnectionWhere, $requestedSpaceToConnectionWhere2: CallRequestedSpaceToConnectionWhere, $options: CallOptions, $taskConnectionWhere2: CallTaskConnectionWhere, $issueRequestTypeConnectionWhere3: TaskGeneralIssueRequestTypeConnectionWhere, $sort: [TaskGeneralWorkSpaceCurrrentStateConnectionSort!], $documentsConnectionWhere2: CallDocumentsConnectionWhere, $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere, $disputeCallConnectionWhere2: TaskGeneralDisputeCallConnectionWhere, $rootCauseConnectionWhere2: TaskGeneralRootCauseConnectionWhere, $completedByConnectionWhere2: TaskGeneralCompletedByConnectionWhere, $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere, $subSlaExtendedTimeConnectionWhere3: TaskGeneralSubSlaExtendedTimeConnectionWhere, $subSlaConnectionWhere3: SubSlaExtendedTimeSubSlaConnectionWhere, $parentOfSlaConnectionWhere2: SubSlaParentOfSlaConnectionWhere, $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere) @api(name: generalWorkspace) {
  calls(where: $where, options: $options) {
    id
    uid
    no
    code
    description
    contactNumber
    appointmentDate
    patientFullName
    patientProtocolNumber
    callCode
    voiceRecordId
    DNIS
    ANI
    resultCode
    status
    direction
    channel
    IVRDigits
    createdAt
    updatedAt
    hasAssignedToUser
    requestedByConnection(where: $requestedByConnectionWhere2) {
      edges {
        node {
          referenceId
        }
      }
    }
    issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
      edges {
        node {
          code
          key
          name
        }
      }
    }
    requestedSpaceFromConnection(where: $requestedSpaceFromConnectionWhere2) {
      edges {
        node {
          referenceId
          key
        }
      }
    }
    createdByConnection(where: $createdByConnectionWhere2) {
      edges {
        node {
          referenceId
        }
      }
    }
    assigneeConnection(where: $assigneeConnectionWhere2) {
      edges {
        node {
          referenceId
        }
      }
    }
    requestedComponentConnection(where: $requestedComponentConnectionWhere2) {
      edges {
        node {
          referenceId
        }
      }
    }
    requestedSpaceToConnection(where: $requestedSpaceToConnectionWhere2) {
      edges {
        node {
          referenceId
          key
        }
      }
    }
    taskConnection(where: $taskConnectionWhere2) {
      edges {
        node {
          id
          key
          taskCode
          createdAt
          finished
          timeZone
          description
          rootCauseDescription
          issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere3) {
            edges {
              node {
                code
                id
                key
              }
            }
          }
          requestedSpacesConnection(where: $requestedSpacesConnectionWhere2) {
            edges {
              node {
                key
                referenceId
                id
              }
            }
          }
          workSpaceCurrrentStateConnection(sort: $sort) {
            edges {
              id
              startDate
              endDate
              node {
                name
              }
            }
          }
          disputeCallConnection(where: $disputeCallConnectionWhere2) {
            edges {
              node {
                uid
                code
                channel
                status
                createdAt
              }
            }
          }
          rootCauseConnection(where: $rootCauseConnectionWhere2) {
            edges {
              node {
                code
                key
                id
                name
              }
            }
          }
            completedByConnection(where: $completedByConnectionWhere2) {
              edges {
                node {
                  referenceId
                }
              }
            }
            subSlaConnection(where: $subSlaConnectionWhere2) {
              edges {
                blockStatesTime
                delayPeriod
                expectedEndTime
                isDone
                isSucces
                realTime
                subSlaEndDate
                subSlaStartDate
                node {
                  name
                  subSlaType
                  time
                  id
                  parentOfSlaConnection(where: $parentOfSlaConnectionWhere2) {
                    edges {
                      node {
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
            }
            subSlaExtendedTimeConnection(where: $subSlaExtendedTimeConnectionWhere3) {
              edges {
                node {
                  time
                  deliveredTime
                  subSlaConnection(where: $subSlaConnectionWhere3) {
                    edges {
                      node {
                        id
                        name
                        subSlaType
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    documentsConnection(where: $documentsConnectionWhere2) {
      edges {
        node {
          id
          key
          url
          name
        }
      }
    }
  }
  callsConnection(where: $callsConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useCallListQuery__
 *
 * To run a query within a React component, call `useCallListQuery` and pass it any options that fit your needs.
 * When your component renders, `useCallListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCallListQuery({
 *   variables: {
 *      where: // value for 'where'
 *      requestedByConnectionWhere2: // value for 'requestedByConnectionWhere2'
 *      issueRequestTypeConnectionWhere2: // value for 'issueRequestTypeConnectionWhere2'
 *      requestedSpaceFromConnectionWhere2: // value for 'requestedSpaceFromConnectionWhere2'
 *      createdByConnectionWhere2: // value for 'createdByConnectionWhere2'
 *      callsConnectionWhere2: // value for 'callsConnectionWhere2'
 *      assigneeConnectionWhere2: // value for 'assigneeConnectionWhere2'
 *      requestedComponentConnectionWhere2: // value for 'requestedComponentConnectionWhere2'
 *      requestedSpaceToConnectionWhere2: // value for 'requestedSpaceToConnectionWhere2'
 *      options: // value for 'options'
 *      taskConnectionWhere2: // value for 'taskConnectionWhere2'
 *      issueRequestTypeConnectionWhere3: // value for 'issueRequestTypeConnectionWhere3'
 *      sort: // value for 'sort'
 *      documentsConnectionWhere2: // value for 'documentsConnectionWhere2'
 *      requestedSpacesConnectionWhere2: // value for 'requestedSpacesConnectionWhere2'
 *      disputeCallConnectionWhere2: // value for 'disputeCallConnectionWhere2'
 *      rootCauseConnectionWhere2: // value for 'rootCauseConnectionWhere2'
 *      completedByConnectionWhere2: // value for 'completedByConnectionWhere2'
 *   },
 * });
 */
export function useCallListQuery(baseOptions?: Apollo.QueryHookOptions<Types.CallListQuery, Types.CallListQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CallListQuery, Types.CallListQueryVariables>(CallListDocument, options);
      }
export function useCallListLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CallListQuery, Types.CallListQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CallListQuery, Types.CallListQueryVariables>(CallListDocument, options);
        }
export type CallListQueryHookResult = ReturnType<typeof useCallListQuery>;
export type CallListLazyQueryHookResult = ReturnType<typeof useCallListLazyQuery>;
export type CallListQueryResult = Apollo.QueryResult<Types.CallListQuery, Types.CallListQueryVariables>;
export const AppointmentTasksDocument = gql`
    query AppointmentTasks($where: AppointmentTaskWhere, $options: AppointmentTaskOptions, $appointmentTasksConnectionWhere2: AppointmentTaskWhere) @api(name: generalWorkspace) {
  appointmentTasks(where: $where, options: $options) {
    id
    uid
    createdAt
    taskCode
    requestedBy
    description
    issueRequestType
    requestedSpaceTo
    requestedSpaceFrom
    requestedComponent
    appointmentDate
    timeZone
    key
    jobId
    callConnection {
      edges {
        node {
          id
          uid
          code
        }
      }
    }
    topRequestTypeConnection {
      edges {
        node {
          id
          code
        }
      }
    }
  }
  appointmentTasksConnection(where: $appointmentTasksConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useAppointmentTasksQuery__
 *
 * To run a query within a React component, call `useAppointmentTasksQuery` and pass it any options that fit your needs.
 * When your component renders, `useAppointmentTasksQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAppointmentTasksQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      appointmentTasksConnectionWhere2: // value for 'appointmentTasksConnectionWhere2'
 *   },
 * });
 */
export function useAppointmentTasksQuery(baseOptions?: Apollo.QueryHookOptions<Types.AppointmentTasksQuery, Types.AppointmentTasksQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AppointmentTasksQuery, Types.AppointmentTasksQueryVariables>(AppointmentTasksDocument, options);
      }
export function useAppointmentTasksLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AppointmentTasksQuery, Types.AppointmentTasksQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AppointmentTasksQuery, Types.AppointmentTasksQueryVariables>(AppointmentTasksDocument, options);
        }
export type AppointmentTasksQueryHookResult = ReturnType<typeof useAppointmentTasksQuery>;
export type AppointmentTasksLazyQueryHookResult = ReturnType<typeof useAppointmentTasksLazyQuery>;
export type AppointmentTasksQueryResult = Apollo.QueryResult<Types.AppointmentTasksQuery, Types.AppointmentTasksQueryVariables>;
export const UserDefaultLocationDocument = gql`
    query UserDefaultLocation($where: UserVirtualWorkSpaceWhere, $defaultLocationConnectionWhere2: UserVirtualWorkSpaceDefaultLocationConnectionWhere) @api(name: generalWorkspace) {
  userVirtualWorkSpaces(where: $where) {
    defaultLocationConnection(where: $defaultLocationConnectionWhere2) {
      edges {
        node {
          key
          referenceId
        }
      }
    }
  }
}
    `;

/**
 * __useUserDefaultLocationQuery__
 *
 * To run a query within a React component, call `useUserDefaultLocationQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserDefaultLocationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserDefaultLocationQuery({
 *   variables: {
 *      where: // value for 'where'
 *      defaultLocationConnectionWhere2: // value for 'defaultLocationConnectionWhere2'
 *   },
 * });
 */
export function useUserDefaultLocationQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserDefaultLocationQuery, Types.UserDefaultLocationQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserDefaultLocationQuery, Types.UserDefaultLocationQueryVariables>(UserDefaultLocationDocument, options);
      }
export function useUserDefaultLocationLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserDefaultLocationQuery, Types.UserDefaultLocationQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserDefaultLocationQuery, Types.UserDefaultLocationQueryVariables>(UserDefaultLocationDocument, options);
        }
export type UserDefaultLocationQueryHookResult = ReturnType<typeof useUserDefaultLocationQuery>;
export type UserDefaultLocationLazyQueryHookResult = ReturnType<typeof useUserDefaultLocationLazyQuery>;
export type UserDefaultLocationQueryResult = Apollo.QueryResult<Types.UserDefaultLocationQuery, Types.UserDefaultLocationQueryVariables>;
