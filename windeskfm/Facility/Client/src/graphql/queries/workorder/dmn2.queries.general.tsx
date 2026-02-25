import gql from "graphql-tag";
export const GET_DMN2S = gql`
query Dmn2s($where: DMN2Where) @api(name: generalWorkspace) {
  dmn2s(where: $where) {
    id
    name
    argWeight
    rules
  }
}
`;
