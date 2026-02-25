import gql from "graphql-tag";

export const GET_MAINTENANCE_COMPLETED_PLANS = gql`
  query WorkSpaces(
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
                    maintenanceCurrentState {
                      id
                      taskCode
                      taskNo
                      key
                      labels
                      createdAt
                      CheckListValueAggregate(where: $checkListValueAggregateWhere2) {
                          count
                        }
                        WorkSpaceMaintenanceMain {
                          previewScheduler {
                            CheckList {
                              name
                            }
                          }
                          maintenanceMains {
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
