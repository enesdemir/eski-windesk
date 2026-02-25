import gql from "graphql-tag";

export const GET_WORK_ORDER_TASK_DETAIL = gql`
  query TaskDetail(
    $where: TaskGeneralWhere
    $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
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
    $spareAdderUsersForRequestWhere2: UserVirtualWorkSpaceWhere
    $spareAdderUsersForRequestWhere3: UserVirtualWorkSpaceWhere
    $spareAdderUsersForDeliverWhere3: UserVirtualWorkSpaceWhere
    $effortConnectionWhere2: TaskGeneralEffortConnectionWhere
    $usedResourcesPartsConnectionWhere2: TaskGeneralUsedResourcesPartsConnectionWhere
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
    $resourcesAdderUsersForUseConnectionWhere2: ResourceResourcesAdderUsersForUseConnectionWhere
    $usedMaterialsConnectionWhere3: UserVirtualWorkSpaceUsedMaterialsConnectionWhere
    $parentOfResourceWhere2: ResourceWhere
    $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere
    $originatedByInWhere2: TaskGeneralWhere
    $subSlaWhere2: SubSlaWhere
    $workSpaceCurrrentStateConnectionWhere3: MaterialRequestTaskWorkSpaceCurrrentStateConnectionWhere
    $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere
    $imagesConnectionWhere2: TaskGeneralImagesConnectionWhere
    $sort: [TaskGeneralWorkSpaceCurrrentStateConnectionSort!]
    $slaConnectionWhere2: TaskGeneralSlaConnectionWhere
    $areaClassConnectionWhere2: SlaAreaClassConnectionWhere
    $hdsClassConnectionWhere2: SlaHdsClassConnectionWhere
    $heClassConnectionWhere2: SlaHeClassConnectionWhere
    $hysClassConnectionWhere2: SlaHysClassConnectionWhere
    $importanceLevelConnectionWhere2: SlaImportanceLevelConnectionWhere
    $kdsClassConnectionWhere2: SlaKdsClassConnectionWhere
    $keClassConnectionWhere2: SlaKeClassConnectionWhere
    $kysClassConnectionWhere2: SlaKysClassConnectionWhere
    $serviceConnectionWhere2: SlaServiceConnectionWhere
    $slaTypeConnectionWhere2: SlaSlaTypeConnectionWhere
    $taskGeneralsConnectionWhere2: SubSlaTaskGeneralsConnectionWhere
    $issueRequestTypeProposalNameConnectionWhere: IssueRequestTypeProposalNameConnectionWhere
    $workSpaceWorkFlowStateAssignedUserConnectionWhere: WorkSpaceWorkFlowStateAssignedUserConnectionWhere
    $nextStateStatesConnectionWhere2: WorkSpaceWorkFlowStateNextStateStatesConnectionWhere
    $additionalSupportRequestTypeConnectionWhere2: TaskGeneralAdditionalSupportRequestTypeConnectionWhere
    $defaultRootCauseConnectionWhere2: WorkSpaceWorkFlowStateDefaultRootCauseConnectionWhere
  ) @api(name: generalWorkspace) {
    taskGenerals(where: $where) {
      id
      name
      key
      description
      rootCauseDescription
      timeZone
      appointmentDate
      createdAt
      taskCode
      taskNo
      finished
      isIdentityCardTask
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
          selectedUserGroupId
          selectedState
          startDate
          userStartDate
          endDate
          time
          deliveredTime

          node {
            name
            id
            isSubSlaTimeExtentionState
            isRequestTypeEditable
            isAllowRelatedIssueCreation
            hasAutoNote
            isIdentityCardState
            assignedUserConnection(where: $workSpaceWorkFlowStateAssignedUserConnectionWhere) {
              edges {
                node {
                  referenceId
                }

                hasDone
                taskId
              }
            }
            nextStateStatesConnection(where: $nextStateStatesConnectionWhere2) {
              edges {
                node {
                  id
                  name
                  isDefault
                  isFinalState
                  isAllowRelatedIssueCreation
                  isRelatedIssueTargetState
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
      issueRequestTypeConnection(where: $issueRequestTypeConnectionWhere2) {
        edges {
          node {
            id
            code
            name
            key
            featureList
            proposalNameConnection(where: $issueRequestTypeProposalNameConnectionWhere) {
              edges {
                node {
                  code
                  key
                }
              }
            }
          }
        }
      }
      additionalSupportRequestTypeConnection {
        edges {
          node {
            featureList
            code
            id
            key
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
            hasStateChangeConnection {
              edges {
                node {
                  name
                  isAllowRelatedIssueCreation
                  defaultRootCauseConnection(where: $defaultRootCauseConnectionWhere2) {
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
          }
        }
      }
      requestedMaterialsConnection(where: $requestedMaterialsConnectionWhere2) {
        edges {
          node {
            id
            taskCode
            taskNo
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
            workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere3) {
              edges {
                node {
                  name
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
            createdAt
            state {
              id
              name
            }
            user {
              id
              referenceId
            }
          }
        }
      }
      imagesConnection(where: $imagesConnectionWhere2) {
        edges {
          node {
            id
            url
            name
          }
        }
      }
      originatedBy(where: $originatedByWhere2) {
        id
        name
        taskCode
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
      originatedByIn(where: $originatedByInWhere2) {
        id
        name
        key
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
        canExtendTime
      }
      subSlaConnection(where: $subSlaConnectionWhere2) {
        edges {
          node {
            id
            name
            canExtendTime
          }
        }
      }
      slaConnection(where: $slaConnectionWhere2) {
        edges {
          node {
            id
            name
            performanceParameter
            performanceParameterDescription
            performanceParameterTitle
            categoryProtocolCode
            areaClassConnection(where: $areaClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            hdsClassConnection(where: $hdsClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            heClassConnection(where: $heClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            hysClassConnection(where: $hysClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            importanceLevelConnection(where: $importanceLevelConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            kdsClassConnection(where: $kdsClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            keClassConnection(where: $keClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            kysClassConnection(where: $kysClassConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            serviceConnection(where: $serviceConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            slaTypeConnection(where: $slaTypeConnectionWhere2) {
              edges {
                node {
                  id
                  code
                  name
                }
              }
            }
            subSlaConnection {
              edges {
                node {
                  taskGeneralsConnection(where: $taskGeneralsConnectionWhere2) {
                    edges {
                      delayPeriod
                    }
                  }
                  id
                  name
                  subSlaType
                }
              }
            }
          }
          slaCalculationPenaltyRate
          slaCalculationErrorScore
        }
      }
    }
  }
`;

export const GET_WORK_ORDER_USED_MATERIAL_TASK_DETAIL = gql`
  query UserMaterialUseDetails(
    $where: UserMaterialUseDetailWhere
    $parentOfUserConnectionWhere2: UserMaterialUseDetailParentOfUserConnectionWhere
    $parentOfSpareConnectionWhere2: UserMaterialUseDetailParentOfSpareConnectionWhere
    $parentOfResourceConnectionWhere2: UserMaterialUseDetailParentOfResourceConnectionWhere
  ) @api(name: generalWorkspace) {
    userMaterialUseDetails(where: $where) {
      id
      taskId
      amount
      usedDate
      parentOfUserConnection(where: $parentOfUserConnectionWhere2) {
        edges {
          node {
            id
            referenceId
            referenceLabel
            name
          }
        }
      }
      parentOfSpareConnection(where: $parentOfSpareConnectionWhere2) {
        edges {
          node {
            id
            referenceId
            referenceLabel
            name
          }
        }
      }
      parentOfResourceConnection(where: $parentOfResourceConnectionWhere2) {
        edges {
          node {
            id
            referenceId
            referenceLabel
            name
          }
        }
      }
    }
  }
`;

export const GET_WORK_ORDER_DELIVERED_MATERIAL_TASK_DETAIL = gql`
  query UserMaterialDeliverDetails(
    $where: UserMaterialDeliverDetailWhere
    $parentOfSpareConnectionWhere2: UserMaterialDeliverDetailParentOfSpareConnectionWhere
    $materialRequestsDeliveredspareofWhere2: MaterialRequestTaskWhere
    $requestedByConnectionWhere2: MaterialRequestTaskRequestedByConnectionWhere
    $parentOfResourceConnectionWhere2: UserMaterialDeliverDetailParentOfResourceConnectionWhere
    $requestedByConnectionWhere3: MaterialRequestTaskRequestedByConnectionWhere
    $materialRequestsDeliveredResourcesOfWhere2: MaterialRequestTaskWhere
  ) @api(name: generalWorkspace) {
    userMaterialDeliverDetails(where: $where) {
      id
      taskId
      amount
      deliveredDate
      wareHouseId
      parentOfSpareConnection(where: $parentOfSpareConnectionWhere2) {
        edges {
          node {
            id
            referenceId
            materialRequestsDeliveredspareof(where: $materialRequestsDeliveredspareofWhere2) {
              id
              name
              requestedByConnection(where: $requestedByConnectionWhere2) {
                edges {
                  node {
                    id
                    userName
                    referenceId
                  }
                }
              }
              deliveredSparesConnection {
                edges {
                  hasApproved
                  hasRejected
                }
              }
            }
          }
        }
      }
      parentOfUserConnection {
        edges {
          node {
            id
            referenceId
            userName
          }
        }
      }
      parentOfResourceConnection(where: $parentOfResourceConnectionWhere2) {
        edges {
          node {
            id
            referenceId
            materialRequestsDeliveredResourcesOf(where: $materialRequestsDeliveredResourcesOfWhere2) {
              id
              name
              requestedByConnection(where: $requestedByConnectionWhere3) {
                edges {
                  node {
                    id
                    referenceId
                    userName
                  }
                }
              }
              deliveredResourcesOfConnection {
                edges {
                  hasApproved
                  hasRejected
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_DELIVERED_MATERIAL_DETAILS = gql`
  query MaterialRequestTasks(
    $where: MaterialRequestTaskWhere
    $requestedByConnectionWhere2: MaterialRequestTaskRequestedByConnectionWhere
    $deliveredSparesConnectionWhere2: MaterialRequestTaskDeliveredSparesConnectionWhere
    $spareAdderUsersForDeliverConnectionWhere2: SpareSpareAdderUsersForDeliverConnectionWhere
    $deliveredMaterialsConnectionWhere2: UserVirtualWorkSpaceDeliveredMaterialsConnectionWhere
    $deliveredResourcesOfConnectionWhere2: MaterialRequestTaskDeliveredResourcesOfConnectionWhere
    $resourcesAdderUsersForDeliverConnectionWhere2: ResourceResourcesAdderUsersForDeliverConnectionWhere
  ) @api(name: generalWorkspace) {
    materialRequestTasks(where: $where) {
      id
      name
      requestedByConnection(where: $requestedByConnectionWhere2) {
        edges {
          node {
            id
            userName
            referenceId
          }
        }
      }
      deliveredSparesConnection(where: $deliveredSparesConnectionWhere2) {
        edges {
          hasApproved
          hasRejected
          node {
            id
            name
            referenceId
            spareAdderUsersForDeliverConnection(where: $spareAdderUsersForDeliverConnectionWhere2) {
              edges {
                taskId
                node {
                  id
                  userName
                  referenceId
                  deliveredMaterialsConnection(where: $deliveredMaterialsConnectionWhere2) {
                    edges {
                      node {
                        deliveredDate
                        amount
                        taskId
                        wareHouseId
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      deliveredResourcesOfConnection(where: $deliveredResourcesOfConnectionWhere2) {
        edges {
          hasApproved
          hasRejected
          node {
            id
            name
            referenceId
            resourcesAdderUsersForDeliverConnection(where: $resourcesAdderUsersForDeliverConnectionWhere2) {
              edges {
                node {
                  id
                  userName
                  referenceId
                  deliveredMaterialsConnection {
                    edges {
                      node {
                        deliveredDate
                        amount
                        taskId
                        wareHouseId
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

export const GET_WORKORDER_GROUPS_BY_STATE = gql`
  query getWorkorderGroupsByState(
    $where: WorkSpaceWorkFlowStateWhere
    $willAssignToUserGroupsConnectionWhere2: WorkSpaceWorkFlowStateWillAssignToUserGroupsConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaceWorkFlowStates(where: $where) {
      id
      name
      willAssignToUserGroupsConnection(where: $willAssignToUserGroupsConnectionWhere2) {
        edges {
          node {
            id
            key
            name
          }
        }
      }
    }
  }
`;

export const GET_WORK_ORDER_SUB_SLA_EXTENSION_TIME = gql`
  query TaskAndCurrentState(
    $where: TaskGeneralWhere
    $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
  ) @api(name: generalWorkspace) {
    taskGenerals(where: $where) {
      id
      name
      key
      description
      rootCauseDescription
      timeZone
      appointmentDate
      createdAt
      taskCode
      taskNo

      workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2) {
        edges {
          hasAssignedToUser
          hasDone
          isGroupSelected
          selectedUserGroupId
          selectedState
          startDate
          userStartDate
          endDate
          time
          deliveredTime
          requestedAt
          node {
            name
            id
            isSubSlaTimeExtentionState
          }
        }
      }
    }
  }
`;

export const GET_TASK_CURRENT_STATE = gql`
  query GetTaskCurrentState(
    $where: TaskGeneralWhere
    $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
  ) @api(name: generalWorkspace) {
    taskGenerals(where: $where) {
      workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2) {
        edges {
          node {
            id
          }
        }
      }
    }
  }
`;
