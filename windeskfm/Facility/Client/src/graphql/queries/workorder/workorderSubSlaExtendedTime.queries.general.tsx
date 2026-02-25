import gql from "graphql-tag";

export const GET_WORKORDER_SUB_SLA_EXTENTINON_TIME = gql`
 query TaskGenerals($where: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $taskGeneralsWhere2: TaskGeneralWhere)
 @api(name: generalWorkspace)
  {
  taskGenerals(where: $taskGeneralsWhere2) {
    workSpaceCurrrentStateConnection(where: $where) {
      edges {
        time
        deliveredTime
      }
    }
  }
}
`;

