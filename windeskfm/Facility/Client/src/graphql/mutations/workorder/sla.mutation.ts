import gql from "graphql-tag";

export const CREATE_SLA = gql`
mutation CreateSla($createSlaInput: CreateSlaInput!) @api(name: workspace){
  createSla(createSlaInput: $createSlaInput) {
    name
    id
    key
  }
}
`;

export const UPDATE_SLA = gql`
mutation UpdateSla($updateSlaInput: UpdateSlaInput!) @api(name: workspace){
  updateSla(updateSlaInput: $updateSlaInput) {
    id
    name
  }
}
`;

export const CREATE_SUB_SLA = gql`
mutation CreateSubSla($createSubSlaInput: [CreateSubSlaInput]!) @api(name: workspace){
  createSubSla(createSubSlaInput: $createSubSlaInput) {
    id
    key
    name
    startState {
      id
      name
    }
    endState {
      id
      name
    }
    time
    parentOfSla {
      id
      name
    }
  }
}
`;

export const UPDATE_SUBSLA = gql`
mutation UpdateSubSla($updateSubSlaInput: [UpdateSubSlaInput]!) @api(name: workspace){
  updateSubSla(updateSubSlaInput: $updateSubSlaInput) {
    id
    name
  }
}
`;
