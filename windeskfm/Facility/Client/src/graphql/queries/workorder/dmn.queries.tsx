import gql from "graphql-tag";





export const GET_DMN_STATES_OF_WORKFLOW = gql`
query StatesOfWorkFlow($statesOfWorkFlowId: Int!) @api(name: workspace) {
  statesOfWorkFlow(id: $statesOfWorkFlowId) {
    states {
      id
      name
    }
  }
}
`;

export const GET_DMN_STATES_OF_WORKSPACE = gql`
query StatesOfWorkSpace($statesOfWorkSpaceId: Int!) @api(name: workspace) {
  statesOfWorkSpace(id: $statesOfWorkSpaceId) {
    states {
      name
      id
    }
  }
}
`;
