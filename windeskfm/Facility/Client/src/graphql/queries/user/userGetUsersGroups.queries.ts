import gql from "graphql-tag";
export const GET_ALL_USERS_GROUPS = gql`
query GetUserContainerGroups($userContainerGroupsInput: UserContainerGroupsInput) @api(name: user){
    GetUserContainerGroups(userContainerGroupsInput: $userContainerGroupsInput) {
      name
      path
      id
    }
  }
  `;