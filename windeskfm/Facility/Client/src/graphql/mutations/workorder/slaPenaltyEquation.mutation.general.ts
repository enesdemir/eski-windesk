
import gql from "graphql-tag";

export const CREATE_SLA_PENALTY_EQUATION = gql`
mutation CreateSlaPenaltyEquations($input: [SLAPenaltyEquationCreateInput!]!) @api(name: generalWorkspace) {
  createSlaPenaltyEquations(input: $input) {
    slaPenaltyEquations {
      name
      formulaType
      isDeleted
      isCanceled
      id
      equation

    }
  }
}
`



export const UPDATE_SLA_PENALTY_EQUATION = gql`
mutation UpdateSlaPenaltyEquations($where: SLAPenaltyEquationWhere, $update: SLAPenaltyEquationUpdateInput) @api(name: generalWorkspace) {
  updateSlaPenaltyEquations(where: $where, update: $update) {
    slaPenaltyEquations {
      id
      name
      formulaType
      equation
      isDeleted
      isCanceled
    }
  }
}
`




