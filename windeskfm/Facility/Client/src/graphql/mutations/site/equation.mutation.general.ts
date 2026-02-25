import gql from "graphql-tag";

export const CREATE_SITE_EQUATION = gql`
  mutation CreateEquations($input: [EquationCreateInput!]!) @api(name: generalSite) {
    createEquations(input: $input) {
      equations {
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
  }
`;

export const UPDATE_SITE_EQUATION = gql`
  mutation UpdateEquations($where: EquationWhere, $update: EquationUpdateInput) @api(name: generalSite) {
    updateEquations(where: $where, update: $update) {
      equations {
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
  }
`;
