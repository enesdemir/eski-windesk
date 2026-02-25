import gql from "graphql-tag";

export const GET_DMN_WORKFLOW = gql`
  query getDmnWorkflow(
    $where: WorkSpaceMainWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
    $parentOfWorkFlowsWhere2: WorkSpaceWorkFlowWhere
    $woCategoriesWhere2: WoCategoryWhere
    $prioritiesWhere2: PriorityWhere
    $taskTypesWhere2: TaskTypeWhere
    $componentsWhere2: ComponentsWhere
    $requestTypesWhere2: IssueRequestTypeWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        id
        key
        name
        workflows {
          parentOfWorkFlows(where: $parentOfWorkFlowsWhere2) {
            id
            name
            key
          }
        }
      }
    }
    woCategories(where: $woCategoriesWhere2) {
      name
      id
      key
    }
    priorities(where: $prioritiesWhere2) {
      name
      key
      code
    }
    taskTypes(where: $taskTypesWhere2) {
      name
      key
      code
    }
    components(where: $componentsWhere2) {
      key
      name
      id
    }

    issueRequestTypes(where: $requestTypesWhere2) {
      id
      code
      key
      name
    }
  }
`;

export const GET_DMN_V2 = gql`
  query DecisionModelNotationMains($where: DecisionModelNotationWhere) @api(name: generalWorkspace) {
    decisionModelNotations(where: $where) {
      dmnId
      dmnValue
    }
  }
`;

export const GET_DMN_SLA = gql`
  query getDmnSla(
    $requestTypesWhere2: RequestTypeWhere
    $prioritiesWhere2: PriorityWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
    $workSpaceMainsWhere2: WorkSpaceMainWhere
    $slaMainsWhere2: SlaMainWhere
    $additionalSupportRequestTypeWhere2: AdditionalSupportRequestTypeWhere
    $slaWhere: SlaWhere
    $taskTypeWhere2: TaskTypeWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $workSpaceMainsWhere2) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        name
        workflows {
          parentOfWorkFlows {
            id
            name
            taskType(where: $taskTypeWhere2) {
            code
          }
          }
        

        }
      }
    }
    requestTypes(where: $requestTypesWhere2) {
      code
      name
      id
    }
    priorities(where: $prioritiesWhere2) {
      code
      id
      name
    }
    slaMains(where: $slaMainsWhere2) {
      realm
      parentOfSlas(where: $slaWhere) {
        id
        name
      }
    }
    additionalSupportRequestTypes(where: $additionalSupportRequestTypeWhere2) {
      code
      name
      id
    }
  }
`;

export const GET_DMN_WORKSPACE = gql`
  query getDmnWorkspace(
    $where: WoCategoryWhere
    $requestTypesWhere2: RequestTypeWhere
    $workSpaceMainsWhere2: WorkSpaceMainWhere
    $taskTypesWhere2: TaskTypeWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
  ) @api(name: generalWorkspace) {
    taskTypes(where: $taskTypesWhere2) {
      code
      id
      name
    }

    woCategories(where: $where) {
      code
      id
      name
    }
    requestTypes(where: $requestTypesWhere2) {
      code
      id
      name
    }
    workSpaceMains(where: $workSpaceMainsWhere2) {
      realm
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        id
        name
      }
    }
  }
`;

export const GET_DMN_SLA_ALL = gql`
  query getdmnSlaAll(
    $where: WorkSpaceWorkFlowWhere
    $requestTypesWhere2: RequestTypeWhere
    $prioritiesWhere2: PriorityWhere
    $slaMainsWhere2: SlaMainWhere
    $additionalSupportRequestTypesWhere2: AdditionalSupportRequestTypeWhere
    $parentOfSlasWhere2: SlaWhere
    $woCategoriesWhere2: WoCategoryWhere,
    $issueRequestTypesWhere2: IssueRequestTypeWhere
  ) @api(name: generalWorkspace) {
    workSpaceWorkFlows(where: $where) {
      id
      name
    }
    requestTypes(where: $requestTypesWhere2) {
      code
      name
      id
    }
    priorities(where: $prioritiesWhere2) {
      code
      id
      name
    }
    slaMains(where: $slaMainsWhere2) {
      realm
      parentOfSlas(where: $parentOfSlasWhere2) {
        id
        name
      }
    }
    additionalSupportRequestTypes(where: $additionalSupportRequestTypesWhere2) {
      code
      id
      name
    }
    woCategories(where: $woCategoriesWhere2) {
      code
      id
      name
    },
    issueRequestTypes(where: $issueRequestTypesWhere2) {
    id
    code
    name
  }
  }
`;

export const GET_DMN_WORKFLOW_ALL = gql`
  query getDmnWorkflowAll(
    $woCategoriesWhere2: WoCategoryWhere
    $prioritiesWhere2: PriorityWhere
    $taskTypesWhere2: TaskTypeWhere
    $componentsWhere2: ComponentsWhere
    $requestTypesWhere2: RequestTypeWhere
    $where: WorkSpaceMainWhere
    $workSpaceWorkFlowsWhere2: WorkSpaceWorkFlowWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
  ) @api(name: generalWorkspace) {
    workSpaceWorkFlows(where: $workSpaceWorkFlowsWhere2) {
      id
      name
    }
    woCategories(where: $woCategoriesWhere2) {
      name
      id
      key
      code
    }
    priorities(where: $prioritiesWhere2) {
      name
      key
      code
    }
    taskTypes(where: $taskTypesWhere2) {
      name
      key
      code
    }
    components(where: $componentsWhere2) {
      key
      name
      id
    }

    requestTypes(where: $requestTypesWhere2) {
      id
      code
      key
      name
    }
    workSpaceMains(where: $where) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        id
        name
      }
    }
  }
`;

export const GET_DMN_WORKSPACE_ALL = gql`
  query getDmnWorkspaceAll(
    $where: WoCategoryWhere
    $requestTypesWhere2: RequestTypeWhere
    $workSpaceMainsWhere2: WorkSpaceMainWhere
    $taskTypesWhere2: TaskTypeWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $workSpaceMainsWhere2) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        id
        name
      }
    }

    woCategories(where: $where) {
      code
      id
      name
    }
    requestTypes(where: $requestTypesWhere2) {
      code
      id
      name
    }

    taskTypes(where: $taskTypesWhere2) {
      id
      code
      name
    }
  }



`;


export const GET_DMN_GROUP= gql`
query getdmnGroup( $parentOfWorkSpacesWhere2: WorkSpaceWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $parentOfStatesWhere2: WorkSpaceWorkFlowStateWhere, $where: WorkSpaceWorkFlowStateWillAssignToUserGroupsConnectionWhere,$taskTypeWhere2: TaskTypeWhere,$parentOfWorkFlowsWhere2: WorkSpaceWorkFlowWhere) @api(name: generalWorkspace) {
 workSpaceMains(where: $workSpaceMainsWhere2) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
  
      workflows {
        parentOfWorkFlows(where: $parentOfWorkFlowsWhere2) {
          id
          name
          parentOfWorkingStates {
            parentOfStates(where: $parentOfStatesWhere2) {
              id
              name
               willAssignToUserGroupsConnection(where: $where){
                  edges {
                    node {
                      id
                      name
                    }
                  }
                }
            }
          }
          taskType(where: $taskTypeWhere2) {
            code
          }
        }
      }
    }
  }
}
`;


export const GET_DMN_GROUP_ALL = gql `
query getdmnGroupAll( $where: WoCategoryWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere, $parentOfWorkSpacesWhere2: WorkSpaceWhere, $issueRequestTypesWhere2: IssueRequestTypeWhere,$additionalSupportRequestTypesWhere2: AdditionalSupportRequestTypeWhere,$workSpaceWorkFlowStatesWhere2: WorkSpaceWorkFlowStateWhere) @api(name: generalWorkspace){
 

 woCategories(where: $where) {
   code
   id
   name
 }

 workSpaceMains(where: $workSpaceMainsWhere2) {
   id
   parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
     workflows {
       parentOfWorkFlows {
         name
         id
       }
     }
     usingWorkspaceAsUserGroupUserGroups {
       name
       id
     }
   }
 }

 issueRequestTypes(where: $issueRequestTypesWhere2) {
    id
    code
    name
  }

  additionalSupportRequestTypes(where: $additionalSupportRequestTypesWhere2) {
    id
    code
    name
  }

  workSpaceWorkFlowStates(where: $workSpaceWorkFlowStatesWhere2) {
    id
    name
  }
}
`



export const GET_DMN_WORKFLOWS_OF_WORKSPACE = gql`
query getWorkflowsOfWorkspace( $parentOfWorkSpacesWhere2: WorkSpaceWhere, $workSpaceMainsWhere2: WorkSpaceMainWhere) @api(name: generalWorkspace) {
 workSpaceMains(where: $workSpaceMainsWhere2) {
    parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
      workflows {
        parentOfWorkFlows {
          id
          name
        }
      }
    }
  }
}
`