import gql from "graphql-tag";

export const GET_USER_REQUEST_TYPES = gql`
  query GetUsersRequestType(
    $where: UsersWhere
    $parentOfUsersWhere2: UserWhere
    $workSpacesConnectionWhere: UserWorkSpacesConnectionWhere
    $requestTypesConnectionWhere: VirtualWorkSpaceRequestTypesConnectionWhere
  ) @api(name: generalUser) {
    users(where: $where) {
      name
      parentOfUsers(where: $parentOfUsersWhere2) {
        username
        referenceId
        workSpacesConnection(where: $workSpacesConnectionWhere) {
          edges {
            node {
              key
              uid
              referenceId
              requestTypesConnection(where: $requestTypesConnectionWhere) {
                edges {
                  node {
                    key
                    uid
                    referenceId
                    referenceCode
                    language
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
