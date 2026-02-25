import gql from "graphql-tag";
export const GET_MAINTENANCE_ACTIVE_PLANS = gql`
 query parentOfWorkingStates(
  $where: WorkSpaceMainWhere
  $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere
  $checkListValueAggregateWhere2: CheckListValueWhere
  $maintenanceCurrentStateConnectionWhere2: WorkSpaceWorkFlowStateMaintenanceCurrentStateConnectionWhere
)@api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpaces {
      workflows {
        parentOfWorkFlows {
          taskType(where: $workflowTaskTypeTaskTypesWhere2) {
            workFlowsWorkflowTaskType {
              parentOfWorkingStates {
                parentOfStates {
                  maintenanceCurrentStateConnection (where :$maintenanceCurrentStateConnectionWhere2 ) {
                    edges {
                      isDeleted
                      node {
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
