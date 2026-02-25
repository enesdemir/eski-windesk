import gql from "graphql-tag";

export const UPDATE_DMN2 = gql`
mutation UpdateDmn2s($where: DMN2Where, $update: DMN2UpdateInput)  @api(name: generalWorkspace) {
  updateDmn2s(where: $where, update: $update)
    dmn2s {
      name
    }
  }
}
`;