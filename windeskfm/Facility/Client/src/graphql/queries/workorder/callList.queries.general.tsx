import gql from "graphql-tag";

export const GET_CALL_LIST = gql`
  query CallList(
    $where: CallWhere
    $requestedByConnectionWhere2: CallRequestedByConnectionWhere
    $issueRequestTypeConnectionWhere2: CallIssueRequestTypeConnectionWhere
    $requestedSpaceFromConnectionWhere2: CallRequestedSpaceFromConnectionWhere
    $createdByConnectionWhere2: CallCreatedByConnectionWhere
    $callsConnectionWhere2: CallWhere
    $assigneeConnectionWhere2: CallAssigneeConnectionWhere
    $requestedComponentConnectionWhere2: CallRequestedComponentConnectionWhere
    $requestedSpaceToConnectionWhere2: CallRequestedSpaceToConnectionWhere
    $options: CallOptions
    $taskConnectionWhere2: CallTaskConnectionWhere
    $issueRequestTypeConnectionWhere3: TaskGeneralIssueRequestTypeConnectionWhere
    $sort: [TaskGeneralWorkSpaceCurrrentStateConnectionSort!]
    $documentsConnectionWhere2: CallDocumentsConnectionWhere
    $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere
    $disputeCallConnectionWhere2: TaskGeneralDisputeCallConnectionWhere
    $rootCauseConnectionWhere2: TaskGeneralRootCauseConnectionWhere
    $completedByConnectionWhere2: TaskGeneralCompletedByConnectionWhere
    $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere
    $subSlaExtendedTimeConnectionWhere3: TaskGeneralSubSlaExtendedTimeConnectionWhere
    $subSlaConnectionWhere3: SubSlaExtendedTimeSubSlaConnectionWhere
    $parentOfSlaConnectionWhere2: SubSlaParentOfSlaConnectionWhere
    $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere
  ) @api(name: generalWorkspace) {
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

export const GET_APPOINTMENT_TASK_LIST = gql`
  query AppointmentTasks(
    $where: AppointmentTaskWhere
    $options: AppointmentTaskOptions
    $appointmentTasksConnectionWhere2: AppointmentTaskWhere
  ) @api(name: generalWorkspace) {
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

export const GET_USER_DEFAULT_LOCATION = gql`
  query UserDefaultLocation(
    $where: UserVirtualWorkSpaceWhere
    $defaultLocationConnectionWhere2: UserVirtualWorkSpaceDefaultLocationConnectionWhere
  ) @api(name: generalWorkspace) {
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
