import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const TaskDetailDocument = gql`
    query TaskDetail($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $createdByConnectionWhere2: TaskGeneralCreatedByConnectionWhere, $priorityConnectionWhere2: TaskGeneralPriorityConnectionWhere, $rootCauseConnectionWhere2: TaskGeneralRootCauseConnectionWhere, $requestTypeConnectionWhere2: TaskGeneralRequestTypeConnectionWhere, $requestedByConnectionWhere2: TaskGeneralRequestedByConnectionWhere, $requestedComponentsConnectionWhere2: TaskGeneralRequestedComponentsConnectionWhere, $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere, $woCategoryConnectionWhere2: TaskGeneralWoCategoryConnectionWhere, $workSpaceDependedOnConnectionWhere2: TaskGeneralWorkSpaceDependedOnConnectionWhere, $taskTypeWhere2: TaskTypeWhere, $notesConnectionWhere2: TaskGeneralNotesConnectionWhere, $usedSparePartsConnectionWhere2: TaskGeneralUsedSparePartsConnectionWhere, $requestedMaterialsConnectionWhere2: TaskGeneralRequestedMaterialsConnectionWhere, $deliveredSparesConnectionWhere2: MaterialRequestTaskDeliveredSparesConnectionWhere, $originatedByWhere2: TaskGeneralWhere, $requestedMaterialsConnectionWhere3: TaskGeneralRequestedMaterialsConnectionWhere, $requestedspareofSparesConnectionWhere2: MaterialRequestTaskRequestedspareofSparesConnectionWhere, $deliveredSparesConnectionWhere3: MaterialRequestTaskDeliveredSparesConnectionWhere, $parentWorkSpaceWhere2: WorkSpaceWhere, $spareAdderUsersForRequestWhere2: UserVirtualWorkSpaceWhere, $spareAdderUsersForRequestWhere3: UserVirtualWorkSpaceWhere, $spareAdderUsersForDeliverWhere3: UserVirtualWorkSpaceWhere, $effortConnectionWhere2: TaskGeneralEffortConnectionWhere, $usedResourcesPartsConnectionWhere2: TaskGeneralUsedResourcesPartsConnectionWhere, $requestedResourcesOfConnectionWhere2: MaterialRequestTaskRequestedResourcesOfConnectionWhere, $resourcesAdderUsersForRequestWhere2: UserVirtualWorkSpaceWhere, $deliveredResourcesOfConnectionWhere2: MaterialRequestTaskDeliveredResourcesOfConnectionWhere, $resourcesAdderUsersForDeliverWhere2: UserVirtualWorkSpaceWhere, $supportTaskWhere2: SupportWhere, $originatedByCheckListWhere2: CheckListValueWhere, $maintenanceTaskWhere2: MaintenanceWhere, $requestedspareofSparesConnectionWhere3: TaskGeneralRequestedspareofSparesConnectionWhere, $deliveredspareofSparesConnectionWhere2: TaskGeneralDeliveredspareofSparesConnectionWhere, $spareAdderUsersForDeliverWhere4: UserVirtualWorkSpaceWhere, $requestedResourcesOfConnectionWhere3: TaskGeneralRequestedResourcesOfConnectionWhere, $resourcesAdderUsersForRequestWhere3: UserVirtualWorkSpaceWhere, $deliveredResourcesOfConnectionWhere3: TaskGeneralDeliveredResourcesOfConnectionWhere, $resourcesAdderUsersForDeliverWhere3: UserVirtualWorkSpaceWhere, $requestedByConnectionWhere3: MaterialRequestTaskRequestedByConnectionWhere, $spareAdderUsersForDeliverConnectionWhere2: SpareSpareAdderUsersForDeliverConnectionWhere, $spareAdderUsersForDeliverConnectionWhere3: SpareSpareAdderUsersForDeliverConnectionWhere, $resourcesAdderUsersForDeliverConnectionWhere2: ResourceResourcesAdderUsersForDeliverConnectionWhere, $documentsConnectionWhere2: TaskGeneralDocumentsConnectionWhere, $resourcesAdderUsersForUseConnectionWhere2: ResourceResourcesAdderUsersForUseConnectionWhere, $usedMaterialsConnectionWhere3: UserVirtualWorkSpaceUsedMaterialsConnectionWhere, $parentOfResourceWhere2: ResourceWhere, $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere, $originatedByInWhere2: TaskGeneralWhere, $subSlaWhere2: SubSlaWhere, $workSpaceCurrrentStateConnectionWhere3: MaterialRequestTaskWorkSpaceCurrrentStateConnectionWhere, $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere, $imagesConnectionWhere2: TaskGeneralImagesConnectionWhere, $sort: [TaskGeneralWorkSpaceCurrrentStateConnectionSort!], $slaConnectionWhere2: TaskGeneralSlaConnectionWhere, $areaClassConnectionWhere2: SlaAreaClassConnectionWhere, $hdsClassConnectionWhere2: SlaHdsClassConnectionWhere, $heClassConnectionWhere2: SlaHeClassConnectionWhere, $hysClassConnectionWhere2: SlaHysClassConnectionWhere, $importanceLevelConnectionWhere2: SlaImportanceLevelConnectionWhere, $kdsClassConnectionWhere2: SlaKdsClassConnectionWhere, $keClassConnectionWhere2: SlaKeClassConnectionWhere, $kysClassConnectionWhere2: SlaKysClassConnectionWhere, $serviceConnectionWhere2: SlaServiceConnectionWhere, $slaTypeConnectionWhere2: SlaSlaTypeConnectionWhere, $taskGeneralsConnectionWhere2: SubSlaTaskGeneralsConnectionWhere, $issueRequestTypeProposalNameConnectionWhere: IssueRequestTypeProposalNameConnectionWhere, $workSpaceWorkFlowStateAssignedUserConnectionWhere: WorkSpaceWorkFlowStateAssignedUserConnectionWhere, $nextStateStatesConnectionWhere2: WorkSpaceWorkFlowStateNextStateStatesConnectionWhere, $additionalSupportRequestTypeConnectionWhere2: TaskGeneralAdditionalSupportRequestTypeConnectionWhere, $defaultRootCauseConnectionWhere2: WorkSpaceWorkFlowStateDefaultRootCauseConnectionWhere) @api(name: generalWorkspace) {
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
    workSpaceCurrrentStateConnection(
      where: $workSpaceCurrrentStateConnectionWhere2
      sort: $sort
    ) {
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
          assignedUserConnection(
            where: $workSpaceWorkFlowStateAssignedUserConnectionWhere
          ) {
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
                spareAdderUsersForDeliverConnection(
                  where: $spareAdderUsersForDeliverConnectionWhere2
                ) {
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
          spareAdderUsersForDeliverConnection(
            where: $spareAdderUsersForDeliverConnectionWhere3
          ) {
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
          resourcesAdderUsersForDeliverConnection(
            where: $resourcesAdderUsersForDeliverConnectionWhere2
          ) {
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
          resourcesAdderUsersForDeliverConnection(
            where: $resourcesAdderUsersForDeliverConnectionWhere2
          ) {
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

/**
 * __useTaskDetailQuery__
 *
 * To run a query within a React component, call `useTaskDetailQuery` and pass it any options that fit your needs.
 * When your component renders, `useTaskDetailQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTaskDetailQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *      createdByConnectionWhere2: // value for 'createdByConnectionWhere2'
 *      priorityConnectionWhere2: // value for 'priorityConnectionWhere2'
 *      rootCauseConnectionWhere2: // value for 'rootCauseConnectionWhere2'
 *      requestTypeConnectionWhere2: // value for 'requestTypeConnectionWhere2'
 *      requestedByConnectionWhere2: // value for 'requestedByConnectionWhere2'
 *      requestedComponentsConnectionWhere2: // value for 'requestedComponentsConnectionWhere2'
 *      requestedSpacesConnectionWhere2: // value for 'requestedSpacesConnectionWhere2'
 *      woCategoryConnectionWhere2: // value for 'woCategoryConnectionWhere2'
 *      workSpaceDependedOnConnectionWhere2: // value for 'workSpaceDependedOnConnectionWhere2'
 *      taskTypeWhere2: // value for 'taskTypeWhere2'
 *      notesConnectionWhere2: // value for 'notesConnectionWhere2'
 *      usedSparePartsConnectionWhere2: // value for 'usedSparePartsConnectionWhere2'
 *      requestedMaterialsConnectionWhere2: // value for 'requestedMaterialsConnectionWhere2'
 *      deliveredSparesConnectionWhere2: // value for 'deliveredSparesConnectionWhere2'
 *      originatedByWhere2: // value for 'originatedByWhere2'
 *      requestedMaterialsConnectionWhere3: // value for 'requestedMaterialsConnectionWhere3'
 *      requestedspareofSparesConnectionWhere2: // value for 'requestedspareofSparesConnectionWhere2'
 *      deliveredSparesConnectionWhere3: // value for 'deliveredSparesConnectionWhere3'
 *      parentWorkSpaceWhere2: // value for 'parentWorkSpaceWhere2'
 *      spareAdderUsersForRequestWhere2: // value for 'spareAdderUsersForRequestWhere2'
 *      spareAdderUsersForRequestWhere3: // value for 'spareAdderUsersForRequestWhere3'
 *      spareAdderUsersForDeliverWhere3: // value for 'spareAdderUsersForDeliverWhere3'
 *      effortConnectionWhere2: // value for 'effortConnectionWhere2'
 *      usedResourcesPartsConnectionWhere2: // value for 'usedResourcesPartsConnectionWhere2'
 *      requestedResourcesOfConnectionWhere2: // value for 'requestedResourcesOfConnectionWhere2'
 *      resourcesAdderUsersForRequestWhere2: // value for 'resourcesAdderUsersForRequestWhere2'
 *      deliveredResourcesOfConnectionWhere2: // value for 'deliveredResourcesOfConnectionWhere2'
 *      resourcesAdderUsersForDeliverWhere2: // value for 'resourcesAdderUsersForDeliverWhere2'
 *      supportTaskWhere2: // value for 'supportTaskWhere2'
 *      originatedByCheckListWhere2: // value for 'originatedByCheckListWhere2'
 *      maintenanceTaskWhere2: // value for 'maintenanceTaskWhere2'
 *      requestedspareofSparesConnectionWhere3: // value for 'requestedspareofSparesConnectionWhere3'
 *      deliveredspareofSparesConnectionWhere2: // value for 'deliveredspareofSparesConnectionWhere2'
 *      spareAdderUsersForDeliverWhere4: // value for 'spareAdderUsersForDeliverWhere4'
 *      requestedResourcesOfConnectionWhere3: // value for 'requestedResourcesOfConnectionWhere3'
 *      resourcesAdderUsersForRequestWhere3: // value for 'resourcesAdderUsersForRequestWhere3'
 *      deliveredResourcesOfConnectionWhere3: // value for 'deliveredResourcesOfConnectionWhere3'
 *      resourcesAdderUsersForDeliverWhere3: // value for 'resourcesAdderUsersForDeliverWhere3'
 *      requestedByConnectionWhere3: // value for 'requestedByConnectionWhere3'
 *      spareAdderUsersForDeliverConnectionWhere2: // value for 'spareAdderUsersForDeliverConnectionWhere2'
 *      spareAdderUsersForDeliverConnectionWhere3: // value for 'spareAdderUsersForDeliverConnectionWhere3'
 *      resourcesAdderUsersForDeliverConnectionWhere2: // value for 'resourcesAdderUsersForDeliverConnectionWhere2'
 *      documentsConnectionWhere2: // value for 'documentsConnectionWhere2'
 *      resourcesAdderUsersForUseConnectionWhere2: // value for 'resourcesAdderUsersForUseConnectionWhere2'
 *      usedMaterialsConnectionWhere3: // value for 'usedMaterialsConnectionWhere3'
 *      parentOfResourceWhere2: // value for 'parentOfResourceWhere2'
 *      issueRequestTypeConnectionWhere2: // value for 'issueRequestTypeConnectionWhere2'
 *      originatedByInWhere2: // value for 'originatedByInWhere2'
 *      subSlaWhere2: // value for 'subSlaWhere2'
 *      workSpaceCurrrentStateConnectionWhere3: // value for 'workSpaceCurrrentStateConnectionWhere3'
 *      subSlaConnectionWhere2: // value for 'subSlaConnectionWhere2'
 *      imagesConnectionWhere2: // value for 'imagesConnectionWhere2'
 *      sort: // value for 'sort'
 *      slaConnectionWhere2: // value for 'slaConnectionWhere2'
 *      areaClassConnectionWhere2: // value for 'areaClassConnectionWhere2'
 *      hdsClassConnectionWhere2: // value for 'hdsClassConnectionWhere2'
 *      heClassConnectionWhere2: // value for 'heClassConnectionWhere2'
 *      hysClassConnectionWhere2: // value for 'hysClassConnectionWhere2'
 *      importanceLevelConnectionWhere2: // value for 'importanceLevelConnectionWhere2'
 *      kdsClassConnectionWhere2: // value for 'kdsClassConnectionWhere2'
 *      keClassConnectionWhere2: // value for 'keClassConnectionWhere2'
 *      kysClassConnectionWhere2: // value for 'kysClassConnectionWhere2'
 *      serviceConnectionWhere2: // value for 'serviceConnectionWhere2'
 *      slaTypeConnectionWhere2: // value for 'slaTypeConnectionWhere2'
 *      taskGeneralsConnectionWhere2: // value for 'taskGeneralsConnectionWhere2'
 *      issueRequestTypeProposalNameConnectionWhere: // value for 'issueRequestTypeProposalNameConnectionWhere'
 *      workSpaceWorkFlowStateAssignedUserConnectionWhere: // value for 'workSpaceWorkFlowStateAssignedUserConnectionWhere'
 *      nextStateStatesConnectionWhere2: // value for 'nextStateStatesConnectionWhere2'
 *      additionalSupportRequestTypeConnectionWhere2: // value for 'additionalSupportRequestTypeConnectionWhere2'
 *      defaultRootCauseConnectionWhere2: // value for 'defaultRootCauseConnectionWhere2'
 *   },
 * });
 */
export function useTaskDetailQuery(baseOptions?: Apollo.QueryHookOptions<Types.TaskDetailQuery, Types.TaskDetailQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TaskDetailQuery, Types.TaskDetailQueryVariables>(TaskDetailDocument, options);
      }
export function useTaskDetailLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TaskDetailQuery, Types.TaskDetailQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TaskDetailQuery, Types.TaskDetailQueryVariables>(TaskDetailDocument, options);
        }
export type TaskDetailQueryHookResult = ReturnType<typeof useTaskDetailQuery>;
export type TaskDetailLazyQueryHookResult = ReturnType<typeof useTaskDetailLazyQuery>;
export type TaskDetailQueryResult = Apollo.QueryResult<Types.TaskDetailQuery, Types.TaskDetailQueryVariables>;
export const UserMaterialUseDetailsDocument = gql`
    query UserMaterialUseDetails($where: UserMaterialUseDetailWhere, $parentOfUserConnectionWhere2: UserMaterialUseDetailParentOfUserConnectionWhere, $parentOfSpareConnectionWhere2: UserMaterialUseDetailParentOfSpareConnectionWhere, $parentOfResourceConnectionWhere2: UserMaterialUseDetailParentOfResourceConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useUserMaterialUseDetailsQuery__
 *
 * To run a query within a React component, call `useUserMaterialUseDetailsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserMaterialUseDetailsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserMaterialUseDetailsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUserConnectionWhere2: // value for 'parentOfUserConnectionWhere2'
 *      parentOfSpareConnectionWhere2: // value for 'parentOfSpareConnectionWhere2'
 *      parentOfResourceConnectionWhere2: // value for 'parentOfResourceConnectionWhere2'
 *   },
 * });
 */
export function useUserMaterialUseDetailsQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserMaterialUseDetailsQuery, Types.UserMaterialUseDetailsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserMaterialUseDetailsQuery, Types.UserMaterialUseDetailsQueryVariables>(UserMaterialUseDetailsDocument, options);
      }
export function useUserMaterialUseDetailsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserMaterialUseDetailsQuery, Types.UserMaterialUseDetailsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserMaterialUseDetailsQuery, Types.UserMaterialUseDetailsQueryVariables>(UserMaterialUseDetailsDocument, options);
        }
export type UserMaterialUseDetailsQueryHookResult = ReturnType<typeof useUserMaterialUseDetailsQuery>;
export type UserMaterialUseDetailsLazyQueryHookResult = ReturnType<typeof useUserMaterialUseDetailsLazyQuery>;
export type UserMaterialUseDetailsQueryResult = Apollo.QueryResult<Types.UserMaterialUseDetailsQuery, Types.UserMaterialUseDetailsQueryVariables>;
export const UserMaterialDeliverDetailsDocument = gql`
    query UserMaterialDeliverDetails($where: UserMaterialDeliverDetailWhere, $parentOfSpareConnectionWhere2: UserMaterialDeliverDetailParentOfSpareConnectionWhere, $materialRequestsDeliveredspareofWhere2: MaterialRequestTaskWhere, $requestedByConnectionWhere2: MaterialRequestTaskRequestedByConnectionWhere, $parentOfResourceConnectionWhere2: UserMaterialDeliverDetailParentOfResourceConnectionWhere, $requestedByConnectionWhere3: MaterialRequestTaskRequestedByConnectionWhere, $materialRequestsDeliveredResourcesOfWhere2: MaterialRequestTaskWhere) @api(name: generalWorkspace) {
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
          materialRequestsDeliveredResourcesOf(
            where: $materialRequestsDeliveredResourcesOfWhere2
          ) {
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

/**
 * __useUserMaterialDeliverDetailsQuery__
 *
 * To run a query within a React component, call `useUserMaterialDeliverDetailsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserMaterialDeliverDetailsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserMaterialDeliverDetailsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfSpareConnectionWhere2: // value for 'parentOfSpareConnectionWhere2'
 *      materialRequestsDeliveredspareofWhere2: // value for 'materialRequestsDeliveredspareofWhere2'
 *      requestedByConnectionWhere2: // value for 'requestedByConnectionWhere2'
 *      parentOfResourceConnectionWhere2: // value for 'parentOfResourceConnectionWhere2'
 *      requestedByConnectionWhere3: // value for 'requestedByConnectionWhere3'
 *      materialRequestsDeliveredResourcesOfWhere2: // value for 'materialRequestsDeliveredResourcesOfWhere2'
 *   },
 * });
 */
export function useUserMaterialDeliverDetailsQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserMaterialDeliverDetailsQuery, Types.UserMaterialDeliverDetailsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserMaterialDeliverDetailsQuery, Types.UserMaterialDeliverDetailsQueryVariables>(UserMaterialDeliverDetailsDocument, options);
      }
export function useUserMaterialDeliverDetailsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserMaterialDeliverDetailsQuery, Types.UserMaterialDeliverDetailsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserMaterialDeliverDetailsQuery, Types.UserMaterialDeliverDetailsQueryVariables>(UserMaterialDeliverDetailsDocument, options);
        }
export type UserMaterialDeliverDetailsQueryHookResult = ReturnType<typeof useUserMaterialDeliverDetailsQuery>;
export type UserMaterialDeliverDetailsLazyQueryHookResult = ReturnType<typeof useUserMaterialDeliverDetailsLazyQuery>;
export type UserMaterialDeliverDetailsQueryResult = Apollo.QueryResult<Types.UserMaterialDeliverDetailsQuery, Types.UserMaterialDeliverDetailsQueryVariables>;
export const MaterialRequestTasksDocument = gql`
    query MaterialRequestTasks($where: MaterialRequestTaskWhere, $requestedByConnectionWhere2: MaterialRequestTaskRequestedByConnectionWhere, $deliveredSparesConnectionWhere2: MaterialRequestTaskDeliveredSparesConnectionWhere, $spareAdderUsersForDeliverConnectionWhere2: SpareSpareAdderUsersForDeliverConnectionWhere, $deliveredMaterialsConnectionWhere2: UserVirtualWorkSpaceDeliveredMaterialsConnectionWhere, $deliveredResourcesOfConnectionWhere2: MaterialRequestTaskDeliveredResourcesOfConnectionWhere, $resourcesAdderUsersForDeliverConnectionWhere2: ResourceResourcesAdderUsersForDeliverConnectionWhere) @api(name: generalWorkspace) {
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
          spareAdderUsersForDeliverConnection(
            where: $spareAdderUsersForDeliverConnectionWhere2
          ) {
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
          resourcesAdderUsersForDeliverConnection(
            where: $resourcesAdderUsersForDeliverConnectionWhere2
          ) {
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

/**
 * __useMaterialRequestTasksQuery__
 *
 * To run a query within a React component, call `useMaterialRequestTasksQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaterialRequestTasksQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaterialRequestTasksQuery({
 *   variables: {
 *      where: // value for 'where'
 *      requestedByConnectionWhere2: // value for 'requestedByConnectionWhere2'
 *      deliveredSparesConnectionWhere2: // value for 'deliveredSparesConnectionWhere2'
 *      spareAdderUsersForDeliverConnectionWhere2: // value for 'spareAdderUsersForDeliverConnectionWhere2'
 *      deliveredMaterialsConnectionWhere2: // value for 'deliveredMaterialsConnectionWhere2'
 *      deliveredResourcesOfConnectionWhere2: // value for 'deliveredResourcesOfConnectionWhere2'
 *      resourcesAdderUsersForDeliverConnectionWhere2: // value for 'resourcesAdderUsersForDeliverConnectionWhere2'
 *   },
 * });
 */
export function useMaterialRequestTasksQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaterialRequestTasksQuery, Types.MaterialRequestTasksQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaterialRequestTasksQuery, Types.MaterialRequestTasksQueryVariables>(MaterialRequestTasksDocument, options);
      }
export function useMaterialRequestTasksLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaterialRequestTasksQuery, Types.MaterialRequestTasksQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaterialRequestTasksQuery, Types.MaterialRequestTasksQueryVariables>(MaterialRequestTasksDocument, options);
        }
export type MaterialRequestTasksQueryHookResult = ReturnType<typeof useMaterialRequestTasksQuery>;
export type MaterialRequestTasksLazyQueryHookResult = ReturnType<typeof useMaterialRequestTasksLazyQuery>;
export type MaterialRequestTasksQueryResult = Apollo.QueryResult<Types.MaterialRequestTasksQuery, Types.MaterialRequestTasksQueryVariables>;
export const GetWorkorderGroupsByStateDocument = gql`
    query getWorkorderGroupsByState($where: WorkSpaceWorkFlowStateWhere, $willAssignToUserGroupsConnectionWhere2: WorkSpaceWorkFlowStateWillAssignToUserGroupsConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useGetWorkorderGroupsByStateQuery__
 *
 * To run a query within a React component, call `useGetWorkorderGroupsByStateQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetWorkorderGroupsByStateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetWorkorderGroupsByStateQuery({
 *   variables: {
 *      where: // value for 'where'
 *      willAssignToUserGroupsConnectionWhere2: // value for 'willAssignToUserGroupsConnectionWhere2'
 *   },
 * });
 */
export function useGetWorkorderGroupsByStateQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetWorkorderGroupsByStateQuery, Types.GetWorkorderGroupsByStateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetWorkorderGroupsByStateQuery, Types.GetWorkorderGroupsByStateQueryVariables>(GetWorkorderGroupsByStateDocument, options);
      }
export function useGetWorkorderGroupsByStateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetWorkorderGroupsByStateQuery, Types.GetWorkorderGroupsByStateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetWorkorderGroupsByStateQuery, Types.GetWorkorderGroupsByStateQueryVariables>(GetWorkorderGroupsByStateDocument, options);
        }
export type GetWorkorderGroupsByStateQueryHookResult = ReturnType<typeof useGetWorkorderGroupsByStateQuery>;
export type GetWorkorderGroupsByStateLazyQueryHookResult = ReturnType<typeof useGetWorkorderGroupsByStateLazyQuery>;
export type GetWorkorderGroupsByStateQueryResult = Apollo.QueryResult<Types.GetWorkorderGroupsByStateQuery, Types.GetWorkorderGroupsByStateQueryVariables>;
export const TaskAndCurrentStateDocument = gql`
    query TaskAndCurrentState($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useTaskAndCurrentStateQuery__
 *
 * To run a query within a React component, call `useTaskAndCurrentStateQuery` and pass it any options that fit your needs.
 * When your component renders, `useTaskAndCurrentStateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTaskAndCurrentStateQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *   },
 * });
 */
export function useTaskAndCurrentStateQuery(baseOptions?: Apollo.QueryHookOptions<Types.TaskAndCurrentStateQuery, Types.TaskAndCurrentStateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TaskAndCurrentStateQuery, Types.TaskAndCurrentStateQueryVariables>(TaskAndCurrentStateDocument, options);
      }
export function useTaskAndCurrentStateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TaskAndCurrentStateQuery, Types.TaskAndCurrentStateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TaskAndCurrentStateQuery, Types.TaskAndCurrentStateQueryVariables>(TaskAndCurrentStateDocument, options);
        }
export type TaskAndCurrentStateQueryHookResult = ReturnType<typeof useTaskAndCurrentStateQuery>;
export type TaskAndCurrentStateLazyQueryHookResult = ReturnType<typeof useTaskAndCurrentStateLazyQuery>;
export type TaskAndCurrentStateQueryResult = Apollo.QueryResult<Types.TaskAndCurrentStateQuery, Types.TaskAndCurrentStateQueryVariables>;
export const GetTaskCurrentStateDocument = gql`
    query GetTaskCurrentState($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useGetTaskCurrentStateQuery__
 *
 * To run a query within a React component, call `useGetTaskCurrentStateQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTaskCurrentStateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTaskCurrentStateQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *   },
 * });
 */
export function useGetTaskCurrentStateQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetTaskCurrentStateQuery, Types.GetTaskCurrentStateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetTaskCurrentStateQuery, Types.GetTaskCurrentStateQueryVariables>(GetTaskCurrentStateDocument, options);
      }
export function useGetTaskCurrentStateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetTaskCurrentStateQuery, Types.GetTaskCurrentStateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetTaskCurrentStateQuery, Types.GetTaskCurrentStateQueryVariables>(GetTaskCurrentStateDocument, options);
        }
export type GetTaskCurrentStateQueryHookResult = ReturnType<typeof useGetTaskCurrentStateQuery>;
export type GetTaskCurrentStateLazyQueryHookResult = ReturnType<typeof useGetTaskCurrentStateLazyQuery>;
export type GetTaskCurrentStateQueryResult = Apollo.QueryResult<Types.GetTaskCurrentStateQuery, Types.GetTaskCurrentStateQueryVariables>;