import gql from "graphql-tag";

export const GET_SITE_EQUATION = gql`
  query Equations($where: EquationWhere, $options: EquationOptions) @api(name: generalSite) {
    equations(where: $where, options: $options) {
      uid
      createdAt
      updatedAt
      name
      equation
      isDeleted
      isCanceled
      isActive
      minMaxMap
      tanent
      formulaType
    }
  }
`;
