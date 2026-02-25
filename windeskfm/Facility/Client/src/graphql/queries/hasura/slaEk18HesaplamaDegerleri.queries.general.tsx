import gql from "graphql-tag";

export const SLA_EK18_HESAPLAMA_DEGERLERI = gql`
query Analytical_Sla_Ek18_Hesaplama_Degerleri($where: analytical_Sla_Ek18_Hesaplama_Degerleri_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Sla_Ek18_Hesaplama_Degerleri(where: $where, limit: $limit, offset: $offset) {
    Category_Protocol_Code
    HDS_Class
    HDS_Class_Code
    HDS_Error_Score
    HDS_Penalty_Rate
    HE_Class
    HE_Class_Code
    HE_Error_Score
    HE_Penalty_Rate
    HYS_Class
    HYS_Class_Code
    HYS_Error_Score
    HYS_Penalty_Rate
    Importance_Error_Score
    Importance_Level
    Importance_Level_Code
    Importance_Penalty_Rate
    Performance_Parameter
    Performance_Parameter_Description
    Performance_Parameter_Title
    Sla_Id
    Sla_Name
    Sla_Type
  }
  analytical_Sla_Ek18_Hesaplama_Degerleri_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
`;

