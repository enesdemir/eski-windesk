import gql from "graphql-tag";

export const SLA_DEFINITION_REPORTS = gql`
query Analytical_Sla_Tanimi($where: analytical_Sla_Tanimi_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Sla_Tanimi(where: $where, limit: $limit, offset: $offset) {
    Active
    Category_Protocol_Code
    Escalation_Time
    Extend_Time
    Is_Escalation
    Performance_Parameter
    Performance_Parameter_Description
    Performance_Parameter_Title
    Sla_Id
    Sla_Name
    SubSla_End_State
    SubSla_Id
    SubSla_Name
    SubSla_Start_State
    SubSla_Time
    SubSla_Time_Minute
    SubSla_Time_Second
    SubSla_Time_Second_Total
    SubSla_Type
    WorkFlow_Id
    WorkFlow_Name
    Work_Space
    Work_Space_Id
  }
  analytical_Sla_Tanimi_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;

