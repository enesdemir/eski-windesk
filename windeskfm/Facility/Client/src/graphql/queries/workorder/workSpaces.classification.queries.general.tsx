import gql from "graphql-tag";

export const GET_ISSUE_REQUEST_TYPE_FIRST_LEVELS = gql`
  query GetIssueRequestTypeFirstLevels  @api(name: generalWorkspace) {
  workOrderClassificationQueries {
    issueRequestTypeFirstLevels_ar {
      name
      key
      code
    }
    issueRequestTypeFirstLevels_en {
      name
      key
      code
    }
    issueRequestTypeFirstLevels_tr {
      name
      key
      code
    }
  }
}
`;

//  query GetIssueRequestTypesOfISsueRootCause  @api(name: generalWorkspace) {
export const GET_ISSUE_REQUEST_TYPE_FIRST_LEVELS_OF_AN_ISSUE_ROOT_CAUSE = gql`
  query GetIssueRequestTypesOfIssueRootCause($where: RootCauseWhere,
   $issueRequestTypesConnectionWhere2: RootCauseIssueRequestTypesConnectionWhere,
    $parentOfArConnectionWhere2: RootCauseParentOfArConnectionWhere,
    $parentOfTrConnectionWhere2: RootCauseParentOfTrConnectionWhere,
    $parentOfEnConnectionWhere2: RootCauseParentOfEnConnectionWhere) @api(name: generalWorkspace) {
  rootCauses(where: $where) {
    code
    name
    issueRequestTypesConnection(where: $issueRequestTypesConnectionWhere2) {
      edges {
        node {
          code
          name
        }
      }
    }
    parentOfArConnection(where: $parentOfArConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
    parentOfTrConnection(where: $parentOfTrConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
    parentOfEnConnection(where: $parentOfEnConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
  }
}
`;


export const GET_ISSUE_REQUEST_TYPE_FIRST_LEVEL_BY_ISSUE_REQUEST_TYPE = gql`
    query WorkOrderClassificationQueries($key: String!) @api(name: generalWorkspace) {
      workOrderClassificationQueries {
        issueRequestTypeFirstLevel(key: $key) {
          code
          key
          name
        }
      }
    }
`;



export const GET_STATE_PROPS = gql`
   query WorkSpaceWorkFlowStates($where: WorkSpaceWorkFlowStateWhere, 
   $defaultRootCauseConnectionWhere2: WorkSpaceWorkFlowStateDefaultRootCauseConnectionWhere)  @api(name: generalWorkspace){
  workSpaceWorkFlowStates(where: $where) {
    defaultRootCauseConnection(where: $defaultRootCauseConnectionWhere2) {
      edges {
        node {

          code
        }
      }
    }
  }
}
`;
