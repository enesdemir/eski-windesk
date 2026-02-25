import gql from "graphql-tag";

export const GET_SLA_PENALTY_EQUATION = gql`
query SlaPenaltyEquations($where: SLAPenaltyEquationWhere) @api(name: generalWorkspace) {
  slaPenaltyEquations(where: $where) {
    equation
    id
    isDeleted
    name
    formulaType
    minMaxMap
  }
}
`



