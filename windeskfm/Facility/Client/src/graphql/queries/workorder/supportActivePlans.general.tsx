import gql from "graphql-tag";

export const GET_SUPPORT_ACTIVE_PLANS = gql`
  query supportParentOfWorkingStates(
    $where: WorkSpaceMainWhere
    $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere
    $checkListValueAggregateWhere2: CheckListValueWhere
    $supportCurrentStateConnectionWhere2: WorkSpaceWorkFlowStateSupportCurrentStateConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      parentOfWorkSpaces {
        workflows {
          parentOfWorkFlows {
            taskType(where: $workflowTaskTypeTaskTypesWhere2) {
              workFlowsWorkflowTaskType {
                parentOfWorkingStates {
                  parentOfStates {
                    supportCurrentStateConnection(where: $supportCurrentStateConnectionWhere2) {
                      edges {
                        isDeleted
                        node {
                          CheckListValueAggregate(where: $checkListValueAggregateWhere2) {
                            count
                          }
                            WorkSpaceSupportMain {
                              previewScheduler {
                                CheckList {
                                  name
                                }
                              }
                              supportMains {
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
                                responsibleUser {
                                    userOriginal
                                    nameOriginal
                                    key
                                    referenceId
                                    __typename
                                  }
                              }
                          }
                          id
                          key
                          createdAt
                          taskCode
                          taskNo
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

export const GET_USERS = gql`
  query UserMains($where: UserMainWhere, $childsConnectionWhere2: UserMainChildsConnectionWhere) @api(name: generalWorkspace) {
  userMains(where: $where) {
    childsConnection(where: $childsConnectionWhere2) {
      edges {
        node {
          id
          key
          referenceId
          nameOriginal
        }
      }
    }
  }
}
`;
