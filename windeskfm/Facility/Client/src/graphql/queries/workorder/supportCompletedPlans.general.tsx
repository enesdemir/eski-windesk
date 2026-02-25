import gql from "graphql-tag";

export const GET_SUPPORT_COMPLETED_PLANS = gql`
 query SupportWorkSpaces(
  $where: WorkSpaceMainWhere
  $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere
  $parentOfDoneStatesWhere2: WorkSpaceWorkFlowDoneStatesWhere
  $checkListValueAggregateWhere2: CheckListValueWhere
) @api(name: generalWorkspace) {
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
                        willBeAppliedToFacilityStructures{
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
