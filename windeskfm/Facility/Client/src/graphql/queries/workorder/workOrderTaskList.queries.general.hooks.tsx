import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MyTasksListDocument = gql`
    query MyTasksList($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $statesNextStateConnectionWhere2: WorkSpaceWorkFlowStateStatesNextStateConnectionWhere, $createdByConnectionWhere2: TaskGeneralCreatedByConnectionWhere, $priorityConnectionWhere2: TaskGeneralPriorityConnectionWhere, $requestTypeConnectionWhere2: TaskGeneralRequestTypeConnectionWhere, $requestedByConnectionWhere2: TaskGeneralRequestedByConnectionWhere, $requestedComponentsConnectionWhere2: TaskGeneralRequestedComponentsConnectionWhere, $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere, $woCategoryConnectionWhere2: TaskGeneralWoCategoryConnectionWhere, $workSpaceDependedOnConnectionWhere2: TaskGeneralWorkSpaceDependedOnConnectionWhere, $options: TaskGeneralOptions, $taskGeneralsConnectionWhere2: TaskGeneralWhere, $taskTypeWhere2: TaskTypeWhere, $parentWorkSpaceWhere2: WorkSpaceWhere, $subSlaOutConnectionWhere3: TaskGeneralSubSlaOutConnectionWhere, $subSlaWhere2: SubSlaWhere, $originatedByWhere2: TaskGeneralWhere, $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useMyTasksListQuery__
 *
 * To run a query within a React component, call `useMyTasksListQuery` and pass it any options that fit your needs.
 * When your component renders, `useMyTasksListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMyTasksListQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *      statesNextStateConnectionWhere2: // value for 'statesNextStateConnectionWhere2'
 *      createdByConnectionWhere2: // value for 'createdByConnectionWhere2'
 *      priorityConnectionWhere2: // value for 'priorityConnectionWhere2'
 *      requestTypeConnectionWhere2: // value for 'requestTypeConnectionWhere2'
 *      requestedByConnectionWhere2: // value for 'requestedByConnectionWhere2'
 *      requestedComponentsConnectionWhere2: // value for 'requestedComponentsConnectionWhere2'
 *      requestedSpacesConnectionWhere2: // value for 'requestedSpacesConnectionWhere2'
 *      woCategoryConnectionWhere2: // value for 'woCategoryConnectionWhere2'
 *      workSpaceDependedOnConnectionWhere2: // value for 'workSpaceDependedOnConnectionWhere2'
 *      options: // value for 'options'
 *      taskGeneralsConnectionWhere2: // value for 'taskGeneralsConnectionWhere2'
 *      taskTypeWhere2: // value for 'taskTypeWhere2'
 *      parentWorkSpaceWhere2: // value for 'parentWorkSpaceWhere2'
 *      subSlaOutConnectionWhere3: // value for 'subSlaOutConnectionWhere3'
 *      subSlaWhere2: // value for 'subSlaWhere2'
 *      originatedByWhere2: // value for 'originatedByWhere2'
 *      issueRequestTypeConnectionWhere2: // value for 'issueRequestTypeConnectionWhere2'
 *   },
 * });
 */
export function useMyTasksListQuery(baseOptions?: Apollo.QueryHookOptions<Types.MyTasksListQuery, Types.MyTasksListQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MyTasksListQuery, Types.MyTasksListQueryVariables>(MyTasksListDocument, options);
      }
export function useMyTasksListLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MyTasksListQuery, Types.MyTasksListQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MyTasksListQuery, Types.MyTasksListQueryVariables>(MyTasksListDocument, options);
        }
export type MyTasksListQueryHookResult = ReturnType<typeof useMyTasksListQuery>;
export type MyTasksListLazyQueryHookResult = ReturnType<typeof useMyTasksListLazyQuery>;
export type MyTasksListQueryResult = Apollo.QueryResult<Types.MyTasksListQuery, Types.MyTasksListQueryVariables>;
export const OurTasksListDocument = gql`
    query OurTasksList($where: TaskGeneralWhere, $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $createdByConnectionWhere2: TaskGeneralCreatedByConnectionWhere, $priorityConnectionWhere2: TaskGeneralPriorityConnectionWhere, $requestTypeConnectionWhere2: TaskGeneralRequestTypeConnectionWhere, $requestedByConnectionWhere2: TaskGeneralRequestedByConnectionWhere, $requestedComponentsConnectionWhere2: TaskGeneralRequestedComponentsConnectionWhere, $requestedSpacesConnectionWhere2: TaskGeneralRequestedSpacesConnectionWhere, $woCategoryConnectionWhere2: TaskGeneralWoCategoryConnectionWhere, $workSpaceDependedOnConnectionWhere2: TaskGeneralWorkSpaceDependedOnConnectionWhere, $options: TaskGeneralOptions, $taskGeneralsConnectionWhere2: TaskGeneralWhere, $taskTypeWhere2: TaskTypeWhere, $parentWorkSpaceWhere2: WorkSpaceWhere, $subSlaOutConnectionWhere3: TaskGeneralSubSlaOutConnectionWhere, $notesConnectionWhere2: TaskGeneralNotesConnectionWhere, $documentsConnectionWhere2: TaskGeneralDocumentsConnectionWhere, $subSlaWhere2: SubSlaWhere, $originatedByWhere2: TaskGeneralWhere, $issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere, $additionalSupportRequestTypeConnectionWhere2: TaskGeneralAdditionalSupportRequestTypeConnectionWhere, $sort: [TaskGeneralWorkSpaceCurrrentStateConnectionSort!], $originatedByInConnectionWhere2: TaskGeneralOriginatedByInConnectionWhere, $slaConnectionWhere2: TaskGeneralSlaConnectionWhere, $rootCauseConnectionWhere2: TaskGeneralRootCauseConnectionWhere, $callConnectionWhere2: TaskGeneralCallConnectionWhere, $importanceLevelConnectionWhere2: SlaImportanceLevelConnectionWhere, $originatedByConnectionWhere2: TaskGeneralOriginatedByConnectionWhere, $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere, $subSlaExtendedTimeConnectionWhere3: TaskGeneralSubSlaExtendedTimeConnectionWhere, $subSlaConnectionWhere3: SubSlaExtendedTimeSubSlaConnectionWhere, $parentOfSlaConnectionWhere2: SubSlaParentOfSlaConnectionWhere, $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere, $nextStateStatesConnectionWhere2: WorkSpaceWorkFlowStateNextStateStatesConnectionWhere) @api(name: generalWorkspace) {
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
    workSpaceCurrrentStateConnection(
      where: $workSpaceCurrrentStateConnectionWhere2
      sort: $sort
    ) {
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
    additionalSupportRequestTypeConnection(
      where: $additionalSupportRequestTypeConnectionWhere2
    ) {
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

/**
 * __useOurTasksListQuery__
 *
 * To run a query within a React component, call `useOurTasksListQuery` and pass it any options that fit your needs.
 * When your component renders, `useOurTasksListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useOurTasksListQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceCurrrentStateConnectionWhere2: // value for 'workSpaceCurrrentStateConnectionWhere2'
 *      createdByConnectionWhere2: // value for 'createdByConnectionWhere2'
 *      priorityConnectionWhere2: // value for 'priorityConnectionWhere2'
 *      requestTypeConnectionWhere2: // value for 'requestTypeConnectionWhere2'
 *      requestedByConnectionWhere2: // value for 'requestedByConnectionWhere2'
 *      requestedComponentsConnectionWhere2: // value for 'requestedComponentsConnectionWhere2'
 *      requestedSpacesConnectionWhere2: // value for 'requestedSpacesConnectionWhere2'
 *      woCategoryConnectionWhere2: // value for 'woCategoryConnectionWhere2'
 *      workSpaceDependedOnConnectionWhere2: // value for 'workSpaceDependedOnConnectionWhere2'
 *      options: // value for 'options'
 *      taskGeneralsConnectionWhere2: // value for 'taskGeneralsConnectionWhere2'
 *      taskTypeWhere2: // value for 'taskTypeWhere2'
 *      parentWorkSpaceWhere2: // value for 'parentWorkSpaceWhere2'
 *      subSlaOutConnectionWhere3: // value for 'subSlaOutConnectionWhere3'
 *      notesConnectionWhere2: // value for 'notesConnectionWhere2'
 *      documentsConnectionWhere2: // value for 'documentsConnectionWhere2'
 *      subSlaWhere2: // value for 'subSlaWhere2'
 *      originatedByWhere2: // value for 'originatedByWhere2'
 *      issueRequestTypeConnectionWhere2: // value for 'issueRequestTypeConnectionWhere2'
 *      additionalSupportRequestTypeConnectionWhere2: // value for 'additionalSupportRequestTypeConnectionWhere2'
 *      sort: // value for 'sort'
 *      originatedByInConnectionWhere2: // value for 'originatedByInConnectionWhere2'
 *      slaConnectionWhere2: // value for 'slaConnectionWhere2'
 *      rootCauseConnectionWhere2: // value for 'rootCauseConnectionWhere2'
 *      callConnectionWhere2: // value for 'callConnectionWhere2'
 *      importanceLevelConnectionWhere2: // value for 'importanceLevelConnectionWhere2'
 *      originatedByConnectionWhere2: // value for 'originatedByConnectionWhere2'
 *      subSlaConnectionWhere2: // value for 'subSlaConnectionWhere2'
 *      subSlaExtendedTimeConnectionWhere3: // value for 'subSlaExtendedTimeConnectionWhere3'
 *      subSlaConnectionWhere3: // value for 'subSlaConnectionWhere3'
 *      parentOfSlaConnectionWhere2: // value for 'parentOfSlaConnectionWhere2'
 *      blockStatesConnectionWhere2: // value for 'blockStatesConnectionWhere2'
 *      nextStateStatesConnectionWhere2: // value for 'nextStateStatesConnectionWhere2'
 *   },
 * });
 */
export function useOurTasksListQuery(baseOptions?: Apollo.QueryHookOptions<Types.OurTasksListQuery, Types.OurTasksListQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.OurTasksListQuery, Types.OurTasksListQueryVariables>(OurTasksListDocument, options);
      }
export function useOurTasksListLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.OurTasksListQuery, Types.OurTasksListQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.OurTasksListQuery, Types.OurTasksListQueryVariables>(OurTasksListDocument, options);
        }
export type OurTasksListQueryHookResult = ReturnType<typeof useOurTasksListQuery>;
export type OurTasksListLazyQueryHookResult = ReturnType<typeof useOurTasksListLazyQuery>;
export type OurTasksListQueryResult = Apollo.QueryResult<Types.OurTasksListQuery, Types.OurTasksListQueryVariables>;
export const WillBeAppliedToFacilityStructuresDocument = gql`
    query WillBeAppliedToFacilityStructures($where: FacilityStructuresWhere, $facilityStructuresConnectionWhere2: FacilityStructuresWhere) @api(name: generalWorkspace) {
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

/**
 * __useWillBeAppliedToFacilityStructuresQuery__
 *
 * To run a query within a React component, call `useWillBeAppliedToFacilityStructuresQuery` and pass it any options that fit your needs.
 * When your component renders, `useWillBeAppliedToFacilityStructuresQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWillBeAppliedToFacilityStructuresQuery({
 *   variables: {
 *      where: // value for 'where'
 *      facilityStructuresConnectionWhere2: // value for 'facilityStructuresConnectionWhere2'
 *   },
 * });
 */
export function useWillBeAppliedToFacilityStructuresQuery(baseOptions?: Apollo.QueryHookOptions<Types.WillBeAppliedToFacilityStructuresQuery, Types.WillBeAppliedToFacilityStructuresQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WillBeAppliedToFacilityStructuresQuery, Types.WillBeAppliedToFacilityStructuresQueryVariables>(WillBeAppliedToFacilityStructuresDocument, options);
      }
export function useWillBeAppliedToFacilityStructuresLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WillBeAppliedToFacilityStructuresQuery, Types.WillBeAppliedToFacilityStructuresQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WillBeAppliedToFacilityStructuresQuery, Types.WillBeAppliedToFacilityStructuresQueryVariables>(WillBeAppliedToFacilityStructuresDocument, options);
        }
export type WillBeAppliedToFacilityStructuresQueryHookResult = ReturnType<typeof useWillBeAppliedToFacilityStructuresQuery>;
export type WillBeAppliedToFacilityStructuresLazyQueryHookResult = ReturnType<typeof useWillBeAppliedToFacilityStructuresLazyQuery>;
export type WillBeAppliedToFacilityStructuresQueryResult = Apollo.QueryResult<Types.WillBeAppliedToFacilityStructuresQuery, Types.WillBeAppliedToFacilityStructuresQueryVariables>;
export const WorkSpaceWorkFlowStatesConnectionDocument = gql`
    query WorkSpaceWorkFlowStatesConnection($where: WorkSpaceWorkFlowStateWhere, $assignedUserConnectionWhere2: WorkSpaceWorkFlowStateAssignedUserConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useWorkSpaceWorkFlowStatesConnectionQuery__
 *
 * To run a query within a React component, call `useWorkSpaceWorkFlowStatesConnectionQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceWorkFlowStatesConnectionQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceWorkFlowStatesConnectionQuery({
 *   variables: {
 *      where: // value for 'where'
 *      assignedUserConnectionWhere2: // value for 'assignedUserConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpaceWorkFlowStatesConnectionQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceWorkFlowStatesConnectionQuery, Types.WorkSpaceWorkFlowStatesConnectionQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceWorkFlowStatesConnectionQuery, Types.WorkSpaceWorkFlowStatesConnectionQueryVariables>(WorkSpaceWorkFlowStatesConnectionDocument, options);
      }
export function useWorkSpaceWorkFlowStatesConnectionLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceWorkFlowStatesConnectionQuery, Types.WorkSpaceWorkFlowStatesConnectionQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceWorkFlowStatesConnectionQuery, Types.WorkSpaceWorkFlowStatesConnectionQueryVariables>(WorkSpaceWorkFlowStatesConnectionDocument, options);
        }
export type WorkSpaceWorkFlowStatesConnectionQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowStatesConnectionQuery>;
export type WorkSpaceWorkFlowStatesConnectionLazyQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowStatesConnectionLazyQuery>;
export type WorkSpaceWorkFlowStatesConnectionQueryResult = Apollo.QueryResult<Types.WorkSpaceWorkFlowStatesConnectionQuery, Types.WorkSpaceWorkFlowStatesConnectionQueryVariables>;