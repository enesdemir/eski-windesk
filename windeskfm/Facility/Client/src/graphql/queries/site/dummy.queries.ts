import gql from "graphql-tag";
export const GET_DUMMY = gql`
  query Query @api(name: site) {
    dummy
  }
`;
