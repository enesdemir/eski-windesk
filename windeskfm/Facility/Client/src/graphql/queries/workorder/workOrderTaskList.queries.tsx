import gql from "graphql-tag";

export const GET_MY_TASK_IDS_AND_STATE_IDS = gql`
  query GetUserAssigneeTaskStates ($userId: String) @api(name: workspace){
    getUserAssigneeTaskStates(userId: $userId) {
      name1
      id1
      name2
      id2
    }
  }
`;

export const GET_OUR_TASK_IDS_AND_STATE_IDS = gql`
  query GetUserGroupTaskStates @api(name: workspace) {
    getUserGroupTaskStates {
      name1
      id1
      name2
      id2
    }
  }
`;
