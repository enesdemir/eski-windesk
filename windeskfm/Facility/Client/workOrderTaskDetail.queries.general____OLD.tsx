import gql from "graphql-tag";

export const GET_WORK_ORDER_TASK_DETAIL = gql`
  query TaskDetail(
    $where: TaskGeneralWhere
    $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
    $statesNextStateConnectionWhere2: WorkSpaceWorkFlowStateStatesNextStateConnectionWhere
    $createdByConnectionWhere2: TaskGeneralCreatedByConnectionWhere
    $priorityConnectionWhere2: TaskGeneralPriorityConnectionWhere
    $rootCauseConnectionWhere2: TaskGeneralRootCauseConnectionWhere
    $requestTypeConnectionWhere2: TaskGeneralRequestTypeConnectionWhere
    $requestedByConnectionWhere2: TaskGeneralRequestedByConnectionWhere
    $requestedComponentsConnectionWhere2: TaskGeneralRequestedComponentsConnectionWhere
    $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere
    $woCategoryConnectionWhere2: TaskGeneralWoCategoryConnectionWhere
    $workSpaceDependedOnConnectionWhere2: TaskGeneralWorkSpaceDependedOnConnectionWhere
    $taskTypeWhere2: TaskTypeWhere
    $notesConnectionWhere2: TaskGeneralNotesConnectionWhere
    $usedSparePartsConnectionWhere2: TaskGeneralUsedSparePartsConnectionWhere
    $requestedMaterialsConnectionWhere2: TaskGeneralRequestedMaterialsConnectionWhere
    $deliveredSparesConnectionWhere2: MaterialRequestTaskDeliveredSparesConnectionWhere
    $originatedByWhere2: TaskGeneralWhere
    $requestedMaterialsConnectionWhere3: TaskGeneralRequestedMaterialsConnectionWhere
    $requestedspareofSparesConnectionWhere2: MaterialRequestTaskRequestedspareofSparesConnectionWhere
    $deliveredSparesConnectionWhere3: MaterialRequestTaskDeliveredSparesConnectionWhere
    $parentWorkSpaceWhere2: WorkSpaceWhere
    $assignedUserConnectionWhere2: WorkSpaceWorkFlowStateAssignedUserConnectionWhere
    $spareAdderUsersForUseWhere2: UserVirtualWorkSpaceWhere
    $spareAdderUsersForRequestWhere2: UserVirtualWorkSpaceWhere
    $spareAdderUsersForDeliverWhere2: UserVirtualWorkSpaceWhere
    $spareAdderUsersForRequestWhere3: UserVirtualWorkSpaceWhere
    $spareAdderUsersForDeliverWhere3: UserVirtualWorkSpaceWhere
    $effortConnectionWhere2: TaskGeneralEffortConnectionWhere
    $usedResourcesPartsConnectionWhere2: TaskGeneralUsedResourcesPartsConnectionWhere
    $resourcesAdderUsersForUseWhere2: UserVirtualWorkSpaceWhere
    $requestedResourcesOfConnectionWhere2: MaterialRequestTaskRequestedResourcesOfConnectionWhere
    $resourcesAdderUsersForRequestWhere2: UserVirtualWorkSpaceWhere
    $deliveredResourcesOfConnectionWhere2: MaterialRequestTaskDeliveredResourcesOfConnectionWhere
    $resourcesAdderUsersForDeliverWhere2: UserVirtualWorkSpaceWhere
    $supportTaskWhere2: SupportWhere
    $originatedByCheckListWhere2: CheckListValueWhere
    $maintenanceTaskWhere2: MaintenanceWhere
    $requestedspareofSparesConnectionWhere3: TaskGeneralRequestedspareofSparesConnectionWhere
    $deliveredspareofSparesConnectionWhere2: TaskGeneralDeliveredspareofSparesConnectionWhere
    $spareAdderUsersForDeliverWhere4: UserVirtualWorkSpaceWhere
    $requestedResourcesOfConnectionWhere3: TaskGeneralRequestedResourcesOfConnectionWhere
    $resourcesAdderUsersForRequestWhere3: UserVirtualWorkSpaceWhere
    $deliveredResourcesOfConnectionWhere3: TaskGeneralDeliveredResourcesOfConnectionWhere
    $resourcesAdderUsersForDeliverWhere3: UserVirtualWorkSpaceWhere
    $requestedByConnectionWhere3: MaterialRequestTaskRequestedByConnectionWhere
    $spareAdderUsersForDeliverConnectionWhere2: SpareSpareAdderUsersForDeliverConnectionWhere
    $spareAdderUsersForDeliverConnectionWhere3: SpareSpareAdderUsersForDeliverConnectionWhere
    $resourcesAdderUsersForDeliverConnectionWhere2: ResourceResourcesAdderUsersForDeliverConnectionWhere
    $documentsConnectionWhere2: TaskGeneralDocumentsConnectionWhere
  ) @api(name: generalWorkspace) {
    taskGenerals(where: $where) {
      id
      name
      key
      description
      timeZone
      appointmentDate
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
            assignedUserConnection(where: $assignedUserConnectionWhere2) {
              edges {
                node {
                  referenceId
                  id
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
      rootCauseConnection(where: $rootCauseConnectionWhere2) {
        edges {
          node {
            id
            name
            code
            key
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
      usedSparePartsConnection(where: $usedSparePartsConnectionWhere2) {
        edges {
          amount
          node {
            name
            referenceId
            createdAt
            updatedAt

            spareAdderUsersForUse(where: $spareAdderUsersForUseWhere2) {
              id
              isCanceled
              isDeleted
              name
              referenceLabel
              referenceId
            }
          }
        }
      }
      usedResourcesPartsConnection(where: $usedResourcesPartsConnectionWhere2) {
        edges {
          amount
          node {
            name
            referenceId
            createdAt
            updatedAt
            resourcesAdderUsersForUse(where: $resourcesAdderUsersForUseWhere2) {
              id
              isCanceled
              isDeleted
              name
              referenceLabel
              referenceId
            }
          }
        }
      }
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
            }
          }
        }
      }
      requestedMaterialsConnection(where: $requestedMaterialsConnectionWhere2) {
        edges {
          node {
            id
            name
            createdAt
            requestedByConnection(where: $requestedByConnectionWhere3) {
              edges {
                node {
                  name
                  referenceId
                }
              }
            }
            requestedspareofSparesConnection {
              edges {
                amount
                isDeleted
                isCanceled
                node {
                  referenceId
                  name
                  isDeleted
                  key
                  referenceLabel

                  spareAdderUsersForRequest(where: $spareAdderUsersForRequestWhere2) {
                    id
                    name
                    isDeleted
                    isCanceled
                    referenceId
                  }
                }
              }
            }
            deliveredSparesConnection(where: $deliveredSparesConnectionWhere2) {
              edges {
                amount
                hasApproved
                hasRejected
                isCanceled
                isDeleted
                id
                wareHouseId
                node {
                  referenceId
                  name
                  isDeleted
                  key
                  referenceLabel

                  spareAdderUsersForDeliverConnection(where: $spareAdderUsersForDeliverConnectionWhere2) {
                    edges {
                      taskId
                      isCanceled
                      isDeleted
                      node {
                        id
                        name
                        isDeleted
                        isCanceled
                        referenceId
                      }
                    }
                  }
                }
              }
            }
            requestedResourcesOfConnection(where: $requestedResourcesOfConnectionWhere2) {
              edges {
                amount
                isDeleted
                isCanceled
                node {
                  referenceId
                  name
                  isDeleted
                  key
                  referenceLabel
                  resourcesAdderUsersForRequest(where: $resourcesAdderUsersForRequestWhere2) {
                    id
                    name
                    isDeleted
                    isCanceled
                    referenceId
                  }
                }
              }
            }
            deliveredResourcesOfConnection(where: $deliveredResourcesOfConnectionWhere2) {
              edges {
                amount
                hasApproved
                hasRejected
                isCanceled
                isDeleted
                id
                wareHouseId
                node {
                  referenceId
                  name
                  isDeleted
                  key
                  referenceLabel
                  resourcesAdderUsersForDeliver(where: $resourcesAdderUsersForDeliverWhere2) {
                    id
                    name
                    isDeleted
                    isCanceled
                    referenceId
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
            url
            name
            isDeleted
            isCanceled
          }
        }
      }
      originatedBy(where: $originatedByWhere2) {
        id
        name
        requestedMaterialsConnection(where: $requestedMaterialsConnectionWhere3) {
          edges {
            node {
              createdAt
              name
              id
              requestedspareofSparesConnection(where: $requestedspareofSparesConnectionWhere2) {
                edges {
                  amount
                  isCanceled
                  isDeleted
                  node {
                    referenceId
                    name
                    isDeleted
                    key
                    referenceLabel

                    spareAdderUsersForRequest(where: $spareAdderUsersForRequestWhere3) {
                      id
                      name
                      isCanceled
                      isDeleted
                      referenceId
                    }
                  }
                }
              }
              deliveredSparesConnection(where: $deliveredSparesConnectionWhere3) {
                edges {
                  amount
                  hasApproved
                  id
                  isCanceled
                  isDeleted
                  wareHouseId
                  node {
                    referenceId
                    name
                    key
                    isDeleted
                    referenceLabel

                    spareAdderUsersForDeliver(where: $spareAdderUsersForDeliverWhere3) {
                      id
                      name
                      isCanceled
                      isDeleted
                      referenceId
                    }
                  }
                }
              }
            }
          }
        }
      }
      originatedByCheckList(where: $originatedByCheckListWhere2) {
        name
        id
        labels
        isDeleted
        isCanceled
        CheckList {
          id
          isDeleted
          isCanceled
          name
          labels
        }
        SupportTask(where: $supportTaskWhere2) {
          id
          isCanceled
          isDeleted
          description
          name
        }
        MaintenanceTask(where: $maintenanceTaskWhere2) {
          id
          isCanceled
          isDeleted
          description
          name
        }
      }
      requestedspareofSparesConnection(where: $requestedspareofSparesConnectionWhere3) {
        edges {
          amount
          isCanceled
          isDeleted
          node {
            referenceId
            name
            isDeleted
            key
            referenceLabel
            spareAdderUsersForRequest(where: $spareAdderUsersForRequestWhere3) {
              id
              name
              isCanceled
              isDeleted
              referenceId
            }
          }
        }
      }
      deliveredspareofSparesConnection(where: $deliveredspareofSparesConnectionWhere2) {
        edges {
          amount
          hasApproved
          hasRejected
          id
          isCanceled
          isDeleted
          wareHouseId
          node {
            referenceId
            name
            key
            isDeleted
            referenceLabel
            spareAdderUsersForDeliver(where: $spareAdderUsersForDeliverWhere4) {
              id
              name
              isCanceled
              isDeleted
              referenceId
            }
            spareAdderUsersForDeliverConnection(where: $spareAdderUsersForDeliverConnectionWhere3) {
              edges {
                taskId
                isDeleted
                isCanceled
                node {
                  id
                  name
                  isCanceled
                  isDeleted
                  referenceId
                }
              }
            }
          }
        }
      }
      requestedResourcesOfConnection(where: $requestedResourcesOfConnectionWhere3) {
        edges {
          amount
          isCanceled
          isDeleted
          node {
            referenceId
            name
            isDeleted
            key
            referenceLabel

            resourcesAdderUsersForRequest(where: $resourcesAdderUsersForRequestWhere3) {
              id
              name
              isCanceled
              isDeleted
              referenceId
            }
            resourcesAdderUsersForDeliverConnection(where: $resourcesAdderUsersForDeliverConnectionWhere2) {
              edges {
                taskId
                isDeleted
                isCanceled
                node {
                  id
                  name
                  isCanceled
                  isDeleted
                  referenceId
                }
              }
            }
          }
        }
      }
      deliveredResourcesOfConnection(where: $deliveredResourcesOfConnectionWhere3) {
        edges {
          amount
          hasApproved
          hasRejected
          isCanceled
          isDeleted
          wareHouseId
          node {
            referenceId
            name
            key
            isDeleted
            referenceLabel
            resourcesAdderUsersForDeliver(where: $resourcesAdderUsersForDeliverWhere3) {
              id
              name
              isCanceled
              isDeleted
              referenceId
            }
            resourcesAdderUsersForDeliverConnection(where: $resourcesAdderUsersForDeliverConnectionWhere2) {
              edges {
                taskId
                isDeleted
                isCanceled
                node {
                  id
                  name
                  isCanceled
                  isDeleted
                  referenceId
                }
              }
            }
          }
        }
      }
      parentWorkSpace(where: $parentWorkSpaceWhere2) {
        name
        isDeleted
        id
        isCanceled
      }

      effortConnection(where: $effortConnectionWhere2) {
        edges {
          isDeleted
          node {
            id
            startDate
            effortType
            endDate
            effortDuration
            description
            isActive
            isCanceled
            isDeleted
            effortOfUsers {
              name
              id
              referenceId
            }
          }
        }
      }
    }
  }
`;
