import gql from "graphql-tag";

export const GET_WORKFLOW_TEMPLATES = gql`
  query Query(
    $where: WorkSpaceMainWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
    $workflowTaskTypeTaskTypesWhere2: TaskTypeWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        workflows {
          parentOfWorkFlows {
            code
            referenceId 
            taskType(where: $workflowTaskTypeTaskTypesWhere2) {
              name
              code
            }
          }
        }
      }
    }
  }
`;

export const GET_WORKFLOW_IN_ROOT = gql`
query WorkFlowsInRoot($where: WorkFlowMainWhere, 
$parentOfWorkFlowsConnectionWhere2: WorkFlowMainParentOfWorkFlowsConnectionWhere) 
   @api(name: generalWorkspace)
{
  workFlowMains(where: $where) {
    parentOfWorkFlowsConnection(where: $parentOfWorkFlowsConnectionWhere2) {
      edges {
        node {
          name
          code
          referenceId
          id
        }
      }
    }
  }
}
`;

export const GET_TASK_TYPES_BY_WORKSPACE_ID = gql`
  query TaskTypes(
    $where: WorkSpaceMainWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
    $taskTypesConnectionWhere2: WorkSpaceTaskTypesConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        taskTypesConnection(where: $taskTypesConnectionWhere2) {
          edges {
            node {
              code
              name
            }
          }
        }
      }
    }
  }
`;

export const GET_WORKFLOW_BY_WORKSPACE_ID = gql`
  query WorkSpaceMains(
    $where: WorkSpaceMainWhere
    $parentOfWorkSpacesWhere2: WorkSpaceWhere
    $parentOfWorkFlowsWhere2: WorkSpaceWorkFlowWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      parentOfWorkSpaces(where: $parentOfWorkSpacesWhere2) {
        workflows {
          parentOfWorkFlows(where: $parentOfWorkFlowsWhere2) {
            id
            name
          }
        }
      }
    }
  }
`;

export const GET_STATES_BY_WORKFLOW_ID = gql`
  query WorkSpaceWorkFlows(
    $where: WorkSpaceWorkFlowWhere
    $parentOfStatesWhere2: WorkSpaceWorkFlowStateWhere
    $parentOfStatesWhere3: WorkSpaceWorkFlowStateWhere
    $parentOfStatesWhere4: WorkSpaceWorkFlowStateWhere
    $parentOfStatesWhere5: WorkSpaceWorkFlowStateWhere
  ) @api(name: generalWorkspace) {
    workSpaceWorkFlows(where: $where) {
      parentOfWorkingStates {
        name
        parentOfStates(where: $parentOfStatesWhere2) {
          id
          name
        }
      }
      parentOfDoneStates {
        name
        parentOfStates(where: $parentOfStatesWhere3) {
          id
          name
        }
      }
      parentOfCancelledStates {
        name
        parentOfStates(where: $parentOfStatesWhere5) {
          id
          name
        }
      }
      parentOfDeferredStates {
        name
        parentOfStates(where: $parentOfStatesWhere4) {
          id
          name
        }
      }
    }
  }
`;

export const GET_DEFAULT_WORKSPACE_WORKFLOW_STATES = gql`
  query DefaultWorkspaceWorkflowStates(
    $where: WorkSpaceWhere
    $workflowsConnectionWhere2: WorkSpaceWorkflowsConnectionWhere
    $parentOfWorkFlowsConnectionWhere2: WorkSpaceWorkFlowMainParentOfWorkFlowsConnectionWhere
    $parentOfWorkingStatesConnectionWhere2: WorkSpaceWorkFlowParentOfWorkingStatesConnectionWhere
    $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowWorkingStatesParentOfStatesConnectionWhere
    $parentOfDoneStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDoneStatesConnectionWhere
    $parentOfStatesConnectionWhere3: WorkSpaceWorkFlowDoneStatesParentOfStatesConnectionWhere
    $parentOfDeferredStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDeferredStatesConnectionWhere
    $parentOfStatesConnectionWhere4: WorkSpaceWorkFlowDeferredStatesParentOfStatesConnectionWhere
    $parentOfCancelledStatesConnectionWhere2: WorkSpaceWorkFlowParentOfCancelledStatesConnectionWhere
    $parentOfStatesConnectionWhere5: WorkSpaceWorkFlowCancelledStatesParentOfStatesConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      name
      workflowsConnection(where: $workflowsConnectionWhere2) {
        edges {
          node {
            id
            name
            parentOfWorkFlowsConnection(where: $parentOfWorkFlowsConnectionWhere2) {
              edges {
                node {
                  id
                  name
                  parentOfWorkingStatesConnection(where: $parentOfWorkingStatesConnectionWhere2) {
                    edges {
                      node {
                        key
                        name
                        parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
                          edges {
                            node {
                              id
                              key
                              name
                              referenceId
                            }
                          }
                        }
                      }
                    }
                  }
                  parentOfDoneStatesConnection(where: $parentOfDoneStatesConnectionWhere2) {
                    edges {
                      node {
                        key
                        name
                        parentOfStatesConnection(where: $parentOfStatesConnectionWhere3) {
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
                  }
                  parentOfDeferredStatesConnection(where: $parentOfDeferredStatesConnectionWhere2) {
                    edges {
                      node {
                        key
                        name
                        parentOfStatesConnection(where: $parentOfStatesConnectionWhere4) {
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
                  }
                  parentOfCancelledStatesConnection(where: $parentOfCancelledStatesConnectionWhere2) {
                    edges {
                      node {
                        key
                        name
                        parentOfStatesConnection(where: $parentOfStatesConnectionWhere5) {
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

export const GET_ALL_WORKFLOW_STATES = gql`
  query AllWorkFlowStates($where: WorkSpaceWorkFlowStateWhere)  @api(name: generalWorkspace) {
    workSpaceWorkFlowStates(where: $where) {
      id
      name
    }
  }
`;



export const GET_MAIN_WORKFLOW_REFERENCE_ID = gql`
  query GetReferenceIdOfWorkFlow($where: WorkSpaceWorkFlowWhere) @api(name: generalWorkspace)
   {
     workSpaceWorkFlows(where: $where) {
      name
      referenceId
    }
  }
`;

export const GET_MAIN_STATES_BY_WORKFLOW_REFERENCE_ID_WORKING = gql`

query GetMainStatesOfWorkFlowWorking($where: WorkSpaceWorkFlowWhere, 
   $parentOfWorkingStatesConnectionWhere2: WorkSpaceWorkFlowParentOfWorkingStatesConnectionWhere,
    $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowWorkingStatesParentOfStatesConnectionWhere)  @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfWorkingStatesConnection(where: $parentOfWorkingStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
              }
            }
          }
        }
      }
    }
  }

}
`;

export const GET_MAIN_STATES_BY_WORKFLOW_REFERENCE_ID_DONE = gql`
query GetMainStatesOfWorkFlowDone($where: WorkSpaceWorkFlowWhere, 
   $parentOfDoneStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDoneStatesConnectionWhere,
    $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowDoneStatesParentOfStatesConnectionWhere)  @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfDoneStatesConnection(where: $parentOfDoneStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
              }
            }
          }
        }
      }
    }
  }

}
`;


export const GET_MAIN_STATES_BY_WORKFLOW_REFERENCE_ID_CANCELLED = gql`
query GetMainStatesOfWorkFlowCancelled($where: WorkSpaceWorkFlowWhere,
 $parentOfCancelledStatesConnectionWhere2: WorkSpaceWorkFlowParentOfCancelledStatesConnectionWhere, 
 $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowCancelledStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfCancelledStatesConnection(where: $parentOfCancelledStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
              }
            }
          }
        }
      }
    }
  }

}
`;

export const GET_MAIN_STATES_BY_WORKFLOW_REFERENCE_ID_DEFERRED = gql`
query GetMainStatesOfWorkFlowDeferred($where: WorkSpaceWorkFlowWhere, 
  $parentOfDeferredStatesConnectionWhere2: WorkSpaceWorkFlowParentOfDeferredStatesConnectionWhere,
   $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowDeferredStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfDeferredStatesConnection(where: $parentOfDeferredStatesConnectionWhere2) {
      edges {
        node {
          referenceId
          name
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                name
                referenceId
              }
            }
          }
        }
      }
    }
  }

}
`;


export const GET_PARENT_STATE_NODE = gql`
 query WorkSpaceWorkFlowMainStates($where: WorkSpaceWorkFlowMainStatesWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlowMainStates(where: $where) {
    referenceId
    name
    id
    labels
  }
}
`;

export const GET_WORKSPACE_WORKFLOW_STATES_NODE = gql`
query GetWorkSpaceWorkFlowStates($where: WorkSpaceWorkFlowWhere,
 $parentOfMainStatesConnectionWhere2: WorkSpaceWorkFlowParentOfMainStatesConnectionWhere,
  $parentOfStatesConnectionWhere2: WorkSpaceWorkFlowMainStatesParentOfStatesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlows(where: $where) {
    parentOfMainStatesConnection(where: $parentOfMainStatesConnectionWhere2) {
      edges {
        node {
          parentOfStatesConnection(where: $parentOfStatesConnectionWhere2) {
            edges {
              node {
                referenceId
              }
            }
          }
        }
      }
    }
  }
}
`;


export const GET_REJECT_STATE = gql`
 
  query WorkSpaceWorkFlowRejectStates($where: WorkSpaceWorkFlowStateWhere, 
  $willAllowedRejectStateStatesConnectionWhere2: WorkSpaceWorkFlowStateWillAllowedRejectStateStatesConnectionWhere) 
  @api(name: generalWorkspace)
  {
  workSpaceWorkFlowStates(where: $where)   {
    willAllowedRejectStateStatesConnection(where: $willAllowedRejectStateStatesConnectionWhere2) {
      edges {
        node {
          id
        }
      }
    }
  }
}
`;
export const GET_STATE_GROUPS = gql`
query GetTaskStateGroups($where: TaskGeneralWhere, 
$workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, 
$willAssignToUserGroupsConnectionWhere2: WorkSpaceWorkFlowStateWillAssignToUserGroupsConnectionWhere,
$issueRequestTypeConnectionWhere2: TaskGeneralIssueRequestTypeConnectionWhere,
$issueRequestTypeConnectionWhere3: UserGroupVirtualWorkSpaceIssueRequestTypeConnectionWhere) 
   @api(name: generalWorkspace)
{
  taskGenerals(where: $where) {
    workSpaceCurrrentStateConnection(where: $workSpaceCurrrentStateConnectionWhere2) {
      edges {
        node {
          willAssignToUserGroupsConnection(where: $willAssignToUserGroupsConnectionWhere2) {
            edges {
              node {
                id
                name
                issueRequestTypeConnection (where:$issueRequestTypeConnectionWhere3){
                  edges {
                    node {
                      code
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    issueRequestTypeConnection (where : $issueRequestTypeConnectionWhere2) {
      edges {
        node {
          code
           rootParentsOfIssueRequestType {
                        code
                      }
        }
     }
    }  
  }
}
`