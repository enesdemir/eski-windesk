import gql from "graphql-tag";

export const GET_WO_CATEGORY_CLASSIFICATION = gql`
  query WoCategories($where: WoCategoryWhere) @api(name: generalWorkspace) {
    woCategories(where: $where) {
      key
      name
      id
      code
      language
    }
  }
`;

export const GET_WO_ISSUE_REQUEST_TYPE_CLASSIFICATION = gql`
  query IssueRequestTypes($where: IssueRequestTypeWhere) @api(name: generalWorkspace) {
    issueRequestTypes(where: $where) {
      id
      name
      code
      key
      parentOfIssueRequestType {
        id
        name
        code
        key
        parentOfIssueRequestType {
          id
          name
          code
          key
          parentOfIssueRequestType {
            id
            name
            code
            key
          }
        }
      }
    }
  }
`;

export const GET_ROOT_CAUSES_FILTERED_BY_ISSUE_REQUEST_TYPE = gql`
  query GetRootCausesOfIssueRequestType($where: IssueRequestTypeRootCausesConnectionWhere,
   $issueRequestTypesWhere2: IssueRequestTypeWhere) @api(name: generalWorkspace) {
  issueRequestTypes(where: $issueRequestTypesWhere2)   {
    code
    id
    key
    rootCausesConnection(where: $where) {
      edges {
        node {
          key
          name
          code
          id
        }
      }
    }
  }
}
`;

export const GET_ISSUE_REQUEST_TYPE_CLASSIFICATION = gql`
  query AllIssueRequestTypes($where: IssueRequestTypeWhere) @api(name: generalWorkspace){
  issueRequestTypes(where: $where) {
    key
    id
    name
    tag
    code
    description
  }
}
`;