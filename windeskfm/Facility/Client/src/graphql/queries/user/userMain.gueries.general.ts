import gql from "graphql-tag";

export const GET_USER_BY_REFERENCE_IDS = gql`
  query GetUser($where: UsersWhere, $parentOfUsersWhere2: UserWhere) @api(name: generalUser) {
    users(where: $where) {
      uid
      name
      labels
      isDeleted
      isActive
      realm
      parentOfUsers(where: $parentOfUsersWhere2) {
        uid
        firstName
        lastName
        username
        referenceId
      }
    }
  }
`;

export const GET_USERS_BY_REFERENCE_IDS = gql`
  query GetUsers($where: UsersWhere, $parentOfUsersWhere2: UserWhere) @api(name: generalUser) {
    users(where: $where) {
      uid
      name
      labels
      isDeleted
      isActive
      realm
      parentOfUsers(where: $parentOfUsersWhere2) {
        uid
        firstName
        lastName
        username
        referenceId
      }
    }
  }
`;

export const GET_USERS_WITH_PAGINATION = gql`
  query GetUsersWithPagination(
    $where: UsersWhere
    $parentOfUsersWhere2: UserWhere
    $options: UserOptions
    $usersConnectionWhere2: UsersWhere
    $parentOfUsersConnectionWhere2: UsersParentOfUsersConnectionWhere
  ) @api(name: generalUser) {
    users(where: $where) {
      uid
      name
      labels
      isDeleted
      isActive
      realm
      parentOfUsers(where: $parentOfUsersWhere2, options: $options) {
        uid
        firstName
        lastName
        username
        referenceId
        __typename
      }
      __typename
    }
    usersConnection(where: $usersConnectionWhere2) {
      edges {
        node {
          parentOfUsersConnection(where: $parentOfUsersConnectionWhere2) {
            totalCount
          }
        }
      }
    }
  }
`;
