import gql from "graphql-tag";

export const GET_MY_TASKS_LIST = gql`
  query MyTasksList(
    $where: TaskGeneralWhere
    $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
    $statesNextStateConnectionWhere2: WorkSpaceWorkFlowStateStatesNextStateConnectionWhere
    $createdByConnectionWhere2: TaskGeneralCreatedByConnectionWhere
    $priorityConnectionWhere2: TaskGeneralPriorityConnectionWhere
    $requestTypeConnectionWhere2: TaskGeneralRequestTypeConnectionWhere
    $requestedByConnectionWhere2: TaskGeneralRequestedByConnectionWhere
    $requestedComponentsConnectionWhere2: TaskGeneralRequestedComponentsConnectionWhere
    $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere
    $woCategoryConnectionWhere2: TaskGeneralWoCategoryConnectionWhere
    $workSpaceDependedOnConnectionWhere2: TaskGeneralWorkSpaceDependedOnConnectionWhere
    $options: TaskGeneralOptions
    $taskGeneralsConnectionWhere2: TaskGeneralWhere
    $taskTypeWhere2: TaskTypeWhere
    $parentWorkSpaceWhere2: WorkSpaceWhere
    $subSlaOutConnectionWhere3: TaskGeneralSubSlaOutConnectionWhere
    $subSlaWhere2: SubSlaWhere
    $originatedByWhere2: TaskGeneralWhere
    $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere
  ) @api(name: generalWorkspace) {
    taskGeneralsConnection(where: $taskGeneralsConnectionWhere2) {
      totalCount
    }
    taskGenerals(where: $where, options: $options) {
      id
      name
      description
      timeZone
      createdAt
      taskCode
      taskNo
      createdByConnection(where: $createdByConnectionWhere2) {
        edges {
          node {
            referenceId
            referenceLabel
            name
          }
        }
      }

      workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2) {
        edges {
          hasAssignedToUser
          hasDone
          isGroupSelected
          selectedState
          startDate
          userStartDate
          selectedUserGroupId
          node {
            name
            id
            statesNextStateConnection(where: $statesNextStateConnectionWhere2) {
              edges {
                node {
                  canDelete
                  id
                  isActive
                  isDefault
                  isDeleted
                  isFinalState
                  key
                  name
                }
              }
            }
          }
        }
      }
      priorityConnection(where: $priorityConnectionWhere2) {
        edges {
          node {
            id
            name
            code
          }
        }
      }
      requestTypeConnection(where: $requestTypeConnectionWhere2) {
        edges {
          node {
            id
            code
            name
          }
        }
      }
      requestedByConnection(where: $requestedByConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
            referenceLabel
          }
        }
      }
      requestedComponentsConnection(where: $requestedComponentsConnectionWhere2) {
        edges {
          node {
            id
            referenceLabel
            referenceId
            name
          }
        }
      }
      requestedSpacesConnection(where: $requestedSpacesConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
            referenceLabel
          }
        }
      }
      woCategoryConnection(where: $woCategoryConnectionWhere2) {
        edges {
          node {
            code
            id
            name
          }
        }
      }

      workSpaceDependedOnConnection(where: $workSpaceDependedOnConnectionWhere2) {
        edges {
          node {
            code
            id
            name
          }
        }
      }
      taskType(where: $taskTypeWhere2) {
        name
        isDeleted
        code
      }
      parentWorkSpace(where: $parentWorkSpaceWhere2) {
        name
        id
        isDeleted
        isCanceled
      }
      subSlaOutConnection(where: $subSlaOutConnectionWhere3) {
        edges {
          expectedEndTime
        }
      }
      subSla(where: $subSlaWhere2) {
        id
        name
        startState {
          id
          name
        }
        endState {
          id
          name
        }
      }
      originatedBy {
        name
        taskCode
      }
      issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
        edges {
          node {
            id
            code
            name
            key
          }
        }
      }
    }
  }
`;

export const GET_OUR_TASK_LIST = gql`
  query OurTasksList(
    $where: TaskGeneralWhere
    $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
    $createdByConnectionWhere2: TaskGeneralCreatedByConnectionWhere
    $priorityConnectionWhere2: TaskGeneralPriorityConnectionWhere
    $requestTypeConnectionWhere2: TaskGeneralRequestTypeConnectionWhere
    $requestedByConnectionWhere2: TaskGeneralRequestedByConnectionWhere
    $requestedComponentsConnectionWhere2: TaskGeneralRequestedComponentsConnectionWhere
    $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere
    $woCategoryConnectionWhere2: TaskGeneralWoCategoryConnectionWhere
    $workSpaceDependedOnConnectionWhere2: TaskGeneralWorkSpaceDependedOnConnectionWhere
    $options: TaskGeneralOptions
    $taskGeneralsConnectionWhere2: TaskGeneralWhere
    $taskTypeWhere2: TaskTypeWhere
    $parentWorkSpaceWhere2: WorkSpaceWhere
    $subSlaOutConnectionWhere3: TaskGeneralSubSlaOutConnectionWhere
    $notesConnectionWhere2: TaskGeneralNotesConnectionWhere
    $documentsConnectionWhere2: TaskGeneralDocumentsConnectionWhere
    $subSlaWhere2: SubSlaWhere
    $originatedByWhere2: TaskGeneralWhere
    $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere
    $additionalSupportRequestTypeConnectionWhere2: TaskGeneralAdditionalSupportRequestTypeConnectionWhere
    $sort: [TaskGeneralWorkSpaceCurrrentStateConnectionSort!]
    $originatedByInConnectionWhere2: TaskGeneralOriginatedByInConnectionWhere
    $slaConnectionWhere2: TaskGeneralSlaConnectionWhere
    $rootCauseConnectionWhere2: TaskGeneralRootCauseConnectionWhere
    $callConnectionWhere2: TaskGeneralCallConnectionWhere
    $importanceLevelConnectionWhere2: SlaImportanceLevelConnectionWhere
    $originatedByConnectionWhere2: TaskGeneralOriginatedByConnectionWhere
    $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere
    $subSlaExtendedTimeConnectionWhere3: TaskGeneralSubSlaExtendedTimeConnectionWhere
    $subSlaConnectionWhere3: SubSlaExtendedTimeSubSlaConnectionWhere
    $parentOfSlaConnectionWhere2: SubSlaParentOfSlaConnectionWhere
    $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere
    $nextStateStatesConnectionWhere2: WorkSpaceWorkFlowStateNextStateStatesConnectionWhere
  ) @api(name: generalWorkspace) {
    taskGeneralsConnection(where: $taskGeneralsConnectionWhere2) {
      totalCount
      __typename
    }
    taskGenerals(where: $where, options: $options) {
      id
      name
      description
      timeZone
      createdAt
      taskCode
      taskNo
      rootCauseDescription
      canceledByRequester
      finished
      rejected
      updatedAt
      notesConnection(where: $notesConnectionWhere2) {
        edges {
          node {
            note
            createdAt
            noteDate
            key
            id
            isDeleted
            isCanceled
            isDeleted
            owner {
              isDeleted
              referenceLabel
              referenceId
              id
              name
              __typename
            }
            hasStateChangeConnection {
              edges {
                node {
                  name
                }
              }
            }
            __typename
          }
          __typename
        }
        __typename
      }
      documentsConnection(where: $documentsConnectionWhere2) {
        edges {
          node {
            id
            url
            name
            isDeleted
            isCanceled
            __typename
          }
          __typename
        }
        __typename
      }
      createdByConnection(where: $createdByConnectionWhere2) {
        edges {
          node {
            referenceId
            referenceLabel
            name
          }
        }
      }
      workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2, sort: $sort) {
        edges {
          hasAssignedToUser
          hasDone
          isGroupSelected
          selectedState
          startDate
          userStartDate
          selectedUserGroupId
          endDate
          hasApproved
          node {
            name
            id
            stateColor
            isExcluded
            isAnnex22State
            nextStateStatesConnection(where: $nextStateStatesConnectionWhere2) {
              edges {
                node {
                  canDelete
                  id
                  isActive
                  isDefault
                  isDeleted
                  isFinalState
                  key
                  name
                }
              }
            }
          }
        }
      }
      priorityConnection(where: $priorityConnectionWhere2) {
        edges {
          node {
            id
            name
            code
          }
        }
      }
      requestTypeConnection(where: $requestTypeConnectionWhere2) {
        edges {
          node {
            id
            code
            name
          }
        }
      }
      requestedByConnection(where: $requestedByConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
            referenceLabel
          }
        }
      }
      requestedComponentsConnection(where: $requestedComponentsConnectionWhere2) {
        edges {
          node {
            id
            referenceLabel
            referenceId
            name
          }
        }
      }
      requestedSpacesConnection(where: $requestedSpacesConnectionWhere2) {
        edges {
          node {
            id
            name
            referenceId
            referenceLabel
          }
        }
      }
      woCategoryConnection(where: $woCategoryConnectionWhere2) {
        edges {
          node {
            code
            id
            name
          }
        }
      }
      workSpaceDependedOnConnection(where: $workSpaceDependedOnConnectionWhere2) {
        edges {
          node {
            code
            id
            name
          }
        }
      }
      taskType(where: $taskTypeWhere2) {
        name
        isDeleted
        code
      }
      parentWorkSpace(where: $parentWorkSpaceWhere2) {
        name
        id
        isDeleted
        isCanceled
      }
      subSlaOutConnection(where: $subSlaOutConnectionWhere3) {
        edges {
          expectedEndTime
        }
      }
      subSla(where: $subSlaWhere2) {
        id
        name
        startState {
          id
          name
        }
        endState {
          id
          name
        }
      }
      originatedBy {
        name
        taskCode
      }
      issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
        edges {
          node {
            id
            code
            name
            key
          }
        }
      }
      additionalSupportRequestTypeConnection(where: $additionalSupportRequestTypeConnectionWhere2) {
        edges {
          node {
            code
            id
            key
            name
          }
        }
      }
      originatedByInConnection(where: $originatedByInConnectionWhere2) {
        edges {
          node {
            id
            name
            taskCode
          }
        }
      }
      originatedByConnection(where: $originatedByConnectionWhere2) {
        edges {
          node {
            id
            name
            taskCode
          }
        }
      }
      slaConnection(where: $slaConnectionWhere2) {
        edges {
          node {
            id
            name
            importanceLevelConnection(where: $importanceLevelConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
          }
        }
      }
      rootCauseConnection(where: $rootCauseConnectionWhere2) {
        edges {
          isDeleted
          node {
            isDeleted
            language
            name
            upperRootCause {
              name
            }
          }
        }
      }
      callConnection(where: $callConnectionWhere2) {
        edges {
          node {
            id
            uid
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
`;
export const GET_TASK_BY_SPACE = gql`
  query WillBeAppliedToFacilityStructures(
    $where: FacilityStructuresWhere
    $facilityStructuresConnectionWhere2: FacilityStructuresWhere
  ) @api(name: generalWorkspace) {
    facilityStructures(where: $where) {
      name
      id
      willBeAppliedToFacilityStructures {
        name
        referenceId
      }
      MaintenanceMain {
        id
        name
        owner
        id
      }
    }
    facilityStructuresConnection(where: $facilityStructuresConnectionWhere2) {
      totalCount
    }
  }
`;

export const GET_TASK_ASSIGNED_USERS = gql`
  query WorkSpaceWorkFlowStatesConnection(
    $where: WorkSpaceWorkFlowStateWhere
    $assignedUserConnectionWhere2: WorkSpaceWorkFlowStateAssignedUserConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaceWorkFlowStatesConnection(where: $where) {
      edges {
        node {
          assignedUserConnection(where: $assignedUserConnectionWhere2) {
            edges {
              taskId
              hasDone
              node {
                id
                name
                referenceId
              }
            }
          }
        }
      }
    }
  }
`;
