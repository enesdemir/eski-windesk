import gql from "graphql-tag";

export const CREATE_DMN2 = gql`
mutation CreateDmn2s($input: [DMN2CreateInput!]!) @api(name: generalWorkspace) {
  createDmn2s(input: $input) {
    dmn2s {
      id
    }
  }
}
`;
// @api(name: generalWorkspace) 

export const UPDATE_DMN2 = gql`
mutation UpdateDmn2s($where: DMN2Where, $update: DMN2UpdateInput) @api(name: generalWorkspace) {
  updateDmn2s(where: $where, update: $update){
    dmn2s {
      name
    }
  }
}
`;