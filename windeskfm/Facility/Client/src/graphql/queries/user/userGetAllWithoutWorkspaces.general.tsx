import gql from "graphql-tag";

export const GET_ALL_USERS_WITHOUT_WORKSPACES_BY_IDS = gql`
  query GetUsersWithoutWorkspacesById(
    $where: UsersWhere
    $parentOfUsersWhere2: UserWhere
    $parentOfUsersAggregateWhere2: UserWhere
    $options: UserOptions
    $imageWhere2: ImageWhere
    $workSpacesConnectionWhere: UserWorkSpacesConnectionWhere
    $requestTypesConnectionWhere: VirtualWorkSpaceRequestTypesConnectionWhere

  ) @api(name: generalUser) {
    users(where: $where) {
      uid
      name
      parentOfUsers(where: $parentOfUsersWhere2, options: $options) {
        isSystemUser
        uid
        firstName
        lastName
        username
        referenceId
        email
        company
        phone
        department
        jobTitle
        tag
        isActive
        pid
        isGroupAdmin
        image(where: $imageWhere2) {
          url
        }

      }
      parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_ALL_USERS_RELATED_WORKSPACE_REQUEST_TYPE = gql`
query GetUsersFilteredByWorkSpaceAndRequestType($workSpaceId: String, $referenceIds: [String], $requestType: String, $where: VirtualWorkSpaceWhere)
  @api(name: generalUser)
 {
  virtualWorkSpaces(where: $where) {
    referenceId
    filteredUsers(workSpaceId: $workSpaceId, referenceIds: $referenceIds, requestType: $requestType) {
      referenceId
      firstName
      lastName
      username
    }
  }
}
`;

