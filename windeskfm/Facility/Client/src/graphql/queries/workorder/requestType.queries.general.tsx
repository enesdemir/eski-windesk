import gql from "graphql-tag";

export const GET_REQUEST_TYPES = gql`
  query RequestTypes($where: RequestTypeWhere, $options: RequestTypeOptions) @api(name: generalWorkspace) {
    requestTypes(where: $where, options: $options) {
      name
      code
      description
      id
      isDeleted
      labels
      owner
    }
  }
`;
