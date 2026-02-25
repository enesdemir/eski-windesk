import gql from "graphql-tag";

export const GET_REQUEST_TYPES_BY = gql`
  query RequestTypeBy(
    $workSpacesWhere2: WorkSpaceWhere
    $requestTypeByConnectionWhere2: WorkSpaceEnvironmentRequestTypeByConnectionWhere
    $sort: [WorkSpaceEnvironmentRequestTypeByConnectionSort!]
    $first: Int
    $after: String
  ) @api(name: generalWorkspace) {
    workSpaces(where: $workSpacesWhere2) {
      id
      name
      workSpaceEnvironments {
        requestTypeByConnection(where: $requestTypeByConnectionWhere2, sort: $sort, first: $first, after: $after) {
          edges {
            id
            isDeleted
            node {
              code
              name
              id
              language
            }
          }
          totalCount
          pageInfo {
            endCursor
            hasNextPage
            hasPreviousPage
            startCursor
          }
        }
      }
      __typename
    }
  }
`;

export const GET_REQUEST_TYPES_BY_WORKORDER = gql`
  query RequestTypeByWorkSpace(
    $where: WorkSpaceWhere
    $workSpaceEnvironmentsConnectionWhere2: WorkSpaceWorkSpaceEnvironmentsConnectionWhere
    $requestTypeByConnectionWhere2: WorkSpaceEnvironmentRequestTypeByConnectionWhere
    $sort: [WorkSpaceEnvironmentRequestTypeByConnectionSort!]
  ) @api(name: generalWorkspace) {
    workSpaces(where: $where) {
      id
      name
      workSpaceEnvironmentsConnection(where: $workSpaceEnvironmentsConnectionWhere2) {
        edges {
          node {
            requestTypeByConnection(where: $requestTypeByConnectionWhere2, sort: $sort) {
              edges {
                node {
                  code
                  language
                  name
                  id
                }
              }
              totalCount
            }
          }
        }
      }
    }
  }
`;
