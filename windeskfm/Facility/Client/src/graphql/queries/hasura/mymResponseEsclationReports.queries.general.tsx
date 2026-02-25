import gql from "graphql-tag";

export const ANALYTICAL_AUTOMATED_TASKS = gql`
  query Analytical_AutomatedTasks(
    $limit: Int
    $offset: Int
    $where: analytical_MYM_Response_Escalation_Analysis_bool_exp
    $analyticalMymResponseEscalationAnalysisAggregateWhere2: analytical_MYM_Response_Escalation_Analysis_bool_exp
  ) @api(name: generalHasura) {
    analytical_MYM_Response_Escalation_Analysis(limit: $limit, offset: $offset, where: $where) {
    State_Name
    Task_Code
    Task_Type
    #autoSentToNextState
    escalationJobId
    AssignedUserName
    Created_Date
    Space_ArchitecturalCode
    UserGroup_Name
    }
    analytical_MYM_Response_Escalation_Analysis_aggregate(where: $analyticalMymResponseEscalationAnalysisAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;
