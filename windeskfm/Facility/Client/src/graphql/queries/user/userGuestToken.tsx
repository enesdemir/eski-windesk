import gql from "graphql-tag";

export const GET_SUPERSET_TOKEN = gql`
  query GetSupersetToken($getSupersetTokenInput: GetSupersetTokenInput) @api(name: user) {
    GetSupersetToken(getSupersetTokenInput: $getSupersetTokenInput) {
      token
    }
  }
`;
