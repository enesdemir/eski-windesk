import gql from "graphql-tag";

export const UPDATE_USER = gql`
  mutation UpdateUserDetails($userId: String, $updateUserInput: UserInput) @api(name: user) {
    UpdateUserDetails(userId: $userId, updateUserInput: $updateUserInput) {
      uid
      labels
      properties {
        username
        firstName
        lastName
        email
        phone
        company
        department
        jobTitle
        tag
        imageUrl
        referenceId
      }
    }
  }
`;

export const TERMINATE_USER = gql`
  mutation Mutation($sessionId: ID) @api(name: user) {
    DeleteUserSession(sessionId: $sessionId) {
      uid
      username
      userId
      ipAddress
      start
      lastAccess
    }
  }
`;
