import gql from "graphql-tag";

export const GET_ALL_USERS = gql`
  query GetAllUsers($options: UserOptions, $parentOfUsersAggregateWhere2: UserWhere, $where: UserWhere)
  @api(name: generalUser) {
    usersMains {
      parentOfUsers(options: $options, where: $where) {
        uid
        firstName
        lastName
        referenceId
        username
      }
      parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_ALL_USERS_BY_IDS = gql`
  query GetUsersById(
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
        isGroupAdmin
        pid
        image(where: $imageWhere2) {
          url
        }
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
      parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
        count
      }
    }
  }
`;

// Optimized query for Maintenance Planning Responsible Users - only fetches required fields
export const GET_MAINTENANCE_PLANNING_RESPONSIBLE_USERS = gql`
  query GetMaintenancePlanningResponsibleUsers(
    $where: UsersWhere
    $parentOfUsersWhere2: UserWhere
    $parentOfUsersAggregateWhere2: UserWhere
    $options: UserOptions
  ) @api(name: generalUser) {
    users(where: $where) {
      parentOfUsers(where: $parentOfUsersWhere2, options: $options) {
        firstName
        lastName
        username
        referenceId
      }
      parentOfUsersAggregate(where: $parentOfUsersAggregateWhere2) {
        count
      }
    }
  }
`;
